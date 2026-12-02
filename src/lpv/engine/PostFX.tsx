/**
 * Pós-processamento cinematográfico em um único passe na GPU:
 * tone mapping (ACES), gradação fria, aberração cromática, vinheta, grão de filme,
 * desfoque periférico, visão dupla, distorção, piscada (pálpebras) e fade.
 * A cena é renderizada em um render target com MSAA e depois composta aqui.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import { LPV, type GradePreset } from "../../config/lpvTheme";

export type PostParams = GradePreset & {
  /** Quadro absoluto (semente do grão). */
  frame: number;
  /** 0 = olhos abertos, 1 = fechados (pálpebras na tela). */
  blink: number;
  /** 0 = imagem, 1 = preto. */
  fade: number;
  /** Desfoque periférico 0..1. */
  blur: number;
  /** Visão dupla 0..1 (colapso). */
  double: number;
  /** Distorção ondulada 0..1. */
  distort: number;
  /** Clarão aditivo (RGB). */
  flash: [number, number, number];
};

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uFrame;
uniform float uExposure, uSat, uContrast, uGrain, uVignette, uChroma;
uniform vec3 uLift, uGain, uFlash;
uniform float uBlink, uFade, uBlur, uDouble, uDistort;
varying vec2 vUv;

vec3 aces(vec3 x) {
  const float a = 2.51; const float b = 0.03; const float c = 2.43; const float d = 0.59; const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
// hash estável para coordenadas de pixel (sem perda de precisão em GPUs por software)
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 sampleScene(vec2 uv, vec2 off) {
  vec3 col;
  col.r = texture2D(tScene, uv + off).r;
  col.g = texture2D(tScene, uv).g;
  col.b = texture2D(tScene, uv - off).b;
  return col;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  if (uDistort > 0.0) {
    uv.x += sin(uv.y * 38.0 + uFrame * 0.9) * 0.004 * uDistort;
    uv.y += sin(uv.x * 22.0 - uFrame * 0.7) * 0.003 * uDistort;
  }
  vec2 c = uv - 0.5;
  float r = length(vec2(c.x * aspect, c.y)) * 1.6;
  vec2 off = c * uChroma * 0.006 * (0.4 + r);

  vec3 col = sampleScene(uv, off);
  if (uBlur > 0.0) {
    float radius = uBlur * (0.002 + 0.012 * smoothstep(0.15, 0.9, r));
    vec3 acc = col;
    float n = 1.0;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.39996;
      float d = sqrt(float(i) + 0.5) / 3.5;
      vec2 o = vec2(cos(a), sin(a) * aspect) * d * radius;
      acc += texture2D(tScene, uv + o).rgb;
      n += 1.0;
    }
    col = acc / n;
  }
  if (uDouble > 0.0) {
    vec2 g = vec2(0.018 * uDouble, 0.004 * uDouble * sin(uFrame * 0.13));
    col = mix(col, texture2D(tScene, uv + g).rgb, 0.45 * min(1.0, uDouble * 1.5));
  }

  col *= uExposure;
  col = aces(col);
  col = toSRGB(col);

  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSat);
  col = (col - 0.5) * uContrast + 0.5;
  col = col * uGain + uLift * (1.0 - col);

  float vig = smoothstep(1.25, 0.35, r);
  col *= mix(1.0, vig, uVignette);

  col += uFlash;

  float seed = mod(uFrame, 61.0);
  vec2 px = floor(vUv * uRes);
  float g1 = hash(px + vec2(seed * 37.0, seed * 91.0));
  float g2 = hash(floor(px * 0.5) + vec2(seed * 53.0, seed * 17.0));
  float grain = (g1 + g2 - 1.0);
  float shadowWeight = 1.0 - smoothstep(0.0, 0.8, luma);
  col += grain * uGrain * (0.35 + 0.65 * shadowWeight);

  // pálpebras: bordas curvas que se fecham no centro, com tom avermelhado
  if (uBlink > 0.001) {
    float o = 1.0 - uBlink;
    float x = (vUv.x * 2.0 - 1.0);
    float top = 0.5 + o * 0.78 - o * 0.22 * x * x;
    float bottom = 0.5 - o * 0.78 + o * 0.22 * x * x;
    float soft = 0.03 + 0.05 * o;
    float m = smoothstep(top, top - soft, vUv.y) * smoothstep(bottom, bottom + soft, vUv.y);
    vec3 lid = vec3(0.035, 0.006, 0.004);
    col = mix(lid, col, m);
  }

  col = mix(col, vec3(0.0), uFade);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export const PostFX: React.FC<{ params: PostParams }> = ({ params }) => {
  const { gl, scene, camera, size } = useThree();
  const paramsRef = useRef(params);
  useLayoutEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const target = useMemo(
    () =>
      new WebGLRenderTarget(size.width, size.height, {
        type: HalfFloatType,
        samples: LPV.render.msaaSamples,
      }),
    [size.width, size.height],
  );
  useEffect(() => () => target.dispose(), [target]);

  const pass = useMemo(() => {
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        tScene: { value: null },
        uRes: { value: new Vector2(1, 1) },
        uFrame: { value: 0 },
        uExposure: { value: 1 },
        uSat: { value: 1 },
        uContrast: { value: 1 },
        uGrain: { value: 0 },
        uVignette: { value: 0 },
        uChroma: { value: 0 },
        uLift: { value: new Vector3() },
        uGain: { value: new Vector3(1, 1, 1) },
        uFlash: { value: new Vector3() },
        uBlink: { value: 0 },
        uFade: { value: 0 },
        uBlur: { value: 0 },
        uDouble: { value: 0 },
        uDistort: { value: 0 },
      },
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const quadScene = new Scene();
    quadScene.add(quad);
    return {
      material,
      quadScene,
      quadCamera: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    };
  }, []);
  useEffect(
    () => () => {
      pass.material.dispose();
    },
    [pass],
  );

  useFrame(() => {
    const p = paramsRef.current;
    const u = pass.material.uniforms;
    gl.setRenderTarget(target);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    u.tScene.value = target.texture;
    u.uRes.value.set(size.width, size.height);
    u.uFrame.value = p.frame;
    u.uExposure.value = p.exposure;
    u.uSat.value = p.saturation;
    u.uContrast.value = p.contrast;
    u.uGrain.value = p.grain;
    u.uVignette.value = p.vignette;
    u.uChroma.value = p.chroma;
    u.uLift.value.set(...p.lift);
    u.uGain.value.set(...p.gain);
    u.uFlash.value.set(...p.flash);
    u.uBlink.value = p.blink;
    u.uFade.value = p.fade;
    u.uBlur.value = p.blur;
    u.uDouble.value = p.double;
    u.uDistort.value = p.distort;
    gl.render(pass.quadScene, pass.quadCamera);
    // garante que a GPU terminou antes de o Remotion capturar o quadro
    gl.getContext().finish();
  }, 1);

  return null;
};

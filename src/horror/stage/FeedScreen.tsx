import { createPortal, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { planeGeometry } from "../lib/geometry";
import type { CameraSpec } from "./Stage";

/**
 * Tela que exibe outra cena 3D renderizada em textura (câmera de vigilância,
 * fotografia no terminal). A cena interna é declarada como filhos (portal).
 * O shader imita monitor CRT/CCTV: monocromia esverdeada, linhas de
 * varredura, ruído, interferência e carregamento progressivo da imagem.
 */

export type ScreenLook = {
  /** 0 = cor original, 1 = monocromático tingido. */
  mono: number;
  tint: string;
  noise: number;
  scanlines: number;
  /** Interferência horizontal (grito, falha de sinal). */
  distort: number;
  /** Estática total (0..1). */
  staticAmt: number;
  brightness: number;
  /** Fração da imagem já carregada, de cima para baixo (1 = completa). */
  reveal: number;
  /** Desligada (0) → ligada (1). */
  power: number;
};

export const CCTV_LOOK: ScreenLook = {
  mono: 0.85,
  tint: HORROR.colors.cctvTint,
  noise: 0.12,
  scanlines: 0.35,
  distort: 0,
  staticAmt: 0,
  brightness: 1.7,
  reveal: 1,
  power: 1,
};

export const PHOTO_LOOK: ScreenLook = {
  mono: 0.15,
  tint: HORROR.colors.photoLight,
  noise: 0.06,
  scanlines: 0.18,
  distort: 0,
  staticAmt: 0,
  brightness: 1.15,
  reveal: 1,
  power: 1,
};

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const frag = /* glsl */ `
uniform sampler2D map;
uniform float time, mono, noiseAmt, scan, distort, staticAmt, bright, reveal, power, lines;
uniform vec3 tint;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  // leve curvatura de CRT
  vec2 cc = uv - 0.5;
  uv = 0.5 + cc * (1.0 + 0.06 * dot(cc, cc));
  float row = floor(uv.y * 120.0);
  float jitter = (hash(vec2(row, floor(time * 24.0))) - 0.5) * distort * 0.08;
  jitter += sin(uv.y * 40.0 + time * 30.0) * distort * 0.006;
  uv.x += jitter;
  vec3 col = texture2D(map, uv).rgb;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(l) * tint * 1.4, mono);
  float n = hash(uv * 512.0 + time * 7.0);
  col += (n - 0.5) * noiseAmt;
  col = mix(col, vec3(n), staticAmt);
  col *= 1.0 - scan * (0.5 + 0.5 * sin(vUv.y * lines * 3.14159));
  // carregamento progressivo (de cima para baixo)
  float loaded = step(1.0 - reveal, vUv.y);
  float edge = smoothstep(0.0, 0.015, vUv.y - (1.0 - reveal));
  col = mix(vec3(0.03, 0.035, 0.04) + (hash(vec2(row, time)) * 0.02), col, loaded);
  col += vec3(0.25) * (1.0 - edge) * loaded * step(0.001, 1.0 - reveal);
  // vinheta e bordas fora da tela
  float vig = smoothstep(0.8, 0.25, length(cc));
  col *= mix(0.55, 1.0, vig);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) col = vec3(0.0);
  col *= bright * power;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const FeedScreen: React.FC<{
  w: number;
  h: number;
  res?: [number, number];
  camera: CameraSpec;
  look: ScreenLook;
  time: number;
  background?: string;
  fog?: { color: string; near: number; far: number };
  children: React.ReactNode;
}> = ({ w, h, res = [640, 480], camera, look, time, background = HORROR.colors.screenOff, fog, children }) => {
  const scene = useMemo(() => new THREE.Scene(), []);
  const cam = useMemo(() => new THREE.PerspectiveCamera(camera.fov, w / h, 0.03, 80), [camera.fov, w, h]);
  const rt = useMemo(
    () => new THREE.WebGLRenderTarget(res[0], res[1], { type: THREE.HalfFloatType, samples: 4 }),
    [res],
  );
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          map: { value: rt.texture },
          time: { value: 0 },
          mono: { value: 0 },
          noiseAmt: { value: 0 },
          scan: { value: 0 },
          distort: { value: 0 },
          staticAmt: { value: 0 },
          bright: { value: 1 },
          reveal: { value: 1 },
          power: { value: 1 },
          lines: { value: 240 },
          tint: { value: new THREE.Color("#ffffff") },
        },
      }),
    [rt],
  );

  useLayoutEffect(() => {
    scene.background = new THREE.Color(background);
    scene.fog = fog ? new THREE.Fog(fog.color, fog.near, fog.far) : null;
    cam.position.set(...camera.pos);
    cam.lookAt(...camera.target);
    if (camera.roll) cam.rotateZ(camera.roll);
    cam.fov = camera.fov;
    cam.updateProjectionMatrix();
    const u = mat.uniforms;
    u.time.value = time;
    u.mono.value = look.mono;
    u.noiseAmt.value = look.noise;
    u.scan.value = look.scanlines;
    u.distort.value = look.distort;
    u.staticAmt.value = look.staticAmt;
    u.bright.value = look.brightness;
    u.reveal.value = look.reveal;
    u.power.value = look.power;
    (u.tint.value as THREE.Color).set(look.tint);
  }, [scene, cam, camera, mat, look, time, background, fog]);

  useFrame(({ gl }) => {
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(prev);
  });

  return (
    <>
      {createPortal(children, scene)}
      <mesh geometry={planeGeometry(w, h)} material={mat} />
    </>
  );
};

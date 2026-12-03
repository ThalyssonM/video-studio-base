import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { HORROR_THEME } from "../../../config/theme";
import { useThree } from "@react-three/fiber";

/**
 * Peças básicas do kit low-poly: malhas facetadas (flatShading), texturas
 * procedurais determinísticas e utilitários de câmera/luz.
 * Tudo é função do quadro atual: nada depende de relógio ou aleatoriedade.
 */

export type V3 = [number, number, number];

export type Mat = {
  c: string;
  rough?: number;
  metal?: number;
  emissive?: string;
  ei?: number;
  opacity?: number;
  map?: THREE.Texture | null;
  emissiveMap?: THREE.Texture | null;
  side?: THREE.Side;
  smooth?: boolean;
  fog?: boolean;
  depthWrite?: boolean;
  /** Contorno frio em ângulos rasantes (0..1): mantém silhuetas escuras legíveis. */
  rim?: number;
};

const RIM = HORROR_THEME.rim;

/** Injeta um termo de Fresnel simples no shader padrão (antes do tone mapping). */
const rimShader = (strength: number) => (shader: THREE.WebGLProgramParametersWithUniforms) => {
  shader.uniforms.uRimColor = { value: new THREE.Color(RIM.color) };
  shader.uniforms.uRimStrength = { value: strength * RIM.strength };
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform vec3 uRimColor;\nuniform float uRimStrength;")
    .replace(
      "#include <tonemapping_fragment>",
      `float rimF = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), ${RIM.power.toFixed(2)});
      gl_FragColor.rgb += uRimColor * rimF * uRimStrength;
      #include <tonemapping_fragment>`,
    );
};

export const Std: React.FC<{ m: Mat }> = ({ m }) => (
  <meshStandardMaterial
    onBeforeCompile={m.rim ? rimShader(m.rim) : undefined}
    color={m.c}
    roughness={m.rough ?? 0.85}
    metalness={m.metal ?? 0}
    emissive={m.emissive ?? "#000000"}
    emissiveIntensity={m.ei ?? 1}
    flatShading={!m.smooth}
    transparent={m.opacity !== undefined && m.opacity < 1}
    opacity={m.opacity ?? 1}
    map={m.map ?? null}
    emissiveMap={m.emissiveMap ?? null}
    side={m.side ?? THREE.FrontSide}
    fog={m.fog ?? true}
    depthWrite={m.depthWrite ?? true}
  />
);

type Placement = {
  p?: V3;
  r?: V3;
  sc?: V3;
  cast?: boolean;
  recv?: boolean;
  visible?: boolean;
};

export const Box: React.FC<Placement & { s: V3; m: Mat }> = ({
  p,
  r,
  s,
  m,
  sc,
  cast = true,
  recv = true,
  visible = true,
}) => (
  <mesh
    position={p}
    rotation={r}
    scale={sc}
    castShadow={cast}
    receiveShadow={recv}
    visible={visible}
  >
    <boxGeometry args={s} />
    <Std m={m} />
  </mesh>
);

/** Cilindro/cone facetado. `seg` baixo = aparência low-poly. */
export const Cyl: React.FC<
  Placement & { rt: number; rb: number; h: number; seg?: number; m: Mat }
> = ({ p, r, sc, rt, rb, h, seg = 7, m, cast = true, recv = true, visible = true }) => (
  <mesh
    position={p}
    rotation={r}
    scale={sc}
    castShadow={cast}
    receiveShadow={recv}
    visible={visible}
  >
    <cylinderGeometry args={[rt, rb, h, seg]} />
    <Std m={m} />
  </mesh>
);

/** Icosaedro (detail 0–1) escalado: crânios, cabeças, almofadas, copas. */
export const Ico: React.FC<Placement & { radius?: number; detail?: number; m: Mat }> = ({
  p,
  r,
  sc,
  radius = 1,
  detail = 1,
  m,
  cast = true,
  recv = true,
  visible = true,
}) => (
  <mesh
    position={p}
    rotation={r}
    scale={sc}
    castShadow={cast}
    receiveShadow={recv}
    visible={visible}
  >
    <icosahedronGeometry args={[radius, detail]} />
    <Std m={m} />
  </mesh>
);

export const Plane: React.FC<Placement & { s: [number, number]; m: Mat }> = ({
  p,
  r,
  sc,
  s,
  m,
  cast = false,
  recv = true,
  visible = true,
}) => (
  <mesh position={p} rotation={r} scale={sc} castShadow={cast} receiveShadow={recv} visible={visible}>
    <planeGeometry args={s} />
    <Std m={m} />
  </mesh>
);

/* ------------------------------------------------------------------ */
/* Aleatoriedade determinística                                         */
/* ------------------------------------------------------------------ */

export const seeded = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/** Desloca vértices de uma geometria (aspecto irregular/peludo). */
export const jitterGeometry = (
  geo: THREE.BufferGeometry,
  amount: number,
  seed: number,
): THREE.BufferGeometry => {
  const g = geo.toNonIndexed();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rnd = seeded(seed);
  const cache = new Map<string, V3>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    let d = cache.get(key);
    if (!d) {
      d = [(rnd() - 0.5) * amount, (rnd() - 0.5) * amount, (rnd() - 0.5) * amount];
      cache.set(key, d);
    }
    pos.setXYZ(i, pos.getX(i) + d[0], pos.getY(i) + d[1], pos.getZ(i) + d[2]);
  }
  g.computeVertexNormals();
  return g;
};

/* ------------------------------------------------------------------ */
/* Texturas procedurais (canvas 2D, síncronas)                          */
/* ------------------------------------------------------------------ */

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const toTexture = (c: HTMLCanvasElement, repeat: [number, number] = [1, 1]) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
};

/** Halo radial (lâmpadas, brilho de tela, poças de luz). */
export const useRadialTexture = () =>
  useMemo(() => {
    const c = makeCanvas(128, 128);
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
    grd.addColorStop(0.6, "rgba(255,255,255,0.1)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return toTexture(c);
  }, []);

/** Piso de tábuas (cor base + variação + juntas). */
export const usePlankTexture = (base: string, repeat: [number, number], seed = 3) =>
  useMemo(() => {
    const c = makeCanvas(256, 256);
    const g = c.getContext("2d")!;
    const rnd = seeded(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = (r * 256) / rows;
      let x = -rnd() * 128;
      while (x < 256) {
        const len = 90 + rnd() * 110;
        g.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + rnd() * 0.06})`;
        g.fillRect(x, y, len, 256 / rows);
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillRect(x, y, 1.5, 256 / rows);
        x += len;
      }
      g.fillStyle = "rgba(0,0,0,0.45)";
      g.fillRect(0, y, 256, 1.5);
    }
    return toTexture(c, repeat);
  }, [base, repeat, seed]);

/** Ladrilho/linóleo/blocos: grade simples com leve variação. */
export const useTileTexture = (
  base: string,
  repeat: [number, number],
  cols = 4,
  rows = 4,
  lineAlpha = 0.35,
  seed = 7,
) =>
  useMemo(() => {
    const c = makeCanvas(256, 256);
    const g = c.getContext("2d")!;
    const rnd = seeded(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const off = rows > cols && y % 2 ? cw / 2 : 0;
        g.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${rnd() * 0.07})`;
        g.fillRect(x * cw + off, y * rh, cw, rh);
        g.fillStyle = `rgba(0,0,0,${lineAlpha})`;
        g.fillRect(x * cw + off, y * rh, 2, rh);
      }
      g.fillStyle = `rgba(0,0,0,${lineAlpha})`;
      g.fillRect(0, y * rh, 256, 2);
    }
    return toTexture(c, repeat);
  }, [base, repeat, cols, rows, lineAlpha, seed]);

/** Ruído suave (asfalto, reboco, tecido). */
export const useNoiseTexture = (base: string, repeat: [number, number], amount = 0.08, seed = 11) =>
  useMemo(() => {
    const c = makeCanvas(128, 128);
    const g = c.getContext("2d")!;
    const rnd = seeded(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2200; i++) {
      const v = rnd() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${rnd() * amount})`;
      g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    return toTexture(c, repeat);
  }, [base, repeat, amount, seed]);

/* ------------------------------------------------------------------ */
/* Câmera e efeitos de luz                                              */
/* ------------------------------------------------------------------ */

/**
 * Define a câmera padrão a cada quadro. Roda em useLayoutEffect, antes do
 * avanço manual do @remotion/three (useEffect), então não há atraso de quadro.
 */
export const CameraRig: React.FC<{
  pos: V3;
  target: V3;
  fov?: number;
  roll?: number;
  near?: number;
  far?: number;
}> = ({ pos, target, fov = 40, roll = 0, near = 0.05, far = 200 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(target[0], target[1], target[2]);
    camera.fov = fov;
    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Halo aditivo (sem custo de luz real). */
export const Halo: React.FC<{
  p: V3;
  size: number;
  color: string;
  opacity?: number;
}> = ({ p, size, color, opacity = 0.6 }) => {
  const tex = useRadialTexture();
  return (
    <sprite position={p} scale={[size, size, 1]}>
      <spriteMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
      />
    </sprite>
  );
};

/** Poça de luz no chão/parede (decalque aditivo). */
export const LightPool: React.FC<{
  p: V3;
  r?: V3;
  size: [number, number];
  color: string;
  opacity?: number;
}> = ({ p, r = [-Math.PI / 2, 0, 0], size, color, opacity = 0.35 }) => {
  const tex = useRadialTexture();
  return (
    <mesh position={p} rotation={r} renderOrder={2}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
      />
    </mesh>
  );
};

/** Partículas de poeira flutuando (posição é função do quadro). */
export const Dust: React.FC<{
  frame: number;
  count?: number;
  box: [V3, V3];
  color?: string;
  size?: number;
  opacity?: number;
  seed?: number;
}> = ({ frame, count = 140, box, color = "#9fb0c8", size = 0.012, opacity = 0.5, seed = 5 }) => {
  const base = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => [rnd(), rnd(), rnd(), rnd() * Math.PI * 2]);
  }, [count, seed]);
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const [min, max] = box;
  base.forEach(([x, y, z, ph], i) => {
    const t = frame / 30;
    positions[i * 3] = min[0] + x * (max[0] - min[0]) + Math.sin(t * 0.21 + ph) * 0.08;
    positions[i * 3 + 1] =
      min[1] + ((y * (max[1] - min[1]) + t * 0.015 * (0.5 + x)) % (max[1] - min[1]));
    positions[i * 3 + 2] = min[2] + z * (max[2] - min[2]) + Math.cos(t * 0.17 + ph) * 0.08;
  });
  return (
    <points key={frame}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

/* ------------------------------------------------------------------ */
/* Interpolação                                                         */
/* ------------------------------------------------------------------ */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** Progresso suavizado entre dois quadros. */
export const prog = (frame: number, a: number, b: number) => smooth((frame - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Spot com alvo dentro da cena (o alvo precisa estar no grafo para atualizar). */
export const Spot: React.FC<{
  p: V3;
  target: V3;
  color: string;
  intensity: number;
  angle?: number;
  penumbra?: number;
  decay?: number;
  distance?: number;
  shadow?: boolean;
  mapSize?: number;
  bias?: number;
}> = ({
  p,
  target,
  color,
  intensity,
  angle = 0.5,
  penumbra = 0.5,
  decay = 2,
  distance = 0,
  shadow = false,
  mapSize = 1024,
  bias = -0.0004,
}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={tgt} position={target} />
      <spotLight
        position={p}
        target={tgt}
        color={color}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        decay={decay}
        distance={distance}
        castShadow={shadow}
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={bias}
        shadow-normalBias={0.02}
      />
    </>
  );
};

/** Névoa exponencial + fundo da cena (definidos na própria cena, não num grupo). */
export const Atmosphere: React.FC<{ color: string; density: number }> = ({ color, density }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.background = new THREE.Color(color);
    scene.fog = new THREE.FogExp2(color, density);
  }, [scene, color, density]);
  return null;
};

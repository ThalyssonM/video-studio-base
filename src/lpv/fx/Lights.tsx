/**
 * Luzes práticas e efeitos de atmosfera: luminária fluorescente (com halo),
 * feixe volumétrico discreto, poeira em suspensão e lâmpada de emergência.
 */
import { useLayoutEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  DoubleSide,
  Object3D,
  ShaderMaterial,
  SpriteMaterial,
} from "three";
import { LPV } from "../../config/lpvTheme";
import { rng } from "../lib/random";

const PAL = LPV.palette;

let haloTexture: CanvasTexture | null = null;
/** Gradiente radial suave usado em halos de lâmpadas (gerado uma vez). */
export const getHaloTexture = () => {
  if (haloTexture) return haloTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  haloTexture = new CanvasTexture(canvas);
  return haloTexture;
};

export const Halo: React.FC<{
  position: [number, number, number];
  color: string;
  size: number;
  opacity: number;
}> = ({ position, color, size, opacity }) => {
  const material = useMemo(
    () =>
      new SpriteMaterial({
        map: getHaloTexture(),
        color: new Color(color),
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        opacity,
      }),
    [color, opacity],
  );
  if (opacity <= 0.001) return null;
  return (
    <sprite position={position} scale={[size, size, 1]} material={material} />
  );
};

const beamVertex = /* glsl */ `
uniform float uHeight;
varying float vH;
varying vec3 vN;
varying vec3 vV;
void main() {
  vH = clamp(-position.y / uHeight, 0.0, 1.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = -mv.xyz;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

const beamFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying float vH;
varying vec3 vN;
varying vec3 vV;
void main() {
  float edge = abs(dot(normalize(vN), normalize(vV)));
  edge = pow(edge, 2.2);
  float fall = pow(1.0 - vH, 1.6);
  float start = smoothstep(0.0, 0.06, vH);
  gl_FragColor = vec4(uColor * uIntensity * edge * fall * start, 1.0);
}`;

/** Cone de luz volumétrico (aditivo), com ápice na origem apontando para −Y local. */
export const VolumeCone: React.FC<{
  radius: number;
  length: number;
  color: string;
  intensity: number;
}> = ({ radius, length, color, intensity }) => {
  const geometry = useMemo(() => {
    const g = new ConeGeometry(radius, length, 28, 1, true);
    g.translate(0, -length / 2, 0);
    return g;
  }, [radius, length]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uColor: { value: new Color(color) },
          uIntensity: { value: intensity },
          uHeight: { value: length },
        },
      }),
    [color, intensity, length],
  );
  if (intensity <= 0.001) return null;
  return <mesh geometry={geometry} material={material} renderOrder={10} />;
};

/** Holofote com alvo próprio. Aponta de `position` para `target` (mundo local do grupo pai). */
export const AimedSpot: React.FC<{
  position: [number, number, number];
  target: [number, number, number];
  color: string;
  intensity: number;
  angle: number;
  penumbra?: number;
  distance?: number;
  castShadow?: boolean;
  shadowBias?: number;
}> = ({
  position,
  target,
  color,
  intensity,
  angle,
  penumbra = 0.7,
  distance = 0,
  castShadow = false,
  shadowBias = -0.0005,
}) => {
  const targetObject = useMemo(() => new Object3D(), []);
  return (
    <>
      <primitive object={targetObject} position={target} />
      <spotLight
        position={position}
        target={targetObject}
        color={color}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        distance={distance}
        decay={2}
        castShadow={castShadow}
        shadow-mapSize={[LPV.render.shadowMapSize, LPV.render.shadowMapSize]}
        shadow-bias={shadowBias}
        shadow-normalBias={0.02}
      />
    </>
  );
};

/**
 * Luminária fluorescente de teto (1,2 m): carcaça, tubos, halo e luz real.
 * `level` 0..1 controla brilho (piscadas vêm de `flicker`).
 */
export const FluorescentFixture: React.FC<{
  position: [number, number, number];
  level: number;
  rotationY?: number;
  /** Emite luz real (custo); falso = só aparência. */
  emit?: boolean;
  castShadow?: boolean;
  intensity?: number;
  beam?: number;
  angle?: number;
  color?: string;
}> = ({
  position,
  level,
  rotationY = 0,
  emit = true,
  castShadow = false,
  intensity = 38,
  beam = 0,
  angle = 1.15,
  color = PAL.fluorescent,
}) => {
  const tubeColor = useMemo(
    () => new Color(PAL.fluorescentTube).multiplyScalar(0.15 + level * 2.2),
    [level],
  );
  return (
    <group position={position}>
      <group rotation={[0, rotationY, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[1.3, 0.07, 0.3]} />
          <meshStandardMaterial
            color={PAL.metalDark}
            roughness={0.6}
            metalness={0.3}
            flatShading
          />
        </mesh>
        {[-0.07, 0.07].map((z) => (
          <mesh
            key={z}
            position={[0, -0.005, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.018, 0.018, 1.18, 6]} />
            <meshBasicMaterial color={tubeColor} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Halo
        position={[0, -0.04, 0]}
        color={color}
        size={1.9}
        opacity={0.32 * level}
      />
      {emit ? (
        <AimedSpot
          position={[0, -0.05, 0]}
          target={[0, -4, 0]}
          color={color}
          intensity={intensity * level}
          angle={angle}
          penumbra={1}
          castShadow={castShadow}
        />
      ) : null}
      {beam > 0 ? (
        <VolumeCone
          radius={1.6}
          length={3.6}
          color={color}
          intensity={beam * level}
        />
      ) : null}
    </group>
  );
};

/** Lâmpada de emergência vermelha (pulso de alarme). `level` 0..1. */
export const EmergencyLight: React.FC<{
  position: [number, number, number];
  level: number;
  intensity?: number;
  distance?: number;
}> = ({ position, level, intensity = 6, distance = 14 }) => {
  const lens = useMemo(
    () => new Color(PAL.emergencyRed).multiplyScalar(0.12 + level * 2.5),
    [level],
  );
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.22, 0.12, 0.1]} />
        <meshStandardMaterial
          color={PAL.metalDark}
          roughness={0.7}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <boxGeometry args={[0.18, 0.08, 0.03]} />
        <meshBasicMaterial color={lens} toneMapped={false} />
      </mesh>
      <Halo
        position={[0, 0, 0.1]}
        color={PAL.emergencyRed}
        size={0.9}
        opacity={0.5 * level}
      />
      {level > 0.01 ? (
        <pointLight
          position={[0, -0.1, 0.25]}
          color={PAL.emergencyRed}
          intensity={intensity * level}
          distance={distance}
          decay={1.6}
        />
      ) : null}
    </group>
  );
};

/** Poeira em suspensão: pontos que flutuam devagar dentro de uma caixa. */
export const Dust: React.FC<{
  min: [number, number, number];
  max: [number, number, number];
  time: number;
  count?: number;
  opacity?: number;
  seed?: number;
}> = ({
  min,
  max,
  time,
  count = LPV.motion.dustCount,
  opacity = 0.5,
  seed = 1,
}) => {
  const base = useMemo(() => {
    const r = rng(seed);
    const arr = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      arr[i * 4] = r();
      arr[i * 4 + 1] = r();
      arr[i * 4 + 2] = r();
      arr[i * 4 + 3] = r() * Math.PI * 2;
    }
    return arr;
  }, [count, seed]);
  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(count * 3), 3),
    );
    return g;
  }, [count]);
  useLayoutEffect(() => {
    const pos = geometry.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < count; i++) {
      const ph = base[i * 4 + 3];
      const fx =
        (base[i * 4] + Math.sin(time * 0.13 + ph) * 0.03 + time * 0.004) % 1;
      const fy =
        (((base[i * 4 + 1] - time * 0.006 + Math.sin(time * 0.21 + ph) * 0.02) %
          1) +
          1) %
        1;
      const fz = (base[i * 4 + 2] + Math.cos(time * 0.11 + ph) * 0.03) % 1;
      pos.setXYZ(
        i,
        min[0] + fx * (max[0] - min[0]),
        min[1] + fy * (max[1] - min[1]),
        min[2] + fz * (max[2] - min[2]),
      );
    }
    pos.needsUpdate = true;
  }, [geometry, base, count, time, min, max]);
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#d9e6ea"
        size={0.007}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
};

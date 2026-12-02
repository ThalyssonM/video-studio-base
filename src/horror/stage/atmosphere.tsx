import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { rng, type Vec3 } from "../lib/anim";
import { beamGeometry, boxGeometry, cylGeometry, icoGeometry } from "../lib/geometry";
import { glowMat, stdMat } from "../lib/materials";
import { beamTexture, dustSprite } from "../lib/textures";

const C = HORROR.colors;
const L = HORROR.light;

/** Poeira suspensa no ar, iluminada pelos feixes. */
export const Dust: React.FC<{
  t: number;
  center: Vec3;
  size: Vec3;
  count?: number;
  color?: string;
  opacity?: number;
  seed?: number;
  /** Velocidade extra (ex.: poeira caindo após impacto). */
  fall?: number;
}> = ({ t, center, size, count = 260, color = C.dust, opacity = 0.32, seed = 7, fall = 0 }) => {
  const base = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => [r(), r(), r(), r() * 6.28, 0.3 + r()]);
  }, [count, seed]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  base.forEach(([x, y, z, ph, sp], i) => {
    const yy = (((y - t * (0.012 + fall) * sp) % 1) + 1) % 1;
    pos.setXYZ(
      i,
      center[0] + (x - 0.5) * size[0] + Math.sin(t * 0.3 * sp + ph) * 0.15,
      center[1] + (yy - 0.5) * size[1],
      center[2] + (z - 0.5) * size[2] + Math.cos(t * 0.25 * sp + ph) * 0.15,
    );
  });
  pos.needsUpdate = true;
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.028,
        map: dustSprite(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color,
        opacity,
        sizeAttenuation: true,
      }),
    [color, opacity],
  );
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

/** Feixe de luz volumétrica (cone aditivo). */
export const Beam: React.FC<{
  at: Vec3;
  length: number;
  rTop?: number;
  rBottom: number;
  color?: string;
  opacity?: number;
  rotation?: Vec3;
}> = ({ at, length, rTop = 0.08, rBottom, color = C.fluorescent, opacity = 0.06, rotation = [0, 0, 0] }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        alphaMap: beamTexture(),
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        fog: false,
      }),
    [color, opacity],
  );
  return <mesh position={at} rotation={rotation} geometry={beamGeometry(rTop, rBottom, length)} material={mat} />;
};

/** Luminária fluorescente de teto; `level` 0..1 (falhas). */
export const Fluorescent: React.FC<{
  at: Vec3;
  level: number;
  light?: boolean;
  shadow?: boolean;
  length?: number;
  color?: string;
  intensity?: number;
  range?: number;
  rotY?: number;
}> = ({ at, level, light = true, shadow = false, length = 1.3, color = C.fluorescent, intensity = L.fluorescent, range = L.fluorescentRange, rotY = 0 }) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <mesh geometry={boxGeometry(0.28, 0.07, length + 0.1)} material={stdMat(C.metalDark, { roughness: 0.6, metalness: 0.3 })} position={[0, 0.03, 0]} />
    <mesh geometry={boxGeometry(0.16, 0.025, length)} material={glowMat(color, 0.15 + level * 2.6)} position={[0, -0.02, 0]} />
    {light && level > 0.02 ? (
      <pointLight
        position={[0, -0.25, 0]}
        color={color}
        intensity={intensity * level}
        distance={range}
        decay={1.6}
        castShadow={shadow}
        shadow-mapSize={[L.shadowMapSize, L.shadowMapSize]}
        shadow-bias={-0.002}
      />
    ) : null}
  </group>
);

/** Giroflex de emergência vermelho; `level` 0..1. */
export const Beacon: React.FC<{ at: Vec3; t: number; level: number; light?: boolean; phase?: number; wallNormal?: Vec3 }> = ({
  at,
  t,
  level,
  light = true,
  phase = 0,
}) => {
  const spin = t * Math.PI * 2 * 0.9 + phase;
  const pulse = Math.pow(Math.max(0, Math.sin(spin)), 2) * 0.75 + 0.25;
  return (
    <group position={at}>
      <mesh geometry={cylGeometry(0.07, 0.08, 0.05, 8)} material={stdMat(C.metalDark)} />
      <mesh geometry={icoGeometry(0.075, 1)} position={[0, -0.05, 0]} scale={[1, 0.8, 1]} material={glowMat(C.emergency, 0.25 + level * pulse * 3)} />
      {light && level > 0.01 ? (
        <pointLight
          position={[Math.cos(spin) * 0.3, -0.3, Math.sin(spin) * 0.3]}
          color={C.emergency}
          intensity={L.emergency * level * pulse}
          distance={L.emergencyRange}
          decay={1.5}
        />
      ) : null}
    </group>
  );
};

/** Luz ambiente fria comum a todas as tomadas. */
export const AmbientCold: React.FC<{ k?: number; red?: number }> = ({ k = 1, red = 0 }) => (
  <>
    <ambientLight color={red > 0 ? C.emergencyDim : L.ambientCold} intensity={L.ambient * k * (1 + red * 2)} />
    <hemisphereLight args={[L.hemiSky, L.hemiGround, L.hemi * k * (1 - red * 0.7)]} />
  </>
);

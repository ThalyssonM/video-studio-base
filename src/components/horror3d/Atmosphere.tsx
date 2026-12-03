import { useMemo } from "react";
import * as THREE from "three";
import { smokeTexture, softSpot } from "./textures";
import { seeded, type Vec3 } from "./util";

/** Poeira em suspensão: partículas que derivam lentamente, iluminadas como pontos aditivos. */
export const Dust: React.FC<{
  frame: number;
  center: Vec3;
  size?: Vec3;
  count?: number;
  color?: string;
  opacity?: number;
  seed?: number;
  /** Velocidade extra para trás (corridas). */
  rush?: number;
}> = ({ frame, center, size = [4, 3, 10], count = 260, color = "#c8d4e0", opacity = 0.5, seed = 1, rush = 0 }) => {
  const base = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => [rnd(), rnd(), rnd(), rnd()]);
  }, [count, seed]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const t = frame / 30;
  const arr = new Float32Array(count * 3);
  base.forEach((b, i) => {
    const wrap = (v: number) => ((v % 1) + 1) % 1;
    arr[i * 3] = center[0] + (wrap(b[0] + Math.sin(t * 0.3 + b[3] * 9) * 0.02) - 0.5) * size[0];
    arr[i * 3 + 1] = center[1] + (wrap(b[1] - t * 0.01 * (0.5 + b[3])) - 0.5) * size[1];
    arr[i * 3 + 2] = center[2] + (wrap(b[2] + t * (0.004 + rush * 0.08)) - 0.5) * size[2];
  });
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.03,
        map: softSpot(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color,
        opacity,
        sizeAttenuation: true,
      }),
    [color, opacity],
  );
  return <points geometry={geo} material={mat} />;
};

/** Fumaça/névoa baixa: sprites grandes, translúcidos e lentos. */
export const Smoke: React.FC<{
  frame: number;
  center: Vec3;
  spread?: Vec3;
  count?: number;
  color?: string;
  opacity?: number;
  scale?: number;
  seed?: number;
}> = ({ frame, center, spread = [3, 0.6, 8], count = 10, color = "#8a96a6", opacity = 0.12, scale = 3, seed = 3 }) => {
  const items = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => ({
      p: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5],
      s: 0.6 + rnd() * 0.8,
      r: rnd() * Math.PI * 2,
      v: (rnd() - 0.5) * 0.4,
    }));
  }, [count, seed]);
  const tex = smokeTexture();
  const t = frame / 30;
  return (
    <group>
      {items.map((it, i) => (
        <sprite
          key={i}
          position={[
            center[0] + it.p[0] * spread[0] + Math.sin(t * 0.2 + i) * 0.3,
            center[1] + it.p[1] * spread[1],
            center[2] + it.p[2] * spread[2] + t * it.v * 0.3,
          ]}
          scale={[scale * it.s, scale * it.s, 1]}
        >
          <spriteMaterial map={tex} color={color} transparent opacity={opacity} depthWrite={false} rotation={it.r + t * it.v * 0.2} />
        </sprite>
      ))}
    </group>
  );
};

/** Feixe de luz volumétrico falso (cone aditivo). */
export const LightShaft: React.FC<{
  position: Vec3;
  rotation?: Vec3;
  length?: number;
  radius?: number;
  color?: string;
  opacity: number;
}> = ({ position, rotation = [0, 0, 0], length = 3, radius = 1, color = "#cfe0ff", opacity }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, -length / 2, 0]}>
      <coneGeometry args={[radius, length, 12, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/** Faíscas: rajada de pontos que caem a partir de `origin`, iniciada em `startFrame`. */
export const Sparks: React.FC<{ frame: number; startFrame: number; origin: Vec3; count?: number; seed?: number; color?: string; spread?: number }> = ({
  frame,
  startFrame,
  origin,
  count = 40,
  seed = 9,
  color = "#ffcf8a",
  spread = 1.5,
}) => {
  const base = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => [(rnd() - 0.5) * spread, rnd() * 1.2, (rnd() - 0.5) * spread, 0.5 + rnd() * 0.8]);
  }, [count, seed, spread]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({ size: 0.04, color, map: softSpot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    [color],
  );
  const t = (frame - startFrame) / 30;
  if (t < 0 || t > 1.4) return null;
  const arr = new Float32Array(count * 3);
  base.forEach((b, i) => {
    const tt = t * b[3];
    arr[i * 3] = origin[0] + b[0] * tt * 2;
    arr[i * 3 + 1] = origin[1] + b[1] * tt * 2 - 4.9 * tt * tt;
    arr[i * 3 + 2] = origin[2] + b[2] * tt * 2;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  mat.opacity = Math.max(0, 1 - t / 1.4);
  return <points geometry={geo} material={mat} />;
};

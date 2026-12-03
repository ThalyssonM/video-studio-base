import { useLayoutEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { beamTexture, glowTexture, smokeTexture } from "../core/textures";

/**
 * Efeitos atmosféricos determinísticos (dependem só do tempo):
 * poeira, bolhas, fumaça, faíscas, feixes de luz, giroflex e traçantes.
 */

type V3 = readonly [number, number, number];
const C = CINEMATIC.colors;

const usePoints = (count: number) =>
  useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3),
    );
    return g;
  }, [count]);

/**
 * Spot com alvo real na cena. O `target` padrão do three fica fora do grafo
 * (matriz nunca atualizada), então o spot apontaria sempre para a origem.
 * Posição e alvo estão no espaço do pai.
 */
export const Spot: React.FC<{
  position: V3;
  target: V3;
  color: string;
  intensity: number;
  distance?: number;
  angle?: number;
  penumbra?: number;
  castShadow?: boolean;
}> = ({
  position,
  target,
  color,
  intensity,
  distance = 0,
  angle = 0.6,
  penumbra = 0.6,
  castShadow = false,
}) => {
  const [obj] = useState(() => new THREE.Object3D());
  return (
    <>
      <primitive object={obj} position={target} />
      <spotLight
        position={position}
        target={obj}
        color={color}
        intensity={intensity}
        distance={distance}
        angle={angle}
        penumbra={penumbra}
        castShadow={castShadow}
      />
    </>
  );
};

/** Partículas de poeira suspensas, à deriva, numa caixa. */
export const Dust: React.FC<{
  time: number;
  center: V3;
  size: V3;
  count?: number;
  color?: string;
  pointSize?: number;
  opacity?: number;
  seed?: string;
  /** Velocidade vertical (m/s); negativa = cai (cinzas). */
  rise?: number;
}> = ({
  time,
  center,
  size,
  count = 220,
  color = C.dust,
  pointSize = 0.03,
  opacity = 0.5,
  seed = "dust",
  rise = 0.03,
}) => {
  const geo = usePoints(count);
  useLayoutEffect(() => {
    const a = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const rx = random(`${seed}-x-${i}`);
      const ry = random(`${seed}-y-${i}`);
      const rz = random(`${seed}-z-${i}`);
      const sp = 0.4 + random(`${seed}-s-${i}`);
      let y = ry + (time * rise * sp) / size[1];
      y -= Math.floor(y);
      a[i * 3] =
        center[0] + (rx - 0.5) * size[0] + Math.sin(time * 0.3 * sp + i) * 0.15;
      a[i * 3 + 1] = center[1] + (y - 0.5) * size[1];
      a[i * 3 + 2] =
        center[2] +
        (rz - 0.5) * size[2] +
        Math.cos(time * 0.25 * sp + i) * 0.15;
    }
    geo.attributes.position.needsUpdate = true;
  });
  return (
    <points geometry={geo}>
      <pointsMaterial
        color={color}
        size={pointSize}
        map={glowTexture()}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** Bolhas subindo no ácido (desaparecem acima de `surface`). */
export const Bubbles: React.FC<{
  time: number;
  center: V3;
  size: V3;
  surface: number;
  count?: number;
  intensity?: number;
}> = ({ time, center, size, surface, count = 160, intensity = 1 }) => {
  const geo = usePoints(count);
  useLayoutEffect(() => {
    const a = geo.attributes.position.array as Float32Array;
    const bottom = center[1] - size[1] / 2;
    const h = Math.max(0.1, surface - bottom);
    for (let i = 0; i < count; i++) {
      const sp = 0.5 + random(`bb-s-${i}`) * 1.2;
      let y = random(`bb-y-${i}`) + (time * sp) / h;
      y -= Math.floor(y);
      const on = random(`bb-on-${i}`) < intensity;
      a[i * 3] =
        center[0] +
        (random(`bb-x-${i}`) - 0.5) * size[0] +
        Math.sin(time * 3 + i) * 0.04;
      a[i * 3 + 1] = on ? bottom + y * h : -100;
      a[i * 3 + 2] = center[2] + (random(`bb-z-${i}`) - 0.5) * size[2];
    }
    geo.attributes.position.needsUpdate = true;
  });
  return (
    <points geometry={geo}>
      <pointsMaterial
        color={C.acid}
        size={0.09}
        map={glowTexture()}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
};

/** Nuvens de fumaça/vapor (sprites que sobem, giram e se expandem). */
export const Smoke: React.FC<{
  time: number;
  center: V3;
  spread: V3;
  count?: number;
  color?: string;
  opacity?: number;
  scale?: number;
  rise?: number;
  seed?: string;
}> = ({
  time,
  center,
  spread,
  count = 14,
  color = C.smokeLight,
  opacity = 0.25,
  scale = 3,
  rise = 0.25,
  seed = "smoke",
}) => {
  const tex = smokeTexture();
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const life = 6 + random(`${seed}-l-${i}`) * 4;
        const ph = ((time + random(`${seed}-o-${i}`) * life) % life) / life;
        const x =
          center[0] +
          (random(`${seed}-x-${i}`) - 0.5) * spread[0] +
          ph * 0.6 * (random(`${seed}-dx-${i}`) - 0.5);
        const y =
          center[1] +
          (random(`${seed}-y-${i}`) - 0.5) * spread[1] +
          ph * rise * life;
        const z = center[2] + (random(`${seed}-z-${i}`) - 0.5) * spread[2];
        const s =
          scale * (0.6 + ph * 0.9) * (0.7 + random(`${seed}-s-${i}`) * 0.6);
        const fade = Math.sin(ph * Math.PI);
        return (
          <sprite key={i} position={[x, y, z]} scale={[s, s, 1]}>
            <spriteMaterial
              map={tex}
              color={color}
              transparent
              opacity={opacity * fade}
              depthWrite={false}
              rotation={
                random(`${seed}-r-${i}`) * 6 + time * 0.05 * (i % 2 ? 1 : -1)
              }
            />
          </sprite>
        );
      })}
    </group>
  );
};

/** Explosão de faíscas em `at` (s), com gravidade. */
export const Sparks: React.FC<{
  time: number;
  at: number;
  origin: V3;
  /** Direção principal do jato. */
  dir?: V3;
  count?: number;
  speed?: number;
  seed?: string;
  color?: string;
  life?: number;
}> = ({
  time,
  at,
  origin,
  dir = [0, 0.5, 1],
  count = 40,
  speed = 5,
  seed = "spk",
  color = C.spark,
  life = 0.9,
}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 6), 3),
    );
    return g;
  }, [count]);
  const d = time - at;
  useLayoutEffect(() => {
    const a = geo.attributes.position.array as Float32Array;
    const base = new THREE.Vector3(...dir).normalize();
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        base.x + (random(`${seed}-vx-${i}`) - 0.5) * 1.6,
        base.y + (random(`${seed}-vy-${i}`) - 0.3) * 1.4,
        base.z + (random(`${seed}-vz-${i}`) - 0.5) * 1.6,
      )
        .normalize()
        .multiplyScalar(speed * (0.35 + random(`${seed}-sp-${i}`)));
      const li = life * (0.4 + random(`${seed}-li-${i}`) * 0.8);
      const dd = d >= 0 && d < li ? d : -1;
      const p = (tt: number) => [
        origin[0] + v.x * tt,
        origin[1] + v.y * tt - 4.9 * tt * tt,
        origin[2] + v.z * tt,
      ];
      const p1 = dd < 0 ? [0, -100, 0] : p(dd);
      const p0 = dd < 0 ? [0, -100, 0] : p(Math.max(0, dd - 0.035));
      a.set(p0, i * 6);
      a.set(p1, i * 6 + 3);
    }
    geo.attributes.position.needsUpdate = true;
  });
  if (d < 0 || d > life * 1.3) return null;
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={Math.max(0, 1 - d / (life * 1.3))}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
  );
};

/** Cone de luz volumétrica falsa (aditivo). Aponta para baixo por padrão. */
export const Beam: React.FC<{
  position: V3;
  length?: number;
  radius?: number;
  color?: string;
  opacity?: number;
  rotation?: V3;
}> = ({
  position,
  length = 4,
  radius = 1.2,
  color = C.fluorescent,
  opacity = 0.12,
  rotation = [0, 0, 0],
}) => (
  <group
    position={position as [number, number, number]}
    rotation={rotation as [number, number, number]}
  >
    <mesh position={[0, -length / 2, 0]}>
      <cylinderGeometry args={[0.06, radius, length, 16, 1, true]} />
      <meshBasicMaterial
        map={beamTexture()}
        color={color}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  </group>
);

/** Halo de luz (sprite aditivo). */
export const Glow: React.FC<{
  position: V3;
  color: string;
  size: number;
  opacity?: number;
}> = ({ position, color, size, opacity = 1 }) => (
  <sprite
    position={position as [number, number, number]}
    scale={[size, size, 1]}
  >
    <spriteMaterial
      map={glowTexture()}
      color={color}
      transparent
      opacity={opacity}
      blending={THREE.AdditiveBlending}
      depthWrite={false}
      toneMapped={false}
    />
  </sprite>
);

/** Giroflex vermelho: cúpula, halo e feixe girando (com luz real opcional). */
export const Beacon: React.FC<{
  time: number;
  position: V3;
  on: number;
  /** Inclinação da base (parede = gira em torno de Z). */
  wall?: boolean;
  light?: boolean;
  phase?: number;
}> = ({ time, position, on, wall = false, light = true, phase = 0 }) => {
  const ang =
    (time * CINEMATIC.motion.beaconTurnsPerSecond + phase) * Math.PI * 2;
  const pulse = 0.55 + 0.45 * Math.max(0, Math.cos(ang));
  return (
    <group
      position={position as [number, number, number]}
      rotation={wall ? [0, 0, -Math.PI / 2] : [0, 0, 0]}
    >
      <mesh>
        <cylinderGeometry args={[0.13, 0.15, 0.08, 10]} />
        <meshStandardMaterial color={C.metalDark} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <sphereGeometry
          args={[0.12, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]}
        />
        <meshBasicMaterial
          color={on > 0.05 ? C.emergency : C.emergencyDim}
          toneMapped={false}
        />
      </mesh>
      {on > 0.05 ? (
        <group>
          <Glow
            position={[0, -0.12, 0]}
            color={C.emergency}
            size={1.4 * pulse * on}
            opacity={0.9}
          />
          <group rotation={[0, ang, 0]}>
            <Beam
              position={[0, -0.12, 0]}
              rotation={[0, 0, Math.PI / 2 - 0.25]}
              length={3.5}
              radius={0.8}
              color={C.emergency}
              opacity={0.12 * on}
            />
            {light ? (
              <pointLight
                position={[0.6, -0.4, 0]}
                color={C.emergency}
                intensity={CINEMATIC.light.emergency * on * pulse}
                distance={14}
                decay={2}
              />
            ) : null}
          </group>
        </group>
      ) : null}
    </group>
  );
};

/** Traçantes de disparos: segmentos rápidos entre a arma e o alvo. */
export const Tracers: React.FC<{
  time: number;
  shots: readonly { at: number; from: V3; to: V3 }[];
}> = ({ time, shots }) => {
  const live = shots.filter((s) => time >= s.at && time < s.at + 0.09);
  return (
    <group>
      {live.map((s, i) => {
        const k = (time - s.at) / 0.09;
        const from = new THREE.Vector3(...s.from);
        const to = new THREE.Vector3(...s.to);
        const a = from.clone().lerp(to, Math.max(0, k - 0.35));
        const b = from.clone().lerp(to, Math.min(1, k + 0.25));
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const len = a.distanceTo(b);
        const q = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          b.clone().sub(a).normalize(),
        );
        return (
          <mesh key={i} position={mid} quaternion={q}>
            <cylinderGeometry args={[0.012, 0.012, len, 4]} />
            <meshBasicMaterial
              color={C.muzzle}
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

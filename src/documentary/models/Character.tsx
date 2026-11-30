import React from "react";
import type { Vec3 } from "../lib/anim";
import { clamp, lerp } from "../lib/anim";

/**
 * Personagem low-poly articulado (quadril, coluna, cabeça, ombros, cotovelos,
 * quadris e joelhos). O corpo olha para +Z. A animação é feita por "poses"
 * (ângulos das articulações), combináveis com blendPose().
 */

export type Pose = {
  spine: number; // inclinação para frente (+) / trás (-)
  spineTwist: number;
  spineSide: number;
  headX: number; // olhar para baixo (+) / cima (-)
  headY: number; // virar a cabeça
  lShoulder: [number, number]; // [x (frente -), z (abrir +)]
  rShoulder: [number, number]; // [x (frente -), z (abrir -)]
  lElbow: number; // dobra (negativo)
  rElbow: number;
  lHip: number; // perna à frente (-)
  rHip: number;
  lKnee: number; // dobra (+)
  rKnee: number;
  bob: number; // deslocamento vertical do quadril
  hipsY: number; // altura base do quadril (sentado < 0)
};

export const BASE_POSE: Pose = {
  spine: 0,
  spineTwist: 0,
  spineSide: 0,
  headX: 0,
  headY: 0,
  lShoulder: [0, 0.08],
  rShoulder: [0, -0.08],
  lElbow: -0.12,
  rElbow: -0.12,
  lHip: 0,
  rHip: 0,
  lKnee: 0,
  rKnee: 0,
  bob: 0,
  hipsY: 0,
};

export const blendPose = (a: Pose, b: Pose, t: number): Pose => {
  const k = clamp(t);
  const n = (x: number, y: number) => lerp(x, y, k);
  return {
    spine: n(a.spine, b.spine),
    spineTwist: n(a.spineTwist, b.spineTwist),
    spineSide: n(a.spineSide, b.spineSide),
    headX: n(a.headX, b.headX),
    headY: n(a.headY, b.headY),
    lShoulder: [n(a.lShoulder[0], b.lShoulder[0]), n(a.lShoulder[1], b.lShoulder[1])],
    rShoulder: [n(a.rShoulder[0], b.rShoulder[0]), n(a.rShoulder[1], b.rShoulder[1])],
    lElbow: n(a.lElbow, b.lElbow),
    rElbow: n(a.rElbow, b.rElbow),
    lHip: n(a.lHip, b.lHip),
    rHip: n(a.rHip, b.rHip),
    lKnee: n(a.lKnee, b.lKnee),
    rKnee: n(a.rKnee, b.rKnee),
    bob: n(a.bob, b.bob),
    hipsY: n(a.hipsY, b.hipsY),
  };
};

/** Sobrepõe só alguns campos de uma pose (ex.: braços apontando enquanto anda). */
export const withPose = (p: Pose, over: Partial<Pose>, t = 1): Pose =>
  blendPose(p, { ...p, ...over }, t);

// ---------- biblioteca de poses ----------

export const idlePose = (t: number, seed = 0): Pose => {
  const b = Math.sin(t * 0.09 + seed) * 0.5 + 0.5;
  return {
    ...BASE_POSE,
    spine: 0.02 + b * 0.02,
    headY: Math.sin(t * 0.021 + seed * 2) * 0.15,
    headX: Math.sin(t * 0.017 + seed) * 0.05,
    lShoulder: [0.02 * b, 0.1],
    rShoulder: [-0.02 * b, -0.1],
    bob: b * 0.01,
  };
};

/** Caminhada. phase em metros percorridos; intensity 0..1 (parado → andando). */
export const walkPose = (dist: number, intensity: number, run = 0): Pose => {
  const stride = lerp(1.35, 2.2, run);
  const ph = (dist / stride) * Math.PI * 2;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const amp = lerp(0.5, 0.85, run) * intensity;
  const knee = (x: number) => Math.max(0, x);
  return {
    ...BASE_POSE,
    spine: lerp(0.04, 0.28, run) * intensity,
    spineTwist: s * 0.12 * intensity,
    headX: -0.04 * intensity,
    lShoulder: [s * amp * 0.9, 0.12],
    rShoulder: [-s * amp * 0.9, -0.12],
    lElbow: -0.25 - lerp(0.1, 1.2, run) * intensity - Math.max(0, -s) * 0.3 * intensity,
    rElbow: -0.25 - lerp(0.1, 1.2, run) * intensity - Math.max(0, s) * 0.3 * intensity,
    lHip: -s * amp,
    rHip: s * amp,
    lKnee: knee(-c) * lerp(0.7, 1.4, run) * intensity + 0.05,
    rKnee: knee(c) * lerp(0.7, 1.4, run) * intensity + 0.05,
    bob: Math.abs(c) * lerp(0.04, 0.09, run) * intensity,
  };
};

/** Remando sentado (fase em frames). */
export const rowPose = (t: number, speed = 0.16): Pose => {
  const ph = t * speed;
  const s = Math.sin(ph);
  return {
    ...BASE_POSE,
    hipsY: -0.5,
    spine: 0.2 + s * 0.35,
    headX: -0.15 - s * 0.2,
    lShoulder: [-1.2 - s * 0.35, 0.18],
    rShoulder: [-1.2 - s * 0.35, -0.18],
    lElbow: -0.3 - (1 - s) * 0.55,
    rElbow: -0.3 - (1 - s) * 0.55,
    lHip: -1.45,
    rHip: -1.45,
    lKnee: 1.35,
    rKnee: 1.35,
  };
};

export const sitPose = (t: number): Pose => ({
  ...idlePose(t),
  hipsY: -0.5,
  lHip: -1.5,
  rHip: -1.5,
  lKnee: 1.5,
  rKnee: 1.5,
  lShoulder: [-0.4, 0.15],
  rShoulder: [-0.4, -0.15],
  lElbow: -0.8,
  rElbow: -0.8,
});

/** Braço direito apontando à frente e para cima. */
export const pointArm: Partial<Pose> = {
  rShoulder: [-1.75, -0.15],
  rElbow: -0.05,
};

/** Segurar lanterna erguida (braço direito). */
export const lanternArm: Partial<Pose> = {
  rShoulder: [-1.35, -0.1],
  rElbow: -0.55,
};

/** Acenar (frame t). */
export const waveArm = (t: number): Partial<Pose> => ({
  rShoulder: [-0.4, -2.3],
  rElbow: -0.5 + Math.sin(t * 0.45) * 0.45,
});

/** Mãos na cabeça (alarme). */
export const alarmPose = (t: number): Partial<Pose> => ({
  lShoulder: [-2.1, 0.9],
  rShoulder: [-2.1, -0.9],
  lElbow: -1.9,
  rElbow: -1.9,
  spine: -0.05,
  headX: -0.1 + Math.sin(t * 0.3) * 0.05,
});

/** Empurrando (rolar barril). */
export const pushPose = (dist: number): Pose => ({
  ...walkPose(dist, 0.8),
  spine: 0.55,
  headX: -0.35,
  lShoulder: [-1.25, 0.2],
  rShoulder: [-1.25, -0.2],
  lElbow: -0.25,
  rElbow: -0.25,
});

/** Puxando corda (fase em frames). */
export const pullRopePose = (t: number): Pose => {
  const s = Math.sin(t * 0.18);
  return {
    ...BASE_POSE,
    spine: -0.1 + s * 0.15,
    headX: -0.35,
    lShoulder: [-2.2 + s * 0.6, 0.05],
    rShoulder: [-2.0 + s * 0.6, -0.05],
    lElbow: -0.5 - s * 0.3,
    rElbow: -0.5 - s * 0.3,
    lHip: -0.25,
    rHip: 0.2,
    lKnee: 0.25,
    rKnee: 0.1,
  };
};

/** Escalando (fase em frames). */
export const climbPose = (t: number): Pose => {
  const s = Math.sin(t * 0.22);
  return {
    ...BASE_POSE,
    spine: 0.1,
    headX: -0.4,
    lShoulder: [-2.6 + s * 0.5, 0.25],
    rShoulder: [-2.6 - s * 0.5, -0.25],
    lElbow: -0.6 - Math.max(0, s) * 0.7,
    rElbow: -0.6 - Math.max(0, -s) * 0.7,
    lHip: -0.9 - s * 0.5,
    rHip: -0.9 + s * 0.5,
    lKnee: 1.1 + s * 0.4,
    rKnee: 1.1 - s * 0.4,
  };
};

/** Agachado olhando algo no chão/caixa. */
export const crouchPose = (t: number): Pose => ({
  ...BASE_POSE,
  hipsY: -0.38,
  spine: 0.55,
  headX: 0.35 + Math.sin(t * 0.05) * 0.05,
  lHip: -1.4,
  rHip: -0.6,
  lKnee: 1.9,
  rKnee: 1.8,
  lShoulder: [-0.9, 0.2],
  rShoulder: [-1.1, -0.2],
  lElbow: -0.6,
  rElbow: -0.4,
});

// ---------- aparência ----------

export type Look = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  coat?: string;
  hat?: "cap" | "captain" | "bonnet" | "none";
  hatColor?: string;
  beard?: boolean;
  dress?: string;
  scale?: number;
  /** Proporção infantil: cabeça maior. */
  child?: boolean;
};

type Props = {
  position: Vec3;
  heading?: number;
  pose: Pose;
  look: Look;
  /** Objeto na mão direita. */
  holding?: "lantern" | "rod" | "none";
  lanternOn?: boolean;
  castShadow?: boolean;
};

const Mat: React.FC<{ color: string; emissive?: string; ei?: number }> = ({
  color,
  emissive,
  ei,
}) => (
  <meshStandardMaterial
    color={color}
    flatShading
    roughness={0.85}
    metalness={0}
    emissive={emissive ?? "#000000"}
    emissiveIntensity={ei ?? 0}
  />
);

const Limb: React.FC<{
  len: number;
  r0: number;
  r1: number;
  color: string;
  sides?: number;
}> = ({ len, r0, r1, color, sides = 6 }) => (
  <mesh position={[0, -len / 2, 0]} castShadow>
    <cylinderGeometry args={[r0, r1, len, sides]} />
    <Mat color={color} />
  </mesh>
);

export const Character: React.FC<Props> = ({
  position,
  heading = 0,
  pose,
  look,
  holding = "none",
  lanternOn = true,
}) => {
  const s = look.scale ?? 1;
  const child = look.child ?? false;
  const headR = child ? 0.17 : 0.13;
  const upperLeg = child ? 0.36 : 0.45;
  const lowerLeg = child ? 0.34 : 0.45;
  const torsoH = child ? 0.42 : 0.56;
  const hipH = upperLeg + lowerLeg + 0.06;
  const upperArm = child ? 0.24 : 0.3;
  const foreArm = child ? 0.22 : 0.28;
  const shoulderW = child ? 0.17 : 0.21;
  const coat = look.coat ?? look.shirt;
  const legColor = look.dress ? look.skin : look.pants;

  const arm = (side: 1 | -1) => {
    const sh = side === 1 ? pose.lShoulder : pose.rShoulder;
    const el = side === 1 ? pose.lElbow : pose.rElbow;
    return (
      <group position={[side * shoulderW, torsoH - 0.05, 0]} rotation={[sh[0], 0, sh[1]]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.065, 0]} />
          <Mat color={coat} />
        </mesh>
        <Limb len={upperArm} r0={0.06} r1={0.05} color={coat} />
        <group position={[0, -upperArm, 0]} rotation={[el, 0, 0]}>
          <Limb len={foreArm} r0={0.05} r1={0.042} color={coat} />
          <mesh position={[0, -foreArm - 0.04, 0]} castShadow>
            <icosahedronGeometry args={[0.048, 0]} />
            <Mat color={look.skin} />
          </mesh>
          {side === -1 && holding === "lantern" ? (
            <group position={[0, -foreArm - 0.12, 0.02]} rotation={[-el - sh[0], 0, 0]}>
              <mesh position={[0, 0.05, 0]}>
                <torusGeometry args={[0.05, 0.008, 4, 8]} />
                <Mat color="#2a2622" />
              </mesh>
              <mesh position={[0, -0.12, 0]}>
                <cylinderGeometry args={[0.07, 0.08, 0.2, 6]} />
                <Mat color="#ffcf8a" emissive="#ffb050" ei={lanternOn ? 2.2 : 0} />
              </mesh>
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.04, 6]} />
                <Mat color="#2a2622" />
              </mesh>
              {lanternOn ? (
                <pointLight
                  position={[0, -0.1, 0.05]}
                  color="#ffb25e"
                  intensity={9}
                  distance={9}
                  decay={1.6}
                />
              ) : null}
            </group>
          ) : null}
          {side === -1 && holding === "rod" ? (
            <mesh position={[0, -foreArm - 0.05, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 1.1, 5]} />
              <Mat color="#3e3a35" />
            </mesh>
          ) : null}
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const hip = side === 1 ? pose.lHip : pose.rHip;
    const knee = side === 1 ? pose.lKnee : pose.rKnee;
    return (
      <group position={[side * 0.1, 0, 0]} rotation={[hip, 0, 0]}>
        <Limb len={upperLeg} r0={0.085} r1={0.065} color={legColor} />
        <group position={[0, -upperLeg, 0]} rotation={[knee, 0, 0]}>
          <Limb len={lowerLeg} r0={0.062} r1={0.05} color={legColor} />
          <mesh position={[0, -lowerLeg - 0.03, 0.05]} castShadow>
            <boxGeometry args={[0.1, 0.07, 0.24]} />
            <Mat color="#1d1915" />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group position={position} rotation={[0, heading, 0]} scale={s}>
      <group position={[0, hipH + pose.bob + pose.hipsY, 0]}>
        {leg(1)}
        {leg(-1)}
        {/* quadril */}
        <mesh castShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.15, 0.14, 0.16, 6]} />
          <Mat color={look.dress ?? look.pants} />
        </mesh>
        {look.dress ? (
          <mesh castShadow position={[0, -0.28, 0]}>
            <cylinderGeometry args={[0.16, child ? 0.3 : 0.38, child ? 0.5 : 0.7, 7]} />
            <Mat color={look.dress} />
          </mesh>
        ) : null}
        <group rotation={[pose.spine, pose.spineTwist, pose.spineSide]}>
          {/* tronco */}
          <mesh castShadow position={[0, torsoH / 2, 0]}>
            <cylinderGeometry args={[shoulderW + 0.03, 0.15, torsoH, 6]} />
            <Mat color={look.dress ?? coat} />
          </mesh>
          {look.coat && !look.dress ? (
            <mesh castShadow position={[0, torsoH * 0.55, 0.07]}>
              <boxGeometry args={[0.1, torsoH * 0.7, 0.2]} />
              <Mat color={look.shirt} />
            </mesh>
          ) : null}
          {arm(1)}
          {arm(-1)}
          {/* cabeça */}
          <group position={[0, torsoH + 0.05, 0]} rotation={[pose.headX, pose.headY, 0]}>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.05, 0.06, 0.08, 5]} />
              <Mat color={look.skin} />
            </mesh>
            <mesh castShadow position={[0, headR + 0.04, 0]}>
              <icosahedronGeometry args={[headR, 1]} />
              <Mat color={look.skin} />
            </mesh>
            {/* nariz e olhos */}
            <mesh position={[0, headR + 0.03, headR * 0.95]}>
              <coneGeometry args={[0.025, 0.06, 4]} />
              <Mat color={look.skin} />
            </mesh>
            {[-1, 1].map((e) => (
              <mesh key={e} position={[e * headR * 0.38, headR + 0.07, headR * 0.86]}>
                <boxGeometry args={[0.03, 0.022, 0.02]} />
                <Mat color="#1a1310" />
              </mesh>
            ))}
            {/* cabelo */}
            <mesh castShadow position={[0, headR + 0.08, -0.02]} scale={[1.05, 0.8, 1.05]}>
              <icosahedronGeometry args={[headR, 0]} />
              <Mat color={look.hair} />
            </mesh>
            {look.dress && !child ? (
              <mesh position={[0, headR + 0.02, -headR * 0.9]}>
                <icosahedronGeometry args={[0.08, 0]} />
                <Mat color={look.hair} />
              </mesh>
            ) : null}
            {look.beard ? (
              <mesh position={[0, headR - 0.04, headR * 0.6]}>
                <boxGeometry args={[headR * 1.5, 0.12, 0.12]} />
                <Mat color={look.hair} />
              </mesh>
            ) : null}
            {look.hat === "cap" ? (
              <mesh castShadow position={[0, headR * 2 + 0.02, 0]}>
                <cylinderGeometry args={[headR * 0.95, headR * 1.05, 0.09, 7]} />
                <Mat color={look.hatColor ?? "#2a2724"} />
              </mesh>
            ) : null}
            {look.hat === "captain" ? (
              <group position={[0, headR * 2 + 0.02, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[headR * 1.05, headR * 1.05, 0.12, 8]} />
                  <Mat color={look.hatColor ?? "#1b1f29"} />
                </mesh>
                <mesh position={[0, -0.05, 0.09]} rotation={[0.3, 0, 0]}>
                  <boxGeometry args={[headR * 1.6, 0.02, 0.12]} />
                  <Mat color="#111111" />
                </mesh>
              </group>
            ) : null}
            {look.hat === "bonnet" ? (
              <mesh castShadow position={[0, headR + 0.08, -0.03]} scale={[1.15, 1, 1.15]}>
                <icosahedronGeometry args={[headR * 1.08, 0]} />
                <Mat color={look.hatColor ?? "#e7dcc5"} />
              </mesh>
            ) : null}
          </group>
        </group>
      </group>
    </group>
  );
};

/** Helper: escolhe pose de caminhada/parado a partir da velocidade (m/frame). */
export const locomotion = (
  dist: number,
  speed: number,
  t: number,
  seed = 0,
  run = 0,
): Pose => {
  const k = clamp(speed / (run > 0.5 ? 0.12 : 0.045));
  return blendPose(idlePose(t, seed), walkPose(dist, 1, run), k);
};

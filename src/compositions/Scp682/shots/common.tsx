import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { CINEMATIC } from "../../../config/theme";
import type { Vec3 } from "../../../cinematic/core/anim";
import cues from "../cues.json";

/** Eventos sincronizados com a narração (segundos, relógio global). */
export const E = cues.events;

export type ShotProps = { start: number };

/** Converte um ponto do espaço local da criatura para o mundo. */
export const toWorld = (local: Vec3, pos: Vec3, rotY: number): Vec3 => {
  const v = new THREE.Vector3(...local).applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    rotY,
  );
  return [v.x + pos[0], v.y + pos[1], v.z + pos[2]];
};

/** Pose do SCP-682 deitado no fundo do tanque. */
export const TANK = { pos: [0.3, 0, -0.2] as Vec3, rotY: 1.32 };

/** Comporta de emergência do corredor de fuga (z). */
export const BLAST_DOOR_Z = -8;

const C = CINEMATIC.colors;

/** Predefinições de ambiente (fundo + neblina). */
export const ENV = {
  underwater: {
    background: C.underwater,
    fog: C.fogUnderwater,
    fogNear: 0.2,
    fogFar: 10.5,
    exposure: 1.15,
  },
  chamber: {
    background: C.void,
    fog: C.fogChamber,
    fogNear: 6,
    fogFar: 42,
    exposure: 1.05,
  },
  chamberAlarm: {
    background: C.void,
    fog: C.fogChamberAlarm,
    fogNear: 5,
    fogFar: 36,
    exposure: 1.1,
  },
  corridor: {
    background: C.void,
    fog: C.fog,
    fogNear: 4,
    fogFar: 32,
    exposure: 1.05,
  },
  corridorAlarm: {
    background: C.void,
    fog: C.fogAlarm,
    fogNear: 3,
    fogFar: 26,
    exposure: 1.15,
  },
  office: {
    background: C.void,
    fog: C.fogOffice,
    fogNear: 3,
    fogFar: 14,
    exposure: 1.1,
  },
} as const;

/** Grade de cor por cena (CSS sobre o canvas). */
export const Grade: React.FC<{
  children: React.ReactNode;
  tint?: string;
  contrast?: number;
  saturate?: number;
  brightness?: number;
}> = ({
  children,
  tint,
  contrast = CINEMATIC.grade.contrast,
  saturate = CINEMATIC.grade.saturation,
  brightness = 1,
}) => (
  <AbsoluteFill style={{ background: C.void }}>
    <AbsoluteFill
      style={{
        filter: `contrast(${contrast}) saturate(${saturate}) brightness(${brightness})`,
      }}
    >
      {children}
    </AbsoluteFill>
    {tint ? (
      <AbsoluteFill
        style={{
          background: tint,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
    ) : null}
  </AbsoluteFill>
);

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const sm = (T: number, a: number, b: number) => {
  const x = clamp((T - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

/** Nível do ácido ao longo do relato (y). */
export const acidLevel = (T: number, full: number, low: number): number => {
  if (T < E.refill[0])
    return full + (low - full) * sm(T, E.drainStart, E.acidLowAt);
  return low + (3.4 - low) * sm(T, E.refill[0], E.refill[1] + 6);
};

/** Alarme geral (0..1): dispara em E.alarm e segue até a resposta chegar. */
export const alarmLevel = (T: number): number =>
  sm(T, E.alarm, E.alarm + 0.2) * (1 - sm(T, 100.0, 100.4));

const TURN_YAW = 0.3;
const TURN_Z = 0.1;
const LUNGE_YAW = 0.3;
const LUNGE_Z = 1.6;
/** Fração do bote em que o focinho encosta no vidro. */
const LUNGE_CONTACT = 0.1;
const LUNGE_THROUGH = 0.3;

const lungeAt = (T: number): number => {
  if (T <= E.lunge) return 0;
  if (T < E.glassBreak) {
    const x = (T - E.lunge) / (E.glassBreak - E.lunge);
    return LUNGE_CONTACT * x * x * x;
  }
  const x = Math.min(1, (T - E.glassBreak) / LUNGE_THROUGH);
  return LUNGE_CONTACT + (1 - LUNGE_CONTACT) * (1 - Math.pow(1 - x, 3));
};

/** Estado contínuo do SCP-682 dentro do tanque (27,8–54,2 s). */
export const tankCreature = (T: number) => {
  const rise = sm(T, E.headRise, E.headRise + 1.0);
  const turn = sm(T, E.bodyShift - 0.3, E.headRise + 0.8);
  // bote: acelera até o focinho tocar o vidro exatamente em E.glassBreak e
  // atravessa depois que ele estoura (conferido com creatureLandmarks)
  const lunge = lungeAt(T);
  // vira na diagonal sem encostar no vidro nem na parede do fundo
  const rotY = TANK.rotY - turn * TURN_YAW - lunge * LUNGE_YAW;
  const pos: Vec3 = [
    TANK.pos[0] - turn * 0.3,
    0,
    TANK.pos[2] + turn * TURN_Z + lunge * LUNGE_Z,
  ];
  const jaw =
    sm(T, E.jawOpen, E.jawOpen + 0.22) * (1 - sm(T, 49.7, 50.4) * 0.8) +
    sm(T, E.lunge - 0.2, E.lunge) * 0.6;
  return {
    time: T,
    pos,
    rotY,
    crouch:
      1 -
      sm(T, E.bodyShift - 0.2, E.bodyShift + 0.8) * 0.15 -
      rise * 0.45 -
      lunge * 0.15,
    headLift: rise * (1 - sm(T, 50.0, 51.5) * 0.45) - lunge * 0.2,
    headPitch: -rise * 0.4 * (1 - sm(T, 49.8, 50.8)) + lunge * 0.15,
    headYaw: -turn * 0.55,
    jaw,
    tailSwing: 0.12 + turn * 0.5 + rise * 0.3,
    twitch:
      Math.max(0, 1 - Math.abs(T - E.clawScrapes[0]) / 0.45) +
      Math.max(0, 1 - Math.abs(T - E.clawScrapes[1]) / 0.45),
    wounds:
      0.25 +
      sm(T, E.drainStart, E.acidLowAt) * 0.55 -
      sm(T, E.regenStart - 1.5, E.regenEnd) * 0.75,
    dripping: sm(T, E.headRise, E.headRise + 0.4) * (1 - sm(T, 52.5, 54) * 0.6),
    eyeGlow:
      0.45 +
      sm(T, E.alarm, E.alarm + 2) * 0.5 +
      rise * 0.5 +
      pulse01(T, E.jawOpen, 0.6) * 0.8,
    wet: true,
  };
};

const pulse01 = (T: number, at: number, d: number) =>
  T < at ? 0 : Math.exp(-(T - at) / d);

import { MASCOT } from "../../config/mascot";
import {
  blendPose,
  NEUTRAL_POSE,
  type MascotExpression,
  type MascotPose,
  type PoseDelta,
} from "./pose";

/**
 * Catálogo de ações do mascote (docs/MASCOTE.md). Tempos em segundos.
 * Cada ação é curta, parte do `idle` e volta para ele; só há movimento de
 * corpo rígido (sem deformar o personagem).
 */
export type MascotAction =
  | "idle"
  | "point"
  | "hop"
  | "tilt"
  | "surprised"
  | "wave"
  | "cheer"
  | "watch"
  | "encourage"
  | "peek";

/** Para onde a ação se dirige, do ponto de vista do espectador. */
export type MascotDirection = "up-left" | "up-right" | "left" | "right";

export type MascotCue = {
  action: MascotAction;
  /** Início, em segundos. */
  at: number;
  /** Duração; padrão = DEFAULT_DURATION da ação. */
  duration?: number;
  direction?: MascotDirection;
};

export const DEFAULT_DURATION: Record<MascotAction, number> = {
  idle: 0,
  point: 1.4,
  hop: 0.8,
  tilt: 1.1,
  surprised: 1.1,
  wave: 1.4,
  cheer: 1.1,
  watch: 3,
  encourage: 0.9,
  peek: 1.3,
};

export const MASCOT_ACTIONS: MascotAction[] = [
  "idle",
  "point",
  "hop",
  "tilt",
  "surprised",
  "wave",
  "cheer",
  "watch",
  "encourage",
  "peek",
];

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** Entrada e saída suaves da ação (peso 0..1). */
const envelope = (t: number, duration: number, inS = 0.22, outS = 0.28) =>
  Math.min(smooth(t / inS), smooth((duration - t) / outS));

/** Arco de salto: altura 0..1 ao longo de `p` (0..1). */
const arc = (p: number) => (p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0);

/** Lado do espectador: -1 esquerda, +1 direita. */
const sideOf = (d: MascotDirection = "up-left") =>
  d === "up-left" || d === "left" ? -1 : 1;

/**
 * Respiração, balanço e borla (movimento contínuo). Só translações e
 * rotações pequenas: o cubo nunca muda de forma.
 */
export const idlePose = (t: number): MascotPose => {
  const rest = MASCOT.arm.restRaise;
  return {
    ...NEUTRAL_POSE,
    y: 0.008 * Math.sin((TAU * t) / 3),
    yaw: 3 * Math.sin((TAU * t) / 7),
    bodyRoll: 1.2 * Math.sin((TAU * t) / 5.3),
    armR: { raise: rest + 3 * Math.sin((TAU * t) / 3 + 1), swing: 2, twist: 0 },
    armL: { raise: rest + 3 * Math.sin((TAU * t) / 3 + 2), swing: 2, twist: 0 },
    tassel: 4 * Math.sin((TAU * t) / 2.6),
  };
};

/** Piscada natural ~a cada 3,7 s (apenas com a expressão padrão). */
export const isBlinking = (t: number) => {
  const phase = (t + 1.2) % 3.7;
  return phase < 0.12;
};

type ActionResult = { delta: PoseDelta; expression?: MascotExpression };

/** Pose-alvo de uma ação no instante local `t` (0..duration). */
const actionTarget = (
  action: MascotAction,
  t: number,
  duration: number,
  direction?: MascotDirection,
): ActionResult => {
  const rest = MASCOT.arm.restRaise;
  const side = sideOf(direction);
  // O braço do lado do espectador: esquerda = braço direito do personagem (R).
  const near = side < 0 ? "armR" : "armL";
  const far = side < 0 ? "armL" : "armR";
  const up = direction === "left" || direction === "right" ? 0 : 1;

  switch (action) {
    case "idle":
      return { delta: {} };

    case "point": {
      // Gira para o alvo e aponta; dois "toques" de ênfase.
      const tap = 6 * Math.sin((TAU * t) / 0.45) * Math.max(0, 1 - t / 1.1);
      return {
        delta: {
          yaw: side * 12,
          bodyRoll: -side * 3,
          [near]: { raise: 100 + 45 * up + tap, swing: 18, twist: 0 },
          [far]: { raise: rest + 4, swing: 0, twist: 0 },
        },
      };
    }

    case "hop": {
      // Dois pulinhos, o segundo menor.
      const h = t < 0.42 ? 0.2 * arc(t / 0.42) : 0.08 * arc((t - 0.42) / 0.3);
      const air = h / 0.2;
      return {
        delta: {
          y: h,
          armR: { raise: rest + 40 * air, swing: 10, twist: 0 },
          armL: { raise: rest + 40 * air, swing: 10, twist: 0 },
          legR: { swing: -8 * air },
          legL: { swing: -8 * air },
          tassel: -18 * air,
        },
      };
    }

    case "tilt":
      // Curiosidade: inclina a cabeça-corpo para o lado.
      return {
        delta: {
          bodyRoll: -side * 11,
          yaw: side * 6,
          [far]: { raise: rest + 10, swing: 6, twist: 0 },
          tassel: side * 10,
        },
      };

    case "surprised": {
      // Pequeno recuo, braços se abrem, olhos `o o`.
      const jolt = 0.04 * arc(clamp01(t / 0.25));
      return {
        delta: {
          y: jolt,
          z: -0.08,
          bodyPitch: -7,
          armR: { raise: 48, swing: 12, twist: 0 },
          armL: { raise: 48, swing: 12, twist: 0 },
          tassel: -12,
        },
        expression: "surprised",
      };
    }

    case "wave": {
      // Aceno como na referência.
      const swingArm = 14 * Math.sin((TAU * t) / 0.55);
      return {
        delta: {
          yaw: side * 6,
          bodyRoll: side * 3,
          [near]: { raise: 124 + swingArm, swing: 30, twist: -12 },
        },
      };
    }

    case "cheer": {
      // Comemoração discreta: braços para cima e um pulinho baixo.
      const pump = 8 * Math.sin((TAU * t) / 0.5);
      return {
        delta: {
          y: 0.06 * arc(clamp01((t - 0.1) / 0.4)),
          armR: { raise: 150 + pump, swing: 10, twist: 0 },
          armL: { raise: 150 - pump, swing: 10, twist: 0 },
          tassel: 12 * Math.sin((TAU * t) / 0.5),
        },
      };
    }

    case "watch": {
      // Senta e observa a demonstração, olhos `• •`.
      const legLift = 82;
      return {
        delta: {
          y: -(MASCOT.cube.bottom - MASCOT.leg.depth / 2),
          yaw: side * 14,
          bodyPitch: -6 * up,
          legR: { swing: legLift },
          legL: { swing: legLift },
          armR: { raise: 10, swing: 32, twist: 0 },
          armL: { raise: 10, swing: 32, twist: 0 },
        },
        expression: "attentive",
      };
    }

    case "encourage": {
      // "Vamos lá": acena com a cabeça e ergue o braço.
      const nod = 8 * Math.pow(Math.sin((TAU * t) / 0.45), 2);
      return {
        delta: {
          bodyPitch: nod,
          [near]: {
            raise: 62 + 10 * Math.sin((TAU * t) / 0.45),
            swing: 45,
            twist: 0,
          },
        },
      };
    }

    case "peek":
      // Espia de lado, inclinado, com um braço à frente.
      return {
        delta: {
          x: side * 0.16,
          bodyRoll: -side * 16,
          yaw: side * 10,
          [near]: { raise: 70, swing: 30, twist: 0 },
          tassel: side * 16,
        },
      };
  }
};

/** Pose e expressão de uma ação isolada, no instante local `t`. */
export const actionPose = (
  action: MascotAction,
  t: number,
  globalT: number,
  options: { duration?: number; direction?: MascotDirection } = {},
): { pose: MascotPose; expression: MascotExpression } => {
  const duration = options.duration ?? DEFAULT_DURATION[action];
  const base = idlePose(globalT);
  const blink: MascotExpression = isBlinking(globalT) ? "blink" : "default";
  if (action === "idle") return { pose: base, expression: blink };

  const inS = action === "watch" ? 0.4 : 0.22;
  const w = t < 0 || t > duration ? 0 : envelope(t, duration, inS);
  const { delta, expression } = actionTarget(
    action,
    clamp01(t / duration) * duration,
    duration,
    options.direction,
  );
  return {
    pose: blendPose(base, delta, w),
    expression: expression && w > 0.5 ? expression : blink,
  };
};

/**
 * Resolve a pose num instante `t` a partir de uma lista de deixas (cues).
 * Vale a última deixa iniciada; fora delas, `idle`.
 */
export const poseFromCues = (
  cues: MascotCue[],
  t: number,
): { pose: MascotPose; expression: MascotExpression } => {
  const active = [...cues]
    .sort((a, b) => a.at - b.at)
    .filter((c) => c.at <= t)
    .pop();
  if (!active) return actionPose("idle", 0, t);
  return actionPose(active.action, t - active.at, t, {
    duration: active.duration,
    direction: active.direction,
  });
};

/**
 * Marcação de cena (posições no set) do relato SCP-173 e funções de apoio.
 * Geografia da cela: o 173 começa no centro-fundo; a equipe fica entre ele e a
 * porta (z = 5). Daniel é o mais próximo da porta — por isso, no fim, a porta
 * se abre atrás dele.
 */
import { LPV } from "../../config/lpvTheme";
import { range, type Vec3 } from "../lib/anim";
import type { Pose } from "../models/Human";

export const FPS = 30;

export const POS = {
  statue: [0, 0, -1.3] as Vec3,
  daniel: [1.7, 0, 2.7] as Vec3,
  miller: [0.2, 0, 1.8] as Vec3,
  harris: [-1.3, 0, 1.6] as Vec3,
  /** 173 ao lado de Miller (após o primeiro estalo). */
  statueMiller: [0.72, 0, 1.38] as Vec3,
  /** Canto oposto da sala. */
  statueFar: [3.5, 0, -3.6] as Vec3,
  /** Harris no painel da porta. */
  harrisPanel: [3.75, 0, 4.35] as Vec3,
  statueBehindHarris: [3.35, 0, 3.75] as Vec3,
  /** 173 no meio da sala, encarando Daniel sozinho. */
  statueStandoff: [0.9, 0, -0.2] as Vec3,
  /** Daniel no fim do impasse: porta logo atrás dele. */
  danielDoor: [2.3, 0, 3.55] as Vec3,
  statueClose: [1.95, 0, 2.05] as Vec3,
};

/** Rotação em Y para olhar de `from` para `to` (plano XZ). */
export const yawTo = (from: Vec3, to: Vec3) =>
  Math.atan2(to[0] - from[0], to[2] - from[2]);

/** Altura dos olhos e da cabeça. */
export const EYE = 1.69;
export const HEAD173 = 1.62;

/** Ponto de mira na estátua (cabeça ou corpo). */
export const at = (p: Vec3, y: number): Vec3 => [p[0], y, p[2]];

/** Ponto a `d` metros de `p` na direção de `q` (no plano), na altura `y`. */
export const toward = (p: Vec3, q: Vec3, d: number, y: number): Vec3 => {
  const dx = q[0] - p[0];
  const dz = q[2] - p[2];
  const len = Math.hypot(dx, dz) || 1;
  return [p[0] + (dx / len) * d, y, p[2] + (dz / len) * d];
};

/** Ponto deslocado lateralmente (direita da direção p→q) e para trás. */
export const offset = (
  p: Vec3,
  q: Vec3,
  back: number,
  right: number,
  y: number,
): Vec3 => {
  const dx = q[0] - p[0];
  const dz = q[2] - p[2];
  const len = Math.hypot(dx, dz) || 1;
  const fx = dx / len;
  const fz = dz / len;
  return [p[0] - fx * back - fz * right, y, p[2] - fz * back + fx * right];
};

/** Pose: segurando lanterna apontada para frente (mão direita). */
export const flashlightPose = (aimDown = 0.12, extra: Pose = {}): Pose => ({
  rArm: [-1.45 + aimDown, 0.05, -0.12],
  rElbow: 0.12,
  lArm: [-0.15, 0, 0.1],
  lElbow: 0.35,
  ...extra,
});

/** Pose: fuzil em posição de pronto, lanterna acoplada. */
export const riflePose = (aimDown = 0.15, extra: Pose = {}): Pose => ({
  rArm: [-1.2 + aimDown, 0.25, -0.05],
  rElbow: 0.35,
  lArm: [-1.25 + aimDown, -0.45, 0.1],
  lElbow: 0.55,
  ...extra,
});

/** Movimento de boca falando (0..1) dentro de uma janela de tempo. */
export const speak = (T: number, a: number, b: number) =>
  T > a && T < b
    ? 0.18 + 0.32 * Math.abs(Math.sin(T * 13.7) * Math.sin(T * 5.3 + 1))
    : 0;

/**
 * Teletransporte do 173: posição atual e rastro (motion blur estilizado)
 * nos quadros logo após cada salto.
 */
export const jumps = (
  T: number,
  start: Vec3,
  list: Array<[number, Vec3]>,
): { pos: Vec3; smear?: Vec3[]; jolt: number } => {
  let pos = start;
  let prev = start;
  let last = -Infinity;
  for (const [time, p] of list) {
    if (T >= time) {
      prev = pos;
      pos = p;
      last = time;
    }
  }
  const sinceFrames = (T - last) * FPS;
  if (sinceFrames >= 0 && sinceFrames < LPV.motion.smearFrames) {
    const d: Vec3 = [prev[0] - pos[0], prev[1] - pos[1], prev[2] - pos[2]];
    const k = 1 - sinceFrames / LPV.motion.smearFrames;
    return {
      pos,
      smear: [0.75, 0.5, 0.25].map(
        (f) => [d[0] * f * k, d[1] * f * k, d[2] * f * k] as Vec3,
      ),
      jolt: k,
    };
  }
  const jolt = sinceFrames >= 0 ? Math.max(0, 1 - sinceFrames / 8) * 0.5 : 0;
  return { pos, jolt };
};

/** Movimento de câmera interpolado entre dois enquadramentos ao longo do plano. */
export const move = (
  t: number,
  dur: number,
  a: Vec3,
  b: Vec3,
  ease = (x: number) => x,
): Vec3 => {
  const k = ease(range(t, 0, dur));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
};

/** Curvas de animação e utilidades de tempo para os planos. */
import { wobble, hash1 } from "./random";

export type Vec3 = [number, number, number];

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Progresso normalizado de `t` entre `a` e `b` (0..1, limitado). */
export const range = (t: number, a: number, b: number) =>
  clamp01((t - a) / (b - a));

export const easeInOut = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
export const easeInQuad = (t: number) => Math.pow(clamp01(t), 2);
export const sine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/**
 * Interpola uma lista de quadros-chave [tempo, valor] com suavização.
 * Antes do primeiro e depois do último, mantém o valor da ponta.
 */
export const keys = (
  t: number,
  k: Array<[number, number]>,
  ease = sine,
): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return k[k.length - 1][1];
};

export const keys3 = (
  t: number,
  k: Array<[number, Vec3]>,
  ease = sine,
): Vec3 => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return lerp3(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return k[k.length - 1][1];
};

/** Câmera na mão: deslocamento suave e orgânico (posição em m, rotação em rad). */
export const handheld = (
  t: number,
  posAmp: number,
  rotAmp: number,
  seed = 1,
): { pos: Vec3; rot: Vec3 } => {
  const f = 0.55;
  const sample = (s: number) =>
    wobble(t * f, seed + s) * 0.65 +
    wobble(t * f * 2.7, seed + s + 3) * 0.25 +
    wobble(t * f * 7.3, seed + s + 7) * 0.1;
  return {
    pos: [
      sample(1) * posAmp,
      sample(2) * posAmp * 0.7,
      sample(3) * posAmp * 0.5,
    ],
    rot: [sample(4) * rotAmp, sample(5) * rotAmp, sample(6) * rotAmp * 0.6],
  };
};

/**
 * Lâmpada fluorescente: 1 = acesa. `rate` é a chance de falha por quadro.
 * Falhas duram 1–3 quadros; `frame` deve ser o quadro absoluto do vídeo.
 */
export const flicker = (frame: number, seed: number, rate: number): number => {
  for (let back = 0; back < 3; back++) {
    const f = frame - back;
    const h = hash1(f * 0.731 + seed * 17.3);
    if (h < rate) {
      const len = 1 + Math.floor(hash1(f + seed) * 3);
      if (back < len) {
        return 0.08 + hash1(f * 1.3 + seed) * 0.35;
      }
    }
  }
  return 1;
};

/**
 * Piscada (0 = aberto, 1 = fechado) começando em `start` (segundos).
 * Durações em quadros vêm do tema.
 */
export const blinkCurve = (
  t: number,
  start: number,
  fps: number,
  close: number,
  hold: number,
  open: number,
): number => {
  const f = (t - start) * fps;
  if (f < 0) return 0;
  if (f < close) return easeIn(f / close);
  if (f < close + hold) return 1;
  if (f < close + hold + open) return 1 - easeOut((f - close - hold) / open);
  return 0;
};

/** Ciclo de caminhada: ângulos para pernas/braços dada a fase (rad). */
export const walkCycle = (phase: number, stride = 1) => {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    lHip: 0.42 * s * stride,
    rHip: -0.42 * s * stride,
    lKnee: Math.max(0, -c) * 0.75 * stride + 0.05,
    rKnee: Math.max(0, c) * 0.75 * stride + 0.05,
    lArm: -0.32 * s * stride,
    rArm: 0.32 * s * stride,
    bob: Math.abs(Math.cos(phase)) * 0.025 * stride,
    sway: s * 0.03 * stride,
  };
};

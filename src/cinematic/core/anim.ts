import { Easing, interpolate, random } from "remotion";

/** Utilidades de animação das cenas cinematográficas (tempo em segundos). */

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export const smooth = Easing.inOut(Easing.cubic);
export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);

/** Progresso 0→1 entre `a` e `b`, com suavização opcional. */
export const ramp = (
  t: number,
  a: number,
  b: number,
  easing: (x: number) => number = smooth,
): number =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export type Vec3 = readonly [number, number, number];
export type Key<T> = readonly [number, T];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Interpola uma sequência de quadros-chave numéricos [tempo, valor]. */
export const keys = (
  t: number,
  ks: readonly Key<number>[],
  easing: (x: number) => number = smooth,
): number => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) {
    const [t0, v0] = ks[i];
    const [t1, v1] = ks[i + 1];
    if (t <= t1)
      return lerp(v0, v1, easing((t - t0) / Math.max(1e-6, t1 - t0)));
  }
  return ks[ks.length - 1][1];
};

/** Interpola quadros-chave de vetores [tempo, [x, y, z]]. */
export const keys3 = (
  t: number,
  ks: readonly Key<Vec3>[],
  easing: (x: number) => number = smooth,
): Vec3 => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) {
    const [t0, v0] = ks[i];
    const [t1, v1] = ks[i + 1];
    if (t <= t1) {
      const k = easing((t - t0) / Math.max(1e-6, t1 - t0));
      return [
        lerp(v0[0], v1[0], k),
        lerp(v0[1], v1[1], k),
        lerp(v0[2], v1[2], k),
      ];
    }
  }
  return ks[ks.length - 1][1];
};

/** Mistura dois vetores. */
export const mix3 = (a: Vec3, b: Vec3, k: number): Vec3 => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];

/** Ruído suave determinístico (-1..1), soma de senoides com fases sorteadas. */
export const noise1 = (t: number, seed: string | number): number => {
  const p1 = random(`${seed}-a`) * 6.28;
  const p2 = random(`${seed}-b`) * 6.28;
  const p3 = random(`${seed}-c`) * 6.28;
  return (
    Math.sin(t * 1.13 + p1) * 0.5 +
    Math.sin(t * 2.71 + p2) * 0.3 +
    Math.sin(t * 5.37 + p3) * 0.2
  );
};

/** Pulso que decai: 1 no instante `at`, caindo até 0 em `decay` segundos. */
export const pulse = (t: number, at: number, decay: number): number => {
  const d = t - at;
  if (d < 0 || d > decay * 4) return 0;
  return Math.exp(-d / decay);
};

/** Soma de pulsos para uma lista de instantes. */
export const pulses = (t: number, ats: readonly number[], decay: number) =>
  ats.reduce((acc, at) => acc + pulse(t, at, decay), 0);

/** Cintilação de lâmpada: 1 = acesa, valores baixos = falhando. */
export const flicker = (
  t: number,
  seed: string | number,
  badness: number,
  hz = 11,
): number => {
  const step = Math.floor(t * hz);
  const r = random(`${seed}-${step}`);
  const dropout = r < badness ? 0.08 + random(`${seed}-d-${step}`) * 0.3 : 1;
  return dropout * (0.94 + 0.06 * Math.sin(t * 120));
};

/** Número pseudoaleatório determinístico em [a, b). */
export const rand = (seed: string | number, a = 0, b = 1): number =>
  a + random(seed) * (b - a);

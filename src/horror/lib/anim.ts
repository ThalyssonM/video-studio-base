/**
 * Utilitários de animação determinística (mesmo quadro → mesmo resultado),
 * necessários porque o Remotion renderiza quadros fora de ordem e em paralelo.
 */

export type Vec3 = [number, number, number];

export const clamp = (v: number, a = 0, b = 1): number =>
  Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];
export const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale3 = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];

/** 0→1 entre a e b, suavizado. */
export const smooth = (t: number, a: number, b: number): number => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** 0→1 linear entre a e b. */
export const ramp = (t: number, a: number, b: number): number =>
  clamp((t - a) / (b - a));

export const ease = {
  linear: (x: number) => x,
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  in: (x: number) => x * x * x,
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inExpo: (x: number) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  sine: (x: number) => 0.5 - Math.cos(Math.PI * x) / 2,
};
export type EaseName = keyof typeof ease;

type Key<T> = [number, T] | [number, T, EaseName];

const findSpan = <T,>(t: number, keys: Key<T>[]) => {
  if (t <= keys[0][0]) return { a: keys[0], b: keys[0], k: 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b[0]) {
      const raw = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      const e = ease[(b[2] as EaseName | undefined) ?? "inOut"];
      return { a, b, k: e(clamp(raw)) };
    }
  }
  const last = keys[keys.length - 1];
  return { a: last, b: last, k: 0 };
};

/** Trilha de keyframes numéricos: [[tempo, valor, easing?], ...]. */
export const track = (t: number, keys: Key<number>[]): number => {
  const { a, b, k } = findSpan(t, keys);
  return lerp(a[1], b[1], k);
};

/** Trilha de keyframes de vetores. */
export const track3 = (t: number, keys: Key<Vec3>[]): Vec3 => {
  const { a, b, k } = findSpan(t, keys);
  return lerp3(a[1], b[1], k);
};

/** PRNG determinístico (mulberry32). */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

/** Ruído suave 1D em [-1, 1]. */
export const noise1 = (x: number, seed = 0): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
};

/** Ruído fractal 1D (duas oitavas). */
export const fbm1 = (x: number, seed = 0): number =>
  noise1(x, seed) * 0.66 + noise1(x * 2.13, seed + 9) * 0.34;

/**
 * Fluorescente falhando: 1 = acesa, ~0 = apagada.
 * `density` (0..1) controla a frequência de falhas.
 */
export const flicker = (t: number, seed: number, rate: number, density: number): number => {
  const slot = Math.floor(t * rate);
  const r = hash(slot * 1.37 + seed * 91.1);
  if (r < density) {
    const r2 = hash(slot * 7.1 + seed);
    return r2 < 0.5 ? 0.05 : 0.35;
  }
  return 0.92 + 0.08 * hash(Math.floor(t * 60) + seed);
};

/** Tremor de impacto: soma de impactos amortecidos em [-1,1]. */
export const impacts = (t: number, times: number[], decay: number, seed = 0): number => {
  let v = 0;
  for (const it of times) {
    const dt = t - it;
    if (dt < 0 || dt > 2) continue;
    v += Math.exp(-dt * decay) * noise1(dt * 38 + it * 13, seed);
  }
  return v;
};

/** Pulso de giroflex de emergência (0..1). */
export const beacon = (t: number, hz = 0.9, phase = 0): number => {
  const s = Math.sin((t * hz + phase) * Math.PI * 2);
  return Math.pow(Math.max(0, s), 2.5);
};

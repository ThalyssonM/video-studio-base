import * as THREE from "three";

/** Pseudoaleatório determinístico (mulberry32): mesmo resultado em todo render. */
export const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Ruído suave 1D (soma de senos) em -1..1. */
export const noise1 = (t: number, seed = 0): number =>
  (Math.sin(t * 1.7 + seed * 13.1) * 0.5 +
    Math.sin(t * 3.1 + seed * 7.3) * 0.3 +
    Math.sin(t * 5.9 + seed * 3.7) * 0.2);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Rampa suave entre a e b (smoothstep). */
export const smooth = (x: number, a: number, b: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Vec3 = [number, number, number];

export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/**
 * Cintilação de lâmpada fluorescente defeituosa: 1 = acesa, 0 = apagada.
 * `rate` controla a frequência de falhas.
 */
export const flicker = (frame: number, seed: number, rate = 0.15): number => {
  const block = Math.floor(frame / 2);
  const r = seeded(block * 977 + seed * 131)();
  if (r < rate) return 0.05 + r;
  return 0.92 + 0.08 * Math.sin(frame * 2.3 + seed);
};

/** Geometria low-poly com vértices perturbados (aspecto orgânico). */
export const roughen = <G extends THREE.BufferGeometry>(
  geo: G,
  amount: number,
  seed: number,
): G => {
  const g = geo.index ? (geo.toNonIndexed() as unknown as G) : geo;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rnd = seeded(seed);
  const cache = new Map<string, [number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    let d = cache.get(key);
    if (!d) {
      d = [
        (rnd() - 0.5) * amount,
        (rnd() - 0.5) * amount,
        (rnd() - 0.5) * amount,
      ];
      cache.set(key, d);
    }
    pos.setXYZ(i, pos.getX(i) + d[0], pos.getY(i) + d[1], pos.getZ(i) + d[2]);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
};

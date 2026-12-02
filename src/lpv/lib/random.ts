/** Aleatoriedade determinística (mesmo resultado em todo quadro e em toda máquina). */

/** Hash 3D → [0, 1). */
export const hash3 = (x: number, y: number, z: number): number => {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return h - Math.floor(h);
};

/** Hash 1D → [0, 1). */
export const hash1 = (n: number): number =>
  hash3(n, n * 0.37 + 11.3, n * 1.71 - 4.2);

/** Gerador pseudoaleatório com semente (mulberry32). */
export const rng = (seed: number) => {
  let a = Math.floor(seed * 9301 + 49297) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ruído de valor 3D suave → [0, 1). */
export const noise3 = (x: number, y: number, z: number): number => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c = (dx: number, dy: number, dz: number) =>
    hash3(ix + dx, iy + dy, iz + dz);
  return mix(
    mix(mix(c(0, 0, 0), c(1, 0, 0), fx), mix(c(0, 1, 0), c(1, 1, 0), fx), fy),
    mix(mix(c(0, 0, 1), c(1, 0, 1), fx), mix(c(0, 1, 1), c(1, 1, 1), fx), fy),
    fz,
  );
};

/** Ruído fractal (fBm) 3D → aproximadamente [0, 1). */
export const fbm3 = (x: number, y: number, z: number, octaves = 4): number => {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
};

/** Ruído 1D suave no tempo, centrado em 0 (−1..1). Útil para câmera na mão. */
export const wobble = (t: number, seed: number): number =>
  (noise3(t, seed * 13.1, seed * 7.7) - 0.5) * 2;

/** Utilidades de animação: interpolação, easing, trajetórias e ruído. */

export type Vec3 = [number, number, number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const smoother = (t: number) => {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
/** 0→1 entre os frames a e b (com easing suave). */
export const range = (f: number, a: number, b: number, ease = smooth) =>
  ease((f - a) / Math.max(1e-6, b - a));

type Key<T> = { f: number; v: T; ease?: (t: number) => number };

/** Interpola valores numéricos por keyframes. */
export const keys = (f: number, ks: Key<number>[]): number => {
  if (f <= ks[0].f) return ks[0].v;
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i].f) {
      const a = ks[i - 1];
      const b = ks[i];
      const e = b.ease ?? smooth;
      return lerp(a.v, b.v, e((f - a.f) / Math.max(1e-6, b.f - a.f)));
    }
  }
  return ks[ks.length - 1].v;
};

/** Interpola vetores por keyframes. */
export const keys3 = (f: number, ks: Key<Vec3>[]): Vec3 => {
  if (f <= ks[0].f) return ks[0].v;
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i].f) {
      const a = ks[i - 1];
      const b = ks[i];
      const e = b.ease ?? smooth;
      return lerp3(a.v, b.v, e((f - a.f) / Math.max(1e-6, b.f - a.f)));
    }
  }
  return ks[ks.length - 1].v;
};

/** Interpolação Catmull-Rom (trajetórias de câmera suaves). */
export const spline3 = (f: number, ks: { f: number; v: Vec3 }[]): Vec3 => {
  if (f <= ks[0].f) return ks[0].v;
  if (f >= ks[ks.length - 1].f) return ks[ks.length - 1].v;
  let i = 1;
  while (f > ks[i].f) i++;
  const p0 = ks[Math.max(0, i - 2)].v;
  const p1 = ks[i - 1].v;
  const p2 = ks[i].v;
  const p3 = ks[Math.min(ks.length - 1, i + 1)].v;
  const t = smooth((f - ks[i - 1].f) / (ks[i].f - ks[i - 1].f));
  const t2 = t * t;
  const t3 = t2 * t;
  const out: Vec3 = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    out[k] =
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  }
  return out;
};

/** Ruído suave determinístico (1D) para tremores e vento. */
export const noise1 = (x: number, seed = 0) => {
  const s = (n: number) => {
    const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const i = Math.floor(x);
  const fr = x - i;
  const u = fr * fr * (3 - 2 * fr);
  return lerp(s(i), s(i + 1), u) * 2 - 1;
};

/** Gerador pseudoaleatório determinístico. */
export const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
};

export type PathKey = {
  f: number;
  p: Vec3;
  /** Direção (rad) para olhar quando parado neste ponto. */
  face?: number;
};

export type PathState = {
  pos: Vec3;
  heading: number;
  /** Distância percorrida (m), usada como fase do ciclo de passos. */
  dist: number;
  /** Velocidade em m/frame. */
  speed: number;
};

/**
 * Personagem andando por pontos. A fase da caminhada vem da distância
 * percorrida, então os pés acompanham o deslocamento real (sem "patinar").
 */
export const walkPath = (f: number, ks: PathKey[]): PathState => {
  const segLen = (a: Vec3, b: Vec3) => Math.hypot(b[0] - a[0], b[2] - a[2]);
  const headingOf = (a: Vec3, b: Vec3, fallback: number) =>
    segLen(a, b) < 1e-4 ? fallback : Math.atan2(b[0] - a[0], b[2] - a[2]);
  let dist = 0;
  let heading = ks[0].face ?? (ks.length > 1 ? headingOf(ks[0].p, ks[1].p, 0) : 0);
  if (f <= ks[0].f) return { pos: ks[0].p, heading, dist: 0, speed: 0 };
  for (let i = 1; i < ks.length; i++) {
    const a = ks[i - 1];
    const b = ks[i];
    const len = segLen(a.p, b.p);
    const moving = len > 1e-4;
    const h = moving ? headingOf(a.p, b.p, heading) : heading;
    if (f <= b.f) {
      const span = Math.max(1, b.f - a.f);
      const u = (f - a.f) / span;
      // aceleração suave só nas pontas paradas
      const e = (t: number) => {
        const acc = 0.18;
        if (t < acc) return (t * t) / (2 * acc * (1 - acc));
        if (t > 1 - acc) return 1 - ((1 - t) * (1 - t)) / (2 * acc * (1 - acc));
        return (t - acc / 2) / (1 - acc);
      };
      const k = e(clamp(u));
      const kPrev = e(clamp(u - 1 / span));
      let hh = h;
      if (!moving) {
        const target = b.face ?? a.face ?? heading;
        hh = lerpAngle(heading, target, smooth(u * 2.5));
      } else if (u < 0.25) {
        hh = lerpAngle(heading, h, smooth(u / 0.25));
      }
      return {
        pos: lerp3(a.p, b.p, k),
        heading: hh,
        dist: dist + len * k,
        speed: (len * (k - kPrev)),
      };
    }
    dist += len;
    heading = moving ? h : (b.face ?? a.face ?? heading);
  }
  const last = ks[ks.length - 1];
  return { pos: last.p, heading: last.face ?? heading, dist, speed: 0 };
};

export const lerpAngle = (a: number, b: number, t: number) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

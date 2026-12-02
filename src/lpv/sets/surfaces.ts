/**
 * Superfícies de cenário (paredes, pisos, tetos) com aparência física:
 * concreto irregular, tinta verde hospitalar descascando, sujeira escorrida,
 * manchas de umidade e marcas de uso. Tudo procedural e determinístico.
 */
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  PlaneGeometry,
  Vector3,
} from "three";
import { LPV } from "../../config/lpvTheme";
import { fbm3, hash3, noise3 } from "../lib/random";
import { mixHex, paint, place, shape, smoothstep, tint } from "../lib/geometry";

const PAL = LPV.palette;

export type Painter = (p: Vector3, n: Vector3) => Color;

/** Retângulo subdividido, posicionado no mundo e pintado por face. */
export const surface = (
  w: number,
  h: number,
  cell: number,
  position: [number, number, number],
  rotation: [number, number, number],
  painter: Painter,
  relief = 0.012,
  seed = 1,
): BufferGeometry => {
  const sx = Math.max(1, Math.round(w / cell));
  const sy = Math.max(1, Math.round(h / cell));
  const g = shape(new PlaneGeometry(w, h, sx, sy), {
    seed,
    deform: (p) => {
      const edge =
        Math.abs(p.x) > w / 2 - 0.001 || Math.abs(p.y) > h / 2 - 0.001;
      if (!edge)
        p.z +=
          (fbm3(p.x * 1.7 + seed, p.y * 1.7, seed, 2) - 0.5) * relief * 2 +
          (hash3(p.x, p.y, seed) - 0.5) * relief * 0.6;
    },
  });
  return paint(place(g, position, rotation), ({ center, normal }) =>
    painter(center, normal),
  );
};

/** Caixa sólida pintada com uma cor e variação. */
export const block = (
  size: [number, number, number],
  position: [number, number, number],
  hex: string,
  variation = 0.06,
  rotation: [number, number, number] = [0, 0, 0],
  segments: [number, number, number] = [1, 1, 1],
): BufferGeometry =>
  tint(
    place(
      new BoxGeometry(size[0], size[1], size[2], ...segments),
      position,
      rotation,
    ),
    hex,
    variation,
    position[0] + position[2],
  );

/** Parede: concreto em cima, verde hospitalar embaixo, rodapé sujo, escorridos e umidade. */
export const wallPainter =
  (opts: { greenTop?: number; seed?: number; dirt?: number } = {}): Painter =>
  (p) => {
    const seed = opts.seed ?? 0;
    const greenTop = opts.greenTop ?? 1.3;
    const dirt = opts.dirt ?? 1;
    const u = p.x + p.z; // coordenada ao longo da parede
    const n = fbm3(u * 1.3 + seed, p.y * 1.3, seed, 4);
    let c: Color;
    const chip = fbm3(u * 3.1 + 40, p.y * 3.1, seed + 3, 3);
    if (p.y < greenTop + (noise3(u * 8, 0, seed) - 0.5) * 0.02 && chip < 0.66) {
      c = mixHex(
        PAL.hospitalGreenDark,
        PAL.hospitalGreen,
        smoothstep(0.3, 0.75, n),
      );
      if (p.y > greenTop - 0.06) c.multiplyScalar(0.82); // faixa da borda da tinta
    } else {
      c = mixHex(PAL.concreteDark, PAL.concrete, smoothstep(0.25, 0.75, n));
    }
    // rodapé encardido
    c.lerp(new Color(PAL.grime), smoothstep(0.35, 0.0, p.y) * 0.7 * dirt);
    // escorridos de água / sujeira
    const streak = noise3(u * 9 + seed, p.y * 0.5, 7);
    c.lerp(
      new Color(PAL.grime),
      smoothstep(0.6, 0.85, streak) *
        smoothstep(0.5, 3.5, p.y + 1) *
        0.35 *
        dirt,
    );
    // manchas de umidade
    const damp = fbm3(u * 0.6 + 11, p.y * 0.6, seed + 9, 3);
    c.lerp(new Color(PAL.grime), smoothstep(0.62, 0.8, damp) * 0.45 * dirt);
    // marcas pontuais (arranhões, impactos)
    if (hash3(Math.floor(u * 6), Math.floor(p.y * 6), seed) > 0.985)
      c.multiplyScalar(0.7);
    return c;
  };

/** Piso de concreto com placas, sujeira nas bordas e manchas. */
export const floorPainter =
  (
    opts: {
      seed?: number;
      stains?: Array<[number, number, number]>;
      bounds?: [number, number, number, number];
      base?: string;
    } = {},
  ): Painter =>
  (p) => {
    const seed = opts.seed ?? 0;
    const n = fbm3(p.x * 0.9 + seed, p.z * 0.9, seed + 2, 4);
    const c = mixHex(
      PAL.concreteDark,
      opts.base ?? PAL.floor,
      smoothstep(0.2, 0.75, n),
    );
    // desgaste de passagem (mais claro no meio)
    const wear = fbm3(p.x * 0.3, p.z * 0.3, seed + 5, 2);
    c.multiplyScalar(0.9 + wear * 0.2);
    if (opts.bounds) {
      const [x0, x1, z0, z1] = opts.bounds;
      const edge = Math.min(p.x - x0, x1 - p.x, p.z - z0, z1 - p.z);
      c.lerp(new Color(PAL.grime), smoothstep(0.7, 0.0, edge) * 0.6);
    }
    for (const [sx, sz, r] of opts.stains ?? []) {
      const d = Math.hypot(p.x - sx, p.z - sz) / r;
      const edge = (noise3(p.x * 3, p.z * 3, seed) - 0.5) * 0.5;
      if (d < 1 + edge)
        c.lerp(new Color(PAL.stain), 0.55 * smoothstep(1 + edge, 0.3, d) + 0.2);
    }
    if (hash3(Math.floor(p.x * 5), Math.floor(p.z * 5), seed + 1) > 0.982)
      c.multiplyScalar(0.75);
    return c;
  };

/** Teto escuro com manchas. */
export const ceilingPainter =
  (seed = 0): Painter =>
  (p) => {
    const n = fbm3(p.x * 0.8 + seed, p.z * 0.8, 3, 3);
    const c = mixHex(PAL.grime, PAL.ceiling, smoothstep(0.2, 0.7, n));
    return c;
  };

/** Faixas de advertência (amarelo envelhecido / preto) em diagonal. */
export const hazardPainter =
  (period = 0.28): Painter =>
  (p) => {
    const s = (p.x + p.y + p.z) / period;
    const stripe = s - Math.floor(s) < 0.5;
    const c = new Color(stripe ? PAL.hazardYellow : PAL.hazardBlack);
    const wear = fbm3(p.x * 4, p.y * 4, p.z * 4, 2);
    c.lerp(new Color(PAL.metalDark), smoothstep(0.55, 0.75, wear) * 0.7);
    return c;
  };

/** Metal pintado com ferrugem escorrendo na base. */
export const metalPainter =
  (base: string = PAL.metal, seed = 0): Painter =>
  (p) => {
    const n = fbm3(p.x * 3 + seed, p.y * 3, p.z * 3, 3);
    const c = mixHex(PAL.metalDark, base, smoothstep(0.2, 0.8, n));
    const rust = noise3(p.x * 14 + seed, p.y * 1.5, p.z * 14);
    c.lerp(
      new Color(PAL.rust),
      smoothstep(0.62, 0.85, rust) * smoothstep(1.4, 0.0, p.y) * 0.8,
    );
    return c;
  };

/** Caixa metálica com faces pintadas pelo `painter`. */
export const paintedBox = (
  size: [number, number, number],
  position: [number, number, number],
  painter: Painter,
  segments: [number, number, number] = [2, 2, 1],
  rotation: [number, number, number] = [0, 0, 0],
): BufferGeometry =>
  paint(
    place(
      new BoxGeometry(size[0], size[1], size[2], ...segments),
      position,
      rotation,
    ),
    ({ center, normal }) => painter(center, normal),
  );

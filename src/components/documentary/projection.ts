import { random } from "remotion";
import { DOC_LAYOUT } from "../../config/layout";
import { VIDEO } from "../../config/video";

/**
 * Câmera virtual simples (pinhole) para as reconstruções.
 * Mundo em metros: X lateral, Y altura (chão = 0), Z profundidade.
 * Mover a câmera recalcula a projeção de cada camada: parallax real.
 */
export type Cam = {
  x: number;
  y: number;
  z: number;
  focal: number;
  horizonY: number;
  centerX: number;
};

export const makeCam = (c: Partial<Cam> = {}): Cam => ({
  x: 0,
  y: 1.6,
  z: 0,
  focal: DOC_LAYOUT.camera.focal,
  horizonY: DOC_LAYOUT.camera.horizonY,
  centerX: VIDEO.width / 2,
  ...c,
});

export type Pt = { x: number; y: number; s: number };

export const NEAR = 0.3;

export const project = (cam: Cam, X: number, Y: number, Z: number): Pt => {
  const d = Math.max(NEAR, Z - cam.z);
  const s = cam.focal / d;
  return {
    x: cam.centerX + (X - cam.x) * s,
    y: cam.horizonY - (Y - cam.y) * s,
    s,
  };
};

/** Polígono projetado como atributo `points` de SVG. */
export const poly = (
  cam: Cam,
  pts: Array<[number, number, number]>,
): string =>
  pts
    .map(([X, Y, Z]) => {
      const p = project(cam, X, Y, Z);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

/** Número pseudoaleatório determinístico (mesmo valor em todo render). */
export const rnd = (seed: string | number, min = 0, max = 1): number =>
  min + random(seed) * (max - min);

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

const hex = (c: string): [number, number, number] => {
  const h = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
};

/** Mistura duas cores hexadecimais (t = 0 → a, t = 1 → b). */
export const mix = (a: string, b: string, t: number): string => {
  const ca = hex(a);
  const cb = hex(b);
  const k = Math.min(1, Math.max(0, t));
  const out = ca.map((v, i) => Math.round(lerp(v, cb[i], k)));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
};

/** Suavização padrão dos movimentos de câmera. */
export const ease = (t: number): number => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

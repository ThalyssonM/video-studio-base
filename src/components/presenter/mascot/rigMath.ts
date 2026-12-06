/**
 * Matemática do rig do mascote: projeção 3D simples, curvas de suavização,
 * ruído determinístico e recorte de polígonos. Tudo puro (sem estado), para
 * que cada frame possa ser calculado isoladamente pelo Remotion.
 */
import { BRAND } from "../../../config/brand";

export type Vec2 = { x: number; y: number };
export type Vec3 = { x: number; y: number; z: number };

export const DEG = Math.PI / 180;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/**
 * Pulso suave 0→1→0: sobe em `attack` frames e desce em `release` frames.
 * Usado para gestos curtos (acentos da fala, batidas de mão).
 */
export const pulse = (t: number, attack: number, release: number) => {
  if (t < 0 || t > attack + release) return 0;
  if (t < attack) return easeOutCubic(t / attack);
  return 1 - smoothstep((t - attack) / release);
};

/** Ruído suave determinístico (soma de senos incomensuráveis), -1..1. */
export const wobble = (t: number, seed: number) =>
  (Math.sin(t * 0.91 + seed * 1.7) * 0.55 +
    Math.sin(t * 2.13 + seed * 3.1) * 0.3 +
    Math.sin(t * 3.71 + seed * 5.3) * 0.15) /
  1;

/** Gira (yaw em torno de Y, depois pitch em torno de X) e projeta com perspectiva fraca. */
export const project = (p: Vec3, yawDeg: number, pitchDeg: number): Vec2 => {
  const cy = Math.cos(yawDeg * DEG);
  const sy = Math.sin(yawDeg * DEG);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cp = Math.cos(pitchDeg * DEG);
  const sp = Math.sin(pitchDeg * DEG);
  // pitch negativo = câmera acima (o topo aparece).
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  const s = BRAND.rig.camera.focal / (BRAND.rig.camera.focal - z2);
  return { x: x1 * s, y: -y2 * s };
};

/** Componente Z (direção da câmera) de uma normal após yaw/pitch. */
export const facingZ = (n: Vec3, yawDeg: number, pitchDeg: number) => {
  const cy = Math.cos(yawDeg * DEG);
  const sy = Math.sin(yawDeg * DEG);
  const z1 = -n.x * sy + n.z * cy;
  const cp = Math.cos(pitchDeg * DEG);
  const sp = Math.sin(pitchDeg * DEG);
  return n.y * sp + z1 * cp;
};

export const pathFrom = (pts: Vec2[], close = true) =>
  pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ") + (close ? " Z" : "");

/** Envoltória convexa (Andrew's monotone chain). */
export const convexHull = (points: Vec2[]): Vec2[] => {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (pts.length < 3) return pts;
  const cross = (o: Vec2, a: Vec2, b: Vec2) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Vec2[] = [];
  for (const p of pts) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper: Vec2[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
};

/**
 * Recorta um polígono pelo semiplano a·x + b·y <= c (Sutherland–Hodgman).
 * Usado para as pálpebras: a elipse do olho é cortada por retas inclinadas.
 */
export const clipHalfPlane = (
  poly: Vec2[],
  a: number,
  b: number,
  c: number,
): Vec2[] => {
  const out: Vec2[] = [];
  const inside = (p: Vec2) => a * p.x + b * p.y <= c;
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const curIn = inside(cur);
    const prevIn = inside(prev);
    if (curIn !== prevIn) {
      const dp = a * prev.x + b * prev.y - c;
      const dc = a * cur.x + b * cur.y - c;
      const t = dp / (dp - dc);
      out.push({
        x: prev.x + (cur.x - prev.x) * t,
        y: prev.y + (cur.y - prev.y) * t,
      });
    }
    if (curIn) out.push(cur);
  }
  return out;
};

export const ellipsePoints = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n = 28,
): Vec2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  });

/** Direção (unitária) de um ângulo de braço: 0 = para baixo, 90 = para fora, 180 = para cima. */
export const armDir = (angleDeg: number, side: -1 | 1): Vec2 => ({
  x: Math.sin(angleDeg * DEG) * side,
  y: Math.cos(angleDeg * DEG),
});

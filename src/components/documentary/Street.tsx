import React from "react";
import { DOC_THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { type Cam, mix, poly, project, rnd } from "./projection";

const C = DOC_THEME.colors;
const W = VIDEO.width;
const H = VIDEO.height;

export type Mood = {
  /** 0 = noite, 1 = dia nublado. */
  light: number;
  /** 0..1: tom de entardecer no horizonte. */
  dusk?: number;
  /** 0..1: névoa atmosférica (perspectiva aérea). */
  fog?: number;
  /** Fração de janelas acesas. */
  windows?: number;
};

const fogColor = (m: Mood) => mix(C.skyNightBottom, C.fog, 0.35 + m.light * 0.5);

/** Cor com perspectiva aérea: quanto mais distante, mais perto da névoa. */
const aerial = (color: string, z: number, m: Mood) =>
  mix(color, fogColor(m), (m.fog ?? 0.6) * (1 - Math.exp(-z / 28)));

export const Sky: React.FC<{ m: Mood; t: number; id: string; cam: Cam }> = ({
  m,
  t,
  id,
  cam,
}) => {
  const top = mix(C.skyNightTop, C.skyDayTop, m.light);
  const bottom0 = mix(C.skyNightBottom, C.skyDayBottom, m.light);
  const bottom = mix(bottom0, C.skyDuskBottom, m.dusk ?? 0);
  const moon = 1 - m.light;
  const drift = (t * 6) % 800;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}-moon`}>
          <stop offset="0" stopColor={C.rimCold} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.rimCold} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-cloud`}>
          <stop offset="0" stopColor={mix(bottom, "#000000", 0.35)} stopOpacity={0.7} />
          <stop offset="1" stopColor={bottom} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={cam.horizonY + 400} fill={`url(#${id}-sky)`} />
      {moon > 0.05 ? (
        <g opacity={moon}>
          <circle cx={W * 0.72 - cam.x * 4} cy={cam.horizonY - 820} r={420} fill={`url(#${id}-moon)`} />
          <circle cx={W * 0.72 - cam.x * 4} cy={cam.horizonY - 820} r={34} fill={C.rimCold} opacity={0.65} />
        </g>
      ) : null}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx={((rnd(`${id}c${i}`) * 1400 + drift * (0.6 + i * 0.15)) % 1700) - 300 - cam.x * 6}
          cy={cam.horizonY - 500 - rnd(`${id}cy${i}`) * 700}
          rx={420 + i * 60}
          ry={90 + i * 20}
          fill={`url(#${id}-cloud)`}
        />
      ))}
    </g>
  );
};

/** Catedral de Estrasburgo ao longe (torre única com flecha). */
export const Spire: React.FC<{ cam: Cam; m: Mood; X?: number; Z?: number }> = ({
  cam,
  m,
  X = 14,
  Z = 420,
}) => {
  const col = aerial(C.stone, Z * 0.35, m);
  const b = (x: number, y: number) => project(cam, X + x, y, Z);
  const pts = (arr: Array<[number, number]>) =>
    arr.map(([x, y]) => {
      const p = b(x, y);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");
  return (
    <g fill={col}>
      {/* nave e fachada */}
      <polygon points={pts([[-60, 0], [-60, 40], [-30, 62], [30, 62], [30, 40], [30, 0]])} />
      <polygon points={pts([[-30, 0], [-30, 66], [10, 66], [10, 0]])} />
      {/* torre norte e flecha */}
      <polygon points={pts([[-28, 66], [-28, 92], [-24, 96], [-12, 96], [-8, 92], [-8, 66]])} />
      <polygon points={pts([[-24, 96], [-22, 112], [-18, 142], [-14, 112], [-12, 96]])} />
      <polygon points={pts([[60, 0], [60, 28], [120, 28], [120, 0]])} />
    </g>
  );
};

type House = {
  z0: number;
  z1: number;
  floors: number;
  gable: number;
  tone: number;
  lantern: boolean;
  door: boolean;
  seed: string;
};

const makeHouses = (seed: string, side: number, from: number, to: number): House[] => {
  const out: House[] = [];
  let z = from;
  let i = 0;
  while (z < to) {
    const w = rnd(`${seed}${side}w${i}`, 4.5, 8);
    out.push({
      z0: z,
      z1: z + w,
      floors: Math.round(rnd(`${seed}${side}f${i}`, 2.6, 4.4)),
      gable: rnd(`${seed}${side}g${i}`, 2.5, 5),
      tone: rnd(`${seed}${side}t${i}`, -0.25, 0.25),
      lantern: rnd(`${seed}${side}l${i}`) > 0.7,
      door: rnd(`${seed}${side}d${i}`) > 0.45,
      seed: `${seed}${side}${i}`,
    });
    z += w + rnd(`${seed}${side}gap${i}`, 0, 0.4);
    i++;
  }
  return out;
};

const STREET_HALF = 3.6;
const JETTY = 0.28;
const FLOOR_H = 2.8;

const HouseSide: React.FC<{
  cam: Cam;
  h: House;
  side: number;
  m: Mood;
  t: number;
}> = ({ cam, h, side, m, t }) => {
  const zMid = (h.z0 + h.z1) / 2;
  if (h.z1 < cam.z + 0.4) return null;
  const z0 = Math.max(h.z0, cam.z + 0.35);
  const plaster = aerial(
    mix(mix(C.plasterNight, C.plasterDay, m.light), "#000000", 0.25 + h.tone),
    zMid - cam.z,
    m,
  );
  const timber = aerial(C.timber, zMid - cam.z, m);
  const roof = aerial(C.roof, zMid - cam.z, m);
  const beam = 0.11;
  const els: React.ReactNode[] = [];
  let topX = side * STREET_HALF;
  let y1 = 0;
  for (let k = 0; k < h.floors; k++) {
    const X = side * (STREET_HALF - JETTY * k);
    topX = X;
    const y0 = k === 0 ? 0 : 3.2 + (k - 1) * FLOOR_H;
    y1 = k === 0 ? 3.2 : y0 + FLOOR_H;
    els.push(
      <polygon key={`f${k}`} fill={plaster} points={poly(cam, [[X, y0, z0], [X, y1, z0], [X, y1, h.z1], [X, y0, h.z1]])} />,
    );
    // vigas horizontais
    els.push(
      <polygon key={`hb${k}`} fill={timber} points={poly(cam, [[X, y1 - beam, z0], [X, y1 + beam, z0], [X, y1 + beam, h.z1], [X, y1 - beam, h.z1]])} />,
    );
    // postes
    const posts = 3 + Math.floor((h.z1 - h.z0) / 2.6);
    for (let p = 0; p <= posts; p++) {
      const zz = h.z0 + ((h.z1 - h.z0) * p) / posts;
      if (zz < cam.z + 0.35) continue;
      els.push(
        <polygon key={`p${k}-${p}`} fill={timber} points={poly(cam, [[X, y0, zz - beam], [X, y1, zz - beam], [X, y1, zz + beam], [X, y0, zz + beam]])} />,
      );
      if (p < posts && k > 0) {
        const za = zz;
        const zb = h.z0 + ((h.z1 - h.z0) * (p + 1)) / posts;
        const cell = `${h.seed}${k}${p}`;
        if (rnd(`${cell}win`) > 0.35) {
          // janela com vidro em losango (luz quente se acesa)
          const lit = rnd(`${cell}lit`) < (m.windows ?? 0.35);
          const wz0 = za + (zb - za) * 0.22;
          const wz1 = zb - (zb - za) * 0.22;
          const flick = 0.85 + 0.15 * Math.sin(t * 7 + rnd(cell) * 9);
          if (wz0 > cam.z + 0.35) {
            els.push(
              <polygon
                key={`w${k}-${p}`}
                fill={lit ? C.window : mix(timber, "#000000", 0.4)}
                opacity={lit ? 0.55 + 0.3 * flick * (1 - m.light * 0.6) : 0.9}
                points={poly(cam, [[X, y0 + 0.9, wz0], [X, y0 + 2.1, wz0], [X, y0 + 2.1, wz1], [X, y0 + 0.9, wz1]])}
              />,
            );
            els.push(
              <polygon key={`wm${k}-${p}`} fill={timber} points={poly(cam, [[X, y0 + 1.47, wz0], [X, y0 + 1.53, wz0], [X, y0 + 1.53, wz1], [X, y0 + 1.47, wz1]])} />,
            );
          }
        } else if (zb > cam.z + 0.35) {
          // escora diagonal
          els.push(
            <polygon key={`d${k}-${p}`} fill={timber} points={poly(cam, [[X, y0, Math.max(za, cam.z + 0.35)], [X, y0 + 0.2, Math.max(za, cam.z + 0.35)], [X, y1, zb], [X, y1 - 0.2, zb]])} />,
          );
        }
      }
    }
  }
  // porta em arco no térreo
  if (h.door) {
    const X = side * STREET_HALF;
    const dz0 = h.z0 + (h.z1 - h.z0) * 0.3;
    const dz1 = dz0 + 1.2;
    if (dz0 > cam.z + 0.35) {
      els.push(
        <polygon key="door" fill={mix(C.timber, "#000000", 0.5)} points={poly(cam, [[X, 0, dz0], [X, 2.2, dz0], [X, 2.5, (dz0 + dz1) / 2], [X, 2.2, dz1], [X, 0, dz1]])} />,
      );
    }
  }
  // empena (frontão) voltada para a rua
  els.push(
    <polygon key="gable" fill={roof} points={poly(cam, [[topX, y1, z0], [topX, y1 + h.gable, (Math.max(z0, h.z0) + h.z1) / 2], [topX, y1, h.z1]])} />,
  );
  return <g>{els}</g>;
};

export const Lantern: React.FC<{
  cam: Cam;
  X: number;
  Y: number;
  Z: number;
  t: number;
  id: string;
  intensity?: number;
}> = ({ cam, X, Y, Z, t, id, intensity = 1 }) => {
  if (Z < cam.z + 0.5) return null;
  const p = project(cam, X, Y, Z);
  const flick =
    1 + DOC_THEME.motion.flickerAmount * (Math.sin(t * 11 + Z) + Math.sin(t * 17.3 + X) * 0.6);
  const s = p.s;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={C.lantern} stopOpacity={0.55 * intensity} />
          <stop offset="0.35" stopColor={C.lantern} stopOpacity={0.16 * intensity} />
          <stop offset="1" stopColor={C.lantern} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={s * 3.2 * flick} fill={`url(#${id}-glow)`} style={{ mixBlendMode: "screen" }} />
      <rect x={p.x - s * 0.12} y={p.y - s * 0.18} width={s * 0.24} height={s * 0.34} fill={C.lanternCore} opacity={0.9 * intensity} rx={s * 0.03} />
      <path d={`M${p.x},${p.y - s * 0.18} L${p.x},${p.y - s * 0.4} L${p.x - Math.sign(X) * s * 0.35},${p.y - s * 0.4}`} stroke={C.timber} strokeWidth={Math.max(1, s * 0.04)} fill="none" />
    </g>
  );
};

export const Ground: React.FC<{ cam: Cam; m: Mood; id: string; wet?: number }> = ({
  cam,
  m,
  id,
  wet = 0.4,
}) => {
  const far = project(cam, 0, 0, cam.z + 200);
  const near = mix(mix(C.stone, C.stoneDay, m.light), "#000000", 0.2);
  // linhas de pedra (fiadas) em perspectiva + juntas
  const rows: string[] = [];
  let z = cam.z + 0.4;
  let r = 0;
  while (z < cam.z + 40) {
    const a = project(cam, -STREET_HALF, 0, z);
    const b = project(cam, STREET_HALF, 0, z);
    rows.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)}`);
    const zn = z + 0.16 + (z - cam.z) * 0.035;
    if (z - cam.z < 14) {
      const off = r % 2 ? 0.12 : 0;
      for (let x = -STREET_HALF + off; x < STREET_HALF; x += 0.24) {
        const p0 = project(cam, x + rnd(`${id}j${r}${x.toFixed(2)}`, -0.04, 0.04), 0, z);
        const p1 = project(cam, x, 0, zn);
        rows.push(`M${p0.x.toFixed(1)},${p0.y.toFixed(1)} L${p1.x.toFixed(1)},${p1.y.toFixed(1)}`);
      }
    }
    z = zn;
    r++;
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fogColor(m)} />
          <stop offset="0.25" stopColor={near} />
          <stop offset="1" stopColor={mix(near, "#000000", 0.5)} />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.fog} stopOpacity={0.35 * wet} />
          <stop offset="0.5" stopColor={C.fog} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-200} y={far.y} width={W + 400} height={H - far.y + 400} fill={`url(#${id}-ground)`} />
      <rect x={-200} y={far.y} width={W + 400} height={H - far.y + 400} fill={`url(#${id}-sheen)`} />
      <path d={rows.join(" ")} stroke={C.cobbleLine} strokeWidth={1.6} fill="none" />
    </g>
  );
};

/** Rua medieval estreita em perspectiva, com casas enxaimel e lanternas. */
export const Street: React.FC<{
  cam: Cam;
  m: Mood;
  t: number;
  id: string;
  seed?: string;
  lanterns?: number;
  spire?: boolean;
  children?: React.ReactNode;
}> = ({ cam, m, t, id, seed = "rua", lanterns = 1, spire = true, children }) => {
  const left = makeHouses(seed, -1, -4, 90);
  const right = makeHouses(seed, 1, -6, 90);
  const lamps = [...left.map((h) => ({ h, side: -1 })), ...right.map((h) => ({ h, side: 1 }))]
    .filter(({ h }) => h.lantern)
    .map(({ h, side }) => ({ X: side * (STREET_HALF - 0.35), Y: 3.0, Z: (h.z0 + h.z1) / 2 }));
  return (
    <g>
      <Sky m={m} t={t} id={id} cam={cam} />
      {spire ? <Spire cam={cam} m={m} /> : null}
      <Ground cam={cam} m={m} id={id} />
      {[...left].reverse().map((h, i) => (
        <HouseSide key={`l${i}`} cam={cam} h={h} side={-1} m={m} t={t} />
      ))}
      {[...right].reverse().map((h, i) => (
        <HouseSide key={`r${i}`} cam={cam} h={h} side={1} m={m} t={t} />
      ))}
      {children}
      {lanterns > 0
        ? lamps.map((l, i) => (
            <Lantern key={i} cam={cam} {...l} t={t} id={`${id}-l${i}`} intensity={lanterns * (1 - m.light * 0.7)} />
          ))
        : null}
    </g>
  );
};

/** Posiciona uma figura no mundo (pés em X, Z) com escala de perspectiva. */
export const Placed: React.FC<{
  cam: Cam;
  X: number;
  Z: number;
  Y?: number;
  scale?: number;
  children: React.ReactNode;
}> = ({ cam, X, Z, Y = 0, scale = 1, children }) => {
  if (Z < cam.z + 0.6) return null;
  const p = project(cam, X, Y, Z);
  return (
    <g transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${((p.s / 100) * scale).toFixed(4)})`}>
      {children}
    </g>
  );
};

/** Sombra de contato no chão sob uma figura. */
export const ContactShadow: React.FC<{ cam: Cam; X: number; Z: number }> = ({ cam, X, Z }) => {
  if (Z < cam.z + 0.6) return null;
  const p = project(cam, X, 0, Z);
  return <ellipse cx={p.x} cy={p.y} rx={p.s * 0.45} ry={p.s * 0.07} fill="#000" opacity={0.45} />;
};

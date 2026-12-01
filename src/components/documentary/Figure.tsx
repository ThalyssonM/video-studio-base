import React from "react";
import { DOC_THEME } from "../../config/theme";

/**
 * Silhueta humana articulada (figurino plausível do séc. XVI), desenhada
 * em SVG e animada por pose procedural. Unidade local ≈ 1 cm; pés em (0, 0).
 * Não é um personagem cartunizado: corpo inteiro em sombra com luz de recorte.
 */
export type FigureKind = "woman" | "man" | "robe";
export type FigureAction =
  | "dance"
  | "frantic"
  | "exhausted"
  | "watch"
  | "handMouth"
  | "drum"
  | "fife"
  | "fiddle"
  | "stand"
  | "headshake"
  | "sit";

export type FigureProps = {
  kind: FigureKind;
  action: FigureAction;
  /** Tempo em segundos (normalmente frame / fps). */
  t: number;
  phase?: number;
  /** 0..1.5: intensidade do movimento. */
  energy?: number;
  facing?: 1 | -1;
  color?: string;
  rim?: string;
  /** Opacidade da luz de recorte (0 desliga). */
  rimOpacity?: number;
  /** Direção da luz de recorte (-1 vem da esquerda, 1 da direita). */
  rimSide?: -1 | 1;
};

type V = { x: number; y: number };
const rad = (d: number) => (d * Math.PI) / 180;
/** Direção a partir de "para baixo", girando para +x com ângulo positivo. */
const dir = (a: number, len: number): V => ({
  x: Math.sin(rad(a)) * len,
  y: Math.cos(rad(a)) * len,
});
const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y });

type Pose = {
  lean: number;
  head: number;
  thighL: number;
  thighR: number;
  kneeL: number;
  kneeR: number;
  armUL: number;
  armFL: number;
  armUR: number;
  armFR: number;
  skirt: number;
  sit?: boolean;
};

const S = Math.sin;

const computePose = (
  action: FigureAction,
  t: number,
  phase: number,
  e: number,
): Pose => {
  const base: Pose = {
    lean: 0,
    head: 0,
    thighL: -4,
    thighR: 4,
    kneeL: 0,
    kneeR: 0,
    armUL: -8,
    armFL: -6,
    armUR: 8,
    armFR: 6,
    skirt: 0,
  };
  const breath = S(t * 1.4 + phase) * 1.5;
  switch (action) {
    case "dance":
    case "frantic": {
      const f = action === "frantic" ? 1.7 : 1;
      const b = t * Math.PI * 2 * 1.35 * f + phase;
      const a = e * (action === "frantic" ? 1.35 : 1);
      return {
        lean: 11 * a * S(b / 2) + (action === "frantic" ? 6 * S(b * 1.3) : 0),
        head: 16 * a * S(b / 2 + 0.6),
        thighL: -6 + 16 * a * S(b / 2),
        thighR: 6 + 16 * a * S(b / 2),
        kneeL: 32 * a * Math.max(0, S(b)),
        kneeR: 32 * a * Math.max(0, -S(b)),
        armUL: -(140 + 32 * a * S(b / 2 + 0.4)),
        armFL: -(25 + 35 * a * S(b + 1)),
        armUR: 120 + 45 * a * S(b / 2 + 2.1),
        armFR: 30 + 40 * a * S(b + 2.6),
        skirt: 14 * a * S(b / 2 - 0.7),
      };
    }
    case "exhausted": {
      const b = t * Math.PI * 2 * 0.45 + phase;
      return {
        lean: 24 + 6 * S(b),
        head: 26 + 6 * S(b + 0.5),
        thighL: -10 + 4 * S(b),
        thighR: 8 + 4 * S(b),
        kneeL: 22 + 8 * Math.max(0, S(b)),
        kneeR: 22 + 8 * Math.max(0, -S(b)),
        armUL: 18 + 10 * S(b + 0.3),
        armFL: 6 + 6 * S(b + 1),
        armUR: 22 + 10 * S(b + 1.3),
        armFR: 8,
        skirt: 6 * S(b - 0.6),
      };
    }
    case "watch":
      return {
        ...base,
        lean: -3 + breath * 0.4,
        head: 4 * S(t * 0.4 + phase),
      };
    case "handMouth":
      return {
        ...base,
        lean: -5 + breath * 0.4,
        head: 6,
        armUR: 32,
        armFR: 160,
      };
    case "stand":
      return {
        ...base,
        lean: breath * 0.3,
        head: 3 * S(t * 0.3 + phase),
        armUL: 14,
        armFL: 95,
        armUR: -14,
        armFR: -95,
      };
    case "headshake":
      return {
        ...base,
        lean: 4,
        head: 7 * S(t * Math.PI * 2 * 0.9 + phase),
        armUL: 16,
        armFL: 90,
        armUR: -16,
        armFR: -90,
      };
    case "drum": {
      const b = t * Math.PI * 2 * 2 + phase;
      return {
        ...base,
        lean: -2,
        head: 4 * S(b / 2),
        armUL: 30,
        armFL: 70,
        armUR: 35 + 18 * S(b),
        armFR: 70 + 45 * Math.max(0, S(b)),
      };
    }
    case "fife": {
      const b = t * Math.PI * 2 * 0.6 + phase;
      return {
        ...base,
        lean: -4 + 3 * S(b),
        head: -4 + 3 * S(b),
        armUL: -40,
        armFL: -150,
        armUR: 35,
        armFR: 150,
      };
    }
    case "fiddle": {
      const b = t * Math.PI * 2 * 1.1 + phase;
      return {
        ...base,
        lean: 3 * S(b / 2),
        head: 14,
        armUL: -100,
        armFL: -60,
        armUR: 40 + 30 * S(b),
        armFR: 110 + 25 * S(b),
      };
    }
    case "sit":
      return {
        ...base,
        sit: true,
        lean: 18 + breath,
        head: 28,
        thighL: -90,
        thighR: -84,
        kneeL: -80,
        kneeR: -76,
        armUL: -30,
        armFL: -60,
        armUR: -26,
        armFR: -60,
      };
  }
};

type Skeleton = {
  hip: V;
  neck: V;
  head: V;
  shL: V;
  shR: V;
  elL: V;
  elR: V;
  haL: V;
  haR: V;
  knL: V;
  knR: V;
  ftL: V;
  ftR: V;
};

const build = (p: Pose): Skeleton => {
  const hip0: V = { x: 0, y: 0 };
  const knL0 = add(hip0, dir(p.thighL, 44));
  const knR0 = add(hip0, dir(p.thighR, 44));
  const ftL0 = add(knL0, dir(p.thighL - p.kneeL, 44));
  const ftR0 = add(knR0, dir(p.thighR - p.kneeR, 44));
  const drop = p.sit ? 30 : Math.max(ftL0.y, ftR0.y);
  const off: V = { x: 0, y: -drop };
  const hip = add(hip0, off);
  const neck = add(hip, dir(180 - p.lean, 50));
  const head = add(neck, dir(180 - p.lean - p.head, 13));
  const perp = dir(90 - p.lean, 14);
  const shL = { x: neck.x - perp.x, y: neck.y - perp.y + 4 };
  const shR = { x: neck.x + perp.x, y: neck.y + perp.y + 4 };
  const elL = add(shL, dir(p.armUL - p.lean * 0.3, 28));
  const elR = add(shR, dir(p.armUR - p.lean * 0.3, 28));
  const haL = add(elL, dir(p.armUL + p.armFL - p.lean * 0.3, 26));
  const haR = add(elR, dir(p.armUR + p.armFR - p.lean * 0.3, 26));
  return {
    hip,
    neck,
    head,
    shL,
    shR,
    elL,
    elR,
    haL,
    haR,
    knL: add(knL0, off),
    knR: add(knR0, off),
    ftL: add(ftL0, off),
    ftR: add(ftR0, off),
  };
};

const line = (a: V, b: V, c: V) =>
  `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)} L${c.x.toFixed(1)},${c.y.toFixed(1)}`;

const Body: React.FC<{
  kind: FigureKind;
  action: FigureAction;
  sk: Skeleton;
  pose: Pose;
  color: string;
}> = ({ kind, action, sk, pose, color }) => {
  const limb = kind === "robe" ? 12 : 8.5;
  const leg = 9;
  const { hip, neck, head } = sk;
  const waist = { x: hip.x + (neck.x - hip.x) * 0.18, y: hip.y + (neck.y - hip.y) * 0.18 };
  const torso = (w0: number, w1: number) => {
    const p0 = dir(90 - pose.lean, w0);
    const p1 = dir(90 - pose.lean, w1);
    return `M${(waist.x - p0.x).toFixed(1)},${(waist.y - p0.y).toFixed(1)} L${(neck.x - p1.x).toFixed(1)},${(neck.y - p1.y + 2).toFixed(1)} L${(neck.x + p1.x).toFixed(1)},${(neck.y + p1.y + 2).toFixed(1)} L${(waist.x + p0.x).toFixed(1)},${(waist.y + p0.y).toFixed(1)} Z`;
  };
  // Saia / túnica / manto: do quadril até a barra.
  const garment = (wTop: number, wHem: number, hemY: number, sway: number) => {
    const hx = hip.x + sway;
    const top = waist;
    return `M${(top.x - wTop).toFixed(1)},${top.y.toFixed(1)} C${(top.x - wTop - 4).toFixed(1)},${((top.y + hemY) / 2).toFixed(1)} ${(hx - wHem).toFixed(1)},${(hemY - 14).toFixed(1)} ${(hx - wHem - sway * 0.3).toFixed(1)},${hemY.toFixed(1)} Q${hx.toFixed(1)},${(hemY + 5).toFixed(1)} ${(hx + wHem - sway * 0.3).toFixed(1)},${hemY.toFixed(1)} C${(hx + wHem).toFixed(1)},${(hemY - 14).toFixed(1)} ${(top.x + wTop + 4).toFixed(1)},${((top.y + hemY) / 2).toFixed(1)} ${(top.x + wTop).toFixed(1)},${top.y.toFixed(1)} Z`;
  };
  const ground = Math.max(sk.ftL.y, sk.ftR.y);
  const showLegs = kind === "man" || pose.sit;
  return (
    <g fill={color} stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {/* pernas */}
      <path d={line(hip, sk.knL, sk.ftL)} fill="none" strokeWidth={leg} />
      <path d={line(hip, sk.knR, sk.ftR)} fill="none" strokeWidth={leg} />
      {/* sapatos */}
      <ellipse cx={sk.ftL.x + 4} cy={sk.ftL.y - 2} rx={8} ry={4} stroke="none" />
      <ellipse cx={sk.ftR.x + 4} cy={sk.ftR.y - 2} rx={8} ry={4} stroke="none" />
      {kind === "woman" && !pose.sit ? (
        <path d={garment(10, 27 + Math.abs(pose.skirt) * 0.4, ground - 7, pose.skirt)} stroke="none" />
      ) : null}
      {kind === "robe" ? (
        <path d={garment(13, 26, ground - 3, pose.skirt * 0.3)} stroke="none" />
      ) : null}
      {kind === "man" || (kind === "woman" && pose.sit) ? (
        <path d={garment(12, 19, hip.y + (showLegs && pose.sit ? 8 : 24), pose.skirt * 0.5)} stroke="none" />
      ) : null}
      <path d={torso(kind === "woman" ? 9 : 12, kind === "robe" ? 17 : 14)} stroke="none" />
      {/* braços */}
      <path d={line(sk.shL, sk.elL, sk.haL)} fill="none" strokeWidth={limb} />
      <path d={line(sk.shR, sk.elR, sk.haR)} fill="none" strokeWidth={limb} />
      <circle cx={sk.haL.x} cy={sk.haL.y} r={4.2} stroke="none" />
      <circle cx={sk.haR.x} cy={sk.haR.y} r={4.2} stroke="none" />
      {/* pescoço e cabeça */}
      <path d={`M${neck.x},${neck.y} L${head.x},${head.y}`} strokeWidth={7} />
      <circle cx={head.x} cy={head.y - 2} r={10.5} stroke="none" />
      {kind === "woman" ? (
        // touca / lenço com caimento atrás da cabeça
        <path
          d={`M${head.x - 12},${head.y - 4} Q${head.x - 10},${head.y - 17} ${head.x + 1},${head.y - 16} Q${head.x + 13},${head.y - 15} ${head.x + 12},${head.y - 2} L${head.x + 4},${head.y + 15} L${head.x - 14},${head.y + 12} Z`}
          stroke="none"
        />
      ) : null}
      {kind === "man" ? (
        // gorro baixo de feltro (barrete)
        <path
          d={`M${head.x - 13},${head.y - 6} Q${head.x - 14},${head.y - 19} ${head.x},${head.y - 19} Q${head.x + 15},${head.y - 19} ${head.x + 15},${head.y - 9} L${head.x + 18},${head.y - 6} Z`}
          stroke="none"
        />
      ) : null}
      {kind === "robe" ? (
        // barrete largo e achatado de médico / magistrado
        <g stroke="none">
          <path d={`M${head.x - 15},${head.y - 6} Q${head.x - 19},${head.y - 17} ${head.x - 4},${head.y - 19} Q${head.x + 14},${head.y - 21} ${head.x + 19},${head.y - 11} Q${head.x + 16},${head.y - 5} ${head.x + 12},${head.y - 6} Z`} />
        </g>
      ) : null}
      {/* instrumentos */}
      {action === "drum" ? (
        <g>
          <rect x={hip.x + 6} y={hip.y - 30} width={24} height={30} rx={3} stroke="none" />
          <path d={`M${sk.haR.x},${sk.haR.y} l${10},${-14}`} strokeWidth={2.5} />
        </g>
      ) : null}
      {action === "fife" ? (
        <path d={`M${head.x + 6},${head.y + 4} l${38},${8}`} strokeWidth={3} />
      ) : null}
      {action === "fiddle" ? (
        <g>
          <ellipse cx={sk.shL.x - 10} cy={sk.shL.y + 4} rx={13} ry={7} transform={`rotate(-20 ${sk.shL.x - 10} ${sk.shL.y + 4})`} stroke="none" />
          <path d={`M${sk.haR.x - 22},${sk.haR.y - 10} L${sk.haR.x + 14},${sk.haR.y + 8}`} strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};

export const Figure: React.FC<FigureProps> = ({
  kind,
  action,
  t,
  phase = 0,
  energy = 1,
  facing = 1,
  color = DOC_THEME.colors.silhouette,
  rim = DOC_THEME.colors.rim,
  rimOpacity = 0.6,
  rimSide = -1,
}) => {
  const pose = computePose(action, t, phase, energy);
  const sk = build(pose);
  return (
    <g transform={`scale(${facing},1)`}>
      {rimOpacity > 0 ? (
        <g
          opacity={rimOpacity}
          transform={`translate(${2.2 * rimSide * facing},-1.5)`}
          filter="url(#doc-rim-blur)"
        >
          <Body kind={kind} action={action} sk={sk} pose={pose} color={rim} />
        </g>
      ) : null}
      <Body kind={kind} action={action} sk={sk} pose={pose} color={color} />
    </g>
  );
};

/** Definições compartilhadas (incluir uma vez em cada <svg> de cena). */
export const FigureDefs: React.FC = () => (
  <defs>
    <filter id="doc-rim-blur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.3" />
    </filter>
  </defs>
);

import React from "react";
import { interpolate } from "remotion";
import { C, FONT, FS, FW, GlitchBars, R, S, STAGE, STAGE_H } from "./kit";
import { cena, ramp, sec } from "./timing";

/**
 * Palco das cenas: faixa LAYOUT.doc.stage com perspectiva própria.
 * Cada cena entra com um avanço de câmera (escala + desfoque) e sai
 * empurrada para trás, com um corte digital curto na troca.
 */
const ENTRADA = 12; // quadros
const SAIDA = 10;

export const SceneShell: React.FC<{
  id: string;
  frame: number;
  children: React.ReactNode;
  glitch?: boolean;
  /** Mantém a cena até o fim do vídeo (encerramento). */
  hold?: boolean;
}> = ({ id, frame, children, glitch = true, hold = false }) => {
  const c = cena(id);
  const a = sec(c.inicio);
  const b = hold ? Number.POSITIVE_INFINITY : sec(c.fim);
  if (frame < a - ENTRADA || frame > b + SAIDA) return null;
  const tin = interpolate(frame, [a - ENTRADA, a + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tout = hold
    ? 0
    : interpolate(frame, [b - 4, b + SAIDA], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const eIn = 1 - Math.pow(1 - tin, 3);
  const scale = (1.1 - 0.1 * eIn) * (1 - 0.07 * tout);
  const blur = (1 - eIn) * 14 + tout * 12;
  const opacity = Math.min(eIn, 1 - tout);
  return (
    <div
      style={{
        position: "absolute",
        top: STAGE.top,
        left: STAGE.left,
        width: STAGE.width,
        height: STAGE_H,
        transform: `scale(${scale})`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: STAGE.perspective,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </div>
      {glitch ? <GlitchBars frame={frame} at={a - 3} dur={8} /> : null}
    </div>
  );
};

/** Câmera da cena: deriva lenta + empurrões em deixas (preserva 3D). */
export const Cam: React.FC<{
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transformStyle: "preserve-3d",
      transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
    }}
  >
    {children}
  </div>
);

/** Deriva padrão da câmera (respiração do palco). */
export const drift = (frame: number, seed = 0) => ({
  rx: Math.sin((frame + seed * 37) / 70) * 2.2,
  ry: Math.cos((frame + seed * 53) / 90) * 3,
  z: Math.sin((frame + seed * 11) / 120) * 18,
});

/** Rótulo pequeno em caixa-alta sobre o palco. */
export const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({
  children,
  color = C.textMuted,
  size = FS.small,
}) => (
  <div
    style={{
      fontFamily: FONT.heading,
      fontSize: size,
      fontWeight: FW.heavy,
      letterSpacing: 3,
      textTransform: "uppercase",
      color,
      whiteSpace: "nowrap",
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

/** Nó circular de rede (repositório, desenvolvedor). */
export const Node: React.FC<{
  size: number;
  on?: number;
  dead?: number;
  children?: React.ReactNode;
}> = ({ size, on = 1, dead = 0, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: R.pill,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: dead > 0.5 ? C.backgroundRaised : C.glass,
      border: `${Math.max(2, size * 0.04)}px solid ${dead > 0.5 ? C.textSpoken : C.orange}`,
      boxShadow: dead > 0.5 ? undefined : `0 0 ${size * 0.5 * on}px ${C.orangeSoft}`,
      transform: `scale(${on})`,
      opacity: Math.min(1, on * 1.4),
      fontFamily: FONT.mono,
      fontSize: size * 0.3,
      fontWeight: FW.bold,
      color: dead > 0.5 ? C.textSpoken : C.orange,
    }}
  >
    {children}
  </div>
);

/** Linha (SVG) que se desenha de A até B, em coordenadas do palco (centro = 0,0). */
export const Wire: React.FC<{
  from: [number, number];
  to: [number, number];
  draw: number;
  color?: string;
  width?: number;
  dash?: boolean;
  frame?: number;
  bend?: number;
}> = ({ from, to, draw, color = C.orange, width = 4, dash, frame = 0, bend = 0 }) => {
  const cx = STAGE.width / 2;
  const cy = STAGE_H / 2;
  const [x1, y1] = [from[0] + cx, from[1] + cy];
  const [x2, y2] = [to[0] + cx, to[1] + cy];
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  return (
    <svg
      width={STAGE.width}
      height={STAGE_H}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
        opacity={0.85}
      />
      {dash && draw >= 1 ? (
        <path
          d={d}
          fill="none"
          stroke={C.text}
          strokeWidth={width * 0.7}
          strokeLinecap="round"
          strokeDasharray="0.04 0.16"
          pathLength={1}
          strokeDashoffset={-frame / 40}
          opacity={0.9}
        />
      ) : null}
    </svg>
  );
};

/** Ponto numa curva quadrática (mesma de Wire), t 0–1. */
export const along = (
  from: [number, number],
  to: [number, number],
  t: number,
  bend = 0,
): [number, number] => {
  const mx = (from[0] + to[0]) / 2 - (to[1] - from[1]) * bend;
  const my = (from[1] + to[1]) / 2 + (to[0] - from[0]) * bend;
  const u = 1 - t;
  return [
    u * u * from[0] + 2 * u * t * mx + t * t * to[0],
    u * u * from[1] + 2 * u * t * my + t * t * to[1],
  ];
};

/** Visibilidade + entrada de um trecho [a, b) (quadros absolutos). */
export const phase = (frame: number, a: number, b: number, fade = 8) => {
  const vis = Math.min(ramp(frame, a - 2, fade), 1 - ramp(frame, b - fade / 2, fade));
  return { vis, on: frame >= a - 2 && frame < b + fade };
};

/** Pílula escura com texto (rótulo de dado). */
export const Pill: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({
  children,
  size = FS.chip,
  color = C.text,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: S.xs,
      padding: `${S.xs}px ${S.md}px`,
      borderRadius: R.pill,
      background: C.glass,
      border: `2px solid ${C.glassBorder}`,
      fontFamily: FONT.heading,
      fontWeight: FW.heavy,
      fontSize: size,
      color,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

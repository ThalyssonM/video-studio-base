import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { FigureDefs, type FigureKind } from "../../components/documentary/Figure";
import { rnd } from "../../components/documentary/projection";
import { DOC_THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";

/** Frames de sobreposição (fusão) entre cenas. */
export const XF = Math.round(DOC_THEME.motion.crossfadeSeconds * VIDEO.fps);

/** Quadro SVG de tela cheia para as cenas. */
export const Frame: React.FC<{ children: React.ReactNode; rotate?: number; zoom?: number }> = ({
  children,
  rotate = 0,
  zoom = 1,
}) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <svg
      width={VIDEO.width}
      height={VIDEO.height}
      viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
      style={{ transform: `rotate(${rotate}deg) scale(${zoom})` }}
    >
      <FigureDefs />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Mostra `children` a partir de `at` segundos do início da cena. */
export const Cue: React.FC<{ at: number; children: React.ReactNode; until?: number }> = ({
  at,
  until,
  children,
}) => {
  const { fps } = useVideoConfig();
  const from = Math.round(at * fps) + XF;
  return (
    <Sequence
      from={from}
      durationInFrames={until ? Math.max(1, Math.round((until - at) * fps)) : undefined}
      layout="none"
    >
      {children}
    </Sequence>
  );
};

export type CrowdMember = {
  X: number;
  Z: number;
  kind: FigureKind;
  phase: number;
  energy: number;
  facing: 1 | -1;
  /** Ordem de entrada (0..1), usada para fazer a multidão crescer. */
  order: number;
};

/** Gera uma multidão determinística dentro da rua, do fundo para a frente. */
export const crowd = (
  seed: string,
  n: number,
  zMin: number,
  zMax: number,
  xHalf = 3,
): CrowdMember[] =>
  Array.from({ length: n }, (_, i) => ({
    X: rnd(`${seed}x${i}`, -xHalf, xHalf),
    Z: rnd(`${seed}z${i}`, zMin, zMax),
    kind: (rnd(`${seed}k${i}`) > 0.55 ? "man" : "woman") as FigureKind,
    phase: rnd(`${seed}p${i}`, 0, 20),
    energy: rnd(`${seed}e${i}`, 0.7, 1.25),
    facing: (rnd(`${seed}f${i}`) > 0.5 ? 1 : -1) as 1 | -1,
    order: rnd(`${seed}o${i}`),
  })).sort((a, b) => b.Z - a.Z);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Progresso 0..1 entre dois instantes. */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

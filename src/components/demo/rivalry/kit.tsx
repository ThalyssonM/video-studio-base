import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LAYOUT } from "../../../config/layout";
import { THEME } from "../../../config/theme";
import { oscillate } from "../../../lib/motion";
import type { RivalSide } from "../../../types/script";

const C = THEME.colors;
type SpringConfig = { damping?: number; mass?: number; stiffness?: number };

/** Frame (local à cena) de um instante em segundos. */
export const useCueFrame = (at: number): number => {
  const { fps } = useVideoConfig();
  return Math.round(at * fps);
};

/** Progresso 0→1 (mola) a partir de `at` segundos desde o início da cena. */
export const useCue = (
  at: number | undefined,
  config: SpringConfig = THEME.motion.springEnter,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (at === undefined) return 0;
  return spring({ frame: frame - Math.round(at * fps), fps, config });
};

/** Progresso linear 0→1 entre dois instantes (segundos). */
export const useBetween = (from: number, to: number): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(
    frame,
    [from * fps, Math.max(from * fps + 1, to * fps)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
};

export const sideColor = (side: RivalSide): string =>
  side === "a" ? C.rivalA : C.rivalB;

/** Cor de uma nota pela faixa: alta (verde), média (âmbar), baixa (vermelha). */
export const scoreColor = (score: number, max: number): string => {
  const r = score / max;
  if (r >= 0.75) return C.green;
  if (r >= 0.5) return C.amber;
  return C.red;
};

export const formatScore = (value: number, decimals = 0): string =>
  value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** Deslocamento de tremor (px) para impactos em `times` (segundos). */
export const useShake = (times: number[]): { x: number; y: number } => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shakeAmplitude, shakeFrames } = THEME.motion;
  let x = 0;
  let y = 0;
  for (const t of times) {
    const k = frame - Math.round(t * fps);
    if (k >= 0 && k < shakeFrames) {
      const a = shakeAmplitude * (1 - k / shakeFrames);
      x += Math.sin(k * 2.7) * a;
      y += Math.cos(k * 3.1) * a * 0.6;
    }
  }
  return { x, y };
};

/**
 * Painel escuro que preenche a janela: grid com parallax, vinheta,
 * aproximação lenta de câmera e tremor nos impactos.
 */
export const Stage: React.FC<{
  children: React.ReactNode;
  shakeAt?: number[];
  tint?: string;
}> = ({ children, shakeAt = [], tint }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const push = interpolate(
    frame,
    [0, durationInFrames],
    [1, THEME.motion.stagePush],
  );
  const shake = useShake(shakeAt);
  const offset = (frame / fps) * THEME.motion.parallaxSpeed;
  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        borderRadius: THEME.radii.md,
        backgroundColor: C.stage,
        overflow: "hidden",
        fontFamily: THEME.fonts.heading,
        color: C.text,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.stageLine} 2px, transparent 2px), linear-gradient(90deg, ${C.stageLine} 2px, transparent 2px)`,
          backgroundSize: "48px 48px",
          backgroundPosition: `${offset * 0.5}px ${offset}px`,
        }}
      />
      {tint ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 40%, ${tint} 0%, transparent 70%)`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          transform: `translate(${shake.x}px, ${shake.y}px) scale(${push})`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

/** Carimbo: texto em moldura, entra grande e "bate" na tela. */
export const Stamp: React.FC<{
  text: string;
  at: number;
  color?: string;
  rotate?: number;
  size?: number;
  filled?: boolean;
  /** Largura máxima: o texto quebra em linhas centralizadas. */
  maxWidth?: number;
}> = ({
  text,
  at,
  color = C.orange,
  rotate = -6,
  size = THEME.fontSizes.impact,
  filled = false,
  maxWidth,
}) => {
  const p = useCue(at, THEME.motion.springPop);
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        transform: `rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`,
        opacity: Math.min(1, p * 1.5),
        padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
        border: `6px solid ${color}`,
        borderRadius: THEME.radii.sm,
        color: filled ? C.text : color,
        backgroundColor: filled ? color : "rgba(10, 9, 7, 0.65)",
        fontFamily: THEME.fonts.heading,
        fontWeight: THEME.fontWeights.heavy,
        fontSize: size,
        lineHeight: THEME.lineHeights.tight,
        letterSpacing: 1,
        whiteSpace: maxWidth ? "normal" : "nowrap",
        maxWidth,
        textAlign: "center",
        boxShadow: THEME.shadows.soft,
      }}
    >
      {text}
    </div>
  );
};

/** Centraliza um elemento sobre o painel (camada absoluta). */
export const Overlay: React.FC<{
  children: React.ReactNode;
  top?: number;
}> = ({ children, top }) => (
  <AbsoluteFill
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: top === undefined ? "center" : "flex-start",
      paddingTop: top,
      flexDirection: "column",
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Rótulo de interface em caixa alta, discreto. */
export const UiLabel: React.FC<{ text: string; color?: string }> = ({
  text,
  color = C.textMuted,
}) => (
  <div
    style={{
      fontSize: THEME.fontSizes.label * 0.8,
      fontWeight: THEME.fontWeights.bold,
      letterSpacing: 3,
      textTransform: "uppercase",
      color,
    }}
  >
    {text}
  </div>
);

/** Quadrado de nota no estilo de agregadores de avaliações. */
export const ScoreChip: React.FC<{
  value: number;
  max: number;
  size?: number;
  decimals?: number;
  color?: string;
  pulse?: number;
}> = ({ value, max, size = 112, decimals = 0, color, pulse = 0 }) => (
  <div
    style={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: THEME.radii.sm,
      backgroundColor: color ?? scoreColor(value, max),
      color: C.text,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.52,
      fontWeight: THEME.fontWeights.heavy,
      transform: `scale(${1 + 0.18 * pulse})`,
      boxShadow:
        pulse > 0.05
          ? `0 0 ${40 * pulse}px ${color ?? scoreColor(value, max)}`
          : undefined,
    }}
  >
    {formatScore(value, decimals)}
  </div>
);

/** Pulso que sobe e desce (0→1→0) a partir de `at`. */
export const usePulse = (at: number | undefined, seconds = 0.5): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (at === undefined) return 0;
  const k = (frame - at * fps) / (seconds * fps);
  return k < 0 || k > 1 ? 0 : Math.sin(k * Math.PI);
};

/** Flutuação contínua suave (px), com fase própria. */
export const useFloat = (phase = 0, amplitude = 6): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    oscillate(frame, fps, THEME.motion.floatPeriodSeconds, phase) * amplitude
  );
};

/** Dimensões da área útil do painel. */
export const STAGE = LAYOUT.windowBody;

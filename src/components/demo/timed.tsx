import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";

/** Converte segundos da cena em frames. */
export const useSecondsToFrames = (): ((s: number) => number) => {
  const { fps } = useVideoConfig();
  return (s: number) => Math.round(s * fps);
};

/** Progresso 0→1 de uma entrada que começa em `seconds` (tempo da cena). */
export const useEnterAt = (seconds: number, pop = false): number => {
  const toFrames = useSecondsToFrames();
  return useSpringIn(
    toFrames(seconds),
    pop ? THEME.motion.springPop : THEME.motion.springEnter,
  );
};

/** Estilo de entrada padrão: sobe levemente e aparece. */
export const enterStyle = (p: number, distance = 24): React.CSSProperties => ({
  opacity: Math.min(1, p),
  transform: `translateY(${(1 - p) * distance}px) scale(${0.92 + 0.08 * p})`,
});

/** Carimbo inclinado que "bate" sobre o conteúdo. */
export const Stamp: React.FC<{
  text: string;
  at: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ text, at, rotate = -8, style }) => {
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  const p = useEnterAt(at, true);
  const start = toFrames(at);
  const scale = interpolate(frame, [start, start + 5], [1.8, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < start) return null;
  return (
    <div
      style={{
        position: "absolute",
        padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
        border: `6px solid ${THEME.colors.orange}`,
        borderRadius: THEME.radii.sm,
        color: THEME.colors.orange,
        backgroundColor: THEME.colors.surface,
        fontFamily: THEME.fonts.heading,
        fontSize: THEME.fontSizes.stamp,
        fontWeight: THEME.fontWeights.heavy,
        letterSpacing: 2,
        whiteSpace: "nowrap",
        boxShadow: THEME.shadows.soft,
        opacity: Math.min(1, p * 1.4),
        transform: `rotate(${rotate}deg) scale(${scale})`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Ficha arredondada (itens, conteúdos, reações). */
export const Chip: React.FC<{
  text: string;
  at: number;
  accent?: boolean;
}> = ({ text, at, accent }) => {
  const p = useEnterAt(at, true);
  return (
    <div
      style={{
        ...enterStyle(p),
        padding: `${THEME.spacing.xs + 2}px ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.pill,
        backgroundColor: accent
          ? THEME.colors.orange
          : THEME.colors.surfaceRaised,
        color: accent ? THEME.colors.text : THEME.colors.surfaceText,
        boxShadow: THEME.shadows.soft,
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoLabel,
        fontWeight: THEME.fontWeights.bold,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** Rótulo pequeno em caixa alta. */
export const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = THEME.colors.surfaceTextMuted,
}) => (
  <div
    style={{
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.demoSmall,
      fontWeight: THEME.fontWeights.heavy,
      letterSpacing: 2,
      textTransform: "uppercase",
      color,
    }}
  >
    {children}
  </div>
);

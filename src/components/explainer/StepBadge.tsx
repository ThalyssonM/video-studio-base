import { interpolate } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";

type Props = {
  number: number;
  label: string;
  /** Total de etapas do vídeo; define a barra de progresso. */
  total: number;
};

/** Selo de etapa: número laranja, ação e barra de progresso na base. */
export const StepBadge: React.FC<Props> = ({ number, label, total }) => {
  const pop = useSpringIn(2, THEME.motion.springPop);
  const fill = useSpringIn(8);
  const safeTotal = Math.max(total, number, 1);
  const progress = interpolate(
    fill,
    [0, 1],
    [(number - 1) / safeTotal, number / safeTotal],
  );

  return (
    <div
      style={{
        position: "absolute",
        top: LAYOUT.badge.top,
        height: LAYOUT.badge.bottom - LAYOUT.badge.top,
        left: LAYOUT.contentCenterX,
        transform: `translateX(-50%) scale(${pop})`,
        opacity: Math.min(1, pop),
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.sm,
        padding: `0 ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.sm,
        backgroundColor: THEME.colors.surface,
        boxShadow: THEME.shadows.soft,
        overflow: "hidden",
        fontFamily: THEME.fonts.heading,
        fontSize: THEME.fontSizes.badge,
        fontWeight: THEME.fontWeights.bold,
        color: THEME.colors.surfaceText,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          color: THEME.colors.orange,
          fontWeight: THEME.fontWeights.heavy,
        }}
      >
        {number}
      </span>
      <span>{label}</span>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 6,
          width: `${progress * 100}%`,
          backgroundColor: THEME.colors.orange,
        }}
      />
    </div>
  );
};

import { interpolate } from "remotion";
import { LAYOUT, TUTORIAL_LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";

type Props = {
  step: number;
  total: number;
  label: string;
};

/** Cabeçalho do tutorial, linha 1: selo de etapa com barra de progresso. */
export const StepHeader: React.FC<Props> = ({ step, total, label }) => {
  const pop = useSpringIn(0, THEME.motion.springPop);
  const fill = useSpringIn(6);
  const h = TUTORIAL_LAYOUT.header;
  const progress = interpolate(
    fill,
    [0, 1],
    [(step - 1) / total, step / total],
  );
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: h.badgeTop,
          height: h.badgeHeight,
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
          {step}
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
    </>
  );
};

/** Cabeçalho do tutorial, linha 2: texto curto (até 5 palavras). */
export const ShortText: React.FC<{ text: string; startFrame?: number }> = ({
  text,
  startFrame = 0,
}) => {
  const textIn = useSpringIn(startFrame, THEME.motion.springPop);
  const h = TUTORIAL_LAYOUT.header;
  return (
    <div
      style={{
        position: "absolute",
        top: h.textTop,
        left: LAYOUT.contentCenterX,
        transform: `translateX(-50%) scale(${0.9 + 0.1 * textIn})`,
        opacity: Math.min(1, textIn),
        fontFamily: THEME.fonts.heading,
        fontSize: THEME.tutorial.shortTextFontSize,
        fontWeight: THEME.fontWeights.heavy,
        lineHeight: THEME.lineHeights.tight,
        color: THEME.colors.text,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";

type Props = {
  text: string;
  /** Ponta da seta, em px do palco. */
  target: { x: number; y: number };
  /** Lado onde fica o balão em relação ao alvo. */
  side?: "above" | "below";
  startFrame?: number;
};

const ARROW = 56;

/** Chamada: texto curto em balão laranja com seta apontando para o elemento. */
export const Callout: React.FC<Props> = ({
  text,
  target,
  side = "above",
  startFrame = 0,
}) => {
  const pop = useSpringIn(startFrame, THEME.motion.springPop);
  const dir = side === "above" ? -1 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: target.x,
        top: target.y + dir * ARROW,
        transform: `translate(-50%, ${side === "above" ? "-100%" : "0"}) scale(${pop})`,
        transformOrigin: side === "above" ? "50% 100%" : "50% 0",
        opacity: Math.min(1, pop),
        display: "flex",
        flexDirection: side === "above" ? "column" : "column-reverse",
        alignItems: "center",
      }}
    >
      <div
        style={{
          padding: `${THEME.spacing.sm}px ${THEME.spacing.md}px`,
          borderRadius: THEME.radii.sm,
          backgroundColor: THEME.colors.orange,
          color: THEME.colors.text,
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.tutorial.calloutFontSize,
          fontWeight: THEME.fontWeights.heavy,
          whiteSpace: "nowrap",
          boxShadow: THEME.shadows.soft,
        }}
      >
        {text}
      </div>
      <div
        style={{
          width: 6,
          height: ARROW,
          backgroundColor: THEME.colors.orange,
          borderRadius: THEME.radii.pill,
        }}
      />
    </div>
  );
};

import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";

/** Clique: pulso laranja que se expande a partir do ponto clicado (px do palco). */
export const ClickPulse: React.FC<{
  x: number;
  y: number;
  startFrame: number;
}> = ({ x, y, startFrame }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < startFrame || p >= 1) return null;
  const r = THEME.tutorial.clickPulseRadius * p;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: THEME.radii.pill,
        border: `${THEME.tutorial.highlightStroke}px solid ${THEME.colors.orange}`,
        opacity: 1 - p,
      }}
    />
  );
};

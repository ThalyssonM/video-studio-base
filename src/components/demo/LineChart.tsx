import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";
import { useSceneDuration } from "../../lib/scene";

const VW = 760;
const VH = 380;
const PAD = 24;

/** Gráfico de linha que se desenha, com destaque ao final. */
export const LineChart: React.FC<{
  points: number[];
  highlight?: string;
  unit?: string;
  /** Tom do destaque: verde para resultado positivo, laranja para queda. */
  trend?: "up" | "down";
}> = ({ points, highlight, unit, trend = "up" }) => {
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const drawEnd = Math.round(durationInFrames * 0.65);
  const progress = interpolate(frame, [6, drawEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pop = useSpringIn(drawEnd, THEME.motion.springPop);

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const xy = points.map((v, i) => [
    PAD + (i / Math.max(1, points.length - 1)) * (VW - PAD * 2),
    VH - PAD - ((v - min) / range) * (VH - PAD * 3),
  ]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const length = xy.reduce(
    (n, [x, y], i) =>
      i ? n + Math.hypot(x - xy[i - 1][0], y - xy[i - 1][1]) : 0,
    0,
  );

  return (
    <div
      style={{ flex: 1, position: "relative", fontFamily: THEME.fonts.body }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="none"
      >
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={0}
            x2={VW}
            y1={VH * g - PAD}
            y2={VH * g - PAD}
            stroke={THEME.colors.surfaceBorder}
            strokeWidth={2}
          />
        ))}
        <path
          d={d}
          fill="none"
          stroke={THEME.colors.orange}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - progress)}
        />
        {xy.map(([x, y], i) =>
          i / Math.max(1, points.length - 1) <= progress ? (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={11}
              fill="#fff"
              stroke={THEME.colors.orange}
              strokeWidth={5}
            />
          ) : null,
        )}
      </svg>
      {highlight ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            transform: `scale(${pop})`,
            fontSize: 56,
            fontWeight: THEME.fontWeights.heavy,
            color: trend === "down" ? THEME.colors.orange : THEME.colors.green,
          }}
        >
          {highlight}
        </div>
      ) : null}
      {unit ? (
        <div
          style={{
            position: "absolute",
            bottom: -8,
            left: 0,
            fontSize: 26,
            color: THEME.colors.surfaceTextMuted,
          }}
        >
          {unit}
        </div>
      ) : null}
    </div>
  );
};

import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { StageDemo } from "../../types/script";
import { Chip, Stage, useAtFrame, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "score" }>;

/** Balança com dois pratos; `tilt` em graus (negativo = pende à esquerda). */
const Balance: React.FC<{ tilt: number; yes: string; no: string }> = ({
  tilt,
  yes,
  no,
}) => {
  const arm = 150;
  const rad = (tilt * Math.PI) / 180;
  const pan = (side: -1 | 1, text: string, color: string) => {
    const x = 190 + side * arm * Math.cos(rad);
    const y = 90 + side * arm * Math.sin(rad);
    return (
      <g>
        <line
          x1={x}
          y1={y}
          x2={x - 50}
          y2={y + 90}
          stroke={THEME.colors.textMuted}
          strokeWidth="3"
        />
        <line
          x1={x}
          y1={y}
          x2={x + 50}
          y2={y + 90}
          stroke={THEME.colors.textMuted}
          strokeWidth="3"
        />
        <path
          d={`M${x - 70} ${y + 90} H${x + 70} Q${x} ${y + 140} ${x - 70} ${y + 90} Z`}
          fill={color}
        />
        <text
          x={x}
          y={y + 175}
          textAnchor="middle"
          fontFamily={THEME.fonts.heading}
          fontWeight={THEME.fontWeights.heavy}
          fontSize={side < 0 ? 32 : 24}
          fill={color}
        >
          {text}
        </text>
      </g>
    );
  };
  return (
    <svg
      width={380}
      height={330}
      viewBox="0 0 380 330"
      style={{ overflow: "visible" }}
    >
      <rect
        x="182"
        y="90"
        width="16"
        height="200"
        fill={THEME.colors.goldDeep}
      />
      <rect
        x="120"
        y="286"
        width="140"
        height="18"
        rx="6"
        fill={THEME.colors.goldDeep}
      />
      <line
        x1={190 - arm * Math.cos(rad)}
        y1={90 - arm * Math.sin(rad)}
        x2={190 + arm * Math.cos(rad)}
        y2={90 + arm * Math.sin(rad)}
        stroke={THEME.colors.gold}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="190" cy="90" r="14" fill={THEME.colors.gold} />
      {pan(-1, yes, THEME.colors.green)}
      {pan(1, no, THEME.colors.red)}
    </svg>
  );
};

/** Nota que conta até o valor, fatos que entram e balança que pende. */
export const ScoreStage: React.FC<Props> = ({
  value,
  at,
  label,
  chips,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = useAtFrame(at);
  const count = Math.round(
    interpolate(frame, [start, start + 26], [0, value], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const pop = useBeat(at);
  const tiltIn = useBeat(scale.at, { damping: 6, mass: 0.8 });
  const tilt = 16 * tiltIn + oscillate(frame, fps, 2.2) * 1.5;
  return (
    <Stage floor={false}>
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 20,
          width: 400,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: THEME.spacing.sm,
        }}
      >
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.heavy,
            fontSize: 230,
            lineHeight: 1,
            color: THEME.colors.green,
            textShadow: `0 0 50px ${THEME.colors.green}66`,
            opacity: Math.min(1, pop),
            transform: `scale(${0.7 + 0.3 * Math.min(1, pop)})`,
            transformOrigin: "0% 50%",
          }}
        >
          {count}
        </div>
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.bold,
            fontSize: 32,
            color: THEME.colors.textMuted,
            opacity: Math.min(1, pop),
          }}
        >
          {label}
        </div>
        {(chips ?? []).map((c, i) => (
          <Chip key={i} chip={c} size={34} />
        ))}
      </div>
      <div style={{ position: "absolute", right: 56, top: 70 }}>
        <Balance tilt={-tilt} yes={scale.yes} no={scale.no} />
      </div>
    </Stage>
  );
};

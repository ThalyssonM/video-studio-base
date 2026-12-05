import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { StageDemo } from "../../types/script";
import { useAtFrame, useBeat } from "./primitives";
import { Stage } from "./primitives";

type Props = Extract<StageDemo, { kind: "envelope" }>;
const { width: W } = LAYOUT.stage;

/** Mão genérica estilizada (silhueta), vinda de cima. */
const Hand: React.FC = () => (
  <svg width={190} height={300} viewBox="0 0 190 300">
    <rect
      x="52"
      y="0"
      width="86"
      height="150"
      rx="20"
      fill={THEME.colors.robotBodyLight}
    />
    <rect
      x="44"
      y="130"
      width="102"
      height="96"
      rx="34"
      fill={THEME.colors.textMuted}
    />
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={48 + i * 24}
        y={200}
        width={20}
        height={70 - Math.abs(i - 1.5) * 10}
        rx={10}
        fill={THEME.colors.textMuted}
      />
    ))}
    <rect
      x="18"
      y="160"
      width="34"
      height="70"
      rx="17"
      fill={THEME.colors.textMuted}
      transform="rotate(-25 35 195)"
    />
  </svg>
);

/** Envelope dourado desliza sobre a mesa escura; uma mão o pega; carimbo confirma. */
export const EnvelopeStage: React.FC<Props> = ({ label, grabAt, stamp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slide = useBeat(0.1, THEME.motion.springEnter);
  const grab = useAtFrame(grabAt);
  const reach = interpolate(frame, [grab - 12, grab], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lift = interpolate(frame, [grab + 4, grab + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampPop = useBeat(stamp?.at ?? 999, { damping: 10, mass: 0.5 });
  const envTop = 210 - lift * 120;
  const envLeft = interpolate(slide, [0, 1], [-520, W / 2 - 230]);
  const tilt = (1 - slide) * -10 + lift * -4 + oscillate(frame, fps, 4) * 0.6;

  return (
    <Stage spotX={0.5}>
      {/* mesa */}
      <div
        style={{
          position: "absolute",
          left: -60,
          right: -60,
          top: 280,
          bottom: -60,
          background: `linear-gradient(180deg, #1B140E 0%, ${THEME.stage.background} 100%)`,
          transform: "perspective(600px) rotateX(35deg)",
          transformOrigin: "50% 0%",
        }}
      />
      {/* sombra do envelope */}
      <div
        style={{
          position: "absolute",
          left: envLeft + 20,
          top: 400 - lift * 10,
          width: 420,
          height: 50,
          borderRadius: "50%",
          backgroundColor: "rgba(0,0,0,0.6)",
          filter: "blur(14px)",
          opacity: 1 - lift * 0.6,
        }}
      />
      {/* envelope */}
      <div
        style={{
          position: "absolute",
          left: envLeft,
          top: envTop,
          width: 460,
          height: 230,
          transform: `rotate(${tilt}deg)`,
        }}
      >
        <svg width={460} height={230} viewBox="0 0 460 230">
          <defs>
            <linearGradient id="env" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={THEME.colors.goldLight} />
              <stop offset="0.5" stopColor={THEME.colors.gold} />
              <stop offset="1" stopColor={THEME.colors.goldDeep} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="460" height="230" rx="10" fill="url(#env)" />
          <path
            d="M0 0 L230 130 L460 0"
            fill="none"
            stroke={THEME.colors.goldDeep}
            strokeWidth="4"
          />
          <circle cx="230" cy="130" r="26" fill={THEME.colors.red} />
          <circle
            cx="230"
            cy="130"
            r="14"
            fill="none"
            stroke={THEME.colors.goldLight}
            strokeWidth="3"
          />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 18,
            textAlign: "center",
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.heavy,
            fontSize: 34,
            letterSpacing: 4,
            color: THEME.colors.goldDeep,
          }}
        >
          {label}
        </div>
      </div>
      {/* mão */}
      <div
        style={{
          position: "absolute",
          left: W / 2 + 60,
          top: interpolate(reach, [0, 1], [-320, -60]) - lift * 120,
          transform: "rotate(18deg)",
          opacity: reach > 0 ? 1 : 0,
        }}
      >
        <Hand />
      </div>
      {stamp && stampPop > 0.001 ? (
        <div
          style={{
            position: "absolute",
            left: W / 2 - 270,
            top: 330,
            width: 540,
            padding: "10px 0",
            textAlign: "center",
            border: `6px solid ${THEME.colors.green}`,
            borderRadius: THEME.radii.sm,
            color: THEME.colors.green,
            backgroundColor: "rgba(7,6,10,0.85)",
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.heavy,
            fontSize: 42,
            letterSpacing: 2,
            transform: `rotate(-6deg) scale(${interpolate(stampPop, [0, 1], [2.2, 1])})`,
            opacity: Math.min(1, stampPop * 2),
          }}
        >
          {stamp.text}
        </div>
      ) : null}
    </Stage>
  );
};

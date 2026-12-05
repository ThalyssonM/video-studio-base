import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Stage, STAGE, Stamp, useCue, useFloat } from "./kit";

const C = THEME.colors;

type Props = {
  left: string;
  leftAt: number;
  right: string;
  rightAt: number;
  title: string;
  titleAt: number;
  meterLabel?: string;
  meterAt?: number;
};

/** Dois lados em diagonal (verde × vermelho), faíscas no choque e título carimbado. */
export const Versus: React.FC<Props> = ({
  left,
  leftAt,
  right,
  rightAt,
  title,
  titleAt,
  meterLabel,
  meterAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = useCue(leftAt);
  const r = useCue(rightAt);
  const vs = useCue(Math.max(leftAt, rightAt) + 0.15, THEME.motion.springPop);
  const meter = useCue(meterAt);
  const driftL = useFloat(0, 8);
  const driftR = useFloat(Math.PI, 8);
  const half = STAGE.width / 2;
  const nameStyle: React.CSSProperties = {
    position: "absolute",
    top: 34,
    fontSize: THEME.fontSizes.impact * 1.15,
    fontWeight: THEME.fontWeights.heavy,
    letterSpacing: -2,
  };
  const sparks = vs > 0.5 ? 14 : 0;

  return (
    <Stage shakeAt={[titleAt + 0.1]}>
      {/* lado A */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 0, 56% 0, 44% 100%, 0 100%)",
          background: `linear-gradient(135deg, ${C.greenSoft}, transparent 80%)`,
          transform: `translateX(${(1 - l) * -half}px)`,
          opacity: l,
        }}
      >
        <div style={{ ...nameStyle, left: 40 + driftL, color: C.rivalA }}>
          {left}
        </div>
      </div>
      {/* lado B */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)",
          background: `linear-gradient(225deg, ${C.redSoft}, transparent 80%)`,
          transform: `translateX(${(1 - r) * half}px)`,
          opacity: r,
        }}
      >
        <div style={{ ...nameStyle, right: 30 + driftR, color: C.rivalB }}>
          {right}
        </div>
      </div>
      {/* divisória */}
      <svg
        width={STAGE.width}
        height={STAGE.height}
        style={{ position: "absolute", inset: 0 }}
      >
        <line
          x1={STAGE.width * 0.56}
          y1={0}
          x2={STAGE.width * 0.44}
          y2={STAGE.height}
          stroke={C.orange}
          strokeWidth={6}
          strokeDasharray={`${STAGE.height * 1.1 * vs} 2000`}
        />
        {Array.from({ length: sparks }, (_, i) => {
          const life = ((frame + i * 7) % 24) / 24;
          const ang = random(`sa-${i}`) * Math.PI * 2;
          const d = 20 + life * 120;
          return (
            <circle
              key={i}
              cx={half + Math.cos(ang) * d}
              cy={STAGE.height * 0.42 + Math.sin(ang) * d * 0.7}
              r={4 * (1 - life)}
              fill={i % 2 ? C.orange : C.amber}
            />
          );
        })}
      </svg>
      {/* VS */}
      <div
        style={{
          position: "absolute",
          left: half - 56,
          top: STAGE.height * 0.42 - 56,
          width: 112,
          height: 112,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.orange,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 50,
          fontWeight: THEME.fontWeights.heavy,
          transform: `scale(${vs}) rotate(${interpolate(vs, [0, 1], [-90, 0])}deg)`,
          boxShadow: `0 0 50px ${C.orange}`,
        }}
      >
        VS
      </div>
      {/* título */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: STAGE.height * 0.6 + 6,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Stamp text={title} at={titleAt} rotate={-3} filled color={C.orange} />
      </div>
      {/* medidor dos dois lados */}
      {meterLabel && meterAt !== undefined ? (
        <div
          style={{
            position: "absolute",
            left: 40,
            right: 40,
            bottom: 26,
            display: "flex",
            alignItems: "center",
            gap: THEME.spacing.sm,
            opacity: meter,
            fontSize: THEME.fontSizes.label * 0.8,
            fontWeight: THEME.fontWeights.bold,
            color: C.textMuted,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {[C.rivalA, C.rivalB].map((color, i) => (
            <div
              key={color}
              style={{
                flex: 1,
                height: 16,
                borderRadius: THEME.radii.pill,
                backgroundColor: C.backgroundRaised,
                overflow: "hidden",
                order: i === 0 ? 0 : 2,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${interpolate(frame - meterAt * fps, [0, fps * 1.2], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                  backgroundColor: color,
                  marginLeft: i === 1 ? "auto" : 0,
                }}
              />
            </div>
          ))}
          <span style={{ order: 1 }}>{meterLabel}</span>
        </div>
      ) : null}
    </Stage>
  );
};

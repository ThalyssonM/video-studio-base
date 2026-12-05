import {
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { Timed } from "../../types/script";
import { Label, Stamp, useSecondsToFrames } from "./timed";

const C = THEME.colors;
const FLOAT_SECONDS = 2.2;

/** Reação que sobe e some (emoji ou palavra curta). */
const Reaction: React.FC<{ r: Timed; i: number }> = ({ r, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toFrames = useSecondsToFrames();
  const t = (frame - toFrames(r.at)) / (FLOAT_SECONDS * fps);
  if (t < 0 || t > 1) return null;
  // Limite à direita para que reações longas não passem da borda.
  const x = 6 + random(`rx-${i}`) * 58;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        bottom: `${interpolate(t, [0, 1], [0, 70])}%`,
        opacity: interpolate(t, [0, 0.15, 0.75, 1], [0, 1, 1, 0]),
        transform: `translateX(${oscillate(frame, fps, 1.3, i) * 12}px) scale(${interpolate(t, [0, 0.15], [0.5, 1], { extrapolateRight: "clamp" })})`,
        padding: `4px ${THEME.spacing.sm}px`,
        borderRadius: THEME.radii.pill,
        backgroundColor: C.surfaceRaised,
        boxShadow: THEME.shadows.soft,
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoLabel,
        fontWeight: THEME.fontWeights.heavy,
        color: C.surfaceText,
        whiteSpace: "nowrap",
      }}
    >
      {r.text}
    </div>
  );
};

/** Medidor de revolta que enche, com reações subindo e carimbo opcional. */
export const OutrageMeter: React.FC<{
  label: string;
  from: number;
  to: number;
  fillAt: number;
  fillSeconds: number;
  reactions?: Timed[];
  stamp?: Timed;
}> = ({ label, from, to, fillAt, fillSeconds, reactions = [], stamp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toFrames = useSecondsToFrames();
  const start = toFrames(fillAt);
  const level = interpolate(
    frame,
    [start, start + Math.max(1, toFrames(fillSeconds))],
    [from, to],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );
  // Tremor leve quando o medidor passa de 80%.
  const shake = level > 80 ? oscillate(frame, fps, 0.15) * 3 : 0;

  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        gap: THEME.spacing.sm,
      }}
    >
      {/* Reações sobem só na metade de cima, sem cobrir o medidor. */}
      <div style={{ position: "absolute", inset: "0 0 45% 0" }}>
        {reactions.map((r, i) => (
          <Reaction key={i} r={r} i={i} />
        ))}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <Label>{label}</Label>
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontSize: THEME.fontSizes.title * 0.7,
            fontWeight: THEME.fontWeights.heavy,
            color: C.orange,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(level)}%
        </div>
      </div>
      <div
        style={{
          height: 56,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.surfaceHeader,
          overflow: "hidden",
          transform: `translateX(${shake}px)`,
        }}
      >
        <div
          style={{
            width: `${level}%`,
            height: "100%",
            borderRadius: THEME.radii.pill,
            background: `linear-gradient(90deg, ${C.robotGlow}, ${C.orange})`,
          }}
        />
      </div>
      {stamp ? (
        <Stamp
          text={stamp.text}
          at={stamp.at}
          rotate={-6}
          style={{ left: THEME.spacing.md, top: THEME.spacing.lg }}
        />
      ) : null}
    </div>
  );
};

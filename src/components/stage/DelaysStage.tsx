import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { Hourglass } from "./Hourglass";
import { Mark, Stage, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "delays" }>;

const Row: React.FC<{
  label: string;
  ok: boolean;
  at: number;
  ghost?: boolean;
}> = ({ label, ok, at, ghost }) => {
  const pop = useBeat(at);
  const strike = useBeat(at + 0.25, THEME.motion.springEnter);
  const color = ghost
    ? THEME.colors.textSpoken
    : ok
      ? THEME.colors.green
      : THEME.colors.red;
  if (pop <= 0.001) return <div style={{ height: 76 }} />;
  return (
    <div
      style={{
        height: 76,
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.md,
        opacity: Math.min(1, pop),
        transform: `translateX(${(1 - pop) * -80}px)`,
      }}
    >
      <div
        style={{
          position: "relative",
          minWidth: 330,
          padding: `6px ${THEME.spacing.md}px`,
          borderRadius: THEME.radii.sm,
          border: `3px ${ghost ? "dashed" : "solid"} ${color}`,
          backgroundColor:
            ok && !ghost
              ? `${THEME.colors.green}22`
              : THEME.colors.backgroundRaised,
          fontFamily: THEME.fonts.heading,
          fontWeight: THEME.fontWeights.heavy,
          fontSize: 50,
          color: ghost ? THEME.colors.textMuted : THEME.colors.text,
          whiteSpace: "nowrap",
        }}
      >
        {label}
        {!ok && !ghost ? (
          <div
            style={{
              position: "absolute",
              left: 16,
              top: "50%",
              height: 6,
              width: `${strike * 85}%`,
              backgroundColor: THEME.colors.red,
              borderRadius: 3,
            }}
          />
        ) : null}
      </div>
      {ghost ? null : <Mark ok={ok} size={58} progress={strike} />}
    </div>
  );
};

/** Sequência de adiamentos: datas riscadas, data final confirmada e ampulheta. */
export const DelaysStage: React.FC<Props> = ({ steps, ghost }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  return (
    <Stage floor={false}>
      <div style={{ position: "absolute", left: 36, top: 30 }}>
        {steps.map((s, i) => (
          <div key={s.label}>
            <Row {...s} />
            {i < steps.length - 1 || ghost ? (
              <div
                style={{
                  marginLeft: 150,
                  height: 22,
                  width: 6,
                  borderRadius: 3,
                  backgroundColor: THEME.colors.textSpoken,
                  opacity:
                    frame >=
                    Math.round((steps[i + 1]?.at ?? ghost?.at ?? 0) * fps)
                      ? 1
                      : 0,
                }}
              />
            ) : null}
          </div>
        ))}
        {ghost ? (
          <Row label={ghost.label} ok={false} at={ghost.at} ghost />
        ) : null}
      </div>
      <div
        style={{
          position: "absolute",
          right: 60,
          top: 90,
          transform: `rotate(${interpolate(frame, [0, durationInFrames], [-6, 6])}deg)`,
        }}
      >
        <Hourglass
          height={280}
          frame={frame}
          progress={interpolate(frame, [0, durationInFrames], [0.3, 1])}
        />
      </div>
    </Stage>
  );
};

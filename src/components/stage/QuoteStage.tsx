import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { Stage, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "quote" }>;

/** Declaração atribuída (autor, cargo, citação e fonte) com carimbo. */
export const QuoteStage: React.FC<Props> = ({
  author,
  role,
  quote,
  source,
  stamp,
}) => {
  const frame = useCurrentFrame();
  const card = useBeat(0.05, THEME.motion.springEnter);
  const stampPop = useBeat(stamp?.at ?? 999, { damping: 10, mass: 0.5 });
  const initials = author
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  const typed = Math.floor(
    interpolate(frame, [12, 12 + quote.length * 0.9], [0, quote.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  return (
    <Stage floor={false}>
      <div
        style={{
          position: "absolute",
          left: 34,
          right: 34,
          top: 30,
          bottom: 30,
          borderRadius: THEME.radii.md,
          backgroundColor: THEME.colors.backgroundRaised,
          border: `2px solid ${THEME.colors.surfaceBorder}`,
          padding: THEME.spacing.lg,
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.md,
          transform: `translateY(${(1 - card) * 60}px)`,
          opacity: card,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: THEME.spacing.md,
          }}
        >
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: "50%",
              backgroundColor: THEME.colors.orange,
              color: THEME.colors.background,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: THEME.fonts.heading,
              fontWeight: THEME.fontWeights.heavy,
              fontSize: 36,
            }}
          >
            {initials}
          </div>
          <div style={{ fontFamily: THEME.fonts.heading }}>
            <div
              style={{
                fontWeight: THEME.fontWeights.heavy,
                fontSize: 42,
                color: THEME.colors.text,
              }}
            >
              {author}
            </div>
            <div
              style={{
                fontWeight: THEME.fontWeights.medium,
                fontSize: 28,
                color: THEME.colors.textMuted,
              }}
            >
              {role}
            </div>
          </div>
        </div>
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.bold,
            fontSize: 44,
            lineHeight: THEME.lineHeights.normal,
            color: THEME.colors.text,
            borderLeft: `6px solid ${THEME.colors.orange}`,
            paddingLeft: THEME.spacing.md,
          }}
        >
          “{quote.slice(0, typed)}
          {typed >= quote.length ? (
            "”"
          ) : (
            <span style={{ color: THEME.colors.orange }}>▍</span>
          )}
        </div>
        <div
          style={{
            marginTop: "auto",
            fontFamily: THEME.fonts.body,
            fontSize: 26,
            color: THEME.colors.textMuted,
          }}
        >
          {source}
        </div>
      </div>
      {stamp && stampPop > 0.001 ? (
        <div
          style={{
            position: "absolute",
            right: 50,
            bottom: 52,
            padding: "6px 26px",
            border: `6px solid ${THEME.colors.orange}`,
            borderRadius: THEME.radii.sm,
            color: THEME.colors.orange,
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.heavy,
            fontSize: 64,
            letterSpacing: 4,
            backgroundColor: "rgba(7,6,10,0.85)",
            transform: `rotate(-8deg) scale(${interpolate(stampPop, [0, 1], [2.4, 1])})`,
            opacity: Math.min(1, stampPop * 2),
          }}
        >
          {stamp.text}
        </div>
      ) : null}
    </Stage>
  );
};

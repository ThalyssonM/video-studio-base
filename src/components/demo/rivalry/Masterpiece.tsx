import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import type { RivalSide } from "../../../types/script";
import { Star } from "./illustrations";
import { sideColor, Stage, UiLabel, useBetween, useCue, usePulse } from "./kit";

const C = THEME.colors;

/** "Obra-prima" com estrelas e um contador de vezes zerado. */
export const Masterpiece: React.FC<{
  subject: string;
  subjectSide: RivalSide;
  subjectAt: number;
  warnAt: number;
  title: string;
  starsAt: number;
  counterLabel: string;
  counterTo: number;
  counterAt: number;
  counterEndAt: number;
}> = ({
  subject,
  subjectSide,
  subjectAt,
  warnAt,
  title,
  starsAt,
  counterLabel,
  counterTo,
  counterAt,
  counterEndAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const subj = useCue(subjectAt, THEME.motion.springPop);
  const warnF = frame - warnAt * fps;
  const warn = warnF >= 0 && warnF < fps * 0.8 ? Math.sin(warnF * 1.3) * 6 : 0;
  const titleIn = useCue(starsAt, THEME.motion.springPop);
  const counter = useCue(counterAt);
  const n = Math.max(
    1,
    Math.round(useBetween(counterAt, counterEndAt) * counterTo),
  );
  const punch = usePulse(counterEndAt, 0.5);
  const color = sideColor(subjectSide);

  return (
    <Stage tint={titleIn > 0 ? C.orangeSoft : undefined}>
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 40,
          transform: `scale(${subj}) rotate(${warn}deg)`,
          transformOrigin: "left center",
          padding: `6px ${THEME.spacing.md}px`,
          borderRadius: THEME.radii.pill,
          border: `3px solid ${color}`,
          color,
          fontSize: THEME.fontSizes.label,
          fontWeight: THEME.fontWeights.heavy,
          letterSpacing: 2,
        }}
      >
        {subject}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 96,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: THEME.spacing.sm,
        }}
      >
        <div style={{ display: "flex", gap: THEME.spacing.sm }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = interpolate(
              frame - (starsAt + i * 0.08) * fps,
              [0, 8],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return (
              <div
                key={i}
                style={{ transform: `scale(${s}) rotate(${(1 - s) * 90}deg)` }}
              >
                <Star size={64} />
              </div>
            );
          })}
        </div>
        <div
          style={{
            fontSize: THEME.fontSizes.impact * 1.1,
            fontWeight: THEME.fontWeights.heavy,
            opacity: titleIn,
            transform: `scale(${0.7 + 0.3 * titleIn})`,
            letterSpacing: -1,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          bottom: 30,
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.md,
          opacity: counter,
          transform: `translateY(${(1 - counter) * 30}px)`,
        }}
      >
        <UiLabel text={counterLabel} />
        <div style={{ display: "flex", gap: 6, flex: 1 }}>
          {Array.from({ length: counterTo }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 26,
                borderRadius: 6,
                backgroundColor: i < n ? C.orange : C.backgroundRaised,
              }}
            />
          ))}
        </div>
        <div
          style={{
            fontSize: THEME.fontSizes.impact * (0.8 + 0.3 * punch),
            fontWeight: THEME.fontWeights.heavy,
            color: C.orange,
            minWidth: 120,
            textAlign: "right",
          }}
        >
          {n}x
        </div>
      </div>
    </Stage>
  );
};

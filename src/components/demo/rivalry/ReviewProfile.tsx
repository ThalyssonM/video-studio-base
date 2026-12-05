import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Avatar } from "./illustrations";
import { ScoreChip, Stage, Stamp, UiLabel, useCue, useFloat } from "./kit";

const C = THEME.colors;

type Review = { game: string; score: number; at: number };

/** Lupa genérica. */
const Magnifier: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle
      cx={16}
      cy={16}
      r={11}
      fill="rgba(255,255,255,0.08)"
      stroke={C.orange}
      strokeWidth={4}
    />
    <path
      d="M 24 24 L 36 36"
      stroke={C.orange}
      strokeWidth={6}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Perfil genérico (sem nome real) com poucas avaliações; cartões-fantasma
 * atrás sugerem várias contas parecidas.
 */
export const ReviewProfile: React.FC<{
  user: string;
  countAt: number;
  reviews: Review[];
  emptyLabel: string;
  emptyAt: number;
  flagLabel: string;
  flagAt: number;
}> = ({ user, countAt, reviews, emptyLabel, emptyAt, flagLabel, flagAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = useCue(0.1);
  const count = useCue(countAt, THEME.motion.springPop);
  const empty = useCue(emptyAt);
  const ghost = useFloat(1, 6);
  const scanX = interpolate(frame, [0, fps * 2.2], [-60, 640], {
    extrapolateRight: "clamp",
  });
  const scanOn = frame < fps * 2.4;

  return (
    <Stage>
      {/* cartões-fantasma (outras contas) com parallax */}
      {[2, 1].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: 40 + k * 18,
            right: 40 - k * 18,
            top: 30 - k * 14 + ghost * (k / 2),
            bottom: 30 + k * 14,
            borderRadius: THEME.radii.md,
            backgroundColor: C.backgroundRaised,
            opacity: 0.35 * card,
            border: `2px solid ${C.stageLine}`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 30,
          bottom: 30,
          borderRadius: THEME.radii.md,
          backgroundColor: C.backgroundRaised,
          boxShadow: THEME.shadows.soft,
          padding: THEME.spacing.md,
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.sm,
          transform: `translateY(${(1 - card) * 40}px)`,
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
          <Avatar size={72} />
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: THEME.fontSizes.label * 1.1,
                fontWeight: THEME.fontWeights.heavy,
              }}
            >
              {user}
            </div>
            <div
              style={{
                fontSize: THEME.fontSizes.label * 0.8,
                color: C.textMuted,
              }}
            >
              avaliações:{" "}
              <span
                style={{
                  display: "inline-block",
                  color: C.orange,
                  fontWeight: THEME.fontWeights.heavy,
                  transform: `scale(${1 + 0.6 * count * (1 - count) * 4})`,
                }}
              >
                {count > 0.5 ? reviews.length : "—"}
              </span>
            </div>
          </div>
        </div>
        {reviews.map((r) => (
          <ReviewRow key={r.game} review={r} />
        ))}
        <div
          style={{
            flex: 1,
            borderRadius: THEME.radii.sm,
            border: `3px dashed ${C.textSpoken}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: THEME.fontSizes.label * 0.9,
            color: C.textMuted,
            opacity: empty,
            fontWeight: THEME.fontWeights.bold,
          }}
        >
          {emptyLabel}
        </div>
      </div>
      {scanOn ? (
        <div
          style={{
            position: "absolute",
            left: scanX,
            top: 70 + Math.sin(frame / 6) * 30,
          }}
        >
          <Magnifier size={110} />
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 30, bottom: 40 }}>
        <Stamp
          text={flagLabel}
          at={flagAt}
          rotate={-8}
          size={THEME.fontSizes.impact * 0.7}
        />
      </div>
      <div style={{ position: "absolute", left: 60, top: 6 }}>
        <UiLabel text="perfil" color={C.textSpoken} />
      </div>
    </Stage>
  );
};

const ReviewRow: React.FC<{ review: Review }> = ({ review }) => {
  const enter = useCue(review.at, THEME.motion.springPop);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.md,
        padding: `4px ${THEME.spacing.sm}px`,
        borderRadius: THEME.radii.sm,
        backgroundColor: C.stage,
        transform: `scale(${0.8 + 0.2 * enter})`,
        opacity: Math.min(1, enter * 1.4),
      }}
    >
      <div
        style={{
          flex: 1,
          fontSize: THEME.fontSizes.label * 1.1,
          fontWeight: THEME.fontWeights.bold,
        }}
      >
        {review.game}
      </div>
      <ScoreChip value={review.score} max={10} size={64} />
    </div>
  );
};

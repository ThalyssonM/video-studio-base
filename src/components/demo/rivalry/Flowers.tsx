import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { BankVault, Bouquet } from "./illustrations";
import { ScoreChip, Stage, STAGE, useCue } from "./kit";

const C = THEME.colors;

/** Avaliação zero por causa de flores × assalto a banco (contraste cômico). */
export const Flowers: React.FC<{
  review: string;
  reviewAt: number;
  bouquetAt: number;
  zoomAt: number;
  heistLabel: string;
  heistAt: number;
  punchLabel: string;
  punchAt: number;
}> = ({
  review,
  reviewAt,
  bouquetAt,
  zoomAt,
  heistLabel,
  heistAt,
  punchLabel,
  punchAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = useCue(reviewAt);
  const typed = Math.max(
    0,
    Math.min(review.length, Math.round((frame - (reviewAt + 0.3) * fps) * 1.6)),
  );
  const bq = useCue(bouquetAt, THEME.motion.springPop);
  const zoom = useCue(zoomAt);
  const heist = useCue(heistAt);
  const circle = interpolate(
    frame,
    [punchAt * fps, punchAt * fps + 14],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const punchIn = useCue(punchAt + 0.25, THEME.motion.springPop);
  // Buquê: pequeno no cartão → grande ao centro → lado direito do comparativo
  const bx = interpolate(
    heist,
    [0, 1],
    [
      interpolate(zoom, [0, 1], [560, STAGE.width / 2 - 130]),
      STAGE.width - 270,
    ],
  );
  const by = interpolate(
    heist,
    [0, 1],
    [interpolate(zoom, [0, 1], [40, 60]), 80],
  );
  const bs = interpolate(
    heist,
    [0, 1],
    [interpolate(zoom, [0, 1], [130, 260]), 220],
  );

  return (
    <Stage shakeAt={[zoomAt]}>
      {/* cartão da avaliação */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 30,
          padding: THEME.spacing.md,
          borderRadius: THEME.radii.md,
          backgroundColor: C.backgroundRaised,
          display: "flex",
          gap: THEME.spacing.md,
          alignItems: "center",
          opacity: card * (1 - zoom * 0.85) * (1 - heist),
          transform: `translateY(${(1 - card) * 30}px)`,
        }}
      >
        <ScoreChip value={0} max={10} size={84} />
        <div
          style={{
            fontSize: THEME.fontSizes.label,
            fontWeight: THEME.fontWeights.bold,
            lineHeight: THEME.lineHeights.normal,
            width: 400,
          }}
        >
          {review.slice(0, typed)}
          {typed < review.length ? (
            <span style={{ color: C.orange }}>▍</span>
          ) : null}
        </div>
      </div>
      {/* assalto a banco */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 60,
          opacity: heist,
          transform: `translateX(${(1 - heist) * -300}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        <BankVault size={230} />
        <div
          style={{
            fontSize: THEME.fontSizes.label * 0.9,
            fontWeight: THEME.fontWeights.heavy,
            color: C.green,
          }}
        >
          {heistLabel} ✓
        </div>
      </div>
      {/* buquê */}
      <div
        style={{
          position: "absolute",
          left: bx,
          top: by,
          transform: `scale(${bq})`,
          transformOrigin: "center",
        }}
      >
        <Bouquet size={bs} />
        <svg
          width={bs + 40}
          height={bs + 40}
          style={{
            position: "absolute",
            left: -20,
            top: -20,
            overflow: "visible",
          }}
        >
          <ellipse
            cx={(bs + 40) / 2}
            cy={(bs + 40) / 2}
            rx={bs / 2 + 14}
            ry={bs / 2 + 14}
            fill="none"
            stroke={C.red}
            strokeWidth={8}
            strokeDasharray={`${circle * 900} 2000`}
            strokeLinecap="round"
            transform={`rotate(-90 ${(bs + 40) / 2} ${(bs + 40) / 2})`}
          />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 24,
          transform: `scale(${punchIn}) rotate(-4deg)`,
          padding: `4px ${THEME.spacing.md}px`,
          borderRadius: THEME.radii.sm,
          backgroundColor: C.red,
          fontSize: THEME.fontSizes.label * 1.2,
          fontWeight: THEME.fontWeights.heavy,
          whiteSpace: "nowrap",
        }}
      >
        {punchLabel}
      </div>
    </Stage>
  );
};

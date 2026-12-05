import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Sparkle, WaterTemple } from "./illustrations";
import { ScoreChip, Stage, STAGE, Stamp, useCue, useFloat } from "./kit";

const C = THEME.colors;

/**
 * Antes × depois: o mesmo templo no visual clássico e no remake,
 * com divisória deslizante; depois, avaliações 0/10 e carimbo.
 */
export const Remaster: React.FC<{
  leftLabel: string;
  rightLabel: string;
  templeLabel: string;
  at: number;
  shadowLabel: string;
  shadowAt: number;
  reviews: number[];
  reviewsAt: number;
  stamp: string;
  stampAt: number;
}> = ({
  leftLabel,
  rightLabel,
  templeLabel,
  at,
  shadowLabel,
  shadowAt,
  reviews,
  reviewsAt,
  stamp,
  stampAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = useCue(at);
  const shadow = useCue(shadowAt);
  const rev = useCue(reviewsAt, THEME.motion.springPop);
  const dim = useCue(reviewsAt);
  const float = useFloat(0.5, 8);
  // Divisória: entra do canto e oscila entre os dois lados
  const split =
    interpolate(enter, [0, 1], [1, 0.5]) +
    Math.sin((frame / fps) * 1.4) * 0.12 * enter;
  const x = STAGE.width * split;
  const labelStyle: React.CSSProperties = {
    position: "absolute",
    top: 16,
    padding: `4px ${THEME.spacing.sm}px`,
    borderRadius: THEME.radii.pill,
    backgroundColor: "rgba(10, 9, 7, 0.7)",
    fontSize: THEME.fontSizes.label * 0.8,
    fontWeight: THEME.fontWeights.heavy,
    letterSpacing: 2,
  };

  return (
    <Stage shakeAt={[stampAt]}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(dim, [0, 1], [1, 0.45]),
        }}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <WaterTemple
            width={STAGE.width}
            height={STAGE.height}
            smooth={false}
            shadow={0}
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 0 0 ${x}px)`,
          }}
        >
          <WaterTemple
            width={STAGE.width}
            height={STAGE.height}
            smooth
            shadow={shadow}
          />
        </div>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: x - 3,
            width: 6,
            backgroundColor: C.text,
            boxShadow: `0 0 20px ${C.text}`,
          }}
        />
        <div style={{ ...labelStyle, left: 16, color: C.textMuted }}>
          {leftLabel}
        </div>
        <div style={{ ...labelStyle, right: 16, color: C.orange }}>
          {rightLabel}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 18,
            textAlign: "center",
            fontSize: THEME.fontSizes.impact * 0.62,
            fontWeight: THEME.fontWeights.heavy,
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
            opacity: enter,
          }}
        >
          {templeLabel}
        </div>
        {/* "sombra bonita" */}
        {shadow > 0.01
          ? [0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  right: 60 + i * 90,
                  top: 90 + (i % 2) * 60 + float * (i + 1) * 0.4,
                  transform: `scale(${shadow * (0.7 + 0.3 * Math.abs(Math.sin(frame / 8 + i)))})`,
                }}
              >
                <Sparkle size={40} color={C.amber} />
              </div>
            ))
          : null}
        <div
          style={{
            position: "absolute",
            right: 16,
            top: 70,
            transform: `scale(${shadow})`,
            transformOrigin: "right top",
            padding: `4px ${THEME.spacing.sm}px`,
            borderRadius: THEME.radii.sm,
            backgroundColor: C.amber,
            color: C.stage,
            fontSize: THEME.fontSizes.label * 0.8,
            fontWeight: THEME.fontWeights.heavy,
          }}
        >
          {shadowLabel}
        </div>
      </div>
      {/* avaliações 0 e 10 + carimbo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 110,
          display: "flex",
          justifyContent: "center",
          gap: THEME.spacing.lg,
        }}
      >
        {reviews.map((r, i) => (
          <div
            key={i}
            style={{
              transform: `translateY(${(1 - rev) * (i ? 1 : -1) * 200}px) rotate(${(i ? 6 : -6) * rev}deg)`,
              opacity: rev,
            }}
          >
            <ScoreChip value={r} max={10} size={120} />
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 50,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Stamp text={stamp} at={stampAt} color={C.red} rotate={-5} filled />
      </div>
    </Stage>
  );
};

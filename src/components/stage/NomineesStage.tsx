import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { SealedController } from "./Controller";
import { Chip, Stage, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "nominees" }>;
const { width: W } = LAYOUT.stage;

/** Lista real de indicados com um item em destaque e o controle lacrado. */
export const NomineesStage: React.FC<Props> = ({
  category,
  items,
  highlight,
  highlightNote,
  date,
  sealed,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const seal = useBeat(sealed?.at ?? 999, THEME.motion.springEnter);
  const hl = useBeat(0.5 + items.length * 0.12);
  const rowH = 54;
  return (
    <Stage
      floor={false}
      overlay={
        <>
          {date ? (
            <div style={{ position: "absolute", top: 26, right: 30 }}>
              <Chip
                chip={{ text: date.text, at: date.at, tone: "orange" }}
                size={36}
                filled
              />
            </div>
          ) : null}
          {sealed ? (
            <div
              style={{
                position: "absolute",
                right: 40,
                top: 110,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: THEME.spacing.sm,
                opacity: Math.min(1, seal * 1.4),
                transform: `translateX(${(1 - seal) * 380}px) rotate(${(1 - seal) * 12 - 4}deg)`,
              }}
            >
              <SealedController
                width={330}
                shine={interpolate(frame, [0, durationInFrames], [-0.2, 1.2])}
              />
              <Chip
                chip={{ text: sealed.text, at: sealed.at + 0.4, tone: "red" }}
                size={36}
              />
            </div>
          ) : null}
        </>
      }
    >
      <div
        style={{
          position: "absolute",
          left: 34,
          top: 28,
          width: W - 68,
          transformOrigin: "0% 0%",
          transform: `scale(${1 - 0.12 * seal})`,
          opacity: 1 - 0.55 * seal,
        }}
      >
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.bold,
            fontSize: 32,
            color: THEME.colors.textMuted,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: THEME.spacing.sm,
          }}
        >
          {category}
        </div>
        {items.map((item, i) => {
          const enter = Math.min(
            1,
            Math.max(
              0,
              (frame - (0.2 * fps + i * THEME.motion.staggerFrames)) / 8,
            ),
          );
          const isHl = i === highlight;
          return (
            <div
              key={item}
              style={{
                position: "relative",
                height: rowH,
                marginBottom: 8,
                display: "flex",
                alignItems: "center",
                gap: THEME.spacing.sm,
                padding: `0 ${THEME.spacing.md}px`,
                borderRadius: THEME.radii.sm,
                backgroundColor: isHl
                  ? THEME.colors.orange
                  : THEME.colors.backgroundRaised,
                color: isHl ? THEME.colors.background : THEME.colors.text,
                fontFamily: THEME.fonts.heading,
                fontWeight: isHl
                  ? THEME.fontWeights.heavy
                  : THEME.fontWeights.medium,
                fontSize: 36,
                opacity: enter * (isHl ? 1 : 1 - 0.45 * hl),
                transform: `translateX(${(1 - enter) * -60}px) scale(${isHl ? 1 + 0.04 * hl : 1})`,
                transformOrigin: "0% 50%",
                boxShadow: isHl
                  ? `0 0 ${40 * hl}px ${THEME.colors.orange}`
                  : undefined,
              }}
            >
              {item}
              {isHl && highlightNote ? (
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: 30,
                    padding: "2px 14px",
                    borderRadius: THEME.radii.pill,
                    backgroundColor: THEME.colors.background,
                    color: THEME.colors.orange,
                    opacity: hl,
                  }}
                >
                  {highlightNote}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

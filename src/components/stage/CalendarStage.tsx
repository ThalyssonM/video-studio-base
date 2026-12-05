import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { Hourglass } from "./Hourglass";
import { Chip, Stage, toneColor, useAtFrame, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "calendar" }>;
const WEEK = ["D", "S", "T", "Q", "Q", "S", "S"];
const CELL = 58;

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** Calendário animado com datas destacadas, ampulheta e contagem regressiva. */
export const CalendarStage: React.FC<Props> = ({
  month,
  daysInMonth,
  firstWeekday,
  marks,
  gap,
  clock,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clockPop = useBeat(clock?.at ?? 0);
  const gapFrame = useAtFrame(gap?.at ?? 0);
  const clockFrame = useAtFrame(clock?.at ?? 0);
  // Contagem: 72h → 24h até a data de lançamento (sobra 1 dia).
  const remaining = interpolate(
    frame,
    [clockFrame, gapFrame],
    [72 * 3600, 24 * 3600],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const markOf = (day: number) => marks.find((m) => m.day === day);

  return (
    <Stage
      floor={false}
      overlay={
        <div
          style={{
            position: "absolute",
            right: 26,
            top: 26,
            width: 330,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: THEME.spacing.sm,
          }}
        >
          <Hourglass
            height={150}
            frame={frame}
            progress={interpolate(frame, [0, durationInFrames], [0.15, 0.95])}
          />
          {clock ? (
            <div
              style={{
                textAlign: "center",
                opacity: Math.min(1, clockPop),
                transform: `scale(${clockPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: THEME.fonts.heading,
                  fontWeight: THEME.fontWeights.bold,
                  fontSize: 30,
                  color: THEME.colors.textMuted,
                }}
              >
                {clock.text}
              </div>
              <div
                style={{
                  fontFamily: THEME.fonts.mono,
                  fontWeight: THEME.fontWeights.bold,
                  fontSize: 54,
                  color:
                    frame >= gapFrame
                      ? THEME.colors.green
                      : THEME.colors.orange,
                }}
              >
                {pad(remaining / 3600)}:{pad((remaining % 3600) / 60)}:
                {pad(remaining % 60)}
              </div>
            </div>
          ) : null}
          {gap ? (
            <Chip
              chip={{ text: gap.text, at: gap.at, tone: "green" }}
              size={36}
              filled
            />
          ) : null}
        </div>
      }
    >
      <div style={{ position: "absolute", left: 30, top: 26 }}>
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontWeight: THEME.fontWeights.heavy,
            fontSize: 40,
            color: THEME.colors.text,
            marginBottom: 10,
          }}
        >
          {month}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(7, ${CELL}px)`,
            gap: 4,
          }}
        >
          {WEEK.map((d, i) => (
            <div
              key={`w${i}`}
              style={{
                textAlign: "center",
                fontFamily: THEME.fonts.heading,
                fontSize: 24,
                fontWeight: THEME.fontWeights.bold,
                color: THEME.colors.textSpoken,
              }}
            >
              {d}
            </div>
          ))}
          {Array.from({ length: firstWeekday }, (_, i) => (
            <div key={`e${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const mark = markOf(day);
            const enter = Math.min(1, Math.max(0, (frame - i * 0.6) / 6));
            const on = mark ? frame >= Math.round(mark.at * fps) : false;
            const color = toneColor(mark?.tone);
            const pulse = on
              ? 1 +
                0.12 *
                  Math.max(
                    0,
                    1 - (frame - Math.round((mark?.at ?? 0) * fps)) / 10,
                  )
              : 1;
            return (
              <div
                key={day}
                style={{
                  position: "relative",
                  height: CELL,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: THEME.fonts.heading,
                  fontWeight: on
                    ? THEME.fontWeights.heavy
                    : THEME.fontWeights.medium,
                  fontSize: on ? 32 : 26,
                  color: on ? THEME.colors.background : THEME.colors.textMuted,
                  backgroundColor: on ? color : THEME.colors.backgroundRaised,
                  boxShadow: on ? `0 0 26px ${color}` : undefined,
                  opacity: enter,
                  transform: `scale(${pulse})`,
                  zIndex: on ? 2 : 1,
                }}
              >
                {day}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: THEME.spacing.sm, marginTop: 14 }}>
          {marks.map((m) => (
            <Chip
              key={m.day}
              chip={{ text: m.label, at: m.at + 0.15, tone: m.tone }}
              size={30}
            />
          ))}
        </div>
      </div>
    </Stage>
  );
};

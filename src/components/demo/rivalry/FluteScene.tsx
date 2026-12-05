import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { FluteKid, Hourglass, MusicNote } from "./illustrations";
import { Stage, Stamp, UiLabel, useBetween, useCue } from "./kit";

const C = THEME.colors;

/** Anos de espera → o "grande inimigo": um menino de gorro verde tocando flauta. */
export const FluteScene: React.FC<{
  waitLabel: string;
  waitValue: string;
  waitAt: number;
  enemyAt: number;
  fluteAt: number;
  label: string;
  labelAt: number;
}> = ({ waitLabel, waitValue, waitAt, enemyAt, fluteAt, label, labelAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wait = useCue(waitAt);
  const sand = useBetween(waitAt, enemyAt);
  const kid = useCue(enemyAt, THEME.motion.springPop);
  const playing = useBetween(fluteAt, fluteAt + 0.3);
  const waitShift = useCue(enemyAt);
  const t = frame / fps - fluteAt;

  return (
    <Stage>
      {/* espera de anos (encolhe para o canto quando o "inimigo" aparece) */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: interpolate(waitShift, [0, 1], [110, 30]),
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.md,
          opacity: wait,
          transform: `scale(${interpolate(waitShift, [0, 1], [1.25, 0.8])})`,
          transformOrigin: "left top",
        }}
      >
        <Hourglass size={110} progress={sand} />
        <div>
          <UiLabel text={waitLabel} />
          <div
            style={{
              fontSize: THEME.fontSizes.impact,
              fontWeight: THEME.fontWeights.heavy,
              color: C.rivalA,
            }}
          >
            {waitValue}
          </div>
        </div>
      </div>
      {/* o "inimigo" */}
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: -10,
          transform: `translateY(${(1 - kid) * 300}px) scale(${0.6 + 0.4 * kid})`,
          transformOrigin: "bottom center",
          opacity: kid > 0.01 ? 1 : 0,
        }}
      >
        <FluteKid size={320} playing={playing} />
      </div>
      {/* notas musicais */}
      {playing > 0
        ? Array.from({ length: 6 }, (_, i) => {
            const life = ((t + i * 0.35) % 2.1) / 2.1;
            if (t + i * 0.35 < 0) return null;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  right: 230 - life * 160 + Math.sin(life * 9 + i) * 20,
                  bottom: 120 + life * 260,
                  opacity: (1 - life) * playing,
                  transform: `rotate(${Math.sin(life * 6 + i) * 20}deg)`,
                }}
              >
                <MusicNote
                  size={44 + (i % 3) * 8}
                  color={i % 2 ? C.orange : C.amber}
                />
              </div>
            );
          })
        : null}
      <div style={{ position: "absolute", left: 40, bottom: 50 }}>
        <Stamp
          text={label}
          at={labelAt}
          color={C.orange}
          rotate={-6}
          size={THEME.fontSizes.impact * 0.6}
        />
      </div>
    </Stage>
  );
};

import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { MysteryCard } from "./MysteryStage";
import {
  Chip,
  Flash,
  Stage,
  impactShake,
  useAtFrame,
  useBeat,
} from "./primitives";

type Props = Extract<StageDemo, { kind: "versus" }>;
const { width: W } = LAYOUT.stage;
const HALF = W / 2;

const Value: React.FC<{ text: string; color: string; size: number }> = ({
  text,
  color,
  size,
}) => (
  <div
    style={{
      fontFamily: THEME.fonts.heading,
      fontWeight: THEME.fontWeights.heavy,
      fontSize: size,
      lineHeight: 1,
      color,
      textShadow: `0 0 50px ${color}77`,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

const Label: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div
    style={{
      fontFamily: THEME.fonts.heading,
      fontWeight: THEME.fontWeights.bold,
      fontSize: 34,
      letterSpacing: 2,
      textTransform: "uppercase",
      color,
    }}
  >
    {text}
  </div>
);

/** Tela dividida: valor positivo vs. "?" que explode e revela um valor que despenca. */
export const VersusStage: React.FC<Props> = ({
  left,
  right,
  revealAt,
  chips,
}) => {
  const frame = useCurrentFrame();
  const reveal = useAtFrame(revealAt);
  const enter = useBeat(0, THEME.motion.springEnter);
  const t = frame - reveal;
  // queda dramática: entra do alto, bate, quica e continua afundando devagar
  const fall = interpolate(t, [0, 10], [-420, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const settle = useBeat(revealAt + 0.34, { damping: 7, mass: 0.6 });
  const sink = interpolate(t, [12, 200], [0, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y =
    t < 10 ? fall : -30 * (1 - settle) * Math.max(0, 1 - (t - 10) / 30) + sink;
  const valueTop = 70;
  return (
    <Stage
      floor={false}
      shakeY={impactShake(frame, reveal + 10, 20)}
      overlay={
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 26,
              display: "flex",
              justifyContent: "center",
              gap: THEME.spacing.sm,
            }}
          >
            {(chips ?? []).map((c, i) => (
              <Chip key={i} chip={c} size={34} />
            ))}
          </div>
          <Flash atFrame={reveal + 10} color={THEME.colors.red} />
        </>
      }
    >
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, ${THEME.colors.green}26 0%, transparent 50%, ${THEME.colors.red}26 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: HALF - 2,
          top: 20,
          bottom: 20,
          width: 4,
          backgroundColor: THEME.colors.textSpoken,
          transform: `scaleY(${enter})`,
        }}
      />
      {/* esquerda */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: HALF,
          top: valueTop,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: THEME.spacing.sm,
          transform: `translateX(${(1 - enter) * -200}px)`,
        }}
      >
        <div style={{ marginBottom: 36 }}>
          <Value text={left.value} color={THEME.colors.green} size={190} />
        </div>
        <Label text={left.label} color={THEME.colors.green} />
      </div>
      {/* direita: "?" antes da revelação */}
      {t < 0 ? (
        <div
          style={{
            position: "absolute",
            left: HALF + HALF / 2 - 95,
            top: 40,
            transform: `translateX(${(1 - enter) * 200}px) rotate(${t > -20 ? Math.sin(frame * 2) * 4 : 0}deg)`,
          }}
        >
          <MysteryCard size={190} seed="v" />
        </div>
      ) : null}
      {/* estilhaços do "?" */}
      {t >= 0 && t < 30
        ? Array.from({ length: 14 }, (_, i) => {
            const a = random(`sh${i}`) * Math.PI * 2;
            const v = 8 + random(`sv${i}`) * 14;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: HALF + HALF / 2 + Math.cos(a) * v * t,
                  top: 160 + Math.sin(a) * v * t + 0.6 * t * t,
                  width: 24 + random(`sz${i}`) * 30,
                  height: 18 + random(`sy${i}`) * 26,
                  backgroundColor:
                    i % 3 === 0
                      ? THEME.colors.orange
                      : THEME.colors.backgroundRaised,
                  border: `3px solid ${THEME.colors.orange}`,
                  transform: `rotate(${t * (random(`sr${i}`) * 30 - 15)}deg)`,
                  opacity: 1 - t / 30,
                }}
              />
            );
          })
        : null}
      {t >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: HALF,
            width: HALF,
            top: valueTop,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: THEME.spacing.sm,
          }}
        >
          <div style={{ transform: `translateY(${y}px)`, marginBottom: 36 }}>
            <Value text={right.value} color={THEME.colors.red} size={190} />
          </div>
          <Label text={right.label} color={THEME.colors.red} />
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: HALF,
            width: HALF,
            top: valueTop + 190 + 36 + THEME.spacing.sm,
            textAlign: "center",
          }}
        >
          <Label text={right.label} color={THEME.colors.red} />
        </div>
      )}
    </Stage>
  );
};

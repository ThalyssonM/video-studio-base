import {
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME } from "../../../config/theme";
import { Avatar } from "./illustrations";
import { formatScore, Stage, STAGE, UiLabel, useCue, usePulse } from "./kit";

const C = THEME.colors;

/** Nota dos usuários que despenca do alto e "quebra" ao cair; contraste com o hype. */
export const ScoreDrop: React.FC<{
  label: string;
  game: string;
  value: number;
  max: number;
  dropAt: number;
  punchAt?: number;
  caption?: string;
  captionAt?: number;
}> = ({ label, game, value, max, dropAt, punchAt, caption, captionAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dropFrame = Math.round(dropAt * fps);
  // Queda com quique (mola pouco amortecida)
  const fall = spring({
    frame: frame - dropFrame,
    fps,
    config: { damping: 9, mass: 0.8, stiffness: 140 },
  });
  const punch = usePulse(punchAt, 0.6);
  const cap = useCue(captionAt);
  const landed = frame >= dropFrame + 8;
  const gauge = interpolate(frame - dropFrame, [0, 14], [1, value / max], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const crowdIn = (i: number) =>
    spring({ frame: frame - 4 - i * 3, fps, config: THEME.motion.springPop });

  return (
    <Stage
      shakeAt={[dropAt + 0.27, ...(punchAt !== undefined ? [punchAt] : [])]}
      tint={landed ? C.redSoft : undefined}
    >
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 40,
          right: 40,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <UiLabel text={label} />
        <div
          style={{
            fontSize: THEME.fontSizes.label,
            fontWeight: THEME.fontWeights.heavy,
            color: C.text,
          }}
        >
          {game}
        </div>
      </div>
      {/* público entrando */}
      <div
        style={{
          position: "absolute",
          top: 76,
          left: 40,
          right: 40,
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          opacity: interpolate(cap, [0, 1], [0.9, 0.25]),
        }}
      >
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            style={{
              transform: `translateY(${(1 - crowdIn(i)) * -60}px)`,
              opacity: crowdIn(i),
            }}
          >
            <Avatar
              size={40}
              color={random(`c-${i}`) > 0.5 ? C.textMuted : C.textSpoken}
            />
          </div>
        ))}
      </div>
      {/* nota caindo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(fall, [0, 1], [-260, 128]),
          textAlign: "center",
          fontSize: THEME.fontSizes.score * (1 + 0.25 * punch),
          fontWeight: THEME.fontWeights.heavy,
          color: landed ? C.red : C.text,
          textShadow: landed ? `0 0 ${30 + 40 * punch}px ${C.red}` : undefined,
          opacity: frame >= dropFrame ? 1 : 0,
          letterSpacing: -3,
        }}
      >
        {formatScore(value, 1)}
        <span
          style={{ fontSize: THEME.fontSizes.score * 0.45, marginLeft: 12 }}
        >
          ▼
        </span>
      </div>
      {/* rachaduras no impacto */}
      {landed ? (
        <svg
          width={STAGE.width}
          height={STAGE.height}
          style={{ position: "absolute", inset: 0, opacity: 0.5 }}
        >
          {[
            [-1, 0.2],
            [1, -0.3],
            [-0.6, 1],
            [0.8, 0.9],
          ].map(([dx, dy], i) => (
            <path
              key={i}
              d={`M ${STAGE.width / 2} 290 l ${dx * 60} ${dy * 30} l ${dx * 40} ${dy * 40 + 10} l ${dx * 50} ${dy * 20}`}
              stroke={C.red}
              strokeWidth={3}
              fill="none"
            />
          ))}
        </svg>
      ) : null}
      {/* barra 0–10 */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 320,
          height: 18,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.backgroundRaised,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${gauge * 100}%`,
            height: "100%",
            backgroundColor: landed ? C.red : C.green,
          }}
        />
      </div>
      {/* hype × nota */}
      {caption ? (
        <div
          style={{
            position: "absolute",
            left: 40,
            right: 40,
            bottom: 24,
            opacity: cap,
            transform: `translateY(${(1 - cap) * 30}px)`,
            display: "flex",
            alignItems: "center",
            gap: THEME.spacing.sm,
            fontSize: THEME.fontSizes.label * 0.9,
            fontWeight: THEME.fontWeights.bold,
          }}
        >
          <span style={{ color: C.orange, whiteSpace: "nowrap" }}>
            {caption}
          </span>
          <div
            style={{
              flex: 1,
              height: 12,
              borderRadius: THEME.radii.pill,
              backgroundColor: C.orange,
              transform: `scaleX(${cap})`,
              transformOrigin: "left",
            }}
          />
        </div>
      ) : null}
    </Stage>
  );
};

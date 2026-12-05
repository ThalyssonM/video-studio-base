import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Stage, STAGE, UiLabel, useCue } from "./kit";

const C = THEME.colors;

/** Lista de reclamações → HUD de desempenho com contador de FPS e gráfico. */
export const FpsMeter: React.FC<{
  title: string;
  at: number;
  tag: string;
  tagAt: number;
  fps: number;
  fpsAt: number;
  caption: string;
}> = ({ title, at, tag, tagAt, fps: target, fpsAt, caption }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = useCue(at);
  const tagIn = useCue(tagAt, THEME.motion.springPop);
  const hud = useCue(fpsAt);
  const count = interpolate(
    frame,
    [fpsAt * fps, fpsAt * fps + 18],
    [60, target],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const jitter =
    frame > fpsAt * fps + 18
      ? Math.round((random(`j-${Math.floor(frame / 4)}`) - 0.5) * 2)
      : 0;
  const value = Math.round(count) + jitter;
  const W = STAGE.width - 80;
  const H = 110;
  const pts = Array.from({ length: 40 }, (_, i) => {
    const f = frame - (39 - i) * 2;
    const v =
      f < fpsAt * fps
        ? 60
        : target + (random(`g-${Math.floor(f / 2)}`) - 0.5) * 6;
    return `${(i / 39) * W},${H - (v / 70) * H}`;
  }).join(" ");

  return (
    <Stage>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 28,
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.md,
          opacity: head,
          transform: `translateY(${(1 - head) * -30}px)`,
        }}
      >
        <svg width={44} height={44} viewBox="0 0 24 24">
          <path d="M4 4 h16 v12 h-9 l-5 4 v-4 h-2 z" fill={C.orange} />
        </svg>
        <div
          style={{
            fontSize: THEME.fontSizes.label * 1.2,
            fontWeight: THEME.fontWeights.heavy,
            flex: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            transform: `scale(${tagIn})`,
            padding: `4px ${THEME.spacing.md}px`,
            borderRadius: THEME.radii.pill,
            backgroundColor: C.amber,
            color: C.stage,
            fontSize: THEME.fontSizes.label * 0.9,
            fontWeight: THEME.fontWeights.heavy,
          }}
        >
          {tag}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 110,
          opacity: hud,
          transform: `scale(${0.9 + 0.1 * hud})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: THEME.spacing.sm,
            fontFamily: THEME.fonts.mono,
          }}
        >
          <span
            style={{
              fontSize: THEME.fontSizes.score,
              fontWeight: THEME.fontWeights.heavy,
              color: C.amber,
            }}
          >
            {value}
          </span>
          <span
            style={{
              fontSize: THEME.fontSizes.impact * 0.6,
              fontWeight: THEME.fontWeights.bold,
              color: C.textMuted,
            }}
          >
            FPS
          </span>
          <span style={{ marginLeft: "auto" }}>
            <UiLabel text={caption} />
          </span>
        </div>
        <svg width={W} height={H} style={{ marginTop: 8 }}>
          <line
            x1={0}
            x2={W}
            y1={H - (60 / 70) * H}
            y2={H - (60 / 70) * H}
            stroke={C.green}
            strokeDasharray="8 8"
            strokeWidth={2}
          />
          <polyline
            points={pts}
            fill="none"
            stroke={C.amber}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Stage>
  );
};

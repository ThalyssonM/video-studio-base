import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import { Chip, Stage, useAtFrame, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "map" }>;
const { width: W, height: H } = LAYOUT.stage;
const S = THEME.stage;

/** Ilha orgânica gerada por semente (formato genérico, não é um mapa real). */
const islandPath = (cx: number, cy: number, r: number, seed: string) => {
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.7 + random(`${seed}${i}`) * 0.5);
    return [cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr];
  });
  return (
    pts
      .map(([x, y], i) => {
        const [nx, ny] = pts[(i + 1) % n];
        return `${i === 0 ? `M${x} ${y}` : ""} Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
      })
      .join(" ") + " Z"
  );
};

const ISLANDS = [
  { x: 260, y: 230, r: 150, s: "a" },
  { x: 560, y: 160, r: 90, s: "b" },
  { x: 620, y: 360, r: 70, s: "c" },
  { x: 120, y: 420, r: 45, s: "d" },
];

/** Cronômetro analógico rodando rápido. */
const Stopwatch: React.FC<{ seconds: number }> = ({ seconds }) => {
  const a = (seconds * 360) / 60;
  return (
    <svg width={190} height={220} viewBox="0 0 190 220">
      <rect
        x="80"
        y="0"
        width="30"
        height="22"
        rx="6"
        fill={THEME.colors.textMuted}
      />
      <circle
        cx="95"
        cy="122"
        r="88"
        fill={THEME.colors.backgroundRaised}
        stroke={THEME.colors.orange}
        strokeWidth="10"
      />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="95"
          y1="46"
          x2="95"
          y2={i % 3 === 0 ? 62 : 56}
          stroke={THEME.colors.textMuted}
          strokeWidth="4"
          transform={`rotate(${i * 30} 95 122)`}
        />
      ))}
      <line
        x1="95"
        y1="122"
        x2="95"
        y2="54"
        stroke={THEME.colors.orange}
        strokeWidth="6"
        strokeLinecap="round"
        transform={`rotate(${a} 95 122)`}
      />
      <circle cx="95" cy="122" r="9" fill={THEME.colors.orange} />
    </svg>
  );
};

/** Mapa tropical genérico que se desdobra, com cronômetro e horas correndo. */
export const MapStage: React.FC<Props> = ({ timerAt, label }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const unfold = useBeat(0, THEME.motion.springEnter);
  const timer = useBeat(timerAt);
  const timerFrame = useAtFrame(timerAt);
  const hours = Math.max(0, (frame - timerFrame) / fps) * 9;
  const pan = interpolate(frame, [0, durationInFrames], [0, -50]);
  return (
    <Stage
      floor={false}
      zoomTo={1.12}
      overlay={
        <>
          <div
            style={{
              position: "absolute",
              right: 26,
              top: 24,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${timer})`,
              opacity: Math.min(1, timer),
            }}
          >
            <Stopwatch seconds={hours * 6} />
            <div
              style={{
                marginTop: 4,
                fontFamily: THEME.fonts.mono,
                fontWeight: THEME.fontWeights.bold,
                fontSize: 52,
                color: THEME.colors.text,
                backgroundColor: "rgba(7,6,10,0.8)",
                borderRadius: THEME.radii.sm,
                padding: "0 14px",
              }}
            >
              {String(Math.floor(hours)).padStart(2, "0")}h
            </div>
          </div>
          {label ? (
            <div style={{ position: "absolute", left: 30, bottom: 30 }}>
              <Chip
                chip={{ text: label, at: timerAt + 0.8, tone: "orange" }}
                size={40}
                filled
              />
            </div>
          ) : null}
        </>
      }
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${pan}px) perspective(900px) rotateX(${(1 - unfold) * 70}deg) scaleY(${0.2 + 0.8 * unfold})`,
          transformOrigin: "50% 0%",
          opacity: Math.min(1, unfold * 2),
        }}
      >
        <svg width={W + 80} height={H} viewBox={`0 0 ${W + 80} ${H}`}>
          <rect width={W + 80} height={H} fill={S.sea} />
          {/* ondas */}
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M${(i * 97) % (W + 80)} ${30 + ((i * 53) % (H - 60))} q14 -8 28 0 t28 0`}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="3"
              fill="none"
            />
          ))}
          {ISLANDS.map((isl) => (
            <g key={isl.s}>
              <path
                d={islandPath(isl.x, isl.y, isl.r + 14, isl.s)}
                fill={S.land}
              />
              <path
                d={islandPath(isl.x, isl.y, isl.r * 0.82, isl.s)}
                fill={S.jungle}
              />
            </g>
          ))}
          {/* estradas */}
          <path
            d="M120 240 C200 180 300 300 400 220"
            stroke={THEME.colors.goldLight}
            strokeWidth="5"
            fill="none"
            strokeDasharray="14 8"
            opacity="0.7"
          />
          <path
            d="M260 120 L270 340"
            stroke={THEME.colors.goldLight}
            strokeWidth="5"
            fill="none"
            strokeDasharray="14 8"
            opacity="0.7"
          />
          {/* dobras do papel */}
          {[1, 2, 3].map((i) => (
            <line
              key={i}
              x1={(i * (W + 80)) / 4}
              y1="0"
              x2={(i * (W + 80)) / 4}
              y2={H}
              stroke="rgba(0,0,0,0.25)"
              strokeWidth="3"
            />
          ))}
          {/* pinos */}
          {[
            [230, 200],
            [560, 150],
            [620, 350],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={10 + 3 * Math.sin(frame / 8 + i)}
              fill={THEME.colors.orange}
              stroke="#fff"
              strokeWidth="3"
            />
          ))}
        </svg>
      </div>
    </Stage>
  );
};

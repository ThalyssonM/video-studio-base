import { interpolate } from "remotion";
import { THEME } from "../../../config/theme";
import type { RivalSide } from "../../../types/script";
import {
  ScoreChip,
  sideColor,
  Stage,
  STAGE,
  Stamp,
  UiLabel,
  useBetween,
  useCue,
} from "./kit";

const C = THEME.colors;

/** Notas da crítica (iguais) → notas dos usuários caindo → pergunta e resposta. */
export const Verdict: React.FC<{
  label: string;
  critics: { name: string; score: number; side: RivalSide }[];
  criticAt: number;
  dropAt: number;
  title: string;
  titleAt: number;
  answer: string;
  answerAt: number;
}> = ({
  label,
  critics,
  criticAt,
  dropAt,
  title,
  titleAt,
  answer,
  answerAt,
}) => {
  const tiles = useCue(criticAt);
  const count = useBetween(criticAt + 0.1, criticAt + 1.0);
  const drop = useBetween(dropAt, dropAt + 1.6);
  const dim = useCue(titleAt);
  const ans = useCue(answerAt, THEME.motion.springPop);
  const W = STAGE.width - 80;
  const H = 120;
  const line = (seed: number) =>
    Array.from({ length: 30 }, (_, i) => {
      const x = (i / 29) * W;
      const fall = Math.max(0, i / 29 - (1 - drop)) / Math.max(0.001, drop);
      const y = 12 + fall * drop * (H - 30) + Math.sin(i * 1.7 + seed) * 5;
      return `${x},${y}`;
    }).join(" ");

  return (
    <Stage shakeAt={[titleAt, answerAt]}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: THEME.spacing.lg,
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.sm,
          opacity: interpolate(dim, [0, 1], [1, 0.3]),
        }}
      >
        <UiLabel text={label} />
        <div style={{ display: "flex", gap: THEME.spacing.md }}>
          {critics.map((c, i) => (
            <div
              key={c.name}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: THEME.spacing.sm,
                padding: THEME.spacing.sm,
                borderRadius: THEME.radii.md,
                backgroundColor: C.backgroundRaised,
                borderTop: `6px solid ${sideColor(c.side)}`,
                opacity: tiles,
                transform: `translateY(${(1 - tiles) * (i ? 40 : -40)}px)`,
              }}
            >
              <ScoreChip
                value={Math.round(c.score * count)}
                max={100}
                size={92}
              />
              <div
                style={{
                  fontSize: THEME.fontSizes.label * 0.95,
                  fontWeight: THEME.fontWeights.heavy,
                }}
              >
                {c.name}
              </div>
            </div>
          ))}
        </div>
        <svg width={W} height={H} style={{ opacity: drop > 0 ? 1 : 0.25 }}>
          {critics.map((c, i) => (
            <polyline
              key={c.name}
              points={line(i * 2)}
              fill="none"
              stroke={drop > 0 ? C.red : sideColor(c.side)}
              strokeWidth={5}
              strokeLinejoin="round"
              transform={`translate(0 ${i * 10})`}
            />
          ))}
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 70,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Stamp
          text={title}
          at={titleAt}
          color={C.orange}
          rotate={-3}
          size={THEME.fontSizes.impact * 0.72}
          filled
          maxWidth={720}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 268,
          textAlign: "center",
          fontSize: THEME.fontSizes.score * 0.95,
          fontWeight: THEME.fontWeights.heavy,
          color: C.orange,
          transform: `scale(${ans})`,
          opacity: Math.min(1, ans * 1.5),
          textShadow: `0 0 40px ${C.orange}`,
          letterSpacing: -2,
        }}
      >
        {answer}
      </div>
    </Stage>
  );
};

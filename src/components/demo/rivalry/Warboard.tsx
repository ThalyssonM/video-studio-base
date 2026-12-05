import { useCurrentFrame } from "remotion";
import { THEME } from "../../../config/theme";
import type { RivalSide } from "../../../types/script";
import { ScoreChip, sideColor, Stage, UiLabel, useCue } from "./kit";

const C = THEME.colors;

type Side = {
  name: string;
  line: string;
  score: number;
  side: RivalSide;
  at: number;
};

const SideCard: React.FC<{ s: Side; align: "left" | "right" }> = ({
  s,
  align,
}) => {
  const enter = useCue(s.at);
  const color = sideColor(s.side);
  return (
    <div
      style={{
        flex: 1,
        padding: THEME.spacing.md,
        borderRadius: THEME.radii.md,
        background: `linear-gradient(180deg, ${s.side === "a" ? C.greenSoft : C.redSoft}, transparent)`,
        border: `3px solid ${color}`,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : "flex-end",
        gap: THEME.spacing.sm,
        opacity: enter,
        transform: `translateX(${(1 - enter) * (align === "left" ? -200 : 200)}px)`,
        textAlign: align,
      }}
    >
      <div
        style={{
          fontSize: THEME.fontSizes.impact * 0.8,
          fontWeight: THEME.fontWeights.heavy,
          color,
        }}
      >
        {s.name}
      </div>
      <ScoreChip value={s.score} max={10} size={84} />
      <div
        style={{
          fontSize: THEME.fontSizes.label * 0.85,
          fontWeight: THEME.fontWeights.bold,
          color: C.textMuted,
        }}
      >
        {s.line}
      </div>
    </div>
  );
};

/** Placar dividido entre os dois lados, com a "vítima" isolada e confusa no meio. */
export const Warboard: React.FC<{
  label: string;
  sides: Side[];
  middle: { name: string; line: string; at: number };
}> = ({ label, sides, middle }) => {
  const frame = useCurrentFrame();
  const head = useCue(0.05);
  const mid = useCue(middle.at, THEME.motion.springPop);
  const lineIn = useCue(middle.at + 0.8);
  const tremble = mid > 0.9 ? Math.sin(frame * 1.7) * 2 : 0;
  const [a, b] = sides;
  return (
    <Stage>
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: THEME.spacing.lg,
          paddingTop: THEME.spacing.md,
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.sm,
        }}
      >
        <div style={{ opacity: head, alignSelf: "center" }}>
          <UiLabel text={label} />
        </div>
        <div style={{ display: "flex", gap: 160, height: 250 }}>
          {a ? <SideCard s={a} align="left" /> : null}
          {b ? <SideCard s={b} align="right" /> : null}
        </div>
      </div>
      {/* vítima no meio */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 150,
          transform: `translateX(-50%) translateX(${tremble}px) scale(${mid})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          width: 190,
        }}
      >
        <div style={{ display: "flex", gap: 6 }}>
          {["?", "?", "?"].map((q, i) => (
            <span
              key={i}
              style={{
                fontSize: 36,
                fontWeight: THEME.fontWeights.heavy,
                color: C.amber,
                transform: `translateY(${Math.sin(frame / 5 + i * 2) * 6}px)`,
              }}
            >
              {q}
            </span>
          ))}
        </div>
        <div
          style={{
            padding: `6px ${THEME.spacing.sm}px`,
            borderRadius: THEME.radii.sm,
            backgroundColor: C.surface,
            color: C.surfaceText,
            fontSize: THEME.fontSizes.label * 0.9,
            fontWeight: THEME.fontWeights.heavy,
            whiteSpace: "nowrap",
          }}
        >
          {middle.name}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 22,
          textAlign: "center",
          opacity: lineIn,
          fontSize: THEME.fontSizes.label,
          fontWeight: THEME.fontWeights.bold,
          color: C.amber,
        }}
      >
        {middle.line}
      </div>
    </Stage>
  );
};

import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { StageDemo } from "../../types/script";
import { Chip, Stage, useBeat } from "./primitives";

type Props = Extract<StageDemo, { kind: "mystery" }>;
const { width: W } = LAYOUT.stage;

/** Cartão com um número escondido: dígitos embaralhando atrás de um "?" com falhas. */
export const MysteryCard: React.FC<{ size: number; seed?: string }> = ({
  size,
  seed = "m",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glitch = random(`${seed}${Math.floor(frame / 3)}`) > 0.82;
  const dx = glitch ? (random(`${seed}x${frame}`) - 0.5) * 24 : 0;
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size * 1.2,
        borderRadius: THEME.radii.md,
        border: `4px solid ${THEME.colors.orange}`,
        backgroundColor: THEME.colors.backgroundRaised,
        boxShadow: `0 0 ${40 + oscillate(frame, fps, 1.5) * 20}px ${THEME.colors.orange}66`,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* dígitos embaralhando (borrados) */}
      <div
        style={{
          position: "absolute",
          fontFamily: THEME.fonts.mono,
          fontWeight: THEME.fontWeights.bold,
          fontSize: size * 0.5,
          color: THEME.colors.textSpoken,
          filter: "blur(6px)",
          opacity: 0.6,
        }}
      >
        {Math.floor(random(`${seed}d${Math.floor(frame / 2)}`) * 90 + 10)}
      </div>
      <div
        style={{
          position: "relative",
          fontFamily: THEME.fonts.heading,
          fontWeight: THEME.fontWeights.heavy,
          fontSize: size * 0.8,
          color: THEME.colors.orange,
          transform: `translateX(${dx}px)`,
          textShadow: glitch
            ? `6px 0 ${THEME.colors.red}, -6px 0 ${THEME.colors.green}`
            : "none",
        }}
      >
        ?
      </div>
    </div>
  );
};

/** Número misterioso que "muda tudo". */
export const MysteryStage: React.FC<Props> = ({ label, at }) => {
  const pop = useBeat(at);
  return (
    <Stage
      overlay={
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 36,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Chip
            chip={{ text: label, at: at + 0.6, tone: "orange" }}
            size={38}
          />
        </div>
      }
    >
      <div
        style={{
          position: "absolute",
          left: W / 2 - 130,
          top: 34,
          transform: `scale(${pop}) rotate(${(1 - pop) * 30}deg)`,
          opacity: Math.min(1, pop),
        }}
      >
        <MysteryCard size={260} />
      </div>
    </Stage>
  );
};

import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import type { RivalSide } from "../../../types/script";
import { sideColor, Stage, useCue, usePulse } from "./kit";

const C = THEME.colors;

const Option: React.FC<{ label: string; side: RivalSide; at: number }> = ({
  label,
  side,
  at,
}) => {
  const enter = useCue(at, THEME.motion.springPop);
  const pulse = usePulse(at + 0.2, 0.7);
  const color = sideColor(side);
  return (
    <div
      style={{
        flex: 1,
        padding: `${THEME.spacing.md}px ${THEME.spacing.sm}px`,
        borderRadius: THEME.radii.md,
        backgroundColor: color,
        color: C.text,
        textAlign: "center",
        fontSize: THEME.fontSizes.label * 1.1,
        fontWeight: THEME.fontWeights.heavy,
        transform: `scale(${enter * (1 + 0.08 * pulse)})`,
        boxShadow: `0 0 ${20 + 30 * pulse}px ${color}`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

/** Pergunta final, escolha entre os lados e assinatura do canal. */
export const Poll: React.FC<{
  question: string;
  questionAt: number;
  choice: string;
  choiceAt: number;
  options: { label: string; side: RivalSide; at: number }[];
  brand: string;
  brandAt: number;
}> = ({ question, questionAt, choice, choiceAt, options, brand, brandAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = useCue(questionAt, THEME.motion.springPop);
  const ch = useCue(choiceAt, THEME.motion.springPop);
  const brandIn = useCue(brandAt, THEME.motion.springPop);
  const sweep = interpolate(
    frame,
    [(brandAt + 0.2) * fps, (brandAt + 0.9) * fps],
    [-40, 140],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const out = useCue(brandAt);
  // Balões de comentário surgindo (sem conteúdo inventado)
  const bubbles = Array.from({ length: 6 }, (_, i) => {
    const start = choiceAt + 2.6 + i * 0.35;
    const p = interpolate(frame, [start * fps, start * fps + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return { p, side: (i % 2 ? "b" : "a") as RivalSide, i };
  });

  return (
    <Stage>
      {/* tela dividida */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          opacity: 1 - out,
        }}
      >
        <div
          style={{
            flex: 1,
            background: `linear-gradient(90deg, ${C.greenSoft}, transparent)`,
          }}
        />
        <div
          style={{
            flex: 1,
            background: `linear-gradient(270deg, ${C.redSoft}, transparent)`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: THEME.spacing.lg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: THEME.spacing.md,
          opacity: 1 - out,
          transform: `scale(${1 - 0.1 * out})`,
        }}
      >
        <div
          style={{
            fontSize: THEME.fontSizes.impact * 0.82,
            fontWeight: THEME.fontWeights.heavy,
            textAlign: "center",
            lineHeight: THEME.lineHeights.tight,
            transform: `scale(${q})`,
            opacity: Math.min(1, q * 1.5),
            letterSpacing: -1,
          }}
        >
          {question}
        </div>
        <div
          style={{
            fontSize: THEME.fontSizes.impact * 0.7,
            fontWeight: THEME.fontWeights.heavy,
            color: C.orange,
            transform: `scale(${ch})`,
            opacity: Math.min(1, ch * 1.5),
          }}
        >
          {choice}
        </div>
        <div style={{ display: "flex", gap: THEME.spacing.md, width: "100%" }}>
          {options.map((o) => (
            <Option key={o.label} {...o} />
          ))}
        </div>
        <div style={{ display: "flex", gap: THEME.spacing.sm }}>
          {bubbles.map(({ p, side, i }) => (
            <div
              key={i}
              style={{
                width: 64,
                height: 40,
                borderRadius: 14,
                backgroundColor: sideColor(side),
                transform: `scale(${p}) translateY(${(1 - p) * 20}px)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
              }}
            >
              {[0, 1, 2].map((d) => (
                <div
                  key={d}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: C.text,
                    opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 5 + d)),
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* assinatura do canal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: THEME.spacing.md,
          transform: `scale(${brandIn})`,
          opacity: Math.min(1, brandIn * 1.4),
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 32,
            backgroundColor: C.robotBody,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            boxShadow: `0 0 50px ${C.orangeSoft}`,
          }}
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: 42,
                borderRadius: 11,
                backgroundColor: C.robotGlow,
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            fontSize: THEME.fontSizes.score * 1.1,
            fontWeight: THEME.fontWeights.heavy,
            color: C.orange,
            letterSpacing: -4,
          }}
        >
          {brand}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${sweep}%`,
              width: "30%",
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
            }}
          />
        </div>
      </div>
    </Stage>
  );
};

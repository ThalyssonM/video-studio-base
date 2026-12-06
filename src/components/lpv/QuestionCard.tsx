import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import { oscillate } from "../../lib/motion";
import type { LpvCard } from "../../types/script";

type QuestionSpec = Extract<LpvCard, { kind: "question" }>;

const normalize = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Pergunta final (STYLE_GUIDE.md §9): texto grande, dois lados claros
 * e chamada para comentar. Movimento discreto para manter a atenção
 * durante a leitura.
 */
export const QuestionCard: React.FC<{
  card: QuestionSpec;
  from: number;
  /** Converte tempos da narração em frames locais (para `focus`). */
  toLocal?: (at: number) => number;
}> = ({ card, from, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const local = frame - from;
  const { question } = LAYOUT.lpv;
  const pop = (delay: number) =>
    spring({ frame: local - delay, fps, config: THEME.motion.springPop });
  const kicker = pop(0);
  const optionsIn = pop(10 + card.lines.length * 6);
  const ctaIn = pop(22 + card.lines.length * 6);
  const pulse = (phase: number) =>
    1 + 0.035 * Math.max(0, oscillate(local, fps, 1.6, phase));
  // Lado em destaque (o mascote aponta para ele): cresce, o outro recua.
  const focusKeys = toLocal ? (card.focus ?? []) : [];
  const currentFocus = [...focusKeys]
    .reverse()
    .find((f) => toLocal!(f.at) <= frame);
  const focusPop = currentFocus
    ? spring({
        frame: frame - toLocal!(currentFocus.at),
        fps,
        config: THEME.motion.springPop,
      })
    : 0;
  const emphasis = (i: number) => {
    if (!currentFocus || currentFocus.side === "both") {
      return { scale: 1 + 0.04 * focusPop, opacity: 1 };
    }
    return currentFocus.side === i
      ? { scale: 1 + 0.1 * focusPop, opacity: 1 }
      : { scale: 1 - 0.06 * focusPop, opacity: 1 - 0.45 * focusPop };
  };

  return (
    <div
      style={{
        position: "absolute",
        top: question.top,
        height: question.bottom - question.top,
        left: SAFE_ZONE.left,
        width: LAYOUT.contentWidth,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: THEME.spacing.lg,
        fontFamily: THEME.fonts.heading,
        textAlign: "center",
      }}
    >
      <div
        style={{
          transform: `scale(${kicker})`,
          padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
          borderRadius: THEME.radii.pill,
          backgroundColor: THEME.colors.orange,
          color: THEME.colors.tagText,
          fontSize: THEME.fontSizes.lpvTag * 1.5,
          fontWeight: THEME.fontWeights.heavy,
          letterSpacing: 3,
        }}
      >
        {card.kicker}
      </div>
      <div>
        {card.lines.map((line, i) => {
          const p = pop(4 + i * 6);
          const accents = new Set((line.accent ?? []).map(normalize));
          return (
            <div
              key={i}
              style={{
                fontSize: THEME.fontSizes.lpvQuestion,
                fontWeight: THEME.fontWeights.heavy,
                lineHeight: THEME.lineHeights.normal,
                letterSpacing: -1.5,
                color: THEME.colors.text,
                opacity: Math.min(1, p * 1.5),
                transform: `translateY(${(1 - p) * 40}px)`,
                textShadow: THEME.shadows.soft,
              }}
            >
              {line.text.split(" ").map((word, j) => (
                <span
                  key={j}
                  style={{
                    color: accents.has(normalize(word))
                      ? THEME.colors.orange
                      : undefined,
                  }}
                >
                  {j > 0 ? " " : ""}
                  {word}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: THEME.spacing.md }}>
        {card.options.map((option, i) => (
          <div
            key={option}
            style={{
              minWidth: 330,
              padding: `${THEME.spacing.md}px ${THEME.spacing.lg}px`,
              borderRadius: THEME.radii.md,
              fontSize: THEME.fontSizes.lpvCard * 1.3,
              fontWeight: THEME.fontWeights.heavy,
              letterSpacing: 1,
              color: i === 0 ? THEME.colors.tagText : THEME.colors.text,
              backgroundColor:
                i === 0 ? THEME.colors.orange : THEME.colors.backgroundRaised,
              border: `4px solid ${i === 0 ? THEME.colors.orange : THEME.colors.text}`,
              boxShadow: THEME.shadows.window,
              opacity: optionsIn * emphasis(i).opacity,
              transform: `translateY(${(1 - optionsIn) * 40}px) scale(${pulse(i * Math.PI) * emphasis(i).scale})`,
            }}
          >
            {option}
          </div>
        ))}
      </div>
      <div
        style={{
          opacity: ctaIn,
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.sm,
          color: THEME.colors.text,
          fontSize: THEME.fontSizes.lpvCard,
          fontWeight: THEME.fontWeights.bold,
        }}
      >
        {card.cta}
        <svg
          width={44}
          height={44}
          viewBox="0 0 44 44"
          style={{
            transform: `translateY(${Math.abs(oscillate(local, fps, 0.9)) * 10}px)`,
          }}
        >
          <path
            d="M22 6 V34 M10 23 L22 35 L34 23"
            stroke={THEME.colors.orange}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

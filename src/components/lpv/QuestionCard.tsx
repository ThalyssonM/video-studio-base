import { Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../../config/brand";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import { resolveAsset } from "../../lib/assets";
import { oscillate } from "../../lib/motion";
import type { LpvCard } from "../../types/script";

type QuestionSpec = Extract<LpvCard, { kind: "question" }>;

const normalize = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Letras digitadas por segundo na caixa de comentário. */
const TYPE_CHARS_PER_SECOND = 14;

/**
 * Caixa de comentário (chamado final): avatar do canal, texto digitado
 * letra a letra com cursor e botão de enviar que pulsa ao terminar.
 */
const CommentBox: React.FC<{ text: string; start: number; enter: number }> = ({
  text,
  start,
  enter,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typed = Math.max(
    0,
    Math.min(
      text.length,
      Math.floor(((frame - start) / fps) * TYPE_CHARS_PER_SECOND),
    ),
  );
  const done = typed >= text.length;
  const doneAt = start + Math.ceil((text.length / TYPE_CHARS_PER_SECOND) * fps);
  const send = spring({
    frame: frame - doneAt,
    fps,
    config: THEME.motion.springPop,
  });
  const cursorOn = Math.floor(frame / (fps / 2)) % 2 === 0 || !done;
  const avatar = THEME.fontSizes.lpvComment * 1.5;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.md,
        width: LAYOUT.contentWidth - THEME.spacing.lg * 2,
        padding: `${THEME.spacing.md}px ${THEME.spacing.lg}px`,
        borderRadius: THEME.radii.pill,
        backgroundColor: THEME.colors.surface,
        boxShadow: THEME.shadows.window,
        border: `4px solid ${done ? THEME.colors.orange : THEME.colors.surface}`,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 50}px) scale(${0.9 + 0.1 * enter})`,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: avatar,
          height: avatar,
          flexShrink: 0,
          borderRadius: avatar / 2,
          backgroundColor: THEME.colors.backgroundRaised,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <Img
          src={resolveAsset(BRAND.mascot.src)}
          style={{ height: avatar * 0.78 }}
        />
      </div>
      <div
        style={{
          flex: 1,
          textAlign: "left",
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.lpvComment,
          fontWeight: THEME.fontWeights.heavy,
          letterSpacing: -1,
          color:
            typed > 0 ? THEME.colors.tagText : THEME.colors.surfaceTextMuted,
          whiteSpace: "nowrap",
        }}
      >
        {typed > 0 ? text.slice(0, typed) : "Adicione um comentário…"}
        <span
          style={{
            display: "inline-block",
            width: 5,
            height: THEME.fontSizes.lpvComment,
            marginLeft: 6,
            verticalAlign: "middle",
            backgroundColor: THEME.colors.orange,
            opacity: cursorOn ? 1 : 0,
          }}
        />
      </div>
      <div
        style={{
          width: avatar,
          height: avatar,
          flexShrink: 0,
          borderRadius: avatar / 2,
          backgroundColor: done
            ? THEME.colors.orange
            : THEME.colors.surfaceHeader,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${1 + 0.18 * send * Math.max(0, oscillate(frame - doneAt, fps, 1.2))})`,
        }}
      >
        <svg width={avatar * 0.5} height={avatar * 0.5} viewBox="0 0 40 40">
          <path
            d="M6 20 L34 8 L26 34 L19 22 Z"
            fill={done ? THEME.colors.tagText : THEME.colors.surfaceTextMuted}
          />
        </svg>
      </div>
    </div>
  );
};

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
  const optionsDelay = 10 + card.lines.length * 6;
  const optionsIn = pop(optionsDelay);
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
      {card.comment ? (
        <CommentBox
          text={card.comment.text}
          start={toLocal ? toLocal(card.comment.at) : from + optionsDelay}
          enter={optionsIn}
        />
      ) : null}
      {card.options ? (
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
      ) : null}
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

import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { LAYOUT } from "../../config/layout";
import { SAFE_ZONE } from "../../config/video";
import { useSpringIn } from "../../lib/motion";

type Props = {
  text: string;
  /** Frames em que a frase é falada; as palavras avançam nesse intervalo. */
  speechFrames: number;
  keywords?: string[];
  maxWordsPerGroup?: number;
  /**
   * Início real de cada palavra, em ms desde o início da cena (transcrição).
   * Quando informado, substitui a distribuição proporcional ao texto.
   */
  wordStartsMs?: number[];
};

const normalize = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Largura média de um caractere em relação ao tamanho da fonte (Inter, peso 800). */
const CHAR_WIDTH_EM = 0.58;
/** Máximo de caracteres por bloco para caber em uma linha. */
const MAX_GROUP_CHARS = 16;

const groupChars = (words: string[], group: number[]) =>
  group.reduce((n, i) => n + words[i].length, 0) +
  Math.max(0, group.length - 1);

/** Agrupa palavras em blocos curtos, quebrando também após pontuação. */
const groupWords = (words: string[], max: number): number[][] => {
  const groups: number[][] = [];
  let current: number[] = [];
  words.forEach((w, i) => {
    if (
      current.length &&
      groupChars(words, [...current, i]) > MAX_GROUP_CHARS
    ) {
      groups.push(current);
      current = [];
    }
    current.push(i);
    if (current.length >= max || /[.,!?;:]$/.test(w)) {
      groups.push(current);
      current = [];
    }
  });
  if (current.length) groups.push(current);
  return groups;
};

const Word: React.FC<{
  word: string;
  startFrame: number;
  active: boolean;
  keyword: boolean;
}> = ({ word, startFrame, active, keyword }) => {
  const frame = useCurrentFrame();
  const pop = useSpringIn(startFrame, THEME.motion.springPop);
  const underline = interpolate(
    frame,
    [startFrame + 2, startFrame + 10],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        color: active ? THEME.colors.text : THEME.colors.textSpoken,
        transform: `translateY(${(1 - pop) * 24}px) scale(${0.9 + 0.1 * pop})`,
        opacity: pop,
      }}
    >
      {word}
      {keyword ? (
        <span
          style={{
            position: "absolute",
            left: 0,
            bottom: -6,
            height: 8,
            width: `${underline * 100}%`,
            borderRadius: THEME.radii.pill,
            backgroundColor: THEME.colors.orange,
          }}
        />
      ) : null}
    </span>
  );
};

/**
 * Frase falada em estilo karaokê: blocos de até 3 palavras; palavras
 * já ditas em cinza, palavra atual em branco, palavras-chave com
 * sublinhado laranja que se desenha.
 */
export const KineticHeadline: React.FC<Props> = ({
  text,
  speechFrames,
  keywords = [],
  maxWordsPerGroup = 3,
  wordStartsMs,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  // Início de cada palavra: tempo real da transcrição ou, sem ela,
  // proporcional ao número de caracteres.
  const totalChars = words.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  const starts =
    wordStartsMs && wordStartsMs.length === words.length
      ? wordStartsMs.map((ms) => Math.round((ms / 1000) * fps))
      : words.map((w) => {
          const s = Math.round((acc / totalChars) * speechFrames);
          acc += w.length + 1;
          return s;
        });

  const currentWord = Math.max(0, starts.filter((s) => s <= frame).length - 1);
  const groups = groupWords(words, maxWordsPerGroup);
  const group = groups.find((g) => g.includes(currentWord)) ?? groups[0];
  const keywordSet = new Set(keywords.map(normalize));
  // Reduz a fonte se uma palavra longa não couber em uma linha.
  const fontSize = Math.min(
    THEME.fontSizes.headline,
    LAYOUT.headline.maxWidth / (groupChars(words, group) * CHAR_WIDTH_EM),
  );

  return (
    <div
      style={{
        position: "absolute",
        top: LAYOUT.headline.top,
        height: LAYOUT.headline.bottom - LAYOUT.headline.top,
        left: SAFE_ZONE.left,
        width: LAYOUT.headline.maxWidth,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0 0.28em",
        whiteSpace: "nowrap",
        textAlign: "center",
        fontFamily: THEME.fonts.heading,
        fontSize,
        fontWeight: THEME.fontWeights.heavy,
        lineHeight: THEME.lineHeights.tight,
        letterSpacing: -1,
      }}
    >
      {group
        .filter((i) => starts[i] <= frame || i === group[0])
        .map((i) => (
          <Word
            key={i}
            word={words[i]}
            startFrame={starts[i]}
            active={i === currentWord}
            keyword={keywordSet.has(normalize(words[i]))}
          />
        ))}
    </div>
  );
};

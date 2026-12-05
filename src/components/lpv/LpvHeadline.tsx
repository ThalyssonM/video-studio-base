import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import type { LpvBeat } from "../../types/script";
import { useLocalFrame } from "./time";

type Props = {
  beats: LpvBeat[];
  sceneStart: number;
};

const normalize = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Acima deste número de caracteres a frase usa a fonte reduzida (2 linhas). */
const LONG_BEAT_CHARS = 18;

/**
 * Frase curta sincronizada com a fala (STYLE_GUIDE.md §4): cada batida
 * entra palavra a palavra; termos de destaque em laranja com sublinhado.
 */
export const LpvHeadline: React.FC<Props> = ({ beats, sceneStart }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toLocal = useLocalFrame(sceneStart);
  const current = [...beats].reverse().find((b) => toLocal(b.at) <= frame);
  if (!current) return null;

  const start = toLocal(current.at);
  const words = current.text.split(/\s+/).filter(Boolean);
  const accents = new Set((current.accent ?? []).map(normalize));
  const { headline } = LAYOUT.lpv;
  const fontSize =
    current.text.length > LONG_BEAT_CHARS
      ? THEME.fontSizes.lpvHeadline * 0.86
      : THEME.fontSizes.lpvHeadline;

  return (
    <div
      style={{
        position: "absolute",
        top: headline.top,
        height: headline.bottom - headline.top,
        left: SAFE_ZONE.left,
        width: headline.maxWidth,
        display: "flex",
        flexWrap: "wrap",
        alignContent: "center",
        alignItems: "center",
        justifyContent: "center",
        gap: `0 ${fontSize * 0.26}px`,
        textAlign: "center",
        fontFamily: THEME.fonts.heading,
        fontSize,
        fontWeight: THEME.fontWeights.heavy,
        lineHeight: THEME.lineHeights.tight,
        letterSpacing: -1.5,
        color: THEME.colors.text,
        textShadow: THEME.shadows.soft,
      }}
    >
      {words.map((word, i) => {
        const wordStart = start + i * 2;
        const pop = spring({
          frame: frame - wordStart,
          fps,
          config: THEME.motion.springPop,
        });
        const accent = accents.has(normalize(word));
        const underline = interpolate(
          frame,
          [wordStart + 4, wordStart + 12],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        return (
          <span
            key={`${current.at}-${i}`}
            style={{
              position: "relative",
              display: "inline-block",
              color: accent ? THEME.colors.orange : THEME.colors.text,
              opacity: Math.min(1, pop * 1.4),
              transform: `translateY(${(1 - pop) * 30}px) scale(${0.85 + 0.15 * pop})`,
            }}
          >
            {word}
            {accent ? (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: -4,
                  height: 8,
                  width: `${underline * 100}%`,
                  borderRadius: THEME.radii.pill,
                  backgroundColor: THEME.colors.orange,
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
};

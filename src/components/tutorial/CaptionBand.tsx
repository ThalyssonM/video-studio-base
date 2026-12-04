import { useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT, TUTORIAL_LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import type { Caption } from "../../types/script";

/**
 * Legenda na faixa própria do layout de tutorial (karaokê: palavras já
 * faladas em `textSpoken`, palavra atual em `text`). Tempos absolutos.
 */
export const CaptionBand: React.FC<{ captions: Caption[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const active = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!active) return null;
  const words = active.text.split(/\s+/);
  const p = (ms - active.startMs) / (active.endMs - active.startMs);
  const current = Math.min(words.length - 1, Math.floor(p * words.length));
  const band = TUTORIAL_LAYOUT.caption;
  return (
    <div
      style={{
        position: "absolute",
        top: band.top,
        height: band.bottom - band.top,
        left: LAYOUT.contentCenterX - LAYOUT.contentWidth / 2,
        width: LAYOUT.contentWidth,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        columnGap: "0.28em",
        textAlign: "center",
        fontFamily: THEME.fonts.heading,
        fontSize: THEME.tutorial.captionFontSize,
        fontWeight: THEME.fontWeights.heavy,
        lineHeight: THEME.lineHeights.tight,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            color: i === current ? THEME.colors.text : THEME.colors.textSpoken,
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
};

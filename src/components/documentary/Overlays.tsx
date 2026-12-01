import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DOC_LAYOUT } from "../../config/layout";
import { DOC_THEME } from "../../config/theme";

const C = DOC_THEME.colors;
const F = DOC_THEME.fonts;
const FS = DOC_THEME.fontSizes;

export type DocCaptionWord = { text: string; start: number; end: number; level: number };
export type DocCaptionChunk = { words: DocCaptionWord[] };

const levelColor = (level: number) =>
  level >= 2 ? C.highlight : level === 1 ? C.highlightSecondary : C.text;

const textShadow = `0 4px 18px ${C.shadowText}, 0 0 4px ${C.shadowText}`;

/**
 * Legendas sincronizadas palavra a palavra (tempos da transcrição).
 * Mostra blocos curtos; a palavra que ainda não foi dita aparece esmaecida.
 */
export const DocCaptions: React.FC<{
  chunks: DocCaptionChunk[];
  /** Intervalos (s) em que as legendas ficam ocultas (ex.: cartela de título). */
  hidden?: Array<[number, number]>;
}> = ({ chunks, hidden = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  if (hidden.some(([a, b]) => T >= a && T < b)) return null;
  const idx = chunks.findIndex((c, i) => {
    const start = c.words[0].start;
    const next = chunks[i + 1]?.words[0].start ?? Infinity;
    const end = Math.min(next, c.words[c.words.length - 1].end + 0.7);
    return T >= start - 0.05 && T < end;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const local = (T - chunk.words[0].start + 0.05) * fps;
  const pop = spring({ frame: local, fps, config: DOC_THEME.motion.captionPop });
  const L = DOC_LAYOUT.caption;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: L.centerX - L.maxWidth / 2,
          width: L.maxWidth,
          top: L.centerY,
          transform: `translateY(-50%) translateY(${(1 - pop) * 22}px) scale(${0.94 + pop * 0.06})`,
          opacity: pop,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 22,
          rowGap: 4,
          fontFamily: F.caption,
          fontWeight: 900,
          fontSize: FS.caption,
          lineHeight: 1.08,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          textAlign: "center",
        }}
      >
        {chunk.words.map((w, i) => {
          const said = T >= w.start - 0.04;
          const wp = spring({ frame: (T - w.start) * fps, fps, config: DOC_THEME.motion.captionPop });
          const glow = w.level >= 2 ? wp : 0;
          return (
            <span
              key={i}
              style={{
                color: levelColor(w.level),
                opacity: said ? 1 : 0.42,
                textShadow: glow > 0 ? `${textShadow}, 0 0 ${28 * glow}px rgba(242, 106, 46, ${0.55 * glow})` : textShadow,
                WebkitTextStroke: `2px ${C.shadowText}`,
                paintOrder: "stroke fill",
                display: "inline-block",
                
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Rótulo de capítulo/local no topo seguro, com traço laranja que se desenha. */
export const ChapterLabel: React.FC<{ text: string; sub?: string; outAt?: number }> = ({ text, sub, outAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const out = outAt ? interpolate(frame, [outAt * fps - 10, outAt * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const L = DOC_LAYOUT.label;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: out }}>
      <div style={{ position: "absolute", left: L.left, top: L.top, fontFamily: F.label }}>
        <div style={{ width: 90 * p, height: 5, background: C.highlight, marginBottom: 16 }} />
        <div
          style={{
            color: C.text,
            fontSize: FS.label,
            fontWeight: 800,
            letterSpacing: 6,
            textTransform: "uppercase",
            opacity: p,
            transform: `translateX(${(1 - p) * -20}px)`,
            textShadow,
          }}
        >
          {text}
        </div>
        {sub ? (
          <div style={{ color: C.textMuted, fontSize: FS.label * 0.8, fontWeight: 600, letterSpacing: 4, marginTop: 8, opacity: p, textTransform: "uppercase", textShadow }}>
            {sub}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Cartela de título: "A EPIDEMIA DE DANÇA" + ano em destaque. */
export const TitleCard: React.FC<{ kicker: string; title: string; year: string; delay?: number }> = ({ kicker, title, year, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const b = spring({ frame: frame - delay - 8, fps, config: { damping: 200 } });
  const c = spring({ frame: frame - delay - 30, fps, config: DOC_THEME.motion.captionPop });
  const L = DOC_LAYOUT.title;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: L.centerY,
          left: 0,
          right: 0,
          transform: "translateY(-50%)",
          textAlign: "center",
          fontFamily: F.title,
          textShadow,
        }}
      >
        <div style={{ color: C.textMuted, fontSize: FS.titleKicker, fontWeight: 700, letterSpacing: 14, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
          {kicker}
        </div>
        <div style={{ color: C.text, fontSize: FS.title * 0.78, fontWeight: 900, letterSpacing: 6, opacity: b, transform: `translateY(${(1 - b) * 26}px)`, marginTop: 6 }}>
          {title}
        </div>
        <div
          style={{
            color: C.highlight,
            fontSize: FS.title * 1.45,
            fontWeight: 900,
            letterSpacing: 10,
            lineHeight: 1,
            marginTop: 10,
            opacity: c,
            transform: `scale(${1.25 - 0.25 * c})`,
            filter: `blur(${(1 - c) * 8}px)`,
          }}
        >
          {year}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Bloco de hipótese: aviso de que é teoria, título e etiquetas sincronizadas. */
export const HypothesisCard: React.FC<{
  index: string;
  title: string;
  tags: Array<{ text: string; at: number }>;
  caveat?: { text: string; at: number };
}> = ({ index, title, tags, caveat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = spring({ frame: frame - 3, fps, config: { damping: 200 } });
  const L = DOC_LAYOUT.hypothesis;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: L.left, top: L.top, width: L.maxWidth, fontFamily: F.label, textShadow }}>
        <div style={{ display: "inline-block", border: `3px solid ${C.highlight}`, color: C.highlight, padding: "6px 16px", fontSize: FS.label, fontWeight: 800, letterSpacing: 6, opacity: a }}>
          {index}
        </div>
        <div style={{ color: C.text, fontSize: FS.hypothesis * 1.35, fontWeight: 900, letterSpacing: 2, marginTop: 18, opacity: a, transform: `translateX(${(1 - a) * -30}px)`, textTransform: "uppercase" }}>
          {title}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 20, flexWrap: "wrap" }}>
          {tags.map((tg) => {
            const p = spring({ frame: (t - tg.at) * fps, fps, config: DOC_THEME.motion.captionPop });
            return (
              <div key={tg.text} style={{ background: "rgba(0,0,0,0.55)", color: C.highlightSecondary, fontSize: FS.label, fontWeight: 800, letterSpacing: 4, padding: "8px 16px", opacity: p, transform: `translateY(${(1 - p) * 14}px)`, textTransform: "uppercase" }}>
                {tg.text}
              </div>
            );
          })}
        </div>
        {caveat ? (
          (() => {
            const p = spring({ frame: (t - caveat.at) * fps, fps, config: { damping: 12, mass: 0.7 } });
            return (
              <div style={{ marginTop: 26, display: "inline-block", color: C.text, border: `3px solid ${C.textMuted}`, padding: "8px 18px", fontSize: FS.label * 0.9, fontWeight: 800, letterSpacing: 4, opacity: p, transform: `rotate(-3deg) scale(${1.4 - 0.4 * p})`, textTransform: "uppercase", background: "rgba(0,0,0,0.5)" }}>
                {caveat.text}
              </div>
            );
          })()
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

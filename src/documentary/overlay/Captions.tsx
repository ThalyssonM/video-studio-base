import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DOC_TYPE } from "../config";
import { buildCaptionChunks, type TimedPhrase } from "./captions";

/** Legendas em português sincronizadas com a narração (destaque na palavra falada). */
export const Captions: React.FC<{ phrases: TimedPhrase[] }> = ({ phrases }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const st = DOC_TYPE.caption;
  const chunks = useMemo(() => buildCaptionChunks(phrases, st.maxWordsPerChunk), [phrases, st.maxWordsPerChunk]);
  const t = frame / fps;
  const chunk = chunks.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!chunk) return null;
  const local = (t - chunk.start) * fps;
  const pop = interpolate(local, [0, st.popFrames], [0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = interpolate(local, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: (width - st.maxWidth) / 2,
        width: st.maxWidth,
        top: st.centerY,
        transform: `translateY(-50%) scale(${pop})`,
        opacity: op,
        textAlign: "center",
        fontFamily: DOC_TYPE.fontFamily,
        fontWeight: st.fontWeight,
        fontSize: st.fontSize,
        lineHeight: st.lineHeight,
        textTransform: "uppercase",
        letterSpacing: 1,
      }}
    >
      {chunk.words.map((w, i) => {
        const active = t >= w.start && (i === chunk.words.length - 1 || t < chunk.words[i + 1].start);
        const spoken = t >= w.start;
        return (
          <span
            key={i}
            style={{
              color: active ? st.highlight : st.color,
              opacity: spoken ? 1 : 0.92,
              WebkitTextStroke: `${st.strokeWidth}px ${st.stroke}`,
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.55)",
              display: "inline-block",
              margin: "0 12px",
              transform: active ? "translateY(-4px)" : undefined,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

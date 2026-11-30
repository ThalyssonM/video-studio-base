import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { DOC_TYPE } from "../config";

const fade = (f: number, a: number, b: number, inF = 12, outF = 12) =>
  interpolate(f, [a, a + inF, b - outF, b], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Etiqueta de local e data (estilo documentário). */
export const LocationLabel: React.FC<{ from: number; to: number; place: string; date: string }> = ({
  from,
  to,
  place,
  date,
}) => {
  const f = useCurrentFrame();
  const o = fade(f, from, to);
  if (o <= 0) return null;
  const st = DOC_TYPE.label;
  const slide = interpolate(f, [from, from + 18], [-30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar = interpolate(f, [from, from + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: st.top, left: st.left, opacity: o, transform: `translateX(${slide}px)`, fontFamily: DOC_TYPE.fontFamily }}>
      <div style={{ width: 90 * bar, height: 5, background: st.accent, marginBottom: 16 }} />
      <div style={{ color: st.color, fontSize: st.fontSize, fontWeight: 800, letterSpacing: st.letterSpacing, textShadow: "0 3px 12px rgba(0,0,0,0.7)" }}>{place}</div>
      <div style={{ color: st.accent, fontSize: st.fontSize * 0.82, fontWeight: 600, letterSpacing: st.letterSpacing, marginTop: 6, textShadow: "0 3px 12px rgba(0,0,0,0.7)" }}>{date}</div>
    </div>
  );
};

/** Título do episódio (gancho / encerramento). */
export const TitleCard: React.FC<{ from: number; to: number; kicker: string; title: string; sub?: string }> = ({
  from,
  to,
  kicker,
  title,
  sub,
}) => {
  const f = useCurrentFrame();
  const o = fade(f, from, to, 14, 10);
  if (o <= 0) return null;
  const st = DOC_TYPE.title;
  const spread = interpolate(f, [from, to], [4, 14]);
  const rise = interpolate(f, [from, from + 20], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: st.centerY, transform: `translateY(calc(-50% + ${rise}px))`, opacity: o, textAlign: "center", fontFamily: DOC_TYPE.serifFamily }}>
      <div style={{ color: st.accent, fontFamily: DOC_TYPE.fontFamily, fontWeight: 800, fontSize: st.kickerSize, letterSpacing: 10, marginBottom: 18 }}>{kicker}</div>
      <div style={{ color: st.color, fontSize: st.fontSize, fontWeight: 700, letterSpacing: spread, lineHeight: 1, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>{title}</div>
      {sub ? <div style={{ color: st.color, opacity: 0.85, fontFamily: DOC_TYPE.fontFamily, fontWeight: 600, fontSize: st.kickerSize, letterSpacing: 8, marginTop: 22 }}>{sub}</div> : null}
    </div>
  );
};

/** Selo "HIPÓTESE" para cenas de reconstituição especulativa. */
export const HypothesisTag: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const o = fade(f, from, to);
  if (o <= 0) return null;
  const st = DOC_TYPE.label;
  return (
    <div style={{ position: "absolute", top: st.top, left: st.left, opacity: o, fontFamily: DOC_TYPE.fontFamily, color: st.color, fontSize: st.fontSize * 0.9, fontWeight: 800, letterSpacing: st.letterSpacing, border: `3px solid ${st.accent}`, padding: "10px 20px", background: "rgba(0,0,0,0.35)" }}>
      RECONSTITUIÇÃO · HIPÓTESE
    </div>
  );
};

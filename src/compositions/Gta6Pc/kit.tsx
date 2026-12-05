import React from "react";
import { interpolate, random } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { FPS, enter, ramp } from "./timing";

/**
 * Peças visuais reutilizadas pelas cenas do documentário (sem lógica de
 * roteiro). Cores, fontes, tamanhos e movimento vêm de THEME; posições do
 * palco, de LAYOUT.doc.
 */
export const C = THEME.colors;
export const FONT = THEME.fonts;
export const FS = THEME.fontSizes;
export const FW = THEME.fontWeights;
export const R = THEME.radii;
export const S = THEME.spacing;
export const STAGE = LAYOUT.doc.stage;
export const STAGE_H = STAGE.bottom - STAGE.top;

// ------------------------------------------------------------------ layout
type LayerProps = {
  x?: number; // centro, relativo ao centro do palco (px)
  y?: number; // centro, relativo ao centro do palco (px)
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  opacity?: number;
  blur?: number;
  width?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/** Elemento posicionado no palco 3D pelo centro. */
export const Layer: React.FC<LayerProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  scale = 1,
  opacity = 1,
  blur = 0,
  width,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: STAGE.width / 2 + x,
      top: STAGE_H / 2 + y,
      width,
      transform: `translate(-50%, -50%) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
      transformStyle: "preserve-3d",
      opacity,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

// ------------------------------------------------------------------ cartões
type CardProps = {
  width?: number;
  title?: string;
  icon?: React.ReactNode;
  accent?: boolean;
  dimmed?: number; // 0–1: escurece (removido)
  padding?: number;
  /** Título como está escrito (endereços, nomes de arquivo). */
  plainTitle?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

/** Painel escuro de vidro com borda fina e cabeçalho opcional. */
export const Card: React.FC<CardProps> = ({
  width = 720,
  title,
  icon,
  accent,
  dimmed = 0,
  padding = S.lg,
  plainTitle,
  children,
  style,
}) => (
  <div
    style={{
      position: "relative",
      width,
      borderRadius: R.md,
      background: C.glass,
      border: `2px solid ${accent ? C.orange : C.glassBorder}`,
      boxShadow: `${THEME.shadows.window}${accent ? `, 0 0 60px ${C.orangeSoft}` : ""}`,
      overflow: "hidden",
      fontFamily: FONT.body,
      color: C.text,
      ...style,
    }}
  >
    {title ? (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: S.sm,
          padding: `${S.sm}px ${S.md}px`,
          borderBottom: `2px solid ${C.glassBorder}`,
          fontSize: FS.small,
          fontWeight: FW.bold,
          letterSpacing: 1,
          color: C.textMuted,
          textTransform: plainTitle ? "none" : "uppercase",
          fontFamily: plainTitle ? FONT.mono : undefined,
        }}
      >
        {icon ?? <LpvDot />}
        <span style={{ whiteSpace: "nowrap", overflow: "hidden" }}>{title}</span>
      </div>
    ) : null}
    <div style={{ padding }}>{children}</div>
    {dimmed > 0 ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: C.dim,
          opacity: dimmed,
        }}
      />
    ) : null}
  </div>
);

/** Janela clara do canal (cartão creme, ícone do robô e título). */
export const LightWindow: React.FC<{
  width?: number;
  title: string;
  children: React.ReactNode;
  bodyStyle?: React.CSSProperties;
}> = ({ width = 820, title, children, bodyStyle }) => (
  <div
    style={{
      width,
      borderRadius: R.lg,
      background: C.surface,
      boxShadow: THEME.shadows.window,
      overflow: "hidden",
      fontFamily: FONT.body,
      color: C.surfaceText,
    }}
  >
    <div
      style={{
        height: LAYOUT.window.headerHeight,
        display: "flex",
        alignItems: "center",
        gap: S.sm,
        padding: `0 ${S.md}px`,
        background: C.surfaceHeader,
        borderBottom: `2px solid ${C.surfaceBorder}`,
        fontSize: FS.windowTitle,
        fontWeight: FW.medium,
        color: C.surfaceTextMuted,
        whiteSpace: "nowrap",
      }}
    >
      <RobotIcon />
      {title}
    </div>
    <div style={{ padding: S.lg, ...bodyStyle }}>{children}</div>
  </div>
);

/** Ícone do canal: rosto do robô simplificado (mesmo de AppWindow). */
export const RobotIcon: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <div
    style={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: size * 0.28,
      background: C.robotBody,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: size * 0.16,
    }}
  >
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          width: size * 0.2,
          height: size * 0.36,
          borderRadius: size,
          background: C.robotGlow,
        }}
      />
    ))}
  </div>
);

export const LpvDot: React.FC = () => (
  <div
    style={{
      width: 14,
      height: 14,
      borderRadius: R.pill,
      background: C.orange,
      boxShadow: `0 0 12px ${C.orangeGlow}`,
      flexShrink: 0,
    }}
  />
);

// ------------------------------------------------------------------ etiquetas
type ChipKind = "orange" | "outline" | "green" | "muted" | "light";

export const Chip: React.FC<{
  kind?: ChipKind;
  children: React.ReactNode;
  size?: number;
  style?: React.CSSProperties;
}> = ({ kind = "outline", children, size = FS.chip, style }) => {
  const look: Record<ChipKind, React.CSSProperties> = {
    orange: { background: C.orange, color: C.background, border: `2px solid ${C.orange}` },
    outline: { background: C.glass, color: C.text, border: `2px solid ${C.orange}` },
    green: { background: C.greenSoft, color: C.text, border: `2px solid ${C.green}` },
    muted: { background: C.glass, color: C.textMuted, border: `2px solid ${C.glassBorder}` },
    light: { background: C.surface, color: C.surfaceText, border: `2px solid ${C.surface}` },
  };
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: S.xs,
        padding: `${size * 0.28}px ${size * 0.6}px`,
        borderRadius: R.pill,
        fontFamily: FONT.heading,
        fontSize: size,
        fontWeight: FW.heavy,
        letterSpacing: 0.5,
        whiteSpace: "nowrap",
        ...look[kind],
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Carimbo que "bate" no quadro (escala 2,2 → 1 com tremor). */
export const Stamp: React.FC<{
  frame: number;
  at: number;
  text: string;
  rotate?: number;
  size?: number;
  color?: string;
}> = ({ frame, at, text, rotate = -8, size = 76, color = C.orange }) => {
  if (frame < at) return null;
  const t = frame - at;
  const s = interpolate(t, [0, 5, 8], [2.3, 0.94, 1], {
    extrapolateRight: "clamp",
  });
  const o = interpolate(t, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        transform: `rotate(${rotate}deg) scale(${s})`,
        opacity: o,
        padding: `${size * 0.14}px ${size * 0.34}px`,
        border: `${Math.max(5, size * 0.09)}px solid ${color}`,
        borderRadius: R.sm,
        color,
        fontFamily: FONT.heading,
        fontWeight: FW.heavy,
        fontSize: size,
        letterSpacing: 3,
        whiteSpace: "nowrap",
        textTransform: "uppercase",
        background: C.dim,
        boxShadow: `0 0 40px ${C.orangeSoft}`,
      }}
    >
      {text}
    </div>
  );
};

/** Deslocamento de tremor de câmera após um impacto. */
export const shake = (frame: number, at: number, power = 14, dur = 10) => {
  const t = frame - at;
  if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = (1 - t / dur) * power;
  return {
    x: (random(`sx-${at}-${t}`) - 0.5) * 2 * k,
    y: (random(`sy-${at}-${t}`) - 0.5) * 2 * k,
  };
};

// ------------------------------------------------------------------ números
const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");

/** Número que conta de `from` até `to` a partir de `at`. */
export const Counter: React.FC<{
  frame: number;
  at: number;
  to: number;
  from?: number;
  dur?: number;
  prefix?: string;
  suffix?: string;
  size?: number;
  color?: string;
  format?: (n: number) => string;
}> = ({
  frame,
  at,
  to,
  from = 0,
  dur = 24,
  prefix = "",
  suffix = "",
  size = FS.hero,
  color = C.text,
  format = fmt,
}) => {
  const t = interpolate(frame, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - t, 3);
  return (
    <div
      style={{
        fontFamily: FONT.heading,
        fontWeight: FW.heavy + 100,
        fontSize: size,
        lineHeight: 1,
        color,
        letterSpacing: -size * 0.03,
        fontVariantNumeric: "tabular-nums",
        textShadow: `0 0 ${size * 0.25}px ${C.orangeGlow}`,
        whiteSpace: "nowrap",
      }}
    >
      {prefix}
      {format(from + (to - from) * eased)}
      {suffix}
    </div>
  );
};

/** Texto grande de impacto, com separação RGB nos primeiros quadros. */
export const Hero: React.FC<{
  frame: number;
  at: number;
  text: string;
  size?: number;
  color?: string;
  glitch?: number; // quadros de glitch
}> = ({ frame, at, text, size = FS.hero, color = C.text, glitch = 8 }) => {
  const t = frame - at;
  const g = t >= 0 && t < glitch ? (1 - t / glitch) * 14 : 0;
  const base: React.CSSProperties = {
    fontFamily: FONT.heading,
    fontWeight: FW.heavy + 100,
    fontSize: size,
    lineHeight: 0.95,
    letterSpacing: -size * 0.035,
    whiteSpace: "nowrap",
  };
  return (
    <div style={{ position: "relative" }}>
      {g > 0 ? (
        <>
          <div style={{ ...base, position: "absolute", left: -g, top: 0, color: C.orange, opacity: 0.7 }}>
            {text}
          </div>
          <div style={{ ...base, position: "absolute", left: g, top: 0, color: C.chart[1], opacity: 0.5 }}>
            {text}
          </div>
        </>
      ) : null}
      <div style={{ ...base, position: "relative", color, textShadow: `0 0 ${size * 0.3}px ${C.orangeGlow}` }}>
        {text}
      </div>
    </div>
  );
};

/** Faixas horizontais deslocadas: transição digital curta. */
export const GlitchBars: React.FC<{ frame: number; at: number; dur?: number }> = ({
  frame,
  at,
  dur = 7,
}) => {
  const t = frame - at;
  if (t < 0 || t > dur) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const y = random(`gb-y-${at}-${i}-${t}`) * 100;
        const h = 1 + random(`gb-h-${at}-${i}-${t}`) * 5;
        const x = (random(`gb-x-${at}-${i}-${t}`) - 0.5) * 60;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: "100%",
              height: `${h}%`,
              background: i % 3 === 0 ? C.orange : C.text,
              opacity: 0.08 + 0.12 * (1 - t / dur),
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </div>
  );
};

/** Trecho com marca-texto laranja que se desenha da esquerda para a direita. */
export const Marker: React.FC<{
  frame: number;
  at: number;
  dur?: number;
  children: React.ReactNode;
  color?: string;
}> = ({ frame, at, dur = 14, children, color = C.marker }) => {
  const p = ramp(frame, at, dur);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundSize: `${p * 100}% 100%`,
        backgroundRepeat: "no-repeat",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        borderRadius: 4,
        color: p > 0.05 ? C.text : undefined,
      }}
    >
      {children}
    </span>
  );
};

/** Texto que é "digitado" a partir de `at`. */
export const Typed: React.FC<{
  frame: number;
  at: number;
  text: string;
  cps?: number; // caracteres por segundo
  caret?: boolean;
}> = ({ frame, at, text, cps = 40, caret = true }) => {
  const n = Math.max(0, Math.floor(((frame - at) / FPS) * cps));
  const done = n >= text.length;
  const blink = Math.floor(frame / 8) % 2 === 0;
  return (
    <>
      {text.slice(0, n)}
      {caret && frame >= at && (!done || blink) ? (
        <span style={{ color: C.orange }}>▍</span>
      ) : null}
    </>
  );
};

/** Entrada padrão (sobe e aparece) com mola. */
export const useIn = (frame: number, at: number, dist = 50) => {
  const e = enter(frame, at);
  return { opacity: Math.min(1, e * 1.2), y: (1 - e) * dist, e };
};

/** Linha de fonte (faixa fixa abaixo do palco). */
export const SourceLine: React.FC<{ text: string; opacity?: number }> = ({
  text,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      top: LAYOUT.doc.source.top,
      left: STAGE.left,
      width: STAGE.width,
      height: LAYOUT.doc.source.height,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: S.xs,
      fontFamily: FONT.body,
      fontSize: FS.source,
      fontWeight: FW.medium,
      color: C.textMuted,
      opacity,
      letterSpacing: 0.4,
      textAlign: "center",
    }}
  >
    <span style={{ color: C.orange, fontWeight: FW.heavy }}>FONTE</span>
    <span>{text}</span>
  </div>
);

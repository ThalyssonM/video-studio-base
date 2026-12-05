import React from "react";
import { interpolate, random } from "remotion";
import { IconCheck, IconDoc, IconFolder, Skyline } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, R, S } from "../Gta6Pc/kit";
import { pop, ramp } from "./timing";

/**
 * Peças de interface do episódio "Isaac × Suno". Mesma linguagem dos episódios
 * anteriores (vidro escuro, laranja único, mono para nomes de arquivo). Tudo é
 * ilustração própria: nenhuma arte, captura ou logotipo oficial de jogo, loja
 * ou serviço.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ------------------------------------------------------------------ jogo
/**
 * Tela de jogo ilustrada: sala vista de cima (piso em ladrilhos, quatro portas,
 * pedras), sem personagem nem arte do jogo. `neon` (0–1) sobrepõe o tema da
 * corrida (horizonte neon próprio + faixa de estrada).
 */
export const GameRoom: React.FC<{
  frame: number;
  width: number;
  neon?: number;
  title?: string;
  dim?: number;
}> = ({ frame, width, neon = 0, title = "The Binding of Isaac: Repentance+", dim = 0 }) => {
  const h = width * 0.62;
  const tile = width / 13;
  const door = (style: React.CSSProperties) => (
    <div style={{ position: "absolute", background: "#050403", border: `3px solid ${C.orangeDeep}`, ...style }} />
  );
  return (
    <div
      style={{
        width,
        borderRadius: R.md,
        overflow: "hidden",
        background: C.glass,
        border: `2px solid ${neon > 0.5 ? C.orange : C.glassBorder}`,
        boxShadow: `0 40px 90px ${C.shadowDeep}, 0 0 ${90 * (0.3 + neon * 0.7)}px ${C.orangeSoft}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: S.sm,
          padding: `${S.sm}px ${S.md}px`,
          borderBottom: `2px solid ${C.glassBorder}`,
          fontFamily: FONT.heading,
          fontSize: FS.small,
          fontWeight: FW.bold,
          color: C.textMuted,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: R.pill, background: C.orange, boxShadow: `0 0 12px ${C.orangeGlow}` }} />
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: FS.small * 0.8, letterSpacing: 2 }}>ILUSTRAÇÃO</span>
      </div>
      <div style={{ position: "relative", width, height: h, overflow: "hidden", filter: `saturate(${1 - dim * 0.8}) brightness(${1 - dim * 0.45})` }}>
        {/* piso */}
        <div
          style={{
            position: "absolute",
            inset: tile * 0.9,
            borderRadius: R.sm,
            background: `#1c1510`,
            backgroundImage: `linear-gradient(rgba(0,0,0,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,0.35) 2px, transparent 2px)`,
            backgroundSize: `${tile}px ${tile}px`,
            boxShadow: "inset 0 0 60px rgba(0,0,0,0.85)",
          }}
        />
        {/* paredes */}
        <div style={{ position: "absolute", inset: 0, border: `${tile * 0.9}px solid #2a201a`, boxSizing: "border-box" }} />
        {door({ left: width / 2 - tile * 0.6, top: 0, width: tile * 1.2, height: tile * 0.9 })}
        {door({ left: width / 2 - tile * 0.6, bottom: 0, width: tile * 1.2, height: tile * 0.9 })}
        {door({ left: 0, top: h / 2 - tile * 0.6, width: tile * 0.9, height: tile * 1.2 })}
        {door({ right: 0, top: h / 2 - tile * 0.6, width: tile * 0.9, height: tile * 1.2 })}
        {/* pedras */}
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: tile * (2 + random(`rk-x-${i}`) * 8.5),
              top: tile * (1.8 + random(`rk-y-${i}`) * 4.4),
              width: tile * 0.85,
              height: tile * 0.7,
              borderRadius: "40% 45% 35% 50%",
              background: "#3a2f27",
              boxShadow: "inset -4px -6px 0 rgba(0,0,0,0.4)",
            }}
          />
        ))}
        {/* tema neon da corrida */}
        {neon > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: neon }}>
            <div style={{ position: "absolute", left: 0, top: 0, width, height: h * 0.55, opacity: 0.9 }}>
              <Skyline width={width} height={h * 0.55} frame={frame} light={0.4} />
            </div>
            <div
              style={{
                position: "absolute",
                left: -width * 0.2,
                right: -width * 0.2,
                top: h * 0.55,
                height: h * 0.6,
                background: "#0d0a08",
                backgroundImage: `linear-gradient(90deg, transparent 48%, ${C.orange} 48%, ${C.orange} 52%, transparent 52%), linear-gradient(${C.gridLine} 3px, transparent 3px)`,
                backgroundSize: `100% ${tile * 1.4}px, ${tile}px ${tile}px`,
                backgroundPosition: `0 ${(frame * 6) % (tile * 1.4)}px, 0 ${(frame * 6) % tile}px`,
                transform: "perspective(300px) rotateX(55deg)",
                transformOrigin: "50% 0%",
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** Estrelas de "procurado" (genéricas) que acendem em sequência. */
export const Stars: React.FC<{ frame: number; at: number; step?: number; size?: number; n?: number }> = ({
  frame,
  at,
  step = 5,
  size = 54,
  n = 5,
}) => (
  <div style={{ display: "flex", gap: size * 0.2 }}>
    {Array.from({ length: n }, (_, i) => {
      const on = pop(frame, at + i * step);
      return (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${0.7 + 0.3 * on})` }}>
          <path
            d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"
            fill={on > 0.5 ? C.orange : "none"}
            stroke={on > 0.5 ? C.orange : C.textSpoken}
            strokeWidth="1.6"
            strokeLinejoin="round"
            style={{ filter: on > 0.5 ? `drop-shadow(0 0 6px ${C.orangeGlow})` : undefined }}
          />
        </svg>
      );
    })}
  </div>
);

/** Data grande (mês + ano) com contador do ano. */
export const DateTile: React.FC<{ frame: number; at: number; month: string; year: number; width?: number }> = ({
  frame,
  at,
  month,
  year,
  width = 320,
}) => {
  const t = interpolate(frame, [at, at + 10], [0, 1], clamp);
  return (
    <div
      style={{
        width,
        borderRadius: R.md,
        overflow: "hidden",
        background: C.glass,
        border: `2px solid ${C.orange}`,
        boxShadow: `0 0 50px ${C.orangeSoft}`,
        textAlign: "center",
        fontFamily: FONT.heading,
      }}
    >
      <div style={{ background: C.orange, color: C.background, fontWeight: FW.heavy, fontSize: FS.chip, letterSpacing: 4, padding: `${S.xs}px 0` }}>
        {month}
      </div>
      <div style={{ fontWeight: FW.heavy + 100, fontSize: width * 0.34, color: C.text, padding: `${S.xs}px 0`, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${10 + 30 * t}px ${C.orangeGlow}` }}>
        {year}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ arquivos
export type FileItem = { name: string; folder?: boolean; depth?: number };

/** Árvore de arquivos (nomes ilustrativos); `hot` destaca um item. */
export const FileTree: React.FC<{
  frame: number;
  items: FileItem[];
  at: number;
  width: number;
  hot?: number;
  hotOn?: number;
  stagger?: number;
  title?: string;
}> = ({ frame, items, at, width, hot = -1, hotOn = 0, stagger = 4, title = "arquivos do jogo" }) => (
  <Card width={width} title={title} padding={S.sm}>
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((it, i) => {
        const on = pop(frame, at + i * stagger);
        const isHot = i === hot && hotOn > 0;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: S.sm,
              padding: `6px ${S.sm}px`,
              marginLeft: (it.depth ?? 0) * 28,
              borderRadius: R.sm,
              background: isHot ? C.orangeSoft : "transparent",
              border: `2px solid ${isHot ? C.orange : "transparent"}`,
              boxShadow: isHot ? `0 0 ${30 * hotOn}px ${C.orangeGlow}` : undefined,
              opacity: Math.min(1, on * 1.3),
              transform: `translateX(${(1 - on) * 30}px)`,
              fontFamily: FONT.mono,
              fontSize: FS.small,
              fontWeight: FW.bold,
              color: isHot ? C.text : C.textMuted,
              whiteSpace: "nowrap",
            }}
          >
            {it.folder ? <IconFolder size={26} /> : <IconDoc size={26} color={isHot ? C.orange : C.textMuted} />}
            {it.name}
          </div>
        );
      })}
      <div style={{ marginTop: 4, fontFamily: FONT.body, fontSize: FS.small * 0.8, color: C.textMuted, textAlign: "center" }}>nomes ilustrativos</div>
    </div>
  </Card>
);

/** Forma de onda que "toca" (barras pseudoaleatórias). `glitch` deforma. */
export const Waveform: React.FC<{ frame: number; width: number; height: number; play: number; glitch?: number; bars?: number }> = ({
  frame,
  width,
  height,
  play,
  glitch = 0,
  bars = 42,
}) => {
  const head = (frame * 0.6) % bars;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, width, height }}>
      {Array.from({ length: bars }, (_, i) => {
        const base = 0.25 + random(`wf-${i}`) * 0.6;
        const live = 0.6 + 0.4 * Math.sin(frame / 3 + i * 0.9);
        const g = glitch > 0 ? (random(`wg-${i}-${Math.floor(frame / 2)}`) - 0.5) * glitch : 0;
        const hgt = Math.max(0.08, Math.min(1, base * (1 - play + play * live) + g));
        const past = i < head;
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: `${hgt * 100}%`,
              borderRadius: R.pill,
              background: past && play > 0.2 ? C.orange : C.textSpoken,
              transform: glitch > 0.3 && i % 5 === 0 ? `translateX(${g * 30}px)` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Inspetor de metadados (ilustração): linhas com valores ocultos e uma linha
 * destacada que aponta para o Suno. Não reproduz o conteúdo exato dos arquivos.
 */
export const MetaInspector: React.FC<{ frame: number; at: number; width: number; hotAt: number; labels: string[] }> = ({
  frame,
  at,
  width,
  hotAt,
  labels,
}) => {
  const hot = pop(frame, hotAt);
  return (
    <Card width={width} title="metadados · arquivo de áudio" accent={hot > 0.5} padding={S.md}>
      <div style={{ display: "flex", flexDirection: "column", gap: S.sm }}>
        {labels.map((l, i) => {
          const on = pop(frame, at + i * 5);
          return (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: S.md, opacity: Math.min(1, on * 1.3), transform: `translateY(${(1 - on) * 16}px)` }}>
              <span style={{ width: 170, fontFamily: FONT.mono, fontSize: FS.small, color: C.textMuted, whiteSpace: "nowrap" }}>{l}</span>
              <div style={{ height: 16, width: 120 + random(`mi-${i}`) * 200, borderRadius: 4, background: C.textSpoken, opacity: 0.6 }} />
            </div>
          );
        })}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: S.md,
            padding: `${S.xs}px ${S.sm}px`,
            marginTop: 4,
            borderRadius: R.sm,
            background: C.orangeSoft,
            border: `2px solid ${C.orange}`,
            opacity: Math.min(1, hot * 1.3),
            transform: `scale(${0.9 + 0.1 * hot})`,
            boxShadow: `0 0 ${40 * hot}px ${C.orangeGlow}`,
            fontFamily: FONT.mono,
            fontSize: FS.small * 1.1,
            fontWeight: FW.bold,
            color: C.text,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: C.orange }}>▶</span> referência ao SUNO
        </div>
        <div style={{ fontFamily: FONT.body, fontSize: FS.small * 0.8, color: C.textMuted, textAlign: "center" }}>
          ilustração · conteúdo exato dos metadados não reproduzido
        </div>
      </div>
    </Card>
  );
};

/** Lupa (círculo com cabo) para "investigar". */
export const Magnifier: React.FC<{ size: number; glow?: number }> = ({ size, glow = 0.5 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${14 * glow}px ${C.orangeGlow})` }}>
    <circle cx="40" cy="40" r="30" fill="rgba(242,106,46,0.10)" stroke={C.orange} strokeWidth="7" />
    <path d="M62 62 L92 92" stroke={C.orange} strokeWidth="11" strokeLinecap="round" />
    <path d="M24 30 A18 18 0 0 1 38 20" stroke={C.text} strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.6} />
  </svg>
);

// ------------------------------------------------------------------ comunidade
/** Ícone genérico de pessoa (cabeça + ombros), sem rosto. */
export const Person: React.FC<{ size: number; color?: string }> = ({ size, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="8" r="4.2" fill={color} />
    <path d="M3.5 21c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z" fill={color} />
  </svg>
);

/** Polegar para baixo (avaliação negativa), genérico. */
export const ThumbDown: React.FC<{ size: number; color?: string }> = ({ size, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M2 3h4v11H2zM8 3h9.5a2 2 0 0 1 2 1.6l1.4 7A2 2 0 0 1 19 14h-5.2l.9 4.3a2 2 0 0 1-1.9 2.4h-.6L8 14z" fill={color} />
  </svg>
);

/** Balão de comentário genérico (linhas no lugar do texto). */
export const Bubble: React.FC<{ on: number; seed: number; mark?: string; width?: number }> = ({ on, seed, mark = "!", width = 210 }) => (
  <div
    style={{
      position: "relative",
      width,
      padding: `${S.sm}px ${S.sm}px`,
      borderRadius: R.md,
      background: C.surface,
      boxShadow: `0 16px 40px ${C.shadowDeep}`,
      display: "flex",
      alignItems: "center",
      gap: S.sm,
      transform: `scale(${on})`,
      opacity: Math.min(1, on * 1.4),
    }}
  >
    <div
      style={{
        width: 40,
        height: 40,
        flexShrink: 0,
        borderRadius: R.pill,
        background: C.orange,
        color: C.background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT.heading,
        fontWeight: FW.heavy,
        fontSize: FS.small,
      }}
    >
      {mark}
    </div>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
      <div style={{ height: 9, width: `${60 + random(`bb-${seed}`) * 40}%`, borderRadius: 4, background: C.surfaceTextMuted }} />
      <div style={{ height: 9, width: `${40 + random(`bc-${seed}`) * 40}%`, borderRadius: 4, background: C.surfaceTextMuted, opacity: 0.6 }} />
    </div>
    <div
      style={{
        position: "absolute",
        left: 26,
        bottom: -12,
        width: 0,
        height: 0,
        borderLeft: "12px solid transparent",
        borderRight: "12px solid transparent",
        borderTop: `14px solid ${C.surface}`,
      }}
    />
  </div>
);

/** Página de loja ilustrada (blocos genéricos), com uma área "uso de IA?" vazia. */
export const StorePage: React.FC<{ frame: number; width: number; missing: number; at: number }> = ({ frame, width, missing, at }) => {
  const block = (h: number, w: string | number, i: number, extra?: React.CSSProperties) => (
    <div
      style={{
        height: h,
        width: w,
        borderRadius: 6,
        background: "#DDD8CE",
        opacity: Math.min(1, pop(frame, at + i * 3) * 1.3),
        ...extra,
      }}
    />
  );
  return (
    <div style={{ width, borderRadius: R.md, overflow: "hidden", background: C.surface, boxShadow: `0 40px 90px ${C.shadowDeep}` }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: S.sm,
          padding: `${S.sm}px ${S.md}px`,
          background: C.surfaceHeader,
          borderBottom: `2px solid ${C.surfaceBorder}`,
          fontFamily: FONT.heading,
          fontSize: FS.small,
          fontWeight: FW.bold,
          color: C.surfaceTextMuted,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: R.pill, background: C.orange }} />
        página do conteúdo na loja
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: FS.small * 0.8, letterSpacing: 2 }}>ILUSTRAÇÃO</span>
      </div>
      <div style={{ padding: S.md, display: "flex", flexDirection: "column", gap: S.sm }}>
        {block(150, "100%", 0, { background: "linear-gradient(120deg, #2a201a, #1c1510)" })}
        {block(26, "62%", 1, { background: "#BFB8AC" })}
        {block(14, "92%", 2)}
        {block(14, "84%", 3)}
        {block(14, "70%", 4)}
        <div
          style={{
            marginTop: S.xs,
            padding: `${S.sm}px ${S.md}px`,
            borderRadius: R.sm,
            border: `3px dashed ${missing > 0.5 ? C.orange : "#BFB8AC"}`,
            background: missing > 0.5 ? "rgba(242,106,46,0.10)" : "transparent",
            display: "flex",
            alignItems: "center",
            gap: S.sm,
            fontFamily: FONT.heading,
            fontWeight: FW.heavy,
            fontSize: FS.small * 1.05,
            color: missing > 0.5 ? C.orangeDeep : C.surfaceTextMuted,
            whiteSpace: "nowrap",
            transform: `scale(${1 + 0.05 * Math.max(0, 1 - Math.abs(missing - 0.6) * 3)})`,
          }}
        >
          uso de IA na música?
          <div style={{ flex: 1 }} />
          {missing > 0.5 ? <Chip kind="orange" size={FS.small * 0.9}>NÃO ESTAVA CLARO</Chip> : null}
        </div>
      </div>
    </div>
  );
};

/** Curva de avaliações em queda (ilustração, sem eixos nem números). */
export const DropChart: React.FC<{ frame: number; at: number; width: number; height: number }> = ({ frame, at, width, height }) => {
  const t = interpolate(frame, [at, at + 40], [0, 1], clamp);
  const pts = Array.from({ length: 24 }, (_, i) => {
    const x = i / 23;
    const y = x < 0.35 ? 0.22 + Math.sin(i) * 0.03 : 0.22 + Math.pow((x - 0.35) / 0.65, 1.3) * 0.68 + Math.sin(i * 1.7) * 0.03;
    return [x * width, y * height] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const tip = pts[Math.min(23, Math.floor(t * 23))];
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={0} x2={width} y1={g * height} y2={g * height} stroke={C.glassBorder} strokeWidth={2} />
      ))}
      <path d={d} fill="none" stroke={C.orange} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} style={{ filter: `drop-shadow(0 0 10px ${C.orangeGlow})` }} />
      {t > 0 ? <circle cx={tip[0]} cy={tip[1]} r={12} fill={C.orange} /> : null}
    </svg>
  );
};

// ------------------------------------------------------------------ declaração
/** Cartão de quem falou: silhueta genérica (sem rosto), nome e papel. */
export const SpeakerCard: React.FC<{ frame: number; name: string; nameAt: number; role: string; width: number; talking: number }> = ({
  frame,
  name,
  nameAt,
  role,
  width,
  talking,
}) => {
  const n = Math.max(0, Math.min(name.length, Math.floor((frame - nameAt) * 1.4)));
  return (
    <Card width={width} padding={S.md} accent>
      <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
        <div style={{ position: "relative", width: 120, height: 120, flexShrink: 0 }}>
          {[0, 1, 2].map((i) => {
            const p = ((frame / 30 + i / 3) % 1) * talking;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: -p * 26,
                  borderRadius: R.pill,
                  border: `3px solid ${C.orange}`,
                  opacity: talking * (1 - p) * 0.7,
                }}
              />
            );
          })}
          <div style={{ position: "absolute", inset: 0, borderRadius: R.pill, background: C.backgroundRaised, border: `3px solid ${C.orange}`, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>
            <Person size={104} color={C.textSpoken} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: S.xs, minWidth: 0 }}>
          <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card * 1.05, color: C.text, whiteSpace: "nowrap", minHeight: FS.card * 1.2 }}>
            {name.slice(0, n)}
            {n < name.length && frame >= nameAt ? <span style={{ color: C.orange }}>▍</span> : null}
          </div>
          <div style={{ fontFamily: FONT.heading, fontWeight: FW.bold, fontSize: FS.small, color: C.textMuted, letterSpacing: 1, textTransform: "uppercase", whiteSpace: "nowrap" }}>{role}</div>
        </div>
      </div>
    </Card>
  );
};

/** Linha de status (carregando → anunciado). */
export const StatusRow: React.FC<{ frame: number; on: number; label: string; done: number; doneLabel: string; width: number }> = ({
  frame,
  on,
  label,
  done,
  doneLabel,
  width,
}) => (
  <div
    style={{
      width,
      display: "flex",
      alignItems: "center",
      gap: S.md,
      padding: `${S.sm}px ${S.md}px`,
      borderRadius: R.md,
      background: C.glass,
      border: `2px solid ${done > 0.5 ? C.orange : C.glassBorder}`,
      opacity: Math.min(1, on * 1.3),
      transform: `scale(${0.88 + 0.12 * on})`,
      fontFamily: FONT.heading,
      fontWeight: FW.heavy,
      fontSize: FS.card * 0.9,
      color: C.text,
      whiteSpace: "nowrap",
    }}
  >
    <svg width={40} height={40} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
      <circle cx="20" cy="20" r="15" stroke={C.backgroundRaised} strokeWidth="6" fill="none" />
      <circle
        cx="20"
        cy="20"
        r="15"
        stroke={C.orange}
        strokeWidth="6"
        fill="none"
        strokeDasharray="30 100"
        strokeLinecap="round"
        transform={`rotate(${frame * 12} 20 20)`}
      />
    </svg>
    <span>{label}</span>
    <div style={{ flex: 1 }} />
    {done > 0 ? (
      <div style={{ transform: `scale(${done})` }}>
        <Chip kind="outline" size={FS.small}>
          {doneLabel}
        </Chip>
      </div>
    ) : null}
  </div>
);

// ------------------------------------------------------------------ remoção
/** Linha de faixa de áudio que é removida pela atualização. */
export const TrackRow: React.FC<{ seed: number; on: number; removed: number; width: number }> = ({ seed, on, removed, width }) => (
  <div
    style={{
      width,
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: S.sm,
      padding: `${S.xs + 2}px ${S.sm}px`,
      borderRadius: R.sm,
      border: `2px solid ${removed > 0.5 ? C.glassBorder : C.orange}`,
      background: C.glass,
      opacity: Math.min(1, on * 1.3) * (1 - removed * 0.35),
      transform: `translateX(${removed * 24}px)`,
    }}
  >
    <svg width={28} height={28} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path d="M9 18V5l12-2v13" stroke={removed > 0.5 ? C.textSpoken : C.orange} strokeWidth="2.4" fill="none" />
      <circle cx="6" cy="18" r="3" fill={removed > 0.5 ? C.textSpoken : C.orange} />
      <circle cx="18" cy="16" r="3" fill={removed > 0.5 ? C.textSpoken : C.orange} />
    </svg>
    <div style={{ height: 14, width: 120 + random(`tr-${seed}`) * 70, borderRadius: 4, background: C.textMuted, opacity: 0.7 }} />
    <div style={{ flex: 1 }} />
    <Chip kind={removed > 0.5 ? "muted" : "outline"} size={FS.small * 0.85}>
      {removed > 0.5 ? "REMOVIDA" : "MÚSICA GERADA"}
    </Chip>
    <div
      style={{
        position: "absolute",
        left: S.sm,
        top: "50%",
        height: 4,
        width: `${removed * 92}%`,
        background: C.orange,
        borderRadius: R.pill,
      }}
    />
  </div>
);

/** Item de notas de atualização com check. */
export const NoteItem: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: S.sm,
      opacity: Math.min(1, on * 1.3),
      transform: `translateX(${(1 - on) * 30}px)`,
      fontFamily: FONT.heading,
      fontWeight: FW.heavy,
      fontSize: FS.card * 0.85,
      color: C.text,
      whiteSpace: "nowrap",
    }}
  >
    <IconCheck size={34} />
    {children}
  </div>
);

/** Barra de atualização (download/instalação) que enche. */
export const PatchBar: React.FC<{ frame: number; at: number; width: number; label: string }> = ({ frame, at, width, label }) => {
  const p = ramp(frame, at, 45);
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: S.xs }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontSize: FS.small * 0.9, color: C.text, whiteSpace: "nowrap" }}>
        <span>{label}</span>
        <span style={{ color: p >= 1 ? C.green : C.orange }}>{p >= 1 ? "ok" : "…"}</span>
      </div>
      <div style={{ height: 14, borderRadius: R.pill, background: C.backgroundRaised, overflow: "hidden" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", background: p >= 1 ? C.green : C.orange }} />
      </div>
    </div>
  );
};

/** Mapa ilustrado genérico (ruas em neon), sem referência a mapa oficial. */
export const NeonMap: React.FC<{ frame: number; width: number; height: number; draw: number }> = ({ frame, width, height, draw }) => {
  const roads = [
    "M5 20 L40 24 L62 40 L95 46",
    "M20 5 L26 40 L22 70 L30 95",
    "M40 24 L48 60 L80 72 L92 95",
    "M5 75 L30 70 L48 60",
    "M62 40 L70 8",
  ];
  return (
    <div style={{ width, height, borderRadius: R.md, overflow: "hidden", background: "#0d0a08", border: `2px solid ${C.glassBorder}`, position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${C.gridLine} 2px, transparent 2.5px)`, backgroundSize: "28px 28px" }} />
      <svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
        {roads.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={C.orange} strokeWidth={1.2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.8} />
        ))}
        <circle cx={48} cy={60} r={2.4 + Math.sin(frame / 6) * 0.6} fill={C.text} opacity={draw} />
      </svg>
    </div>
  );
};

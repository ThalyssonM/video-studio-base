import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile } from "remotion";
import { ARM_ANGLES, Robot } from "../../components/presenter/Robot";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE, VIDEO } from "../../config/video";
import type { RobotExpression, RobotGesture } from "../../types/script";
import { C, FONT, FS, FW, R, S } from "./kit";
import { FPS, FRASES, TOTAL_FRAMES, at, cena, sec, voiceAt } from "./timing";

// =================================================================== fundo
type Mood = { tint: string; grid: number; scan: number; warm: number };

/** Clima visual de cada cena (cor de sobreposição, grade, linhas de varredura). */
const MOODS: Record<string, Mood> = {
  abertura: { tint: "rgba(242,106,46,0.08)", grid: 1.3, scan: 0, warm: 0.9 },
  gancho: { tint: "rgba(242,106,46,0.05)", grid: 1, scan: 0, warm: 0.6 },
  expectativa: { tint: "rgba(242,106,46,0.07)", grid: 1, scan: 0, warm: 0.8 },
  vazamento2022: { tint: "rgba(20,24,30,0.35)", grid: 0.4, scan: 1, warm: 0.2 },
  vazamento2026: { tint: "rgba(242,106,46,0.05)", grid: 0.8, scan: 0.3, warm: 0.5 },
  corrida: { tint: "rgba(242,106,46,0.08)", grid: 1.2, scan: 0, warm: 0.9 },
  engenharia: { tint: "rgba(30,40,60,0.18)", grid: 1.4, scan: 0, warm: 0.4 },
  resultados: { tint: "rgba(242,106,46,0.05)", grid: 1, scan: 0.2, warm: 0.6 },
  dmca: { tint: "rgba(15,12,12,0.4)", grid: 0.5, scan: 0.6, warm: 0.25 },
  continuacao: { tint: "rgba(242,106,46,0.08)", grid: 1, scan: 0, warm: 0.9 },
  final: { tint: "rgba(242,106,46,0.10)", grid: 1.2, scan: 0, warm: 1 },
};

const moodAt = (frame: number): Mood => {
  const ids = Object.keys(MOODS);
  let cur = MOODS[ids[0]];
  let prev = cur;
  let t = 1;
  for (let i = 0; i < ids.length; i++) {
    const start = sec(cena(ids[i]).inicio);
    if (frame >= start - 12) {
      prev = i > 0 ? MOODS[ids[i - 1]] : MOODS[ids[i]];
      cur = MOODS[ids[i]];
      t = interpolate(frame, [start - 12, start + 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }
  const m = (a: number, b: number) => a + (b - a) * t;
  return {
    tint: t < 0.5 ? prev.tint : cur.tint,
    grid: m(prev.grid, cur.grid),
    scan: m(prev.scan, cur.scan),
    warm: m(prev.warm, cur.warm),
  };
};

export const Backdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const mood = moodAt(frame);
  const camX = Math.sin(frame / 140) * 30;
  return (
    <AbsoluteFill style={{ backgroundColor: C.background, overflow: "hidden" }}>
      {/* grade em perspectiva (chão digital) */}
      <div
        style={{
          position: "absolute",
          left: -600 + camX,
          right: -600 - camX,
          top: 900,
          height: 1400,
          backgroundImage: `linear-gradient(${C.gridLine} 2px, transparent 2px), linear-gradient(90deg, ${C.gridLine} 2px, transparent 2px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0 ${(frame * 1.6) % 90}px`,
          transform: "perspective(700px) rotateX(68deg)",
          transformOrigin: "50% 0%",
          opacity: 0.9 * mood.grid,
          maskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)",
          WebkitMaskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)",
        }}
      />
      {/* grade de fundo, plano distante */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          backgroundImage: `radial-gradient(${C.gridLine} 2px, transparent 2.5px)`,
          backgroundSize: "54px 54px",
          transform: `translate(${camX * 0.3}px, ${(-frame * 0.25) % 54}px)`,
          opacity: 0.6 * mood.grid,
        }}
      />
      {/* poeira em três profundidades (parallax) */}
      {Array.from({ length: 42 }, (_, i) => {
        const depth = (i % 3) + 1;
        const x0 = random(`d-x-${i}`) * VIDEO.width;
        const y0 = random(`d-y-${i}`) * VIDEO.height;
        const speed = 0.15 * depth + random(`d-s-${i}`) * 0.2;
        const y = (((y0 - frame * speed) % VIDEO.height) + VIDEO.height) % VIDEO.height;
        const x = x0 + camX * depth * 0.6 + Math.sin(frame / 50 + i) * 8;
        const size = depth * 2.2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: R.pill,
              background: i % 4 === 0 ? C.orange : C.text,
              opacity: 0.08 + depth * 0.06,
              filter: depth === 3 ? "blur(1px)" : undefined,
            }}
          />
        );
      })}
      {/* brilho quente atrás do palco e do apresentador */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 30% at 45% 46%, rgba(242,106,46,${0.07 * mood.warm}) 0%, transparent 70%), radial-gradient(circle at 50% ${LAYOUT.doc.presenter.top + 240}px, ${C.glow} 0%, transparent 30%)`,
        }}
      />
      <AbsoluteFill style={{ background: mood.tint }} />
    </AbsoluteFill>
  );
};

/** Acabamento: linhas de varredura, vinheta e granulação animada. */
export const Finish: React.FC<{ frame: number }> = ({ frame }) => {
  const mood = moodAt(frame);
  const ox = Math.floor(random(`gr-x-${frame}`) * 512);
  const oy = Math.floor(random(`gr-y-${frame}`) * 512);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {mood.scan > 0.02 ? (
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)",
            opacity: mood.scan,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,0.65) 100%)",
        }}
      />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.07, mixBlendMode: "overlay" }}>
        <Img
          src={staticFile("productions/lpv-gta6-pc/granulacao.png")}
          style={{
            position: "absolute",
            left: -ox,
            top: -oy,
            width: VIDEO.width + 1024,
            height: VIDEO.height + 1024,
            objectFit: "none",
            imageRendering: "pixelated",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Índice do último item que satisfaz `ok` (-1 se nenhum). */
const lastIndex = <T,>(list: readonly T[], ok: (x: T) => boolean): number => {
  for (let i = list.length - 1; i >= 0; i--) if (ok(list[i])) return i;
  return -1;
};

// =================================================================== frase falada
/** Palavras-chave (sublinhado laranja) por frase. */
const KEYWORDS: Record<string, string[]> = {
  a1: ["GTA", "6", "PC"],
  a2: ["corrida", "Rockstar"],
  g1: ["GTA", "6", "PC"],
  g2: ["Rockstar"],
  g3: ["duas", "semanas", "comunidade", "ligar"],
  g4: ["Take-Two", "remoções"],
  e1: ["Leonida", "Vice", "City"],
  e2: ["adiamentos", "19", "novembro", "PlayStation", "5", "Xbox", "Series"],
  e3: ["PC", "Sem", "data"],
  h1: ["primeiro", "vazamento"],
  h2: ["2022", "invasão", "90", "vídeos"],
  h3: ["confirmou", "Lapsus$", "justiça"],
  v1: ["2026", "outro", "nível"],
  v2: ["Xbox", "Series", "ilegalmente"],
  v3: ["vídeos"],
  v4: ["próprio", "jogo"],
  v5: ["Cyberleek", "confirmação"],
  c1: ["corrida"],
  c2: ["Leonida", "recompilação", "nativa"],
  c3: ["VIctory", "tentativa"],
  c4: ["multiplicou", "NVIDIA", "AMD", "Linux", "Mac"],
  t1: ["engenharia", "pesada"],
  t2: ["compilado", "sistema", "placa", "vídeo"],
  t3: ["recompilar", "Windows", "recriar", "serviços", "traduzir", "shaders", "DirectX", "12"],
  r1: ["funcionou"],
  r2: ["parte", "impressiona"],
  r3: ["Take-Two", "funcional"],
  r4: ["Mac", "mundo", "sol", "sombras", "saves", "2", "5"],
  r5: ["texturas", "áudio", "quebrado"],
  r6: ["não", "verificada"],
  d1: ["código", "Take-Two", "agia"],
  d2: ["24", "DMCA", "Leonida", "3.007"],
  d3: ["11", "avisos"],
  d4: ["10"],
  d5: ["22", "13", "mil", "tirados"],
  d6: ["isto"],
  n1: ["desafio", "morreu"],
  n2: ["continuação", "Leonida"],
  n3: ["motor", "VIctory", "removido"],
  n4: ["mão"],
  f1: ["GTA", "6", "oficial", "PC"],
  f2: ["sem", "anúncio"],
  f3: ["anônimas", "2027", "confirmação"],
  f4: ["comunidade", "duas", "semanas"],
  f5: ["imagina"],
  f6: ["LPV", "próximo", "capítulo"],
};

const clean = (w: string) => w.replace(/[.,;:…]+$/u, "").replace(/\.\.\.$/, "");
const key = (w: string) => clean(w).toLowerCase().replace(/[?!]/g, "");
const MAX_CHARS = 15;

type Grupo = { frase: number; palavras: number[]; inicio: number };

/** Agrupa as palavras em blocos de 1–3 palavras (quebra em pontuação). */
const GRUPOS: Grupo[] = FRASES.flatMap((f, fi) => {
  const grupos: Grupo[] = [];
  let atual: number[] = [];
  const len = (idx: number[]) => idx.reduce((n, i) => n + clean(f.palavras[i].texto).length + 1, -1);
  f.palavras.forEach((p, i) => {
    if (atual.length && len([...atual, i]) > MAX_CHARS) {
      grupos.push({ frase: fi, palavras: atual, inicio: f.palavras[atual[0]].inicio });
      atual = [];
    }
    atual.push(i);
    if (atual.length >= 3 || /[.,!?;:]$/.test(p.texto)) {
      grupos.push({ frase: fi, palavras: atual, inicio: f.palavras[atual[0]].inicio });
      atual = [];
    }
  });
  if (atual.length) grupos.push({ frase: fi, palavras: atual, inicio: f.palavras[atual[0]].inicio });
  return grupos;
});

export const SpokenHeadline: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const gi = lastIndex(GRUPOS, (g) => g.inicio - 0.04 <= t);
  if (gi < 0) return null;
  const g = GRUPOS[gi];
  const f = FRASES[g.frase];
  const kw = new Set((KEYWORDS[f.id] ?? []).map((k) => k.toLowerCase()));
  const textLen = g.palavras.reduce((n, i) => n + clean(f.palavras[i].texto).length + 1, -1);
  const fontSize = Math.min(FS.headline, LAYOUT.headline.maxWidth / (Math.max(1, textLen) * 0.6));
  // após o fim da frase, o grupo esmaece até a próxima fala
  const after = t - f.fim;
  const fade = after > 0.25 ? interpolate(after, [0.25, 0.6], [1, 0.0], { extrapolateRight: "clamp" }) : 1;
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
        gap: "0 0.26em",
        whiteSpace: "nowrap",
        fontFamily: FONT.heading,
        fontSize,
        fontWeight: FW.heavy,
        letterSpacing: -1,
        lineHeight: THEME.lineHeights.tight,
        opacity: fade,
        textShadow: "0 6px 30px rgba(0,0,0,0.8)",
      }}
    >
      {g.palavras.map((i) => {
        const p = f.palavras[i];
        // palavras ainda não faladas reservam o espaço (o bloco não "pula")
        const start = sec(p.inicio);
        const s = spring({ frame: frame - start, fps: FPS, config: THEME.motion.springPop });
        const active = t >= p.inicio - 0.04 && t < p.fim + 0.08;
        const isKw = kw.has(key(p.texto));
        const underline = interpolate(frame, [start + 1, start + 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              color: active || t < p.inicio ? C.text : C.textSpoken,
              transform: `translateY(${(1 - s) * 26}px) scale(${0.88 + 0.12 * s})`,
              opacity: Math.min(1, s * 1.3),
            }}
          >
            {clean(p.texto)}
            {isKw ? (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: -8,
                  height: 9,
                  width: `${underline * 100}%`,
                  borderRadius: R.pill,
                  background: C.orange,
                  boxShadow: `0 0 18px ${C.orangeGlow}`,
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
};

// =================================================================== selo de data
type Selo = { de: number; ate: number; texto: string };

/** Datas mostradas no selo (faixa do selo de etapa), por trecho da narração. */
const SELOS: Selo[] = [
  { de: at("g3", "Em"), ate: at("g4"), texto: "20 NOV → 01 DEZ 2026" },
  { de: at("e2", "saiu"), ate: at("e3", "Sem") + 20, texto: "19 NOV 2026" },
  { de: at("h2", "setembro"), ate: sec(cena("vazamento2022").fim), texto: "SET 2022" },
  { de: at("v2"), ate: at("v5"), texto: "20 NOV 2026" },
  { de: at("c2"), ate: at("c4"), texto: "21 NOV 2026" },
  { de: at("r3"), ate: at("r4"), texto: "AVISO DE 01 DEZ 2026" },
  { de: at("d6"), ate: sec(cena("dmca").fim), texto: "VERIFICADO EM 04 DEZ 2026" },
  { de: at("n2"), ate: at("n4"), texto: "AVISOS DE 03 DEZ 2026" },
  { de: at("f3"), ate: at("f4"), texto: "REPORTAGEM DE 13 OUT 2026" },
];

export const DateBadge: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SELOS.find((x) => frame >= x.de && frame < x.ate);
  if (!s) return null;
  const p = spring({ frame: frame - s.de, fps: FPS, config: THEME.motion.springPop });
  const outT = interpolate(frame, [s.ate - 8, s.ate], [1, 0], { extrapolateLeft: "clamp" });
  const progress = frame / TOTAL_FRAMES;
  return (
    <div
      style={{
        position: "absolute",
        top: LAYOUT.badge.top,
        height: LAYOUT.badge.bottom - LAYOUT.badge.top,
        left: LAYOUT.contentCenterX,
        transform: `translateX(-50%) scale(${p * outT})`,
        display: "flex",
        alignItems: "center",
        gap: S.sm,
        padding: `0 ${S.md}px`,
        borderRadius: R.sm,
        background: C.surface,
        boxShadow: THEME.shadows.soft,
        overflow: "hidden",
        fontFamily: FONT.heading,
        fontSize: FS.badge * 0.85,
        fontWeight: FW.bold,
        color: C.surfaceText,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: 16, height: 16, borderRadius: R.pill, background: C.orange }} />
      {s.texto}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 6,
          width: `${progress * 100}%`,
          background: C.orange,
        }}
      />
    </div>
  );
};

// =================================================================== apresentador
type Beat = { at: number; expression: RobotExpression; gesture: RobotGesture };

const BEATS: Beat[] = [
  { at: 0, expression: "surprised", gesture: "point" },
  { at: at("a2", "corrida"), expression: "happy", gesture: "celebrate" },
  { at: at("g1"), expression: "surprised", gesture: "point" },
  { at: at("g3"), expression: "neutral", gesture: "point" },
  { at: at("g4"), expression: "thinking", gesture: "idle" },
  { at: at("e1"), expression: "happy", gesture: "idle" },
  { at: at("e1", "Vice"), expression: "happy", gesture: "point" },
  { at: at("e3"), expression: "thinking", gesture: "idle" },
  { at: at("h1"), expression: "neutral", gesture: "idle" },
  { at: at("h3", "confirmou"), expression: "surprised", gesture: "idle" },
  { at: at("v1", "2026"), expression: "surprised", gesture: "point" },
  { at: at("v5"), expression: "thinking", gesture: "idle" },
  { at: at("c1", "corrida"), expression: "happy", gesture: "celebrate" },
  { at: at("c2"), expression: "happy", gesture: "point" },
  { at: at("c4", "Mac"), expression: "happy", gesture: "celebrate" },
  { at: at("t1"), expression: "thinking", gesture: "idle" },
  { at: at("t2"), expression: "neutral", gesture: "point" },
  { at: at("t3", "traduzir"), expression: "thinking", gesture: "point" },
  { at: at("r1"), expression: "thinking", gesture: "idle" },
  { at: at("r2", "impressiona"), expression: "happy", gesture: "idle" },
  { at: at("r3"), expression: "neutral", gesture: "point" },
  { at: at("r4", "funcionando"), expression: "happy", gesture: "celebrate" },
  { at: at("r5"), expression: "thinking", gesture: "idle" },
  { at: at("r6"), expression: "neutral", gesture: "idle" },
  { at: at("d1", "Take-Two"), expression: "surprised", gesture: "idle" },
  { at: at("d2"), expression: "neutral", gesture: "point" },
  { at: at("d5", "22"), expression: "surprised", gesture: "idle" },
  { at: at("d6"), expression: "neutral", gesture: "point" },
  { at: at("n1"), expression: "happy", gesture: "idle" },
  { at: at("n3"), expression: "happy", gesture: "point" },
  { at: at("n4", "passando"), expression: "happy", gesture: "celebrate" },
  { at: at("f1"), expression: "thinking", gesture: "idle" },
  { at: at("f3"), expression: "neutral", gesture: "point" },
  { at: at("f4", "comunidade"), expression: "happy", gesture: "point" },
  { at: at("f5"), expression: "happy", gesture: "celebrate" },
  { at: at("f6", "LPV"), expression: "happy", gesture: "celebrate" },
];

export const Presenter: React.FC<{ frame: number }> = ({ frame }) => {
  const i = Math.max(0, lastIndex(BEATS, (b) => b.at <= frame));
  const b = BEATS[i];
  const prev = BEATS[Math.max(0, i - 1)];
  const t = spring({ frame: frame - b.at, fps: FPS, config: THEME.motion.springPop });
  const [pl, pr] = ARM_ANGLES[prev.gesture];
  const [tl, tr] = ARM_ANGLES[b.gesture];
  const wave = b.gesture === "celebrate" ? Math.sin(frame / 4) * 10 : 0;
  const arms: [number, number] = [pl + (tl - pl) * t + wave, pr + (tr - pr) * t - wave];
  const { presenter } = LAYOUT.doc;
  const hop = b.gesture === "celebrate" ? Math.abs(Math.sin((frame - b.at) / 6)) * -12 * Math.max(0, 1 - (frame - b.at) / 40) : 0;
  return (
    <div
      style={{
        position: "absolute",
        top: presenter.top + hop,
        left: LAYOUT.frameCenterX - presenter.width / 2,
      }}
    >
      <Robot
        width={presenter.width}
        expression={b.expression}
        frameOffset={0}
        voiceLevel={voiceAt(frame)}
        arms={arms}
      />
    </div>
  );
};

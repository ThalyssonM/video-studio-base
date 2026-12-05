import { Easing, interpolate, spring } from "remotion";
import { THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import tempos from "./tempos.json";
import voz from "./voz.json";

/**
 * Linha do tempo derivada da narração real (tempos.json, medido no áudio do
 * ElevenLabs por productions/lpv-gta6-pc/ferramentas/alinhar_narracao.py (episódio PortWatch VI)).
 * Todas as cenas e deixas visuais são definidas por palavras faladas, nunca por
 * tempos fixos: se a narração mudar, a edição acompanha.
 */

export type Palavra = { texto: string; inicio: number; fim: number };
export type Frase = {
  id: string;
  texto: string;
  inicio: number;
  fim: number;
  palavras: Palavra[];
};
export type Cena = { id: string; inicio: number; fim: number; frases: Frase[] };

export const FPS = VIDEO.fps;
export const CENAS = tempos.cenas as Cena[];
export const FRASES: Frase[] = CENAS.flatMap((c) => c.frases);

/** O vídeo dura exatamente o arquivo de narração (arredondado para cima ao quadro). */
export const DURACAO_S = tempos.duracao;
export const TOTAL_FRAMES = Math.ceil(DURACAO_S * FPS);
/** Fim da última palavra falada (s). */
export const FIM_DA_FALA = tempos.fimDaFala;

export const sec = (s: number) => Math.round(s * FPS);

const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9$]/g, "");

export const frase = (id: string): Frase => {
  const f = FRASES.find((x) => x.id === id);
  if (!f) throw new Error(`Frase ${id} não existe em tempos.json`);
  return f;
};

export const cena = (id: string): Cena => {
  const c = CENAS.find((x) => x.id === id);
  if (!c) throw new Error(`Cena ${id} não existe em tempos.json`);
  return c;
};

/** Início (s) da palavra `palavra` (n-ésima ocorrência) na frase `id`. */
export const w = (id: string, palavra?: string, n = 0): number => {
  const f = frase(id);
  if (!palavra) return f.inicio;
  const alvo = norm(palavra);
  const achadas = f.palavras.filter((p) => norm(p.texto).startsWith(alvo));
  const p = achadas[n];
  if (!p) throw new Error(`Palavra "${palavra}" não encontrada em ${id}`);
  return p.inicio;
};

/** Fim (s) da palavra na frase. */
export const wEnd = (id: string, palavra: string, n = 0): number => {
  const f = frase(id);
  const alvo = norm(palavra);
  const p = f.palavras.filter((x) => norm(x.texto).startsWith(alvo))[n];
  if (!p) throw new Error(`Palavra "${palavra}" não encontrada em ${id}`);
  return p.fim;
};

/** Quadro (absoluto) de uma deixa: palavra falada ou início da frase. */
export const at = (id: string, palavra?: string, n = 0) => sec(w(id, palavra, n));

/** Nível da voz (0–1) no quadro absoluto. */
export const voiceAt = (frame: number): number => {
  const v = voz as number[];
  return v[Math.max(0, Math.min(v.length - 1, frame))] ?? 0;
};

// ------------------------------------------------------------ movimento
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 linear entre dois quadros absolutos. */
export const ramp = (frame: number, from: number, dur: number) =>
  interpolate(frame, [from, from + Math.max(1, dur)], [0, 1], clamp);

/** 0→1 com suavização (ease in-out). */
export const ease = (frame: number, from: number, dur: number) =>
  interpolate(frame, [from, from + Math.max(1, dur)], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });

/** 0→1 com saída rápida (ease out). */
export const out = (frame: number, from: number, dur: number) =>
  interpolate(frame, [from, from + Math.max(1, dur)], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

/** Mola de entrada a partir de um quadro absoluto. */
export const pop = (frame: number, from: number, config = THEME.motion.springPop) =>
  spring({ frame: frame - from, fps: FPS, config });

export const enter = (frame: number, from: number) =>
  spring({ frame: frame - from, fps: FPS, config: THEME.motion.springEnter });

/** Visibilidade de um trecho: entra em `a`, sai em `b` (com fades). */
export const span = (frame: number, a: number, b: number, fade = 8) =>
  Math.min(ramp(frame, a, fade), 1 - ramp(frame, b - fade, fade));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

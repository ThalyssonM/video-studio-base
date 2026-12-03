import { VIDEO } from "../../config/video";
import cues from "./cues.json";

/**
 * Folha de deixas (cues.json) convertida para quadros.
 * Os tempos da narração foram medidos no arquivo de áudio; as cenas e os
 * efeitos sonoros referenciam estes valores, nunca números soltos.
 */
export const FPS = VIDEO.fps;

export const sec = (s: number) => Math.round(s * FPS);

export const DURATION_FRAMES = sec(cues.durationSeconds);
export const CUT_TO_BLACK_SECONDS = cues.cutToBlackSeconds;
export const CUT_TO_BLACK = sec(CUT_TO_BLACK_SECONDS);

type NarrationCue = (typeof cues.narration)[number];
type SfxCue = (typeof cues.sfx)[number];

const narration = new Map<string, NarrationCue>(cues.narration.map((n) => [n.id, n]));
const sfx = new Map<string, SfxCue>(cues.sfx.map((s) => [s.id, s]));

/** Início/fim (segundos) de um trecho da narração. */
export const line = (id: string): NarrationCue => {
  const n = narration.get(id);
  if (!n) throw new Error(`Trecho de narração desconhecido: ${id}`);
  return n;
};

/** Segundo em que um efeito sonoro toca (para sincronizar a imagem). */
export const sfxAt = (id: string): number => {
  const s = sfx.get(id);
  if (!s) throw new Error(`Efeito sonoro desconhecido: ${id}`);
  return s.t;
};

/** Quadro (relativo ao início de um plano) de um efeito sonoro. */
export const sfxFrame = (id: string, shotStartSeconds: number) =>
  sec(sfxAt(id) - shotStartSeconds);

/** Quadro (relativo ao início de um plano) de um instante absoluto em segundos. */
export const rel = (absSeconds: number, shotStartSeconds: number) =>
  sec(absSeconds - shotStartSeconds);

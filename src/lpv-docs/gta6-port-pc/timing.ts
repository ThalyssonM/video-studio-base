import tempos from "./tempos.json";

/**
 * Linha do tempo do vídeo, gerada a partir das tomadas reais da narração
 * (producoes-lpv/gta6-port-pc/ferramentas/medir_narracao.py → tempos.json).
 * A duração de cada cena segue a voz: nada é acelerado nem cortado.
 */
export const FPS = 30;

export type SceneId =
  | "c01-gancho"
  | "c02-contexto"
  | "c03-vazamento"
  | "c04-corrida"
  | "c05-progresso"
  | "c06-por-que"
  | "c07-ps5"
  | "c08-take-two"
  | "c09-risco"
  | "c10-fatos"
  | "c11-conclusao";

export type SceneTiming = {
  id: SceneId;
  inicio: number;
  duracao: number;
  audioEm: number;
  arquivo: string;
  provisorio: boolean;
  frases: number[][];
  frasesTexto: string[];
};

export const SCENES = tempos.cenas as SceneTiming[];

export const sec = (s: number): number => Math.round(s * FPS);

export const sceneById = (id: SceneId): SceneTiming => {
  const s = SCENES.find((c) => c.id === id);
  if (!s) throw new Error(`Cena ${id} não está em tempos.json`);
  return s;
};

/** Frame inicial de cada cena no vídeo (somando durações já arredondadas). */
export const SCENE_FRAMES = (() => {
  let at = 0;
  return SCENES.map((s) => {
    const from = at;
    const dur = sec(s.duracao);
    at += dur;
    return { id: s.id, from, dur };
  });
})();

export const TOTAL_FRAMES = SCENE_FRAMES.reduce((sum, s) => sum + s.dur, 0);

/**
 * Instante (em frames, relativo ao início da cena) em que a frase `k` começa,
 * mais uma fração `frac` (0–1) da duração da frase: sincroniza texto e fala.
 */
export const cue = (id: SceneId, k: number, frac = 0): number => {
  const s = sceneById(id);
  const fr = s.frases[Math.min(k, s.frases.length - 1)];
  return sec(s.audioEm + fr[0] + (fr[1] - fr[0]) * frac);
};

/** Fim da frase `k` (frames, relativo à cena). */
export const cueEnd = (id: SceneId, k: number): number => {
  const s = sceneById(id);
  const fr = s.frases[Math.min(k, s.frases.length - 1)];
  return sec(s.audioEm + fr[1]);
};

export const sceneDuration = (id: SceneId): number =>
  SCENE_FRAMES.find((s) => s.id === id)?.dur ?? 0;

/**
 * TESTE VISUAL — linha do tempo (10 s, 30 fps).
 * Tempos em segundos do vídeo. A narração começa em NARRATION_OFFSET;
 * as pausas dela (medidas no arquivo) definem os cortes:
 *   0,25–2,11  "GTA 6 já está rodando no PC."
 *   2,43–5,55  "Uma versão vazada do Xbox foi recompilada por fãs,"
 *   5,67–6,61  "e a Take-Two reagiu."
 *   6,91–9,07  "Mas, por que ainda não existe um port completo?"
 */

export const FPS = 30;
export const DURATION_SECONDS = 10;
export const NARRATION_OFFSET = 0.25;

/** Converte segundos do vídeo em frames. */
export const f = (seconds: number): number => Math.round(seconds * FPS);

/** Planos (início/fim em segundos). Mantém em sincronia com ferramentas/gerar_trilha.py (CUTS). */
export const SHOTS = {
  hook: { from: 0, to: 2.3 },
  leak: { from: 2.3, to: 5.6 },
  reaction: { from: 5.6, to: 6.8 },
  question: { from: 6.8, to: DURATION_SECONDS },
} as const;

export type ShotName = keyof typeof SHOTS;
export const SHOT_ORDER: ShotName[] = ["hook", "leak", "reaction", "question"];

/** Marcações dentro de cada plano, em segundos relativos ao início do plano. */
export const CUES = {
  hook: { gta: 0.15, roda: 0.8, pc: 1.45, stamp: 1.75 },
  leak: {
    kicker: 0.05,
    headlineA: 0.15, // "versão de Xbox vazada"
    markLeak: 0.45,
    calloutLeak: 0.7,
    move: 1.45, // câmera sobe para o trecho da recompilação
    headlineB: 1.65, // "recompilada por fãs"
    markRecomp: 1.95,
    calloutRecomp: 2.2,
  },
  reaction: { headline: 0.05, cards: [0.0, 0.12, 0.24], counter: 0.25 },
  question: {
    // palavra → instante (aprox. sincronizado com a fala)
    words: [
      { text: "Mas,", at: 0.11 },
      { text: "por que", at: 0.42 },
      { text: "ainda", at: 0.72 },
      { text: "não existe", at: 1.0 },
      { text: "um", at: 1.48 },
      { text: "port", at: 1.6, key: true },
      { text: "completo?", at: 1.82, key: true },
    ],
    chips: [1.25, 1.55, 1.85],
    end: 2.55,
  },
} as const;

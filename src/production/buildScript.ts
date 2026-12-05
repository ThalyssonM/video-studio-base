import type {
  Caption,
  SceneSpec,
  SoundEffect,
  VideoScript,
} from "../types/script";
import type { Production, Segment } from "./types";

/** Ritmo médio de fala em português usado para estimar durações. */
const WORDS_PER_SECOND = 2.6;
/** Respiro após a fala, antes da próxima cena. */
const PADDING_SECONDS = 0.6;
const MIN_SCENE_SECONDS = 2;
const WORDS_PER_CAPTION = 4;

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

export const estimateSpeechSeconds = (text: string): number =>
  words(text).length / WORDS_PER_SECOND;

/** Segmentos na ordem do vídeo, com seu papel no roteiro. */
export const orderedSegments = (p: Production) => [
  { role: "gancho", segment: p.hook },
  ...p.body.map((segment, i) => ({
    role: `desenvolvimento-${i + 1}`,
    segment,
  })),
  { role: "encerramento", segment: p.outro },
];

export const validateProduction = (p: Production, slug: string): void => {
  const where = `productions/${slug}/production.json`;
  if (!p || typeof p !== "object")
    throw new Error(`${where}: conteúdo inválido.`);
  if (!p.title) throw new Error(`${where}: campo "title" é obrigatório.`);
  if (!p.hook || !p.outro || !Array.isArray(p.body) || p.body.length === 0) {
    throw new Error(
      `${where}: são obrigatórios "hook", "outro" e ao menos 1 item em "body".`,
    );
  }
  for (const { role, segment } of orderedSegments(p)) {
    if (!segment.text?.trim())
      throw new Error(`${where}: segmento "${role}" sem "text".`);
    if (!segment.visual?.type)
      throw new Error(`${where}: segmento "${role}" sem "visual.type".`);
    if (segment.words && segment.words.length !== words(segment.text).length) {
      throw new Error(
        `${where}: segmento "${role}" tem ${segment.words.length} tempos em "words" para ${words(segment.text).length} palavras.`,
      );
    }
  }
};

/** Divide o texto em blocos curtos e distribui o tempo proporcionalmente ao tamanho. */
const segmentCaptions = (
  text: string,
  startMs: number,
  speechMs: number,
): Caption[] => {
  const w = words(text);
  const chunks: string[] = [];
  for (let i = 0; i < w.length; i += WORDS_PER_CAPTION) {
    chunks.push(w.slice(i, i + WORDS_PER_CAPTION).join(" "));
  }
  const totalChars = chunks.reduce((n, c) => n + c.length, 0);
  let cursor = startMs;
  return chunks.map((chunk) => {
    const dur = (chunk.length / totalChars) * speechMs;
    const caption = {
      text: chunk,
      startMs: Math.round(cursor),
      endMs: Math.round(cursor + dur),
    };
    cursor += dur;
    return caption;
  });
};

/**
 * Converte uma produção em VideoScript.
 * `narrationSeconds` mapeia o caminho de cada narração para sua duração real
 * (medida em calculateMetadata).
 */
export const buildScript = (
  p: Production,
  narrationSeconds: Record<string, number> = {},
): VideoScript => {
  const scenes: SceneSpec[] = [];
  const captions: Caption[] = [];
  const soundEffects: SoundEffect[] = [];
  let startSeconds = 0;
  const segments = orderedSegments(p);
  const stepTotal = Math.max(
    0,
    ...segments.map(({ segment }) =>
      segment.visual.type === "explainer"
        ? (segment.visual.step?.number ?? 0)
        : 0,
    ),
  );

  for (const { role, segment } of segments) {
    const speech = speechSeconds(segment, narrationSeconds);
    const duration =
      segment.durationInSeconds ??
      Math.max(MIN_SCENE_SECONDS, speech + PADDING_SECONDS);

    const isExplainer = segment.visual.type === "explainer";
    scenes.push({
      ...segment.visual,
      id: role,
      durationInSeconds: duration,
      narration: segment.narration ? { src: segment.narration } : undefined,
      // O template explainer exibe a própria fala como frase cinética.
      ...(isExplainer
        ? {
            phrase: segment.text,
            phraseSeconds: Math.min(speech, duration),
            stepTotal,
            wordStarts: segment.words?.map(([start]) => start),
          }
        : {}),
    } as SceneSpec);

    // Cenas explainer já mostram a fala na frase principal: sem legenda duplicada.
    if (p.captions !== false && !isExplainer) {
      captions.push(
        ...segmentCaptions(
          segment.text,
          startSeconds * 1000,
          Math.min(speech, duration) * 1000,
        ),
      );
    }
    if (segment.sfx) {
      soundEffects.push({
        src: segment.sfx,
        atSeconds: startSeconds,
        volume: 0.6,
      });
    }
    for (const fx of segment.effects ?? []) {
      soundEffects.push({
        src: fx.src,
        atSeconds: startSeconds + fx.atSeconds,
        volume: fx.volume ?? 0.6,
      });
    }
    startSeconds += duration;
  }

  return {
    title: p.title,
    scenes,
    captions,
    soundEffects,
    music: p.music,
    narration: p.narration,
    showSafeZones: p.showSafeZones ?? false,
  };
};

const speechSeconds = (s: Segment, narration: Record<string, number>) =>
  s.words?.length
    ? s.words[s.words.length - 1][1]
    : s.narration && narration[s.narration] !== undefined
      ? narration[s.narration]
      : estimateSpeechSeconds(s.text);

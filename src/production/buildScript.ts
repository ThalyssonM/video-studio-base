import { SOUND, type SfxName } from "../config/sound";
import { VIDEO } from "../config/video";
import type {
  Caption,
  LpvSceneSpec,
  MascotCue,
  NarrationEnvelope,
  SceneSpec,
  SoundEffect,
  VideoScript,
} from "../types/script";
import type { Production, Segment } from "./types";
import { BURST_SECONDS } from "../config/theme";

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
  let previousStart = -1;
  for (const { role, segment } of orderedSegments(p)) {
    if (!segment.text?.trim())
      throw new Error(`${where}: segmento "${role}" sem "text".`);
    if (!segment.visual?.type)
      throw new Error(`${where}: segmento "${role}" sem "visual.type".`);
    if (p.narration) {
      const start = segment.startAtSeconds;
      if (start === undefined || !(start > previousStart)) {
        throw new Error(
          `${where}: com "narration" única, todo segmento precisa de "startAtSeconds" crescente (segmento "${role}").`,
        );
      }
      if (previousStart < 0 && start !== 0) {
        throw new Error(`${where}: o primeiro segmento deve começar em 0.`);
      }
      previousStart = start;
    }
  }
};

/** Segundos arredondados ao frame: cenas sem deriva em relação à narração. */
const snap = (seconds: number) => Math.round(seconds * VIDEO.fps) / VIDEO.fps;

/**
 * Efeitos sonoros automáticos de uma cena LPV (STYLE_GUIDE.md §8):
 * cortes, carimbos, itens de lista, medidor, comparação e pergunta.
 */
const lpvSoundEffects = (
  scene: LpvSceneSpec,
  isFirstScene: boolean,
): SoundEffect[] => {
  const out: SoundEffect[] = [];
  const add = (name: SfxName, at: number) =>
    out.push({ ...SOUND.sfx[name], atSeconds: Math.max(0, at) });
  const start = scene.startSeconds ?? 0;
  if (!isFirstScene) add("sceneChange", start - 0.08);
  scene.shots.forEach((shot, i) => {
    if (i > 0) add("cut", shot.at - 0.06);
  });
  for (const beat of scene.beats) {
    if (beat.accent?.length && beat.at - start > 0.2) add("headline", beat.at);
  }
  for (const card of scene.cards ?? []) {
    switch (card.kind) {
      case "stamp":
        add("stamp", card.at);
        break;
      case "list":
        card.items.forEach((item) => add("listItem", item.at));
        break;
      case "roster":
        card.items.forEach((item) => add("rosterItem", item.at));
        break;
      case "quote":
        add("quote", card.at);
        if (card.strikeAt !== undefined) add("strike", card.strikeAt);
        if (card.replacement) add("replacement", card.replacement.at);
        break;
      case "meter":
        add("meter", card.at + 0.4);
        break;
      case "versus":
        if (card.connector === "arrow") {
          add("versus", card.left.at);
          add("arrow", card.right.at - 0.15);
          add("versus", card.right.at);
        } else {
          add("versus", card.left.at);
          add("versus", card.right.at);
        }
        break;
      case "glitch":
        add("glitch", card.at);
        break;
      case "burst":
        add("burstRise", card.at);
        add("burstHit", card.at + (card.seconds ?? BURST_SECONDS));
        break;
      case "question":
        add("question", card.at);
        (card.focus ?? []).forEach((f) => add("focus", f.at));
        if (card.comment) add("comment", card.comment.at);
        break;
    }
  }
  // Reações do mascote: sons curtos e baixos, só nos momentos marcantes.
  for (const cue of scene.mascot ?? []) {
    if (cue.symbol === "!") add("mascotExclaim", cue.at);
    if (cue.symbol === "?") add("mascotQuestion", cue.at);
    if (cue.pose === "stomp") {
      add("mascotStomp", cue.at + 0.3);
      add("mascotStomp", cue.at + 0.7);
    }
  }
  return out;
};

/** Remove efeitos quase simultâneos (mantém o mais alto) para não empilhar sons. */
const dedupeSoundEffects = (sfx: SoundEffect[]): SoundEffect[] => {
  const sorted = [...sfx].sort((a, b) => a.atSeconds - b.atSeconds);
  const out: SoundEffect[] = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && s.atSeconds - last.atSeconds < 0.12) {
      if ((s.volume ?? 1) > (last.volume ?? 1)) out[out.length - 1] = s;
      continue;
    }
    out.push(s);
  }
  return out;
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
  envelope?: NarrationEnvelope,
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

  // Narração única: as cenas seguem a linha do tempo da fala, sem alterá-la.
  const timeline = p.narration
    ? narrationTimeline(p, narrationSeconds[p.narration.src])
    : undefined;
  const videoSeconds = timeline?.reduce((n, d) => n + d, 0);
  // Narração única + cenas LPV: um mascote contínuo sobre o vídeo inteiro
  // (tempos dos cues já estão no relógio da narração = relógio do vídeo).
  const globalMascot =
    Boolean(p.narration) &&
    segments.every(({ segment }) => segment.visual.type === "lpv");
  const presenterCues: MascotCue[] = [];

  segments.forEach(({ role, segment }, index) => {
    const speech = speechSeconds(segment, narrationSeconds);
    const duration =
      timeline?.[index] ??
      segment.durationInSeconds ??
      Math.max(MIN_SCENE_SECONDS, speech + PADDING_SECONDS);

    const isExplainer = segment.visual.type === "explainer";
    const isLpv = segment.visual.type === "lpv";
    const scene = {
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
          }
        : {}),
      ...(isLpv
        ? { startSeconds: snap(startSeconds), videoSeconds, globalMascot }
        : {}),
    } as SceneSpec;
    scenes.push(scene);
    if (scene.type === "lpv") {
      soundEffects.push(...lpvSoundEffects(scene, index === 0));
      presenterCues.push(...(scene.mascot ?? []));
    }

    // Cenas explainer e LPV já mostram a fala em frases: sem legenda duplicada.
    if (p.captions !== false && !isExplainer && !isLpv) {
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
    startSeconds += duration;
  });

  soundEffects.push(...(p.soundEffects ?? []));

  return {
    title: p.title,
    scenes,
    captions,
    soundEffects: dedupeSoundEffects(soundEffects),
    music: p.music,
    narration: p.narration
      ? { volume: SOUND.narrationVolume, ...p.narration }
      : undefined,
    presenter: globalMascot
      ? { cues: presenterCues, envelope }
      : undefined,
    showSafeZones: p.showSafeZones ?? false,
  };
};

/**
 * Durações das cenas a partir de `startAtSeconds`, arredondadas ao frame.
 * A última cena cobre o resto da narração + `tailSeconds`; o vídeo nunca
 * termina antes da fala.
 */
const narrationTimeline = (p: Production, narrationLength?: number) => {
  if (narrationLength === undefined) {
    throw new Error(
      `Duração da narração "${p.narration?.src}" não foi medida.`,
    );
  }
  const segments = orderedSegments(p);
  const starts = segments.map(({ segment }) => snap(segment.startAtSeconds!));
  // Fim arredondado PARA CIMA ao frame: com `tailSeconds: 0` o vídeo dura
  // exatamente a narração (menos de 1 frame de diferença) e nunca a corta.
  const end =
    Math.ceil(
      Math.max(
        narrationLength + (p.tailSeconds ?? 0),
        starts[starts.length - 1] + MIN_SCENE_SECONDS,
      ) *
        VIDEO.fps -
        1e-6,
    ) / VIDEO.fps;
  if (end < narrationLength) {
    throw new Error("O vídeo terminaria antes do fim da narração.");
  }
  return starts.map((start, i) => snap((starts[i + 1] ?? end) - start));
};

const speechSeconds = (s: Segment, narration: Record<string, number>) =>
  s.narration && narration[s.narration] !== undefined
    ? narration[s.narration]
    : estimateSpeechSeconds(s.text);

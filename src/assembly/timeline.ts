import { secondsToFrames } from "../lib/time";
import type { SceneSpec, VideoScript } from "../types/script";

export type TimelineEntry = {
  scene: SceneSpec;
  /** Frame inicial da cena no vídeo. */
  from: number;
  durationInFrames: number;
};

export type Timeline = {
  entries: TimelineEntry[];
  durationInFrames: number;
  transitionFrames: number;
};

const DEFAULT_TRANSITION_SECONDS = 0.3;

/** Verifica o roteiro e lança erros legíveis (exibidos no Studio e no render). */
export const validateScript = (script: VideoScript): void => {
  if (script.scenes.length === 0) {
    throw new Error(`Roteiro "${script.title}" não possui cenas.`);
  }
  const ids = new Set<string>();
  for (const scene of script.scenes) {
    if (ids.has(scene.id)) {
      throw new Error(`ID de cena duplicado: "${scene.id}".`);
    }
    ids.add(scene.id);
    if (!(scene.durationInSeconds > 0)) {
      throw new Error(
        `A cena "${scene.id}" precisa de durationInSeconds maior que zero.`,
      );
    }
    if (scene.type === "explainer") {
      if (!scene.windowTitle || !scene.demo?.kind) {
        throw new Error(
          `A cena "${scene.id}" (explainer) precisa de "windowTitle" e "demo.kind".`,
        );
      }
      const d = scene.demo;
      const empty =
        (d.kind === "terminal" && !d.lines?.length) ||
        (d.kind === "checklist" && !d.items?.length) ||
        (d.kind === "bars" && !d.bars?.length) ||
        (d.kind === "line" && (d.points?.length ?? 0) < 2) ||
        (d.kind === "prompt" && !d.text);
      if (empty) {
        throw new Error(
          `A cena "${scene.id}" tem a demonstração "${d.kind}" vazia.`,
        );
      }
    }
    if (scene.type === "lpv") {
      if (!scene.shots?.length || !scene.beats?.length) {
        throw new Error(
          `A cena "${scene.id}" (lpv) precisa de ao menos 1 item em "shots" e em "beats".`,
        );
      }
      const start = scene.startSeconds ?? 0;
      const end = start + scene.durationInSeconds;
      const times = [
        ...scene.shots.map((s) => s.at),
        ...scene.beats.map((b) => b.at),
      ];
      const outside = times.find((t) => t < start - 0.01 || t >= end);
      if (outside !== undefined) {
        throw new Error(
          `A cena "${scene.id}" (lpv) tem um tempo (${outside}s) fora do intervalo ${start.toFixed(2)}–${end.toFixed(2)}s.`,
        );
      }
    }
    if (scene.type === "bullets" && scene.items.length === 0) {
      throw new Error(`A cena "${scene.id}" (bullets) não possui itens.`);
    }
  }
  for (const c of script.captions ?? []) {
    if (c.endMs <= c.startMs) {
      throw new Error(
        `Legenda "${c.text}" tem endMs menor ou igual a startMs.`,
      );
    }
  }
};

/**
 * Converte o roteiro (em segundos) em uma linha do tempo em frames.
 * As cenas são sequenciais; a transição é um fade aplicado
 * no início e no fim de cada cena.
 */
export const buildTimeline = (script: VideoScript, fps: number): Timeline => {
  let cursor = 0;
  const entries = script.scenes.map((scene) => {
    const durationInFrames = Math.max(
      1,
      secondsToFrames(scene.durationInSeconds, fps),
    );
    const entry: TimelineEntry = { scene, from: cursor, durationInFrames };
    cursor += durationInFrames;
    return entry;
  });

  return {
    entries,
    durationInFrames: Math.max(1, cursor),
    transitionFrames: secondsToFrames(
      script.transitionSeconds ?? DEFAULT_TRANSITION_SECONDS,
      fps,
    ),
  };
};

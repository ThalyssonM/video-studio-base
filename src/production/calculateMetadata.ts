import type { CalculateMetadataFunction } from "remotion";
import { buildTimeline, validateScript } from "../assembly/timeline";
import { VIDEO } from "../config/video";
import { resolveAsset } from "../lib/assets";
import type { NarrationEnvelope } from "../types/script";
import {
  buildScript,
  orderedSegments,
  validateProduction,
} from "./buildScript";
import type { ProductionProps } from "./ProductionVideo";

/** Lê a duração de um arquivo de áudio usando o próprio navegador (sem dependências). */
const getAudioSeconds = (src: string) =>
  new Promise<number>((resolve, reject) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.onloadedmetadata = () => resolve(audio.duration);
    audio.onerror = () =>
      reject(new Error(`Não foi possível ler a narração "${src}".`));
    audio.src = resolveAsset(src);
  });

/**
 * Mede as narrações, gera o roteiro e define a duração da composição.
 * O roteiro gerado é repassado ao componente pelas props.
 */
export const calculateProductionMetadata: CalculateMetadataFunction<
  ProductionProps
> = async ({ props }) => {
  validateProduction(props.production, props.slug);
  const narrationSeconds: Record<string, number> = {};
  const main = props.production.narration?.src;
  if (main) narrationSeconds[main] = await getAudioSeconds(main);
  for (const { segment } of orderedSegments(props.production)) {
    if (segment.narration && !(segment.narration in narrationSeconds)) {
      narrationSeconds[segment.narration] = await getAudioSeconds(
        segment.narration,
      );
    }
  }
  // Envelope da narração (lip-sync do mascote), se a produção tiver um.
  let envelope: NarrationEnvelope | undefined;
  if (props.production.lipSync) {
    const res = await fetch(resolveAsset(props.production.lipSync));
    if (!res.ok) {
      throw new Error(
        `Não foi possível ler o envelope "${props.production.lipSync}".`,
      );
    }
    envelope = (await res.json()) as NarrationEnvelope;
  }
  const script = buildScript(props.production, narrationSeconds, envelope);
  validateScript(script);
  return {
    durationInFrames: buildTimeline(script, VIDEO.fps).durationInFrames,
    props: { ...props, script },
  };
};

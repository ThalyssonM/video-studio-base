import type { CalculateMetadataFunction } from "remotion";
import { buildTimeline, validateScript } from "../assembly/timeline";
import { VIDEO } from "../config/video";
import { resolveAsset } from "../lib/assets";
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
  for (const { segment } of orderedSegments(props.production)) {
    if (segment.narration && !(segment.narration in narrationSeconds)) {
      narrationSeconds[segment.narration] = await getAudioSeconds(
        segment.narration,
      );
    }
  }
  const script = buildScript(props.production, narrationSeconds);
  validateScript(script);
  // Narração única: o vídeo precisa cobrir o áudio inteiro (nada é cortado).
  if (props.production.narration) {
    const audioSeconds = await getAudioSeconds(props.production.narration);
    const videoSeconds = script.scenes.reduce(
      (n, s) => n + s.durationInSeconds,
      0,
    );
    if (videoSeconds + 0.02 < audioSeconds) {
      throw new Error(
        `productions/${props.slug}: as cenas somam ${videoSeconds.toFixed(2)}s, mas a narração tem ${audioSeconds.toFixed(2)}s. Ajuste "durationInSeconds" para não cortar o áudio.`,
      );
    }
  }
  return {
    durationInFrames: buildTimeline(script, VIDEO.fps).durationInFrames,
    props: { ...props, script },
  };
};

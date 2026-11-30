import type { CalculateMetadataFunction } from "remotion";
import { VIDEO } from "../config/video";
import { buildTimeline, validateScript } from "./timeline";
import type { VideoProps } from "./VideoAssembler";

/**
 * Define a duração da composição a partir do roteiro, para que
 * adicionar/remover cenas não exija alterar a composição manualmente.
 */
export const calculateVideoMetadata: CalculateMetadataFunction<VideoProps> = ({
  props,
}) => {
  validateScript(props.script);
  const { durationInFrames } = buildTimeline(props.script, VIDEO.fps);
  return { durationInFrames };
};

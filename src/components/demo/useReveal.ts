import { spreadFrames } from "../../lib/motion";
import { useSceneDuration } from "../../lib/scene";

/**
 * Frames de início para revelar `count` itens entre 10% e 70% da cena,
 * deixando o resultado completo visível no final.
 */
export const useReveal = (count: number): number[] => {
  const durationInFrames = useSceneDuration();
  return spreadFrames(
    count,
    Math.round(durationInFrames * 0.1),
    Math.round(durationInFrames * 0.7),
  );
};

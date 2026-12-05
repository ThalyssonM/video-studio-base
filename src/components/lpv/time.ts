import { useVideoConfig } from "remotion";

/**
 * Converte tempos absolutos da narração (segundos) em frames locais da cena.
 * As produções LPV descrevem tudo no tempo da fala; a cena começa em `sceneStart`.
 */
export const useLocalFrame = (sceneStart: number) => {
  const { fps } = useVideoConfig();
  return (at: number) => Math.round((at - sceneStart) * fps);
};

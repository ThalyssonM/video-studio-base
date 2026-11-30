import { createContext, useContext } from "react";
import { useVideoConfig } from "remotion";

/**
 * Duração da cena atual, em frames, fornecida pela montagem.
 * Necessário porque, no Remotion 4.0.547, um <AbsoluteFill> dentro de uma
 * <Sequence> faz `useVideoConfig().durationInFrames` voltar a ser a duração
 * da composição inteira, e não a da cena.
 */
const SceneDurationContext = createContext<number | null>(null);

export const SceneDurationProvider = SceneDurationContext.Provider;

/** Duração da cena atual; fora de uma cena, a duração da composição. */
export const useSceneDuration = (): number => {
  const scene = useContext(SceneDurationContext);
  const { durationInFrames } = useVideoConfig();
  return scene ?? durationInFrames;
};

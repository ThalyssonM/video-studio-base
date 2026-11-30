import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../config/theme";

type SpringConfig = { damping?: number; mass?: number; stiffness?: number };

/** Progresso 0→1 de uma entrada com mola, a partir de `delay` frames. */
export const useSpringIn = (
  delay = 0,
  config: SpringConfig = THEME.motion.springEnter,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

/** Oscilação senoidal suave (-1..1) para respiração e flutuação. */
export const oscillate = (
  frame: number,
  fps: number,
  periodSeconds: number = THEME.motion.floatPeriodSeconds,
  phase = 0,
): number => Math.sin((frame / fps / periodSeconds) * Math.PI * 2 + phase);

/**
 * Distribui `count` eventos ao longo de uma janela de frames, retornando
 * o frame de início de cada um (usado para revelar itens em sequência).
 */
export const spreadFrames = (
  count: number,
  startFrame: number,
  endFrame: number,
): number[] => {
  if (count <= 1) return [startFrame];
  const step = Math.max(1, (endFrame - startFrame) / count);
  return Array.from({ length: count }, (_, i) =>
    Math.round(startFrame + i * step),
  );
};

import { useCurrentFrame } from "remotion";
import { FPS } from "../timing";

/** Tempo do plano: frame local, frame global e segundos globais (continuidade do mar). */
export const useShotClock = (from: number) => {
  const f = useCurrentFrame();
  const g = f + from;
  return { f, g, t: g / FPS };
};

export type ShotProps = { from: number; duration: number };

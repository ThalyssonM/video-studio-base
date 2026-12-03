import { useCurrentFrame, useVideoConfig } from "remotion";
import { CREATURE_REST, type CreaturePose } from "../../components/horror3d/Creature";
import type { CellDoorSpec } from "../../components/horror3d/Environment";
import { lerp, smooth } from "../../components/horror3d/util";

/** Props de todo plano: início e fim absolutos (s) na narração. */
export type ShotProps = { start: number; end: number };

/**
 * Tempo do plano: `frame` local, `t` local (s) e `T` absoluto (s, igual aos
 * tempos da transcrição da narração). Eventos usam T para casar com a fala.
 */
export const useShotTime = ({ start, end }: ShotProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const T = start + t;
  const dur = Math.round((end - start) * fps);
  /** Progresso 0..1 ao longo do plano. */
  const k = Math.min(1, t / Math.max(0.001, end - start));
  return { frame, t, T, dur, k, absFrame: Math.round(T * fps) };
};

/** Portas de cela padrão da ala de contenção. */
export const wingDoors = (lamp: CellDoorSpec["lamp"] = "green", open: (i: number) => number = () => 0): CellDoorSpec[] =>
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
    z: -2 - i * 4,
    side: (i % 2 === 0 ? 1 : -1) as 1 | -1,
    lamp,
    open: open(i),
  }));

/** Pose da criatura andando/correndo; `speed` em ciclos/s. */
export const creatureGait = (T: number, speed: number, stride: number, extra: Partial<CreaturePose> = {}): CreaturePose => ({
  ...CREATURE_REST,
  gait: T * speed,
  stride,
  t: T,
  breath: Math.sin(T * 2.4) * 0.5 + 0.5,
  ...extra,
});

/** Liga de forma escalonada (lâmpadas acendendo uma após a outra). */
export const staggerOn = (T: number, t0: number, i: number, gap: number) => smooth(T, t0 + i * gap, t0 + i * gap + 0.08);

export { lerp, smooth };

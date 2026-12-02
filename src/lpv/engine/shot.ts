/** Tipos do sistema de planos (lista de planos sincronizada com a narração). */
import type { GradeName } from "../../config/lpvTheme";
import type { PostParams } from "./PostFX";

export type ShotCtx = {
  /** Segundos desde o início do plano. */
  t: number;
  /** Segundos absolutos no vídeo (= tempo da narração). */
  T: number;
  /** Quadro absoluto. */
  frame: number;
  fps: number;
  /** Duração do plano (s). */
  dur: number;
};

export type Shot = {
  id: string;
  /** Trecho da narração coberto (documentação). */
  line: string;
  start: number;
  end: number;
  grade: GradeName;
  render: (c: ShotCtx) => React.ReactNode;
  post?: (c: ShotCtx) => Partial<PostParams>;
};

/** Monta a lista de planos garantindo continuidade: cada plano termina onde o próximo começa. */
export const sequence = (
  cuts: number[],
  shots: Array<Omit<Shot, "start" | "end">>,
): Shot[] => {
  if (cuts.length !== shots.length + 1) {
    throw new Error(
      `Lista de planos: ${shots.length} planos exigem ${shots.length + 1} cortes (recebidos ${cuts.length}).`,
    );
  }
  return shots.map((s, i) => {
    if (!(cuts[i + 1] > cuts[i]))
      throw new Error(
        `Plano ${s.id}: corte fora de ordem (${cuts[i]} → ${cuts[i + 1]}).`,
      );
    return { ...s, start: cuts[i], end: cuts[i + 1] };
  });
};

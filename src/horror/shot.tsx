import { createContext, useContext } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR } from "../config/horrorTheme";
import { fbm1, impacts, type Vec3 } from "./lib/anim";
import type { CameraSpec } from "./stage/Stage";

/**
 * Tomadas: cada tomada conhece seu início/fim no tempo GLOBAL da narração,
 * para que eventos internos sejam marcados pelas mesmas batidas do áudio.
 */

export type ShotInfo = { id: string; start: number; end: number };
export const ShotContext = createContext<ShotInfo>({ id: "shot", start: 0, end: 1 });

export const useShot = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const info = useContext(ShotContext);
  const t = frame / fps;
  return {
    id: info.id,
    /** Segundos desde o início da tomada. */
    t,
    /** Duração da tomada. */
    d: info.end - info.start,
    /** Tempo global (da narração). */
    g: info.start + t,
    /** Converte um tempo global em tempo local da tomada. */
    at: (globalSeconds: number) => globalSeconds - info.start,
    /** Progresso 0..1 da tomada. */
    p: Math.min(1, Math.max(0, t / Math.max(1e-3, info.end - info.start))),
  };
};

const M = HORROR.motion;

/** Câmera na mão discreta: pequenas derivas de posição, mira e rolagem. */
export const handheld = (cam: CameraSpec, t: number, amount = 1, seed = 1): CameraSpec => {
  const f = M.handheldFreq;
  const a = M.handheldAmp * amount;
  const r = M.handheldRot * amount;
  const o = (k: number) => fbm1(t * f + k * 3.1, seed + k);
  return {
    ...cam,
    pos: [cam.pos[0] + o(1) * a, cam.pos[1] + o(2) * a, cam.pos[2] + o(3) * a],
    target: [cam.target[0] + o(4) * a * 2, cam.target[1] + o(5) * a * 2, cam.target[2] + o(6) * a * 2],
    roll: (cam.roll ?? 0) + o(7) * r,
  };
};

/** Tremor de impacto (passos, golpes, explosões) a partir de tempos locais. */
export const impactShake = (cam: CameraSpec, t: number, times: number[], amount = 1, seed = 3): CameraSpec => {
  const a = M.impactShake * amount;
  const k = (s: number) => impacts(t, times, M.impactDecay, seed + s);
  return {
    ...cam,
    pos: [cam.pos[0] + k(1) * a * 0.5, cam.pos[1] + k(2) * a, cam.pos[2] + k(3) * a * 0.3],
    target: [cam.target[0] + k(4) * a, cam.target[1] + k(5) * a, cam.target[2]],
    roll: (cam.roll ?? 0) + k(6) * a * 0.4,
  };
};

/** Câmera a partir de posição/alvo. */
export const cam = (pos: Vec3, target: Vec3, fov = 40, roll = 0): CameraSpec => ({ pos, target, fov, roll });

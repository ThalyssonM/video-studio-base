import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR_THEME } from "../../../config/theme";
import { CameraRig, lerp, lerp3, smooth, type V3 } from "../three/primitives";

const M = HORROR_THEME.motion;

export type CamKey = { pos: V3; target: V3; fov?: number; roll?: number };

/**
 * Câmera interpolada entre dois enquadramentos ao longo do plano, com
 * balanço de mão sutil (amplitude em metros). Movimento lento e contínuo.
 */
export const MovingCamera: React.FC<{
  from: CamKey;
  to: CamKey;
  /** Progresso 0..1 (já suavizado ou não). */
  t: number;
  shake?: number;
  near?: number;
}> = ({ from, to, t, shake = 0.006, near }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const k = smooth(t);
  const p = lerp3(from.pos, to.pos, k);
  const g = lerp3(from.target, to.target, k);
  const off: V3 = [
    Math.sin(s * 0.9) * shake + Math.sin(s * 2.3 + 1) * shake * 0.4,
    Math.sin(s * 1.3 + 2) * shake * 0.8,
    Math.cos(s * 0.7) * shake * 0.5,
  ];
  return (
    <CameraRig
      pos={[p[0] + off[0], p[1] + off[1], p[2] + off[2]]}
      target={[g[0] + off[0] * 0.5, g[1] + off[1] * 0.5, g[2]]}
      fov={lerp(from.fov ?? 40, to.fov ?? from.fov ?? 40, k)}
      roll={lerp(from.roll ?? 0, to.roll ?? 0, k) + Math.sin(s * 0.6) * shake * 0.4}
      near={near}
    />
  );
};

/** Progresso linear 0..1 do plano (para câmeras de deriva lenta). */
export const useShotProgress = (dur: number) => {
  const frame = useCurrentFrame();
  return Math.min(1, Math.max(0, frame / Math.max(1, dur)));
};

/** Balanço de mão em px/graus para elementos 2D (celular). */
export const handheld2D = (frame: number, fps: number, scale = 1) => {
  const s = frame / fps;
  const per = M.handheldPeriodSeconds;
  return {
    x: (Math.sin((s / per) * Math.PI * 2) * 0.7 + Math.sin(s * 1.9) * 0.3) * M.handheldPx * scale,
    y: (Math.cos((s / per) * Math.PI * 2 * 0.8) * 0.7 + Math.sin(s * 1.3 + 1) * 0.3) * M.handheldPx * scale,
    r: Math.sin((s / per) * Math.PI * 2 * 0.6) * M.handheldDeg * scale,
  };
};

/** Vibração curta do celular ao receber notificação. */
export const buzz = (frame: number, at: number, len = 10) => {
  const d = frame - at;
  if (d < 0 || d > len) return 0;
  return Math.sin(d * 2.6) * M.buzzPx * (1 - d / len);
};

export type Enter = "cut" | "fade" | "swipe";

/**
 * Envoltório de cada plano: entrada (corte, fusão ou deslize de galeria),
 * saída deslizando quando o próximo plano entra deslizando, e fade opcional
 * para o preto.
 */
export const ShotFrame: React.FC<{
  dur: number;
  enter: Enter;
  enterFrames: number;
  exitSwipeFrames?: number;
  fadeOutFrames?: number;
  children: React.ReactNode;
}> = ({ dur, enter, enterFrames, exitSwipeFrames = 0, fadeOutFrames = 0, children }) => {
  const frame = useCurrentFrame();
  const inP = enter === "cut" || enterFrames <= 0 ? 1 : smooth(frame / enterFrames);
  const out =
    fadeOutFrames > 0
      ? interpolate(frame, [dur - fadeOutFrames, dur], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const exitP = exitSwipeFrames > 0 ? smooth((frame - (dur - exitSwipeFrames)) / exitSwipeFrames) : 0;
  const x = (enter === "swipe" ? 1 - inP : 0) - exitP * 0.35;
  const style: React.CSSProperties =
    enter === "swipe"
      ? { transform: `translateX(${x * 100}%)`, opacity: out }
      : { transform: x !== 0 ? `translateX(${x * 100}%)` : undefined, opacity: inP * out };
  return <AbsoluteFill style={{ ...style, backgroundColor: "#000" }}>{children}</AbsoluteFill>;
};

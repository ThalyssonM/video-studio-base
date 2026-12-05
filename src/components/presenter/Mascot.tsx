import {
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRAND } from "../../config/brand";
import { THEME } from "../../config/theme";
import { resolveAsset } from "../../lib/assets";
import { oscillate } from "../../lib/motion";
import type { MascotReaction } from "../../types/script";

type Props = {
  /** Altura do mascote em px. */
  height: number;
  /** Reações em frames locais da cena, em ordem. */
  reactions?: { reaction: MascotReaction; atFrame: number }[];
  /** Deslocamento para o frame global (movimento contínuo entre cenas). */
  frameOffset?: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Pose (deslocamento, rotação, escala) causada por uma reação. */
const reactionPose = (
  reaction: MascotReaction,
  elapsed: number,
  fps: number,
): { y: number; x: number; rotate: number; scale: number } => {
  const t = elapsed / fps;
  const settle = spring({
    frame: elapsed,
    fps,
    config: THEME.motion.springEnter,
  });
  const decay = Math.exp(-t * 2.2);
  switch (reaction) {
    case "surprised": {
      const jump = interpolate(
        elapsed,
        [0, 6, 13, 18, 22],
        [0, -46, 0, -10, 0],
        {
          ...clamp,
          easing: Easing.inOut(Easing.quad),
        },
      );
      return { y: jump, x: 0, rotate: 0, scale: 1 - jump / 900 };
    }
    case "shrug":
      return {
        y: 0,
        x: 0,
        rotate: Math.sin(t * Math.PI * 4) * 7 * decay,
        scale: 1,
      };
    case "sad":
      return {
        y: 16 * settle,
        x: 0,
        rotate: -5 * settle,
        scale: 1 - 0.04 * settle,
      };
    case "cheer":
      return {
        y: -Math.abs(Math.sin(t * Math.PI * 3)) * 32 * Math.exp(-t * 1.2),
        x: 0,
        rotate: Math.sin(t * Math.PI * 3) * 3 * decay,
        scale: 1,
      };
    case "nod":
      return {
        y: Math.abs(Math.sin(t * Math.PI * 4)) * 10 * decay,
        x: 0,
        rotate: 0,
        scale: 1,
      };
    case "point":
      return { y: -6 * settle, x: -10 * settle, rotate: -7 * settle, scale: 1 };
    case "wave":
      return {
        y: 0,
        x: 0,
        rotate: Math.sin(t * Math.PI * 3) * 5 * Math.exp(-t * 0.9),
        scale: 1,
      };
    case "idle":
      return { y: 0, x: 0, rotate: 0, scale: 1 };
  }
};

/**
 * Mascote oficial do LPV (STYLE_GUIDE.md §5): personagem cúbico laranja
 * com capelo. Movimento contínuo (respiração, balanço) e reações discretas.
 * A arte original é preservada; só o corpo inteiro se move.
 */
export const Mascot: React.FC<Props> = ({
  height,
  reactions = [],
  frameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const global = frame + frameOffset;
  const width = height * BRAND.mascot.aspect;

  const bob = oscillate(global, fps, 2.6) * (THEME.motion.floatAmplitude * 0.6);
  const sway = oscillate(global, fps, 3.4, 1) * 1.8;
  const breath = 1 + 0.012 * oscillate(global, fps, 1.4);

  const active = [...reactions].reverse().find((r) => r.atFrame <= frame);
  const pose = active
    ? reactionPose(active.reaction, frame - active.atFrame, fps)
    : { y: 0, x: 0, rotate: 0, scale: 1 };

  // Sombra no chão acompanha a altura do pulo.
  const lift = Math.max(0, -(bob + pose.y));
  const shadowScale = 1 - Math.min(0.35, lift / 150);

  return (
    <div style={{ position: "relative", width, height }}>
      <div
        style={{
          position: "absolute",
          left: width * 0.18,
          width: width * 0.64,
          bottom: -height * 0.03,
          height: height * 0.07,
          borderRadius: THEME.radii.pill,
          background:
            "radial-gradient(ellipse, rgba(0,0,0,0.6) 0%, transparent 70%)",
          transform: `scaleX(${shadowScale})`,
        }}
      />
      <Img
        src={resolveAsset(BRAND.mascot.src)}
        style={{
          position: "absolute",
          inset: 0,
          width,
          height,
          transformOrigin: "50% 92%",
          transform: `translate(${pose.x}px, ${bob + pose.y}px) rotate(${sway + pose.rotate}deg) scale(${pose.scale}, ${pose.scale * breath})`,
          filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))",
        }}
      />
    </div>
  );
};

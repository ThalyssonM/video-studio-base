import React from "react";
import { interpolate } from "remotion";
import { GlitchBars, STAGE, STAGE_H } from "../Gta6Pc/kit";
import { cena, sec } from "./timing";

/**
 * Palco das cenas deste episódio: mesma entrada/saída de câmera do episódio
 * anterior (Gta6Pc/stage.tsx), mas lendo as cenas da narração deste vídeo.
 */
const ENTRADA = 12; // quadros
const SAIDA = 10;

export const Shell: React.FC<{
  id: string;
  frame: number;
  children: React.ReactNode;
  glitch?: boolean;
  /** Mantém a cena até o fim do vídeo (encerramento). */
  hold?: boolean;
}> = ({ id, frame, children, glitch = true, hold = false }) => {
  const c = cena(id);
  const a = sec(c.inicio);
  const b = hold ? Number.POSITIVE_INFINITY : sec(c.fim);
  if (frame < a - ENTRADA || frame > b + SAIDA) return null;
  const tin = interpolate(frame, [a - ENTRADA, a + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tout = hold
    ? 0
    : interpolate(frame, [b - 4, b + SAIDA], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const eIn = 1 - Math.pow(1 - tin, 3);
  const scale = (1.1 - 0.1 * eIn) * (1 - 0.07 * tout);
  const blur = (1 - eIn) * 14 + tout * 12;
  const opacity = Math.min(eIn, 1 - tout);
  return (
    <div
      style={{
        position: "absolute",
        top: STAGE.top,
        left: STAGE.left,
        width: STAGE.width,
        height: STAGE_H,
        transform: `scale(${scale})`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: STAGE.perspective,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </div>
      {glitch ? <GlitchBars frame={frame} at={a - 3} dur={8} /> : null}
    </div>
  );
};


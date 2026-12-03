import { AbsoluteFill, interpolate } from "remotion";
import { HORROR } from "../../config/theme";

/**
 * Camada 2D sobre o 3D: vinheta, granulação de filme, tom frio,
 * flashes e fades para o preto. Nenhum texto.
 */
export const CinematicGrade: React.FC<{
  frame: number;
  durationInFrames: number;
  /** Escurecimento adicional 0..1 (apagões). */
  black?: number;
  /** Clarão vermelho 0..1. */
  redFlash?: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({ frame, durationInFrames, black = 0, redFlash = 0, fadeIn = HORROR.cutFadeFrames, fadeOut = HORROR.cutFadeFrames }) => {
  const fade = Math.max(
    fadeIn > 0 ? interpolate(frame, [0, fadeIn], [1, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }) : 0,
    fadeOut > 0
      ? interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0,
    black,
  );
  const seed = frame % 7;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: HORROR.grade.coldTint, mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,${HORROR.grade.vignette}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: HORROR.grade.grainOpacity, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id={`grain${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
        </svg>
      </AbsoluteFill>
      {redFlash > 0 ? <AbsoluteFill style={{ background: HORROR.colors.emergency, opacity: redFlash * 0.35, mixBlendMode: "screen" }} /> : null}
      {fade > 0 ? <AbsoluteFill style={{ background: "#000", opacity: fade }} /> : null}
    </AbsoluteFill>
  );
};

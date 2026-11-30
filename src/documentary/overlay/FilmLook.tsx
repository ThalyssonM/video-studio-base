import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DOC_LOOK } from "../config";

/** Vinheta e granulação de filme sobre todo o vídeo. */
export const FilmLook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${DOC_LOOK.vignette}) 100%)`,
        }}
      />
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: DOC_LOOK.grain, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 30} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

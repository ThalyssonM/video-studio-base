import React from "react";
import { VIDEO } from "../../config/video";

/** Câmera 2D para cenários em camadas (parallax por profundidade). */
export type Cam2D = { x: number; y: number; zoom: number; rot?: number };

/**
 * Camada com parallax: `depth` 0 = infinito (não se move), 1 = plano de foco,
 * >1 = primeiro plano (move mais que a câmera).
 */
export const Layer: React.FC<{ cam: Cam2D; depth: number; children: React.ReactNode }> = ({
  cam,
  depth,
  children,
}) => {
  const cx = VIDEO.width / 2;
  const cy = VIDEO.height / 2;
  const z = 1 + (cam.zoom - 1) * depth;
  return (
    <g
      transform={`translate(${cx - cam.x * depth},${cy - cam.y * depth}) rotate(${(cam.rot ?? 0) * depth}) scale(${z}) translate(${-cx},${-cy})`}
    >
      {children}
    </g>
  );
};

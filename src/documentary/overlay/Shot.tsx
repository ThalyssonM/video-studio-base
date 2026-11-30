import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DOC_LOOK } from "../config";

/**
 * Um plano 3D: canvas WebGL com sombras + correção de cor opcional (CSS)
 * + entrada em fusão (fadeIn) e saída para preto (dipOut), em frames locais.
 */
export const Shot: React.FC<{
  children: React.ReactNode;
  grade?: string;
  fadeIn?: number;
  dipOut?: number;
  dipIn?: number;
  duration: number;
}> = ({ children, grade, fadeIn = 0, dipOut = 0, dipIn = 0, duration }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const op = fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const black = Math.max(
    dipOut > 0 ? interpolate(f, [duration - dipOut, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0,
    dipIn > 0 ? interpolate(f, [0, dipIn], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0,
  );
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill style={{ filter: grade }}>
        <ThreeCanvas width={width} height={height} shadows dpr={DOC_LOOK.dpr} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          {children}
        </ThreeCanvas>
      </AbsoluteFill>
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
    </AbsoluteFill>
  );
};

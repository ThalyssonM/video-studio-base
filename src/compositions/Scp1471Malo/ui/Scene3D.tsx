import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { HORROR_THEME } from "../../../config/theme";
import { VIDEO } from "../../../config/video";

const G = HORROR_THEME.grading;

/**
 * Tela 3D do plano: sombras suaves, ACES, exposição e correção de cor do
 * tema. `width/height` menores servem para fundos desfocados (render barato).
 */
export const Scene3D: React.FC<{
  children: React.ReactNode;
  width?: number;
  height?: number;
  exposure?: number;
  style?: React.CSSProperties;
}> = ({ children, width = VIDEO.width, height = VIDEO.height, exposure = G.exposure, style }) => (
  <ThreeCanvas
    width={width}
    height={height}
    shadows={{ type: THREE.PCFShadowMap }}
    gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
    onCreated={(s) => {
      s.gl.toneMapping = THREE.ACESFilmicToneMapping;
      s.gl.toneMappingExposure = exposure;
    }}
    style={{
      filter: `contrast(${G.contrast}) saturate(${G.saturate}) brightness(${G.brightness})`,
      ...style,
    }}
  >
    {children}
  </ThreeCanvas>
);

/** Fundo 3D desfocado em baixa resolução, ampliado para o quadro inteiro. */
export const BlurredScene: React.FC<{
  children: React.ReactNode;
  blur: number;
  width: number;
  height: number;
  dim?: number;
}> = ({ children, blur, width, height, dim = 0.75 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        transformOrigin: "0 0",
        transform: `scale(${VIDEO.width / width})`,
        filter: `blur(${blur}px) brightness(${dim})`,
      }}
    >
      <Scene3D width={width} height={height}>
        {children}
      </Scene3D>
    </div>
  </AbsoluteFill>
);

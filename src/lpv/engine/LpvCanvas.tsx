/** Canvas 3D da linha LPV: sombras, sem tone mapping na cena (feito no PostFX). */
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { NoToneMapping, PCFShadowMap } from "three";
import { PostFX, type PostParams } from "./PostFX";

export const LpvCanvas: React.FC<{
  children: React.ReactNode;
  post: PostParams;
}> = ({ children, post }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows={{ type: PCFShadowMap }}
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        // mantém o quadro no buffer até a captura (evita quadros corrompidos no render paralelo)
        preserveDrawingBuffer: true,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = NoToneMapping;
      }}
      camera={{ fov: 40, near: 0.02, far: 160, position: [0, 1.6, 5] }}
      style={{ backgroundColor: "#000" }}
    >
      {children}
      <PostFX params={post} />
    </ThreeCanvas>
  );
};

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import { HORROR, type FogPreset } from "../../config/horrorTheme";
import type { Vec3 } from "../lib/anim";

export type CameraSpec = {
  pos: Vec3;
  target: Vec3;
  fov: number;
  /** Inclinação lateral (rad), para câmera na mão / dutch angle. */
  roll?: number;
};

const CameraRig: React.FC<{ cam: CameraSpec }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.up.set(0, 1, 0);
    camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
    if (cam.roll) camera.rotateZ(cam.roll);
    camera.fov = cam.fov;
    camera.near = 0.03;
    camera.far = 120;
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

/**
 * Palco 3D de uma tomada: canvas WebGL do tamanho do vídeo, câmera
 * controlada por quadro, neblina e sombras suaves.
 */
export const Stage: React.FC<{
  camera: CameraSpec;
  fog?: FogPreset | { color: string; near: number; far: number };
  background?: string;
  exposure?: number;
  children: React.ReactNode;
}> = ({ camera, fog = "cold", background = HORROR.colors.void, exposure = 1, children }) => {
  const { width, height } = useVideoConfig();
  const f = typeof fog === "string" ? HORROR.fog[fog] : fog;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure }}
      style={{ background }}
      camera={{ fov: camera.fov, position: camera.pos, near: 0.03, far: 120 }}
    >
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[f.color, f.near, f.far]} />
      <CameraRig cam={camera} />
      {children}
    </ThreeCanvas>
  );
};

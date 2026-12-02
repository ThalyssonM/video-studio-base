/** Posiciona a câmera padrão do canvas a cada quadro (antes da renderização). */
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import type { PerspectiveCamera } from "three";
import { handheld, type Vec3 } from "../lib/anim";

export type CameraProps = {
  position: Vec3;
  target: Vec3;
  fov: number;
  /** Inclinação lateral (rad), para planos holandeses. */
  roll?: number;
  /** Tempo absoluto (s) usado pela câmera na mão. */
  time: number;
  /** Amplitudes de câmera na mão (m, rad). */
  shake?: [number, number];
  seed?: number;
};

export const CameraRig: React.FC<CameraProps> = ({
  position,
  target,
  fov,
  roll = 0,
  time,
  shake = [0, 0],
  seed = 1,
}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    const h = handheld(time, shake[0], shake[1], seed);
    camera.position.set(
      position[0] + h.pos[0],
      position[1] + h.pos[1],
      position[2] + h.pos[2],
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(target[0], target[1], target[2]);
    camera.rotateX(h.rot[0]);
    camera.rotateY(h.rot[1]);
    camera.rotateZ(roll + h.rot[2]);
    camera.fov = fov;
    camera.near = 0.02;
    camera.far = 160;
    camera.updateProjectionMatrix();
  });
  return null;
};

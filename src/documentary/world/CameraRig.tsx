import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import type { Vec3 } from "../lib/anim";

type Props = {
  position: Vec3;
  target: Vec3;
  fov?: number;
  roll?: number;
};

/** Posiciona a câmera a cada quadro (trajetória vem da cena). */
export const CameraRig: React.FC<Props> = ({ position, target, fov, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(...target);
    if (fov && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.near = 0.1;
    camera.far = 3000;
    camera.updateProjectionMatrix();
  });
  return null;
};

import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { noise1, type Vec3 } from "./util";

/**
 * Controla a câmera do plano a cada frame: posição, alvo, lente, rolagem e tremor.
 * `shake` em metros (0.02 sutil, 0.08 violento).
 */
export const ShotCamera: React.FC<{
  frame: number;
  position: Vec3;
  target: Vec3;
  fov?: number;
  roll?: number;
  shake?: number;
  /** Respiração de câmera na mão (sempre um pouco viva). */
  handheld?: number;
}> = ({ frame, position, target, fov = 40, roll = 0, shake = 0, handheld = 0.012 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = frame / 30;
  const hx = noise1(t * 0.7, 1) * handheld + noise1(t * 9, 4) * shake;
  const hy = noise1(t * 0.6, 2) * handheld + noise1(t * 11, 5) * shake;
  const hz = noise1(t * 0.5, 3) * handheld * 0.5;
  const pr = position[0] + hx;
  const py = position[1] + hy;
  const pz = position[2] + hz;
  useLayoutEffect(() => {
    camera.position.set(pr, py, pz);
    camera.up.set(0, 1, 0);
    camera.lookAt(target[0] + hx * 0.5, target[1] + hy * 0.5, target[2]);
    camera.rotateZ(roll + noise1(t * 7, 6) * shake * 0.6);
    camera.fov = fov;
    camera.near = 0.03;
    camera.far = 80;
    camera.updateProjectionMatrix();
  }, [camera, pr, py, pz, target, hx, hy, fov, roll, shake, t]);
  return null;
};

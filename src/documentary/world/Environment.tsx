import React from "react";
import type { Mood } from "../config";
import { DOC_LOOK } from "../config";
import type { Vec3 } from "../lib/anim";

type Props = {
  mood: Mood;
  /** Direção de onde vem o sol. */
  sunDir?: Vec3;
  /** Centro da área com sombra (segue a ação). */
  focus?: Vec3;
  shadowRadius?: number;
  /** Multiplicador global de luz (relâmpagos, fades). */
  exposure?: number;
};

/** Céu, neblina e iluminação cinematográfica (luz-chave com sombras + preenchimento). */
export const Environment: React.FC<Props> = ({
  mood,
  sunDir = [0.5, 0.8, 0.35],
  focus = [0, 0, 0],
  shadowRadius = 22,
  exposure = 1,
}) => {
  const d = 80;
  const len = Math.hypot(...sunDir);
  const pos: Vec3 = [
    focus[0] + (sunDir[0] / len) * d,
    focus[1] + (sunDir[1] / len) * d,
    focus[2] + (sunDir[2] / len) * d,
  ];
  return (
    <>
      <color attach="background" args={[mood.sky]} />
      <fog attach="fog" args={[mood.fog, mood.fogNear, mood.fogFar]} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity * exposure]} />
      <directionalLight
        position={pos}
        intensity={mood.sunIntensity * exposure}
        color={mood.sun}
        castShadow
        shadow-mapSize-width={DOC_LOOK.shadowMapSize}
        shadow-mapSize-height={DOC_LOOK.shadowMapSize}
        shadow-camera-left={-shadowRadius}
        shadow-camera-right={shadowRadius}
        shadow-camera-top={shadowRadius}
        shadow-camera-bottom={-shadowRadius}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      >
        <object3D attach="target" position={focus} />
      </directionalLight>
    </>
  );
};

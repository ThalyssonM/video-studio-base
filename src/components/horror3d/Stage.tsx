import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { HORROR } from "../../config/theme";
import { CinematicGrade } from "./CinematicGrade";

/**
 * Palco de um plano: canvas 3D (névoa, luz ambiente, tone mapping) + grade cinematográfica.
 */
export const Stage: React.FC<{
  children: React.ReactNode;
  /** Duração do plano em frames (para os fades). */
  dur: number;
  fog?: [number, number];
  fogColor?: string;
  ambient?: number;
  ambientColor?: string;
  exposure?: number;
  black?: number;
  redFlash?: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({
  children,
  dur,
  fog = [2, 22],
  fogColor = HORROR.colors.fog,
  ambient = HORROR.light.ambient,
  ambientColor = "#8fa3c0",
  exposure = 1,
  black,
  redFlash,
  fadeIn,
  fadeOut,
}) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: HORROR.colors.void }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure }}
        camera={{ fov: 40, near: 0.03, far: 80, position: [0, 1.6, 5] }}
      >
        <color attach="background" args={[fogColor]} />
        <fog attach="fog" args={[fogColor, fog[0], fog[1]]} />
        <ambientLight intensity={ambient} color={ambientColor} />
        <hemisphereLight args={["#2a3442", "#050505", ambient * 0.8]} />
        {children}
      </ThreeCanvas>
      <CinematicGrade frame={frame} durationInFrames={dur} black={black} redFlash={redFlash} fadeIn={fadeIn} fadeOut={fadeOut} />
    </AbsoluteFill>
  );
};

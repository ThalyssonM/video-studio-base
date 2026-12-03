import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { noise1, type Vec3 } from "./anim";

/** Tempo da cena: local (desde o corte) e global (relógio da narração). */
export const useShotTime = (shotStart: number) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  return { t, T: shotStart + t, dur: durationInFrames / fps, frame, fps };
};

/**
 * Vista de inspeção (controle de qualidade): quando definida pela composição
 * SCP682-Inspect, substitui a câmera do plano e acrescenta luz neutra, para
 * conferir encaixes e interseções de qualquer ângulo. Os planos não a usam.
 */
export type InspectView = {
  position: Vec3;
  target: Vec3;
  fov: number;
  /** Intensidade da luz neutra extra (0 = só a luz do plano). */
  light: number;
};
let inspectView: InspectView | null = null;
export const setInspectView = (v: InspectView | null) => {
  inspectView = v;
};

type CameraProps = {
  position: Vec3;
  target: Vec3;
  fov: number;
  /** Inclinação lateral (graus). */
  roll?: number;
  /** Tempo usado pelo tremor contínuo de câmera na mão. */
  time: number;
  /** Multiplicador do tremor de mão (0 = tripé). */
  handheld?: number;
  /** Tremor de impacto (0..1), somado ao de mão. */
  shake?: number;
};

/** Define a câmera padrão do canvas a cada quadro. */
export const CameraRig: React.FC<CameraProps> = ({
  position,
  target,
  fov,
  roll = 0,
  time,
  handheld = 1,
  shake = 0,
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    if (inspectView) {
      const v = inspectView;
      camera.position.set(...v.position);
      camera.up.set(0, 1, 0);
      camera.lookAt(...v.target);
      camera.fov = v.fov;
      camera.near = 0.03;
      camera.far = 400;
      camera.updateProjectionMatrix();
      return;
    }
    const amp =
      CINEMATIC.motion.handheld * handheld +
      CINEMATIC.motion.impactShake * shake;
    const fast = time * (1 + shake * 5);
    const ox = noise1(fast * 1.7, "cam-x") * amp;
    const oy = noise1(fast * 1.9, "cam-y") * amp;
    const oz = noise1(fast * 1.3, "cam-z") * amp * 0.5;
    camera.position.set(position[0] + ox, position[1] + oy, position[2] + oz);
    camera.up.set(0, 1, 0);
    camera.lookAt(target[0] + ox * 0.6, target[1] + oy * 0.6, target[2]);
    camera.rotateZ(
      THREE.MathUtils.degToRad(roll + noise1(fast * 1.1, "cam-r") * amp * 40),
    );
    camera.fov = fov;
    camera.near = 0.03;
    camera.far = 120;
    camera.updateProjectionMatrix();
  });
  return null;
};

type StageProps = {
  children: React.ReactNode;
  background?: string;
  fog?: string;
  fogNear?: number;
  fogFar?: number;
  exposure?: number;
};

/** Canvas 3D em tela cheia (1080x1920) com neblina e mapeamento de tons. */
export const Stage: React.FC<StageProps> = ({
  children,
  background = CINEMATIC.colors.void,
  fog = CINEMATIC.colors.fog,
  fogNear = CINEMATIC.fog.near,
  fogFar = CINEMATIC.fog.far,
  exposure = 1,
}) => {
  return (
    <ThreeCanvas
      width={VIDEO.width}
      height={VIDEO.height}
      shadows
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = exposure;
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
      camera={{ fov: 45, position: [0, 2, 8], near: 0.03, far: 120 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[background]} />
      <fog
        attach="fog"
        args={[fog, inspectView ? 300 : fogNear, inspectView ? 400 : fogFar]}
      />
      {inspectView && inspectView.light > 0 ? (
        <hemisphereLight
          args={[
            CINEMATIC.colors.sheetSky,
            CINEMATIC.colors.sheetGround,
            inspectView.light,
          ]}
        />
      ) : null}
      {children}
    </ThreeCanvas>
  );
};

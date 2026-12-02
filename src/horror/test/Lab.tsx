import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Human } from "../characters/Human";
import {
  P096_SCREAM,
  P096_SIT_HIDE,
  P096_STAND,
  P096_STAND_HIDE,
  PH_AIM,
  PH_HIDE,
  PH_SIT_DESK,
  run096,
} from "../characters/poses";
import { Scp096 } from "../characters/Scp096";
import { Stage, type CameraSpec } from "../stage/Stage";
import type { Pose } from "../rig/skeleton";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

/** Composição de laboratório: confere modelos e poses de vários ângulos. */
const View: React.FC<{ cam: CameraSpec; children: React.ReactNode }> = ({ cam, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <div style={{ width: width / 2, height: height / 2, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas
        width={width / 2}
        height={height / 2}
        shadows
        gl={{ toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ fov: cam.fov, position: cam.pos }}
        onCreated={(s) => s.camera.lookAt(cam.target[0], cam.target[1], cam.target[2])}
      >
        <color attach="background" args={["#1a2024"]} />
        <hemisphereLight args={["#bcd", "#222", 1.2]} />
        <directionalLight position={[2, 5, 4]} intensity={2.5} castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#444" />
        </mesh>
        {children}
      </ThreeCanvas>
    </div>
  );
};

const POSES: Record<string, Pose> = {
  stand: P096_STAND,
  sit: P096_SIT_HIDE,
  standHide: P096_STAND_HIDE,
  scream: P096_SCREAM,
};

export const Lab: React.FC<{ subject: string }> = ({ subject }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const human = subject.startsWith("h-");
  const pose: Pose =
    subject === "run"
      ? run096(t)
      : subject === "h-sit"
        ? PH_SIT_DESK
        : subject === "h-hide"
          ? PH_HIDE
          : subject === "h-aim"
            ? PH_AIM
            : (POSES[subject] ?? P096_STAND);
  const ty = human ? 0.9 : 1.3;
  const d = human ? 2.6 : 4.2;
  const cams: CameraSpec[] = [
    { pos: [0, ty + 0.2, d], target: [0, ty, 0], fov: 40 },
    { pos: [d, ty + 0.2, 0.01], target: [0, ty, 0], fov: 40 },
    { pos: [d * 0.6, ty + 0.8, d * 0.7], target: [0, ty, 0], fov: 40 },
    { pos: [0, human ? 1.62 : 2.4, human ? 0.6 : 0.9], target: [0, human ? 1.62 : 2.35, 0], fov: 40 },
  ];
  const body = human ? <Human pose={pose} prop={subject === "h-aim" ? "rifle" : null} /> : <Scp096 pose={pose} />;
  return (
    <AbsoluteFill style={{ flexDirection: "row", flexWrap: "wrap", background: "#000" }}>
      {cams.map((c, i) => (
        <View key={i} cam={c}>
          {body}
        </View>
      ))}
    </AbsoluteFill>
  );
};

export { Stage };

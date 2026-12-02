import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import type { FogPreset } from "../config/horrorTheme";
import { Lens, Overlay } from "./fx/PostFx";
import { type Vec3 } from "./lib/anim";
import { Stage, type CameraSpec } from "./stage/Stage";
import { useShot } from "./shot";
import { Scp096 } from "./characters/Scp096";
import { solve, type Build, type Pose } from "./rig/skeleton";

/** Moldura padrão de uma tomada 3D: lente + palco + camadas finais. */
export const ShotFrame: React.FC<{
  camera: CameraSpec;
  fog?: FogPreset | { color: string; near: number; far: number };
  blurX?: number;
  blurY?: number;
  flash?: number;
  fade?: number;
  red?: number;
  exposure?: number;
  brightness?: number;
  contrast?: number;
  saturate?: number;
  children: React.ReactNode;
}> = ({ camera, fog, blurX, blurY, flash, fade, red, exposure, brightness, contrast, saturate, children }) => {
  const { id } = useShot();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Lens id={`lens-${id}`} blurX={blurX} blurY={blurY} brightness={brightness} contrast={contrast} saturate={saturate}>
        <Stage camera={camera} fog={fog} exposure={exposure}>
          {children}
        </Stage>
      </Lens>
      <Overlay flash={flash} fade={fade} red={red} />
    </AbsoluteFill>
  );
};

/** Posiciona um personagem: origem no chão, `yaw` em radianos. */
export const Place: React.FC<{ at: Vec3; yaw?: number; children: React.ReactNode }> = ({ at, yaw = 0, children }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    {children}
  </group>
);

/** Converte um ponto do espaço do personagem para o mundo. */
export const toWorld = (p: Vec3 | THREE.Vector3, at: Vec3, yaw: number): Vec3 => {
  const v = Array.isArray(p) ? new THREE.Vector3(p[0], p[1], p[2]) : p.clone();
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  return [v.x + at[0], v.y + at[1], v.z + at[2]];
};

/** Posição da cabeça (base do crânio + altura do rosto) no mundo. */
export const headWorld = (pose: Pose, build: Build, at: Vec3, yaw: number, lift = 0.17): Vec3 => {
  const sk = solve(pose, build);
  const h = new THREE.Vector3(0, lift, 0.04).applyQuaternion(sk.head.quat).add(sk.head.pos);
  return toWorld(h, at, yaw);
};

/**
 * SCP-096 com rastro de movimento: cópias translúcidas em instantes
 * anteriores (motion blur de objeto, moderado).
 */
export const Moving096: React.FC<{
  t: number;
  state: (t: number) => { at: Vec3; yaw: number; pose: Pose };
  samples?: number;
  dt?: number;
  opacity?: number;
}> = ({ t, state, samples = 3, dt = 1 / 90, opacity = 0.22 }) => {
  const now = state(t);
  return (
    <>
      <Place at={now.at} yaw={now.yaw}>
        <Scp096 pose={now.pose} />
      </Place>
      {Array.from({ length: samples }).map((_, i) => {
        const s = state(t - (i + 1) * dt);
        return (
          <Place key={i} at={s.at} yaw={s.yaw}>
            <Scp096 pose={s.pose} ghostOpacity={opacity * (1 - i / samples)} />
          </Place>
        );
      })}
    </>
  );
};

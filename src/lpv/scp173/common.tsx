/** Peças de cena reutilizadas pelos planos do relato SCP-173. */
import { LPV } from "../../config/lpvTheme";
import { CameraRig } from "../engine/CameraRig";
import type { Vec3 } from "../lib/anim";
import { Human, type Face, type Outfit, type Pose } from "../models/Human";
import { Flashlight, Rifle } from "../models/Props";
import { POS, flashlightPose, riflePose, yawTo } from "./stage";

/** Personagem morto, caído de lado (sem violência gráfica: só a postura). */
export const Body: React.FC<{
  outfit: Outfit;
  position: Vec3;
  yaw: number;
  /** Progresso da queda 0..1 (1 = no chão). */
  fall?: number;
  neck?: number;
}> = ({ outfit, position, yaw, fall = 1, neck = 0.9 }) => {
  const k = fall;
  return (
    <Human
      outfit={outfit}
      position={[position[0], 0.2 * k, position[2]]}
      yaw={yaw}
      fall={[0, 0, (Math.PI / 2) * k]}
      face={{ blink: 0.55 * k }}
      pose={{
        lHip: 0.55 * k,
        rHip: 0.15 * k,
        lKnee: 0.9 * k,
        rKnee: 0.35 * k,
        lArm: [-0.7 * k, 0, 0.3 + 0.9 * k],
        rArm: [0.25 * k, 0, -0.1],
        lElbow: 0.5 * k,
        headRoll: neck,
        headPitch: 0.25 * k,
        lean: 0.15 * k,
      }}
    />
  );
};

type MemberState = {
  position?: Vec3;
  yaw?: number;
  pose?: Pose;
  face?: Face;
  light?: boolean;
  beam?: number;
  hidden?: boolean;
};

/**
 * Daniel (lanterna), Miller (lanterna) e Harris (fuzil com lanterna),
 * todos olhando para o 173 em `target`.
 */
export const Team: React.FC<{
  T: number;
  target: Vec3;
  daniel?: MemberState;
  miller?: MemberState;
  harris?: MemberState;
  shadows?: boolean;
}> = ({
  T,
  target,
  daniel = {},
  miller = {},
  harris = {},
  shadows = false,
}) => {
  const d = daniel.position ?? POS.daniel;
  const m = miller.position ?? POS.miller;
  const h = harris.position ?? POS.harris;
  return (
    <>
      {daniel.hidden ? null : (
        <Human
          outfit="daniel"
          position={d}
          yaw={daniel.yaw ?? yawTo(d, target)}
          breathe={T}
          pose={daniel.pose ?? flashlightPose(0.18)}
          face={{ wide: 0.35, brow: 0.45, ...daniel.face }}
          rightHand={
            daniel.light === false ? undefined : (
              <Flashlight beam={daniel.beam ?? 0.1} castShadow={shadows} />
            )
          }
        />
      )}
      {miller.hidden ? null : (
        <Human
          outfit="miller"
          position={m}
          yaw={miller.yaw ?? yawTo(m, target)}
          breathe={T + 1.3}
          pose={miller.pose ?? flashlightPose(0.25)}
          face={{ wide: 0.2, brow: 0.3, ...miller.face }}
          rightHand={
            miller.light === false ? undefined : (
              <Flashlight beam={miller.beam ?? 0.1} />
            )
          }
        />
      )}
      {harris.hidden ? null : (
        <Human
          outfit="harris"
          position={h}
          yaw={harris.yaw ?? yawTo(h, target)}
          breathe={T + 0.6}
          pose={harris.pose ?? riflePose(0.2)}
          face={{ wide: 0.3, brow: 0.5, ...harris.face }}
          rightHand={
            <Rifle light={harris.light !== false} beam={harris.beam ?? 0.1} />
          }
        />
      )}
    </>
  );
};

/** Câmera com tremor de mão padrão da linha (exploração). */
export const Cam: React.FC<{
  T: number;
  position: Vec3;
  target: Vec3;
  fov: number;
  roll?: number;
  /** Multiplicador do tremor (1 = exploração, 0 = tripé). */
  shake?: number;
  seed?: number;
  /** Luz suave junto à câmera (rebatida), para ler rostos em planos fechados. */
  fill?: number;
  fillColor?: string;
}> = ({
  T,
  position,
  target,
  fov,
  roll = 0,
  shake = 1,
  seed = 3,
  fill = 0,
  fillColor = LPV.palette.fluorescent,
}) => (
  <>
    <CameraRig
      time={T}
      position={position}
      target={target}
      fov={fov}
      roll={roll}
      seed={seed}
      shake={[
        LPV.motion.handheldPosition * shake,
        LPV.motion.handheldRotation * shake,
      ]}
    />
    {fill > 0 ? (
      <pointLight
        position={[
          position[0] * 0.7 + target[0] * 0.3,
          position[1] + 0.35,
          position[2] * 0.7 + target[2] * 0.3,
        ]}
        color={fillColor}
        intensity={fill}
        distance={3}
        decay={2}
      />
    ) : null}
  </>
);

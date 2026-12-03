import { useCurrentFrame } from "remotion";
import { Creature } from "../three/Creature";
import { Person, POSES, blendPose, type PersonPose } from "../three/Person";
import { prog, Spot, type V3 } from "../three/primitives";
import { HORROR_THEME } from "../../../config/theme";
import { Bedroom, BEDROOM } from "../three/sets/Bedroom";
import { Exterior } from "../three/sets/Exterior";
import { Hallway } from "../three/sets/Hallway";
import { Kitchen, KITCHEN } from "../three/sets/Kitchen";
import { LivingRoom, LIVING } from "../three/sets/LivingRoom";
import { MovingCamera, type CamKey } from "./common";

const C = HORROR_THEME.colors;

/**
 * Conteúdos 3D das "fotos" (vão dentro de um <Scene3D>). O mesmo conteúdo
 * serve para a foto em tela cheia e para a foto exibida no celular.
 * `t` = progresso 0..1 do movimento de câmera (deriva lenta / parallax).
 */

/* Poses recorrentes do protagonista ----------------------------------- */

export const SIT_IN_BED_PHONE: PersonPose = {
  ...POSES.holdPhone,
  pos: [0.1, 0.42, -1.65],
  pelvisY: 0.12,
  spinePitch: -0.12,
  lLeg: [-1.5, 0, 0],
  rLeg: [-1.5, 0, 0],
};

export const ASLEEP: PersonPose = {
  pos: [0.3, 0.6, -1.3],
  rootPitch: -Math.PI / 2,
  yaw: Math.PI / 2,
  pelvisY: 0,
  lLeg: [-0.35, 0, 0],
  rLeg: [-0.25, 0, 0],
  lKnee: 0.5,
  rKnee: 0.45,
  lArm: [-0.9, 0, 0],
  rArm: [-0.7, 0, 0],
  lElbow: 1.2,
  rElbow: 1.0,
  headPitch: 0.15,
};

export const AT_PEEPHOLE: PersonPose = {
  pos: [0.02, 0, -0.45],
  spinePitch: 0.2,
  headPitch: 0.05,
  lArm: [-1.25, -0.2, 0.15],
  rArm: [-1.2, 0.2, -0.15],
  lElbow: 1.0,
  rElbow: 1.05,
  lLeg: [-0.12, 0, 0],
  rLeg: [0.18, 0, 0],
  rKnee: 0.15,
};

/** Passo de caminhada (fase em radianos). */
export const walkPose = (phase: number, base: PersonPose = POSES.stand): PersonPose => {
  const s = Math.sin(phase);
  return {
    ...base,
    lLeg: [-s * 0.32, 0, 0.02],
    rLeg: [s * 0.32, 0, -0.02],
    lKnee: Math.max(0, s) * 0.45 + 0.08,
    rKnee: Math.max(0, -s) * 0.45 + 0.08,
    lArm: [s * 0.25, 0, 0.08],
    rArm: [-s * 0.25, 0, -0.08],
    lElbow: 0.25,
    rElbow: 0.25,
  };
};

/* Abertura: foto do quarto, tirada do canto ------------------------- */

export const HOOK_CAM: CamKey = { pos: BEDROOM.cornerCam, target: [0.35, 0.62, -1.45], fov: 50 };

export const HookBedroomScene: React.FC<{ t: number; lookUp?: number; cam?: [CamKey, CamKey] }> = ({
  t,
  lookUp = 0,
  cam,
}) => {
  const frame = useCurrentFrame();
  const pose = blendPose(
    SIT_IN_BED_PHONE,
    { ...SIT_IN_BED_PHONE, headPitch: -0.32, headYaw: 0.55, spineYaw: 0.12 },
    lookUp,
  );
  return (
    <>
      <MovingCamera
        from={cam?.[0] ?? HOOK_CAM}
        to={cam?.[1] ?? { ...HOOK_CAM, pos: [-1.88, 2.38, 2.08], fov: 47 }}
        t={t}
        shake={0.003}
      />
      <Bedroom frame={frame} light="night" nightstandPhone={null}>
        <Person pose={pose} phone={{ lit: 1 }} />
      </Bedroom>
    </>
  );
};

/* Foto 1: a rua de todos os dias (criatura distante) ---------------- */

export const StreetScene: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={{ pos: [4.1, 1.7, 12.5], target: [4.3, 1.45, -40], fov: 38 }}
        to={{ pos: [4.15, 1.68, 10.6], target: [4.3, 1.3, -40], fov: 30 }}
        t={t}
        shake={0.004}
      />
      <Exterior frame={frame} realLamps={[0, 2, 4]} fog={0.016}>
        <Creature pose={{ pos: [4.25, 0.12, -31.6], yaw: 0.08, frame, headTilt: 0.12, headPitch: 0.1 }} />
      </Exterior>
    </>
  );
};

/* Foto 2: entrando em casa, de costas (criatura no portão) ---------- */

export const HouseScene: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={{ pos: [-2.6, 1.72, 6.8], target: [-7.6, 1.35, 0.75], fov: 48 }}
        to={{ pos: [-2.85, 1.7, 6.3], target: [-7.5, 1.4, 0.8], fov: 44 }}
        t={t}
        shake={0.004}
      />
      <Exterior frame={frame} realLamps={[1, 2]} frontDoorOpen={1.15} fog={0.02}>
        <Person pose={{ ...walkPose(0.6), pos: [-9.65, 0.18, 0.08], yaw: -Math.PI / 2 }} />
        <Creature pose={{ pos: [-5.7, 0.11, 1.15], yaw: -Math.PI / 2 - 0.25, frame, headYaw: 0.3, lean: 0.2 }} />
        {/* contraluz fria do poste: recorta a silhueta no portão */}
        <Spot p={[-3.6, 3.6, 2.9]} target={[-5.7, 1.4, 1.15]} color={C.streetLamp} intensity={22} angle={0.45} penumbra={0.8} decay={1.8} distance={9} />
      </Exterior>
    </>
  );
};

/* Foto 3: corredor (alguém atrás de mim) ---------------------------- */

export const HALLWAY_PHOTO_CAM: CamKey = { pos: [-0.3, 1.5, -0.3], target: [0, 1.3, -5], fov: 55 };

export const HallwayScene: React.FC<{ t: number; cam?: [CamKey, CamKey]; headYaw?: number }> = ({
  t,
  cam,
  headYaw = -0.9,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={cam?.[0] ?? HALLWAY_PHOTO_CAM}
        to={cam?.[1] ?? { pos: [-0.28, 1.5, -0.7], target: [0.05, 1.45, -5], fov: 50 }}
        t={t}
        shake={0.003}
      />
      <Hallway frame={frame} porchLeak={0.6}>
        <Person pose={{ ...walkPose(0.9), pos: [-0.12, 0, -5.6], yaw: Math.PI }} />
        {/* luz fria no fim do corredor: recorta o protagonista de costas */}
        <pointLight position={[0.1, 2.1, -6.6]} color={C.moonDim} intensity={5} distance={3.5} decay={2} />
        <Creature pose={{ pos: [0.36, 0, -3.1], yaw: Math.PI, headYaw, frame }} />
      </Hallway>
    </>
  );
};

/* Foto seguinte: dormindo, criatura na porta do quarto -------------- */

export const NextPhotoScene: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={{ pos: [1.05, 1.4, -1.95], target: [-2.3, 1.35, 1.25], fov: 56 }}
        to={{ pos: [0.95, 1.42, -1.8], target: [-2.35, 1.45, 1.3], fov: 50 }}
        t={t}
        shake={0.003}
      />
      <Bedroom frame={frame} light="night">
        <Person pose={ASLEEP} />
        <Creature
          pose={{ pos: [-2.62, 0, 1.3], yaw: Math.PI / 2 - 0.55, frame, lean: 0.32, headYaw: 0.35, headPitch: 0.12 }}
        />
      </Bedroom>
    </>
  );
};

/* 24 h: cozinha à noite, criatura no vão escuro ao fundo ------------ */

export const KitchenPhotoScene: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={{ pos: [1.75, 1.65, 1.95], target: [-0.3, 1.1, -2.2], fov: 54 }}
        to={{ pos: [1.6, 1.62, 1.65], target: [-0.45, 1.2, -2.3], fov: 50 }}
        t={t}
        shake={0.003}
      />
      <Kitchen frame={frame} light="night" clockHours={19.67}>
        <Person pose={{ ...POSES.holdPhone, headPitch: 0.35, pos: KITCHEN.counterSpot, yaw: Math.PI }} phone={{ lit: 1 }} />
        <Creature pose={{ pos: KITCHEN.darkDoorway, yaw: 0.25, frame, lean: 0.3, headPitch: 0.15, headTilt: -0.1 }} />
      </Kitchen>
    </>
  );
};

/* 48 h: sala, criatura sentada na poltrona -------------------------- */

export const LivingPhotoScene: React.FC<{ t: number; creature?: boolean; cam?: [CamKey, CamKey] }> = ({
  t,
  creature = true,
  cam,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera
        from={cam?.[0] ?? { pos: [1.6, 1.6, 2.4], target: [-1.0, 0.95, -0.4], fov: 50 }}
        to={cam?.[1] ?? { pos: [1.4, 1.55, 2.1], target: [-1.2, 1.0, -0.4], fov: 45 }}
        t={t}
        shake={0.003}
      />
      <LivingRoom frame={frame} clockHours={19.67}>
        <Person pose={{ ...POSES.sit, pos: [0.4, 0, 1.25], yaw: Math.PI, headPitch: 0.05 }} />
        {creature ? (
          <Creature
            pose={{
              pos: [LIVING.armchair[0] + 0.05, 0, LIVING.armchair[2] + 0.03],
              yaw: LIVING.armchairYaw,
              sit: 1,
              frame,
              headYaw: 0.25,
              headTilt: 0.15,
            }}
          />
        ) : null}
      </LivingRoom>
    </>
  );
};

/* Última foto: olhando pelo olho mágico; a criatura atrás ----------- */

export const FINAL_CREATURE: V3 = [-0.4, 0, -1.6];
/** Mão erguida (raise = 1) e crânio, em coordenadas do corredor. */
export const FINAL_HAND: V3 = [0.5, 2.25, -1.76];
export const FINAL_SKULL: V3 = [-0.34, 2.15, -1.84];

export const FinalPhotoScene: React.FC<{
  cam: [CamKey, CamKey];
  t: number;
  raise: number;
  wave?: number;
}> = ({ cam, t, raise, wave = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <MovingCamera from={cam[0]} to={cam[1]} t={t} shake={0.003} />
      <Hallway frame={frame} porchLeak={1} tv={0.6}>
        <Person pose={AT_PEEPHOLE} />
        {/* luz fria vinda da porta: recorta a mão erguida */}
        <Spot p={[0.35, 2.35, -0.35]} target={[FINAL_HAND[0], FINAL_HAND[1], FINAL_HAND[2]]} color={C.moon} intensity={4 * raise} angle={0.2} penumbra={0.9} decay={2} distance={4} />
        <Creature
          pose={{
            pos: FINAL_CREATURE,
            yaw: Math.PI - 0.25,
            frame,
            headYaw: -0.3,
            headTilt: 0.22 * prog(raise, 0.2, 1),
            headPitch: 0.05,
            raiseHand: raise,
            wave,
          }}
        />
      </Hallway>
    </>
  );
};

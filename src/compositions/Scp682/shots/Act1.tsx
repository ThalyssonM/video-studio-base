import { CINEMATIC } from "../../../config/theme";
import { STAGE } from "../../../config/layout";
import {
  keys,
  keys3,
  pulse,
  ramp,
  type Vec3,
} from "../../../cinematic/core/anim";
import { CameraRig, Stage, useShotTime } from "../../../cinematic/core/stage";
import { Scp682 } from "../../../cinematic/creature/Scp682";
import { Human } from "../../../cinematic/people/Human";
import {
  holdingTablet,
  idle,
  mixPose,
  seatedTyping,
  walk,
} from "../../../cinematic/people/poses";
import { Chamber } from "../../../cinematic/sets/Chamber";
import { BlastDoor, Corridor } from "../../../cinematic/sets/Corridor";
import { Dust, Glow, Spot } from "../../../cinematic/fx/Fx";
import { Fade, Flash } from "../../../cinematic/post/Overlays";
import { E, ENV, Grade, TANK, toWorld, type ShotProps } from "./common";

const C = CINEMATIC.colors;
const CH = STAGE.chamber;

/** Criatura submersa e imóvel no tanque (base de várias cenas). */
const SubmergedCreature: React.FC<{
  T: number;
  eyeGlow: number;
  eyeLight?: boolean;
}> = ({ T, eyeGlow, eyeLight }) => (
  <Scp682
    time={T}
    crouch={1}
    wet
    eyeGlow={eyeGlow}
    tailSwing={0.12}
    position={TANK.pos}
    rotationY={TANK.rotY}
    eyeLight={eyeLight}
  />
);

const tw = (p: Vec3) => toWorld(p, TANK.pos, TANK.rotY);

/** 0,0–5,4 s — "SCP-682, a Fundação não consegue matar essa coisa." O olho se abre no ácido. */
export const OpenShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const eye =
    ramp(T, E.eyeOpen, E.eyeOpen + 0.5) * 1.3 + pulse(T, E.killHit, 0.5) * 0.9;
  const cam = keys3(t, [
    [0, [-2.9, 1.75, 5.9]],
    [5.4, [-1.95, 1.45, 4.75]],
  ]);
  return (
    <Grade>
      <Stage {...ENV.underwater}>
        <CameraRig
          position={tw(cam)}
          target={tw([-0.3, 1.15, 3.6])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.6}
          shake={pulse(T, E.killHit, 0.25) * 0.6}
        />
        <Chamber time={T} />
        <SubmergedCreature T={T} eyeGlow={eye} eyeLight />
        <pointLight
          position={tw([-2.5, 3, 4])}
          color={C.acid}
          intensity={14}
          distance={9}
        />
      </Stage>
      <Fade amount={1 - ramp(t, 0, 0.9)} />
    </Grade>
  );
};

/** 5,4–8,6 s — "Eu trabalho na Fundação SCP há seis anos." O narrador caminha pelo corredor. */
export const WalkShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -16 + t * 1.35;
  return (
    <Grade>
      <Stage {...ENV.corridor}>
        <CameraRig
          position={[0.95 - t * 0.05, 1.55, z + 3.3 - t * 0.12]}
          target={[0, 1.45, z]}
          fov={STAGE.lens.normal}
          time={T}
        />
        <Corridor time={T} bays={8} litBays={[2, 3, 4, 5]} badness={0.06} />
        <Human
          outfit="narrator"
          pose={walk((T - E.walkStart) * 0.9)}
          position={[0, 0, z]}
        />
        <Dust
          time={T}
          center={[0, 2.2, z - 2]}
          size={[4.5, 4, 10]}
          count={160}
          opacity={0.4}
        />
      </Stage>
    </Grade>
  );
};

/** 8,6–12,0 s — "Já vi criaturas que desafiam qualquer explicação…" Celas com anomalias. */
export const CellsShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -3 - t * 1.35;
  return (
    <Grade>
      <Stage {...ENV.corridor}>
        <CameraRig
          position={[1.95, 1.7, z + 1.2]}
          target={[-3.6, 1.8, z - 2.2]}
          fov={STAGE.lens.normal}
          time={T}
        />
        <Corridor
          time={T}
          bays={6}
          litBays={[0, 1, 2]}
          badness={0.1}
          cells={[
            { bay: 1, side: -1, anomaly: 0 },
            { bay: 2, side: -1, anomaly: 1 },
            { bay: 3, side: -1, anomaly: 2 },
          ]}
        />
        <Human
          outfit="narrator"
          pose={walk((T - E.walkStart) * 0.9)}
          position={[0.9, 0, z]}
          rotationY={Math.PI}
        />
        <Dust
          time={T}
          center={[0, 2, z - 3]}
          size={[4.5, 4, 8]}
          count={140}
          opacity={0.35}
        />
      </Stage>
    </Grade>
  );
};

/** 12,0–15,7 s — "…nada me preparou para o SCP-682." A comporta da contenção. */
export const Door682Shot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const stopK = ramp(T, E.walkStop - 0.5, E.walkStop + 0.3);
  const z = -9 - Math.min(T - start, E.walkStop - start) * 1.35;
  const pose = mixPose(walk((T - E.walkStart) * 0.9), idle(T, 0.2), stopK);
  pose.headX -= stopK * 0.35;
  const growl = pulse(T, E.distantGrowl, 0.6);
  return (
    <Grade>
      <Stage {...ENV.corridor}>
        <CameraRig
          position={keys3(t, [
            [0, [1.3, 0.55, z + 3.2]],
            [3.7, [0.7, 1.15, -8.4]],
          ])}
          target={keys3(t, [
            [0, [0, 2.2, -16]],
            [3.7, [0, 3.1, -16]],
          ])}
          fov={STAGE.lens.wide}
          time={T}
          handheld={0.8}
          shake={growl * 0.35}
        />
        <Corridor
          time={T}
          bays={4}
          litBays={[1, 2, 3]}
          badness={0.08 + growl * 0.6}
        />
        <BlastDoor time={T} z={-16} closed={1} dent={0.12} />
        <Spot
          position={[0, 4.2, -12]}
          target={[0, 1.5, -16]}
          angle={0.7}
          penumbra={0.6}
          intensity={60}
          distance={10}
          color={C.fluorescent}
        />
        <Glow
          position={[0, 3.9, -15.6]}
          color={C.emergency}
          size={1.6}
          opacity={0.5}
        />
        <Human
          outfit="narrator"
          pose={pose}
          position={[0.2, 0, z]}
          rotationY={Math.PI}
        />
        <Dust
          time={T}
          center={[0, 2.5, -14]}
          size={[5, 4, 4]}
          count={120}
          opacity={0.35 + growl * 0.5}
          rise={-0.2 * growl - 0.02}
          seed="door-dust"
        />
      </Stage>
    </Grade>
  );
};

/** 15,7–22,2 s — "Eles chamam ele de o réptil mais difícil de destruir…" Travelling ao longo do corpo. */
export const ReptileShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const cam = keys3(t, [
    [0, [-3.1, 2.0, -3.6]],
    [6.5, [-2.55, 1.5, 3.6]],
  ]);
  const target = keys3(t, [
    [0, [0, 0.7, -2.2]],
    [6.5, [0.3, 1.2, 3.55]],
  ]);
  const eye =
    0.45 +
    pulse(T, E.eyeGlint, 0.35) * 1.6 +
    ramp(T, E.eyeGlint - 0.1, E.eyeGlint + 0.2) * 0.5;
  return (
    <Grade>
      <Stage {...ENV.underwater}>
        <CameraRig
          position={tw(cam)}
          target={tw(target)}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.5}
        />
        <Chamber time={T} />
        <SubmergedCreature T={T} eyeGlow={eye} eyeLight />
        <pointLight
          position={tw([-2.8, 3.2, 0])}
          color={C.acid}
          intensity={16}
          distance={10}
        />
      </Stage>
    </Grade>
  );
};

/** 22,2–25,6 s — "Naquela noite, eu estava de plantão na área de contenção…" */
export const ControlShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const nz = CH.consoleZ + 1.0;
  return (
    <Grade>
      <Stage {...ENV.chamber}>
        <CameraRig
          position={keys3(t, [
            [0, [-2.45, 1.42, 6.85]],
            [3.4, [-2.85, 1.36, 7.15]],
          ])}
          target={[-4.25, 1.2, nz - 0.1]}
          fov={STAGE.lens.normal}
          time={T}
        />
        <pointLight
          position={[-4.2, 1.45, nz - 0.9]}
          color={C.monitor}
          intensity={3}
          distance={2.5}
        />
        <Chamber time={T} power={0.35} />
        <SubmergedCreature T={T} eyeGlow={0.3} />
        <Human
          outfit="narrator"
          pose={seatedTyping(T)}
          position={[-4.2, 0, nz]}
          rotationY={Math.PI}
        />
        <Human
          outfit="daruoxx"
          pose={holdingTablet(T)}
          position={[0.6, 0, 6.2]}
          rotationY={Math.PI - 0.2}
        />
      </Stage>
    </Grade>
  );
};

/** 25,6–27,8 s — "…junto com o pesquisador Daruoxx." */
export const DaruoxxShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const pose = holdingTablet(T);
  pose.headY = keys(t, [
    [0, 0],
    [1.0, 0],
    [1.6, -0.5],
  ]);
  pose.headX = keys(t, [
    [0, 0.32],
    [1.0, 0.32],
    [1.6, 0.05],
  ]);
  return (
    <Grade>
      <Stage {...ENV.chamber}>
        <CameraRig
          position={keys3(t, [
            [0, [-0.55, 1.74, 4.55]],
            [2.2, [-0.25, 1.72, 4.5]],
          ])}
          target={[0.55, 1.62, 6.25]}
          fov={STAGE.lens.tele}
          time={T}
        />
        <Chamber time={T} power={0.35} />
        <Human
          outfit="daruoxx"
          pose={pose}
          position={[0.6, 0, 6.2]}
          rotationY={Math.PI - 0.2}
        />
        {/* luz do tablet e do tanque no rosto */}
        <pointLight
          position={[0.55, 1.35, 5.8]}
          color={C.monitor}
          intensity={1.6}
          distance={1.5}
        />
        <pointLight
          position={[-0.6, 2.2, 3.9]}
          color={C.acid}
          intensity={2.2}
          distance={4}
        />
        <pointLight
          position={[1.6, 2.4, 6.4]}
          color={C.fluorescent}
          intensity={2}
          distance={4}
        />
        <mesh position={[0.62, 1.22, 5.88]} rotation={[-0.9, -0.2, 0]}>
          <boxGeometry args={[0.24, 0.17, 0.012]} />
          <meshBasicMaterial color={C.monitorDim} toneMapped={false} />
        </mesh>
      </Stage>
      <Flash amount={0} />
    </Grade>
  );
};

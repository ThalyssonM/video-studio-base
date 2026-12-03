import { CINEMATIC } from "../../../config/theme";
import { STAGE } from "../../../config/layout";
import {
  keys,
  keys3,
  pulse,
  pulses,
  ramp,
  type Vec3,
} from "../../../cinematic/core/anim";
import { CameraRig, Stage, useShotTime } from "../../../cinematic/core/stage";
import { Scp682 } from "../../../cinematic/creature/Scp682";
import { Human } from "../../../cinematic/people/Human";
import {
  idle,
  mixPose,
  reaching,
  run,
  sitAgainstWall,
  slide,
  strikeButton,
} from "../../../cinematic/people/poses";
import { BlastDoor, Corridor } from "../../../cinematic/sets/Corridor";
import { Dust, Glow, Smoke, Sparks } from "../../../cinematic/fx/Fx";
import { Fade, Flash } from "../../../cinematic/post/Overlays";
import { BLAST_DOOR_Z, E, ENV, Grade, type ShotProps } from "./common";

const C = CINEMATIC.colors;
const W = STAGE.corridor.width;
const DOOR_Z = BLAST_DOOR_Z;
const RUN_SPEED = 4.4;

/** SCP-682 no corredor: armadura completa, passo firme e constante. */
const CorridorCreature: React.FC<{
  T: number;
  z: number;
  walk?: number;
  headLift?: number;
  headPitch?: number;
  headYaw?: number;
  eyeLight?: boolean;
  jaw?: number;
}> = ({
  T,
  z,
  walk = 1,
  headLift = 0.3,
  headPitch = 0.05,
  headYaw = 0,
  eyeLight = true,
  jaw = 0.1,
}) => (
  <Scp682
    time={T}
    travel={z}
    walk={walk}
    crouch={0.32}
    headLift={headLift}
    headPitch={headPitch}
    headYaw={headYaw + Math.sin(T * 0.8) * 0.06}
    jaw={jaw}
    plates={1}
    wounds={0.05}
    eyeGlow={1.5}
    tailSwing={0.45}
    position={[0, 0, z]}
    eyeLight={eyeLight}
  />
);

/** Estado da comporta (0 aberta → 1 fechada). */
const doorClosed = (T: number) =>
  keys(
    T,
    [
      [E.doorStart, 0],
      [92.2, 0.6],
      [93.3, 0.86],
      [E.doorShut, 1],
    ],
    (x) => x,
  );

/** 73,2–77,8 s — "Nós atravessamos o corredor enquanto as portas de contenção eram esmagadas atrás de nós." */
export const RunShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -36 + t * RUN_SPEED;
  const ph = (T - E.runStart) * 1.45;
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={[0.25, 1.45, z + 3.6]}
          target={[0, 1.3, z - 2]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={2.2}
          shake={pulses(T, E.doorSmash, 0.3) * 0.4}
        />
        <Corridor
          time={T}
          bays={12}
          alarm={1}
          badness={0.15}
          litBays={[
            Math.floor(-z / 4) - 1,
            Math.floor(-z / 4),
            Math.floor(-z / 4) + 1,
          ]}
          doors={[
            { bay: 8, side: 1, smashAt: E.doorSmash[0] },
            { bay: 7, side: -1, smashAt: E.doorSmash[1] },
            { bay: 6, side: 1 },
          ]}
        />
        <Human
          outfit="narrator"
          pose={run(ph)}
          position={[0.7, 0, z]}
          expression={{ fear: 1, mouth: 0.45 }}
        />
        <Human
          outfit="daruoxx"
          pose={run(ph + 0.37)}
          position={[-0.75, 0, z - 1.1]}
          expression={{ fear: 1, mouth: 0.6 }}
        />
        <Smoke
          time={T}
          center={[0, 1.5, -33]}
          spread={[4, 2, 6]}
          count={10}
          color={C.smokeBlood}
          opacity={0.3}
          scale={3}
          seed="run-smoke"
        />
        <Glow
          position={[0.3, 1.9, -40 + t * 1.2]}
          color={C.eye}
          size={0.5}
          opacity={ramp(T, 76.6, 77.4) * 0.9}
        />
        <Glow
          position={[-0.3, 1.9, -40 + t * 1.2]}
          color={C.eye}
          size={0.5}
          opacity={ramp(T, 76.6, 77.4) * 0.9}
        />
      </Stage>
      <Flash amount={pulses(T, E.doorSmash, 0.08) * 0.2} color={C.spark} />
    </Grade>
  );
};

/** 77,8–80,0 s — "Eu olhei para trás por um segundo." Ponto de vista do narrador. */
export const LookBackShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -15.3 + t * RUN_SPEED;
  const turn =
    ramp(T, E.lookBack, E.lookBack + 0.32) * (1 - ramp(T, 79.55, 79.85));
  const bob = Math.abs(Math.sin((T - E.runStart) * 1.45 * Math.PI * 2)) * 0.06;
  const look = Math.PI * turn;
  const eye: Vec3 = [0.7, 1.62 + bob, z + 0.1];
  const tgt: Vec3 = [
    eye[0] - Math.sin(look) * 0.6 * 4,
    1.5,
    eye[2] + Math.cos(look) * 4,
  ];
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={eye}
          target={tgt}
          fov={STAGE.lens.wide}
          roll={Math.sin(look) * 8}
          time={T}
          handheld={2.5}
          shake={pulse(T, E.doorSmash[2], 0.3) * 0.4}
        />
        <Corridor
          time={T}
          bays={12}
          alarm={1}
          badness={0.2}
          litBays={[2, 3, 4]}
          doors={[{ bay: 5, side: -1, smashAt: E.doorSmash[2] }]}
        />
        <Human
          outfit="daruoxx"
          pose={run((T - E.runStart) * 1.45 + 0.37)}
          position={[-0.75, 0, z - 1.6]}
          expression={{ fear: 1, mouth: 0.7 }}
        />
        <Smoke
          time={T}
          center={[0, 1.6, -27]}
          spread={[4.5, 2.5, 8]}
          count={14}
          color={C.smokeBlood}
          opacity={0.35}
          scale={3.2}
          seed="lb-smoke"
        />
        <CorridorCreature T={T} z={-34 + t * 1.6} />
        <pointLight
          position={[0, 2.5, -27]}
          color={C.emergency}
          intensity={20}
          distance={12}
        />
      </Stage>
    </Grade>
  );
};

/** 80,0–83,6 s — "Ele estava vindo, não correndo como um animal…" De frente, recuando. */
export const AdvanceFrontShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -30 + t * 1.6;
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={[0.35, 0.75, z + 9.6 - t * 0.35]}
          target={[0, 1.7, z + 3.2]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.8}
          shake={pulses(T, E.creatureSteps, 0.15) * 0.18}
        />
        <Corridor
          time={T}
          bays={12}
          alarm={1}
          badness={0.25}
          litBays={[3, 4, 5, 6]}
          power={0.8}
        />
        <CorridorCreature T={T} z={z} />
        <Smoke
          time={T}
          center={[0, 1.2, z - 2]}
          spread={[4.5, 1.5, 6]}
          count={12}
          color={C.smokeBloodDark}
          opacity={0.3}
          scale={3}
          seed="adv-smoke"
        />
        <Dust
          time={T}
          center={[0, 2, z + 4]}
          size={[4.5, 3.5, 8]}
          count={150}
          opacity={0.4}
        />
      </Stage>
    </Grade>
  );
};

/** 83,6–87,2 s — "…como se soubesse que nada naquela instalação poderia detê-lo." Lâmpadas estourando. */
export const AdvanceLowShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = -24.2 + t * 1.6;
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={[W / 2 - 0.55, 0.55, z + 5.4 - t * 0.6]}
          target={[0, 1.9, z + 2.4]}
          fov={STAGE.lens.wide}
          roll={-6}
          time={T}
          handheld={0.8}
          shake={
            pulses(T, E.creatureSteps, 0.15) * 0.2 +
            pulses(T, E.lightBursts, 0.2) * 0.25
          }
        />
        <Corridor
          time={T}
          bays={12}
          alarm={1}
          badness={0.2}
          litBays={[3, 4, 5]}
          bursts={[
            { bay: 5, at: E.lightBursts[0] },
            { bay: 4, at: E.lightBursts[1] },
            { bay: 3, at: E.lightBursts[2] },
          ]}
        />
        <CorridorCreature T={T} z={z} headYaw={0.15} />
      </Stage>
      <Flash amount={pulses(T, E.lightBursts, 0.07) * 0.3} color={C.spark} />
    </Grade>
  );
};

/** Painel de emergência na parede, com tampa de vidro e botão. */
const EmergencyPanel: React.FC<{ T: number }> = ({ T }) => {
  const broken = T >= E.glassCover;
  const pressed = ramp(T, E.button - 0.05, E.button);
  return (
    <group
      position={[W / 2 - 0.08, 1.4, DOOR_Z - 1.3]}
      rotation={[0, -Math.PI / 2, 0]}
    >
      <mesh>
        <boxGeometry args={[0.55, 0.65, 0.14]} />
        <meshStandardMaterial color={C.panel} roughness={0.6} />
      </mesh>
      <mesh
        position={[0, 0, 0.08 - pressed * 0.04]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.12, 0.12, 0.08, 12]} />
        <meshBasicMaterial
          color={pressed > 0.5 ? C.panelLit : C.emergency}
          toneMapped={false}
        />
      </mesh>
      {!broken ? (
        <mesh position={[0, 0, 0.13]}>
          <boxGeometry args={[0.45, 0.55, 0.02]} />
          <meshStandardMaterial
            color={C.glass}
            transparent
            opacity={0.3}
            roughness={0.05}
            metalness={0.8}
          />
        </mesh>
      ) : null}
      <Glow
        position={[0, 0, 0.2]}
        color={C.emergency}
        size={0.9 + pressed * 0.6}
        opacity={0.7}
      />
      <Sparks
        time={T}
        at={E.glassCover}
        origin={[0, 0, 0.15]}
        dir={[0, 0.2, 1]}
        count={40}
        speed={3}
        color={C.shard}
        life={0.7}
        seed="cover"
      />
    </group>
  );
};

/** 87,2–90,1 s — "Daruoxx conseguiu ativar o protocolo de emergência." */
export const ProtocolShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const k = keys(T, [
    [87.2, 0],
    [87.95, 0.15],
    // o punho chega à face do vidro de proteção no instante da quebra
    [E.glassCover, 0.83],
    [88.32, 0.2],
    [E.button, 1],
    [89.2, 0.9],
  ]);
  const pose = strikeButton(k);
  pose.headY = 0.25;
  const strobe = T > E.protocolTone ? (Math.sin(T * 26) > 0.6 ? 1 : 0) : 0;
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [1.85, 1.72, DOOR_Z - 3.2]],
            [2.9, [2.05, 1.6, DOOR_Z - 2.7]],
          ])}
          target={keys3(t, [
            [0, [2.0, 1.5, DOOR_Z - 1.15]],
            [2.9, [2.2, 1.42, DOOR_Z - 1.2]],
          ])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1.6}
          shake={pulse(T, E.button, 0.25) * 0.4}
        />
        <Corridor
          time={T}
          z0={8}
          bays={14}
          alarm={1}
          badness={0.15}
          litBays={[3, 4, 5]}
        />
        <BlastDoor time={T} z={DOOR_Z} closed={0} />
        <EmergencyPanel T={T} />
        <Human
          outfit="daruoxx"
          pose={pose}
          position={[W / 2 - 0.75, 0, DOOR_Z - 1.05]}
          rotationY={Math.PI / 2 + 0.25}
          expression={{ fear: 1, mouth: 0.5 }}
        />
        <pointLight
          position={[1.6, 2.2, DOOR_Z - 0.6]}
          color={C.emergency}
          intensity={12}
          distance={4}
        />
        <pointLight
          position={[1.0, 2.6, DOOR_Z - 0.8]}
          color={C.strobe}
          intensity={40 * strobe}
          distance={8}
        />
      </Stage>
      <Flash amount={strobe * 0.06} />
    </Grade>
  );
};

/** 90,1–92,2 s — "As comportas começaram a fechar." */
export const DoorsCloseShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const nz = keys(
    T,
    [
      [90.1, -13.5],
      [92.2, -9.4],
    ],
    (x) => x,
  );
  const dz = keys(T, [
    [90.1, DOOR_Z - 1.1],
    [90.6, DOOR_Z - 1.4],
    [92.2, DOOR_Z - 1.4 - 0.3],
  ]);
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [-0.6, 1.5, -17.5]],
            [2.1, [-0.4, 1.45, -15.6]],
          ])}
          target={[0.2, 2.0, DOOR_Z]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1.8}
          shake={ramp(T, E.doorStart, E.doorStart + 0.3) * 0.12}
        />
        <Corridor
          time={T}
          z0={8}
          bays={14}
          alarm={1}
          badness={0.15}
          litBays={[3, 4, 5, 6]}
        />
        <BlastDoor time={T} z={DOOR_Z} closed={doorClosed(T)} />
        <pointLight
          position={[0, 2.8, -13]}
          color={C.emergency}
          intensity={18}
          distance={9}
        />
        <Human
          outfit="narrator"
          pose={run((T - 90.1) * 1.45)}
          position={[0.4, 0, nz]}
          expression={{ fear: 1 }}
        />
        <Human
          outfit="daruoxx"
          pose={mixPose(
            idle(T, 1),
            run((T - 90.4) * 1.45),
            ramp(T, 90.3, 90.7),
          )}
          position={[W / 2 - 0.9, 0, dz]}
        />
        {Array.from({ length: 4 }, (_, i) => (
          <Sparks
            key={i}
            time={T}
            at={90.4 + i * 0.45}
            origin={[
              (i % 2 ? 1 : -1) * (W / 2 - 0.4),
              4.0 - doorClosed(90.4 + i * 0.45) * 3.6,
              DOOR_Z,
            ]}
            dir={[(i % 2 ? -1 : 1) * 0.4, 0.2, 0.6]}
            count={40}
            speed={4}
            seed={`dc-${i}`}
          />
        ))}
      </Stage>
    </Grade>
  );
};

/** 92,2–94,2 s — "Eu passei, ele não." Do lado seguro, rente ao chão. */
export const PassedShot: React.FC<ShotProps> = ({ start }) => {
  const { T } = useShotTime(start);
  const sl = ramp(T, 92.25, E.slide + 0.35);
  const nz = keys(
    T,
    [
      [92.2, DOOR_Z - 1.6],
      [E.slide, DOOR_Z - 0.4],
      [E.slide + 0.5, DOOR_Z + 1.6],
      [94.2, DOOR_Z + 2.0],
    ],
    (x) => x,
  );
  // Daruoxx chega tarde: para atrás da linha da comporta e estica o braço
  // para a fresta, sem passar por baixo dela (a folha desce à frente da mão)
  const dz = keys(T, [
    [92.2, DOOR_Z - 4.4],
    [93.05, DOOR_Z - 1.9],
    [93.4, DOOR_Z - 1.3],
  ]);
  const reach = ramp(T, 92.95, 93.35);
  const dPose = mixPose(run((T - 92) * 1.45), reaching(T), reach);
  // braço estendido em direção à fresta
  dPose.spineX += reach * 0.3;
  dPose.bob -= reach * 0.22;
  dPose.rShX += reach * 0.6;
  dPose.lShX += reach * 0.2;
  const closed = doorClosed(T);
  const slam = pulse(T, E.doorShut, 0.3);
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={[0.9, 0.38, DOOR_Z + 3.6]}
          target={keys3(T, [
            [92.2, [-0.45, 0.55, DOOR_Z]],
            [92.95, [-0.45, 0.4, DOOR_Z + 1.4]],
            [93.35, [0.05, 0.35, DOOR_Z - 0.4]],
          ])}
          fov={STAGE.lens.wide}
          time={T}
          handheld={1.4}
          shake={slam * 0.9 + sl * 0.1}
        />
        <Corridor
          time={T}
          z0={8}
          bays={14}
          alarm={1}
          badness={0.2}
          litBays={[3, 4, 5]}
        />
        <BlastDoor time={T} z={DOOR_Z} closed={closed} />
        <Human
          outfit="narrator"
          pose={slide(sl)}
          position={[-0.5, 0, nz]}
          rotationY={0}
          expression={{ fear: 1, mouth: 0.5 }}
        />
        <Human
          outfit="daruoxx"
          pose={dPose}
          position={[0.1, 0, dz]}
          rotationY={0}
          expression={{ fear: 1, mouth: 0.8 }}
        />
        <CorridorCreature
          T={T}
          z={
            keys(
              T,
              [
                [92.2, -19],
                [94.2, -15.8],
              ],
              (x) => x,
            ) - 3.6
          }
          headLift={0.2}
          jaw={0.35}
        />
        <Dust
          time={T}
          center={[0, 0.6, DOOR_Z + 0.8]}
          size={[5, 1.2, 1.5]}
          count={120}
          opacity={slam * 0.9}
          rise={0.6}
          seed="slam"
        />
        <pointLight
          position={[0, 1.2, DOOR_Z + 1.5]}
          color={C.emergency}
          intensity={8}
          distance={5}
        />
      </Stage>
      <Flash amount={slam * 0.15} />
    </Grade>
  );
};

/** 94,2–100,3 s — "A última coisa que eu ouvi foi o grito de Daruoxx, seguido pelo impacto…" */
export const BehindDoorShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const dent =
    ramp(T, E.impact1, E.impact1 + 0.08) * 0.28 +
    ramp(T, E.impact2, E.impact2 + 0.06) * 0.5;
  const hit = pulse(T, E.impact1, 0.3) * 0.6 + pulse(T, E.impact2, 0.35);
  const pose = sitAgainstWall(T, 1);
  pose.headX += -hit * 0.35;
  pose.spineX += hit * 0.15;
  const dead = T >= E.impact2;
  return (
    <Grade>
      <Stage {...ENV.corridorAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [1.05, 1.05, DOOR_Z + 3.6]],
            [5.6, [0.6, 0.92, DOOR_Z + 1.75]],
          ])}
          target={[0.25, 0.85, DOOR_Z + 0.45]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1}
          shake={hit}
        />
        <Corridor
          time={T}
          z0={8}
          bays={6}
          alarm={dead ? 0.35 : 1}
          badness={0.25 + hit}
          litBays={[2, 3]}
          bursts={[{ bay: 3, at: E.impact2 }]}
          power={dead ? 0.1 : 1}
        />
        <BlastDoor time={T} z={DOOR_Z} closed={1} dent={dent} dentDir={1} />
        <Human
          outfit="narrator"
          pose={pose}
          position={[0.3, 0, DOOR_Z + 0.62]}
          rotationY={0}
          expression={{
            fear: 1,
            mouth: 0.35 + 0.25 * Math.abs(Math.sin(T * 4)),
          }}
        />
        <Dust
          time={T}
          center={[0, 3.2, DOOR_Z + 0.8]}
          size={[5, 3, 1.5]}
          count={160}
          opacity={Math.min(1, hit * 1.2)}
          rise={-1.2}
          seed="impact-dust"
        />
        <pointLight
          position={[0.8, 2.4, DOOR_Z + 1.8]}
          color={C.emergency}
          intensity={6 * (0.6 + 0.4 * Math.sin(T * 5.6))}
          distance={5}
        />
      </Stage>
      <Flash amount={pulse(T, E.impact2, 0.08) * 0.5} />
      <Fade amount={ramp(T, E.impact2 + 0.05, 100.25)} />
    </Grade>
  );
};

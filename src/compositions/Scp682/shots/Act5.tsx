import * as THREE from "three";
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
  aiming,
  seatedTyping,
  walk,
  type Pose,
} from "../../../cinematic/people/poses";
import {
  Chamber,
  SecurityOffice,
  type MonitorMode,
} from "../../../cinematic/sets/Chamber";
import { BlastDoor, Corridor } from "../../../cinematic/sets/Corridor";
import {
  Beam,
  Bubbles,
  Dust,
  Glow,
  Smoke,
  Spot,
} from "../../../cinematic/fx/Fx";
import { CctvLook, Fade, Flash } from "../../../cinematic/post/Overlays";
import {
  BLAST_DOOR_Z,
  E,
  ENV,
  Grade,
  TANK,
  acidLevel,
  toWorld,
  type ShotProps,
} from "./common";

const C = CINEMATIC.colors;
const CH = STAGE.chamber;
const OF = STAGE.securityOffice;

const tw = (p: Vec3) => toWorld(p, TANK.pos, TANK.rotY);

/** Guarda avançando com a arma em posição (pernas da caminhada, braços da mira). */
const patrol = (T: number, phase: number): Pose => {
  const a = aiming(T, 0);
  const w = walk(phase);
  return {
    ...a,
    bob: w.bob,
    pelvisY: w.pelvisY,
    lHipX: w.lHipX,
    rHipX: w.rHipX,
    lKneeX: w.lKneeX,
    rKneeX: w.rKneeX,
    lAnkleX: w.lAnkleX,
    rAnkleX: w.rAnkleX,
  };
};

/** SCP-682 caído no fundo do tanque depois da contenção (armadura já formada). */
const ContainedCreature: React.FC<{
  T: number;
  eyeGlow: number;
  wounds?: number;
  headYaw?: number;
  eyeLight?: boolean;
}> = ({ T, eyeGlow, wounds = 0, headYaw = 0, eyeLight }) => (
  <Scp682
    time={T}
    crouch={1}
    plates={1}
    wounds={wounds}
    wet
    eyeGlow={eyeGlow}
    headYaw={headYaw}
    tailSwing={0.06}
    position={TANK.pos}
    rotationY={TANK.rotY}
    eyeLight={eyeLight}
  />
);

// colunas da equipe com ≥ 0,5 m de folga dos consoles arremessados
const TEAM: Vec3[] = [
  [-1.0, 0, 11.3],
  [0.5, 0, 11.9],
  [1.9, 0, 11.1],
];

/** 100,3–104,2 s — "Quando a equipe de resposta chegou, a contenção estava destruída." */
export const DestroyedShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const lamps = T >= E.flashlights;
  return (
    <Grade>
      <Stage {...ENV.chamber}>
        <CameraRig
          position={keys3(t, [
            [0, [3.9, 2.7, 12.5]],
            [3.9, [3.0, 2.2, 11.2]],
          ])}
          target={keys3(t, [
            [0, [-0.8, 1.2, 3]],
            [3.9, [-0.3, 0.9, 1.5]],
          ])}
          fov={STAGE.lens.wide}
          time={T}
          handheld={1.3}
        />
        <Chamber
          time={T}
          acid={CH.acidLow}
          destroyed={1}
          power={0.12}
          glassBreakAt={E.glassBreak}
        />
        <ContainedCreature T={T} eyeGlow={0.3} wounds={0.7} />
        {TEAM.map((p, i) => {
          const yaw = (i - 1) * 0.12;
          const z = p[2] - t * 0.85;
          return (
            <group key={i}>
              <Human
                outfit="guard"
                pose={patrol(T + i, (T - start) * 0.8 + i * 0.31)}
                position={[p[0], 0, z]}
                rotationY={Math.PI + yaw}
                headlamp={lamps}
              />
              {lamps ? (
                <group position={[p[0], 1.74, z - 0.14]} rotation={[0, yaw, 0]}>
                  <Beam
                    position={[0, 0, 0]}
                    rotation={[Math.PI / 2 - 0.12, 0, 0]}
                    length={9}
                    radius={1.3}
                    color={C.flashlight}
                    opacity={0.07}
                  />
                </group>
              ) : null}
            </group>
          );
        })}
        <Smoke
          time={T}
          center={[0, 2.2, 5]}
          spread={[12, 3, 8]}
          count={16}
          color={C.smoke}
          opacity={0.3}
          scale={4}
          rise={0.15}
          seed="aftermath"
        />
        <Dust
          time={T}
          center={[0, 2.5, 7]}
          size={[10, 5, 8]}
          count={260}
          opacity={0.5}
          seed="aftermath-dust"
        />
      </Stage>
      <Fade amount={1 - ramp(T, start, start + 0.6)} />
    </Grade>
  );
};

/** 104,2–108,5 s — "O SCP-682 tinha sido neutralizado temporariamente…" O ácido volta a subir. */
export const NeutralizedShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const acid = acidLevel(T, CH.acidFull, CH.acidLow);
  const inlet: Vec3 = [-CH.tank.width / 2 + 0.9, 0, -CH.tank.depth / 2 + 0.9];
  const flow = ramp(T, E.refill[0], E.refill[0] + 0.4);
  return (
    <Grade>
      <Stage {...ENV.chamber}>
        <CameraRig
          position={keys3(t, [
            [0, tw([-2.7, 2.5, 4.9])],
            [4.3, tw([-2.1, 2.15, 4.35])],
          ])}
          target={tw([-0.3, 1.0, 3.5])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.5}
        />
        <Chamber
          time={T}
          acid={acid}
          agitation={0.35 * flow}
          destroyed={1}
          power={0.2}
          glassBreakAt={E.glassBreak}
        />
        <ContainedCreature
          T={T}
          eyeGlow={keys(T, [
            [104.2, 0.9],
            [107.6, 0.12],
          ])}
          wounds={0.6}
          eyeLight
        />
        {/* jato de ácido entrando no tanque */}
        <mesh
          position={[inlet[0], (CH.tank.height + acid) / 2 + 0.6, inlet[2]]}
          scale={[flow, 1, flow]}
        >
          <cylinderGeometry
            args={[0.22, 0.32, CH.tank.height - acid + 1.2, 8, 1, true]}
          />
          <meshBasicMaterial
            color={C.acid}
            transparent
            opacity={0.55}
            toneMapped={false}
          />
        </mesh>
        <Smoke
          time={T}
          center={[inlet[0], acid + 0.4, inlet[2]]}
          spread={[2, 0.5, 2]}
          count={8}
          color={C.acidSmoke}
          opacity={0.3 * flow}
          scale={2}
          rise={0.6}
          seed="inlet"
        />
        <Bubbles
          time={T}
          center={[inlet[0] + 1, acid / 2, inlet[2] + 1]}
          size={[3, acid, 3]}
          surface={acid}
          count={60}
          intensity={flow}
        />
        <pointLight
          position={[inlet[0], acid + 0.5, inlet[2]]}
          color={C.acid}
          intensity={12 * flow}
          distance={8}
        />
      </Stage>
    </Grade>
  );
};

/** Óculos de Daruoxx no chão. */
const Glasses: React.FC<{ position: Vec3; rotationY: number }> = ({
  position,
  rotationY,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[-1, 1].map((side) => (
      <group key={side}>
        <mesh
          position={[side * 0.034, 0.008, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.026, 0.0035, 4, 10]} />
          <meshStandardMaterial
            color={C.metalDark}
            roughness={0.4}
            metalness={0.7}
          />
        </mesh>
        <mesh
          position={[side * 0.034, 0.008, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.025, 10]} />
          <meshStandardMaterial
            color={C.glass}
            transparent
            opacity={0.35}
            roughness={0.05}
            metalness={0.9}
          />
        </mesh>
        <mesh
          position={[side * 0.08, 0.008, -0.05]}
          rotation={[0, side * 0.25, 0]}
        >
          <boxGeometry args={[0.004, 0.004, 0.1]} />
          <meshStandardMaterial color={C.metalDark} metalness={0.7} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.012, 0]}>
      <boxGeometry args={[0.02, 0.004, 0.004]} />
      <meshStandardMaterial color={C.metalDark} metalness={0.7} />
    </mesh>
  </group>
);

/** 108,5–111,1 s — "…mas Daruoxx nunca foi encontrado." */
export const MissingShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const z = BLAST_DOOR_Z;
  const sweep = keys(t, [
    [0, -1.6],
    [1.6, 0.4],
    [2.6, 0.5],
  ]);
  return (
    <Grade>
      <Stage {...ENV.corridor}>
        <CameraRig
          position={keys3(t, [
            [0, [0.9, 0.62, z - 3.9]],
            [2.6, [0.55, 0.3, z - 2.25]],
          ])}
          target={[0.25, 0.05, z - 1.3]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.9}
        />
        <Corridor
          time={T}
          z0={8}
          bays={8}
          badness={0.6}
          power={0.3}
          litBays={[4]}
          doors={[
            { bay: 4, side: 1, smashAt: E.doorSmash[0] },
            { bay: 5, side: -1, smashAt: E.doorSmash[1] },
          ]}
        />
        <BlastDoor time={T} z={z} closed={1} dent={0.78} dentDir={1} />
        <Glasses position={[0.32, 0, z - 1.3]} rotationY={0.5} />
        {/* crachá */}
        <group position={[-0.25, 0.006, z - 1.05]} rotation={[0, -0.7, 0]}>
          <mesh>
            <boxGeometry args={[0.055, 0.004, 0.085]} />
            <meshStandardMaterial color={C.badge} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.003, -0.025]}>
            <boxGeometry args={[0.056, 0.002, 0.016]} />
            <meshStandardMaterial color={C.stripe} roughness={0.5} />
          </mesh>
        </group>
        {/* pedaço do jaleco e marca de arrasto */}
        <mesh
          position={[-0.6, 0.01, z - 1.6]}
          rotation={[-Math.PI / 2, 0, 0.6]}
        >
          <planeGeometry args={[0.35, 0.22]} />
          <meshStandardMaterial
            color={C.labCoat}
            roughness={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[0.05, 0.004, z - 2.3]}
          rotation={[-Math.PI / 2, 0, 0.12]}
        >
          <planeGeometry args={[0.32, 1.7]} />
          <meshStandardMaterial
            color={C.blood}
            roughness={0.35}
            transparent
            opacity={0.6}
          />
        </mesh>
        {/* lanterna da equipe varrendo o chão */}
        <Spot
          position={[-1.4, 1.6, z - 6]}
          target={[sweep, 0, z - 1.4]}
          color={C.flashlight}
          intensity={CINEMATIC.light.flashlight * 6}
          distance={14}
          angle={0.2}
          penumbra={0.5}
        />
        <Dust
          time={T}
          center={[0, 1.2, z - 2.5]}
          size={[4, 2.4, 4]}
          count={140}
          opacity={0.45}
          seed="missing"
        />
      </Stage>
    </Grade>
  );
};

/** Telas da sala de segurança enquanto o narrador revê as gravações. */
const reviewScreens = (T: number): MonitorMode[] => {
  const scrubbing =
    T > E.scrub[0] && T < E.scrub[1] && Math.floor(T * 14) % 3 === 0;
  return [
    "cctv",
    "static",
    "graph",
    "cctv",
    scrubbing ? "static" : "cctv",
    "cctv",
    "bars",
    "cctv",
    "off",
  ];
};

const SCREEN_Z = -OF.depth / 2 + 0.12;
const CENTER_SCREEN: Vec3 = [0, 1.63, SCREEN_Z];

/** 111,1–117,1 s — "No relatório oficial… mas eu vi as câmeras." */
export const ReviewShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const push = 115.7 - start;
  const pose = seatedTyping(T, "desk");
  pose.headX += ramp(T, 113.2, 114.2) * 0.12;
  return (
    <Grade>
      <Stage {...ENV.office}>
        <CameraRig
          position={keys3(t, [
            [0, [0.78, 1.5, 1.3]],
            [push, [0.5, 1.5, 0.55]],
            [6.0, [0.04, 1.63, -1.62]],
          ])}
          target={CENTER_SCREEN}
          fov={keys(t, [
            [0, STAGE.lens.normal],
            [push, STAGE.lens.normal],
            [6.0, STAGE.lens.tele],
          ])}
          time={T}
          handheld={0.5}
        />
        <SecurityOffice
          time={T}
          screens={reviewScreens(T)}
          lamp={0.35}
          chairZ={OF.operatorZ - 0.05}
        />
        <Human
          outfit="narrator"
          pose={pose}
          position={[0, 0, OF.operatorZ]}
          rotationY={Math.PI}
          expression={{ fear: 0.55 }}
        />
        <pointLight
          position={[0, 1.8, -1.6]}
          color={C.monitor}
          intensity={3}
          distance={3.5}
        />
        <pointLight
          position={[1.3, 1.7, 0.3]}
          color={C.fluorescentWarm}
          intensity={1.6}
          distance={3}
        />
      </Stage>
    </Grade>
  );
};

// ------------------------------------------------------------ gravação da câmera de segurança

const CCTV_CAM: Vec3 = [-6.5, 7.6, 11.5];
// cauda longe da parede do fundo (z −4) e cabeça virada sem tocar o vidro (z 4)
const CCTV_POS: Vec3 = [0.6, 0, 2.5];

/** Estado do SCP-682 na gravação: encara a câmera em E.headTurn e sorri em E.grin. */
const recorded = (T: number) => {
  const look = ramp(T, E.headTurn, E.headTurn + 0.9);
  const smile = ramp(T, E.grin, E.grin + 0.45);
  return {
    look,
    smile,
    rotY: 0.12 - look * 0.35 + Math.sin(T * 0.5) * 0.03,
    headYaw: Math.sin(T * 0.7) * 0.1 * (1 - look) - look * 1.0,
    headPitch: -look * 0.55,
    headLift: 0.35 + look * 0.3,
  };
};

const recordedHead = (T: number): Vec3 => {
  const s = recorded(T);
  const x = Math.sin(s.headYaw) * 0.7 + Math.sin(s.headYaw * 0.6) * 0.6;
  return toWorld([x, 1.75 + s.headLift * 0.9, 3.4], CCTV_POS, s.rotY);
};

const RecordedCreature: React.FC<{ T: number }> = ({ T }) => {
  const s = recorded(T);
  return (
    <Scp682
      time={T}
      crouch={0.35}
      plates={1}
      wounds={0.25}
      wet
      eyeGlow={1.3 + s.smile * 0.5}
      eyeLight
      headYaw={s.headYaw}
      headPitch={s.headPitch}
      headLift={s.headLift}
      jaw={0.06}
      smile={s.smile}
      tailSwing={0.3}
      position={CCTV_POS}
      rotationY={s.rotY}
    />
  );
};

const RecordedRoom: React.FC<{ T: number }> = ({ T }) => (
  <>
    <Chamber
      time={T}
      acid={CH.acidLow}
      alarm={1}
      destroyed={1}
      power={0.3}
      glassBreakAt={E.glassBreak}
    />
    <RecordedCreature T={T} />
    <Smoke
      time={T}
      center={[0, 2, 4]}
      spread={[12, 3, 8]}
      count={12}
      color={C.smoke}
      opacity={0.22}
      scale={4}
      seed="cctv-smoke"
    />
  </>
);

/** 117,1–123,3 s — "Antes de ser contido, o SCP-682 olhou diretamente para elas e sorriu." */
export const CctvShot: React.FC<ShotProps> = ({ start }) => {
  const { T } = useShotTime(start);
  const head = recordedHead(T);
  const tgt = keys3(T, [
    [start, [0.6, 1.2, 4.2]],
    [E.headTurn, [0.9, 1.6, 5.0]],
    [E.grin, head],
  ]);
  return (
    <CctvLook
      glitch={pulse(T, E.headTurn, 0.15) * 0.6 + pulse(T, E.stinger, 0.2)}
      noise={0.2}
    >
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={CCTV_CAM}
          target={tgt}
          fov={keys(T, [
            [start, 58],
            [E.headTurn, 44],
            [E.grin, 30],
            [123.3, 22],
          ])}
          time={T}
          handheld={0}
        />
        <RecordedRoom T={T} />
      </Stage>
    </CctvLook>
  );
};

/** 123,3–126,2 s — "Ele sabia que estávamos assistindo…" Ampliação extrema do sorriso. */
export const GrinZoomShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const head = recordedHead(T);
  const dir = [
    CCTV_CAM[0] - head[0],
    CCTV_CAM[1] - head[1],
    CCTV_CAM[2] - head[2],
  ];
  const len = Math.hypot(dir[0], dir[1], dir[2]);
  const d = keys(t, [
    [0, 3.6],
    [2.9, 2.5],
  ]);
  const cam: Vec3 = [
    head[0] + (dir[0] / len) * d,
    head[1] + (dir[1] / len) * d,
    head[2] + (dir[2] / len) * d,
  ];
  return (
    <CctvLook glitch={pulses(T, E.glitches, 0.12) * 1.2} noise={0.26}>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={cam}
          target={[head[0], head[1] - 0.12, head[2]]}
          fov={STAGE.lens.tele}
          time={T}
          handheld={0.3}
          shake={pulses(T, E.glitches, 0.1) * 0.15}
        />
        <RecordedRoom T={T} />
      </Stage>
    </CctvLook>
  );
};

/** 126,2–128,8 s — "…e sabia que um dia ia sair de novo." Hoje: o olho se abre no ácido. */
export const EyeNowShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const eye = 0.08 + ramp(T, E.eyeOpenNow, E.eyeOpenNow + 0.3) * 1.7;
  return (
    <Grade>
      <Stage {...ENV.underwater}>
        <CameraRig
          position={keys3(t, [
            [0, tw([-2.3, 1.6, 5.3])],
            [2.6, tw([-1.75, 1.4, 4.55])],
          ])}
          target={tw([-0.3, 1.15, 3.6])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.5}
          shake={pulse(T, E.eyeOpenNow, 0.3) * 0.3}
        />
        <Chamber time={T} power={0.3} />
        <ContainedCreature T={T} eyeGlow={eye} eyeLight />
        <pointLight
          position={tw([-2.5, 3, 4])}
          color={C.acid}
          intensity={12}
          distance={9}
        />
      </Stage>
    </Grade>
  );
};

/** Ordem em que as telas da sala de segurança se apagam. */
const DIE_ORDER = [[0, 8], [2, 6], [1, 7], [3, 5], [4]];
const BASE_SCREENS: MonitorMode[] = [
  "cctv",
  "static",
  "graph",
  "cctv",
  "cctv",
  "cctv",
  "bars",
  "cctv",
  "static",
];

const dyingScreens = (T: number): MonitorMode[] =>
  BASE_SCREENS.map((mode, i) => {
    const g = DIE_ORDER.findIndex((ids) => ids.includes(i));
    const at = E.monitorsDie[g];
    if (T >= at) return "off";
    if (T >= at - 0.18) return "static";
    return mode;
  });

/** 128,8–134,6 s — Sala de segurança vazia; as telas morrem uma a uma. */
export const EmptyRoomShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const screens = dyingScreens(T);
  const alive = screens.filter((m) => m !== "off").length / screens.length;
  const lastOut = T >= E.monitorsDie[E.monitorsDie.length - 1];
  return (
    <Grade>
      <Stage {...ENV.office}>
        <CameraRig
          position={keys3(t, [
            [0, [0.35, 1.25, 0.1]],
            [5.8, [0.95, 1.65, 2.0]],
          ])}
          target={keys3(t, [
            [0, [0, 1.2, -1.6]],
            [5.8, [0, 1.25, -1.2]],
          ])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.35}
          shake={pulses(T, E.monitorsDie, 0.15) * 0.05}
        />
        <SecurityOffice time={T} screens={screens} lamp={lastOut ? 0 : 0.25} />
        <pointLight
          position={[0, 1.8, -1.6]}
          color={C.monitor}
          intensity={3.5 * alive}
          distance={4}
        />
        <Dust
          time={T}
          center={[0, 1.6, -0.5]}
          size={[4, 2.5, 3.5]}
          count={120}
          opacity={0.3 * alive + 0.05}
          seed="office-dust"
        />
      </Stage>
    </Grade>
  );
};

/** 134,6–141 s — Escuridão do tanque: os olhos encaram a câmera e corte seco para preto. */
export const FinalEyeShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const look = ramp(T, E.finalLook, E.finalLook + 0.35);
  const end = E.finalLook - start;
  return (
    <Grade>
      <Stage
        background={C.void}
        fog={C.void}
        fogNear={0.5}
        fogFar={9}
        exposure={1.1}
      >
        <CameraRig
          position={keys3(t, [
            [0, tw([-4.6, 2.1, 8.6])],
            [end, tw([-2.6, 1.6, 5.6])],
            [end + 0.5, tw([-1.8, 1.4, 4.7])],
          ])}
          target={tw([-0.3, 1.15, 3.6])}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.4}
          shake={pulse(T, E.finalHit, 0.2) * 0.6}
        />
        <Chamber time={T} power={0.02} />
        <ContainedCreature
          T={T}
          eyeGlow={0.35 + look * 2.0}
          headYaw={-look * 0.5}
          eyeLight
        />
        <Glow
          position={tw([-0.3, 1.2, 3.5])}
          color={C.eye}
          size={1.2}
          opacity={0.15 + look * 0.4}
        />
      </Stage>
      <Flash amount={pulse(T, E.finalHit, 0.05) * 0.25} color={C.emergency} />
      <Fade amount={T >= E.blackAt ? 1 : 1 - ramp(t, 0, 0.8) * 0.999} />
    </Grade>
  );
};

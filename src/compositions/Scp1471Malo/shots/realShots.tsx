import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR_LAYOUT } from "../../../config/layout";
import { HORROR_THEME } from "../../../config/theme";
import { Creature } from "../three/Creature";
import { Laptop, OldPhone, Phone3D, Tablet, Watch } from "../three/Devices";
import { Person, POSES, blendPose, type PersonPose } from "../three/Person";
import { clamp01, prog, seeded, smooth, Spot, type V3 } from "../three/primitives";
import { Bedroom, BEDROOM } from "../three/sets/Bedroom";
import { Exterior, EXTERIOR } from "../three/sets/Exterior";
import { Hallway } from "../three/sets/Hallway";
import { Kitchen, KITCHEN } from "../three/sets/Kitchen";
import { LivingRoom, LIVING } from "../three/sets/LivingRoom";
import { Police, POLICE } from "../three/sets/Police";
import { PhotoChrome, ShutterFlash } from "../ui/Overlays";
import { Phone, SCREEN, ViewerScreen } from "../ui/Phone";
import { BlurredScene, Scene3D } from "../ui/Scene3D";
import { line, rel, sfxAt } from "../timing";
import { handheld2D, MovingCamera, type CamKey } from "./common";
import {
  AT_PEEPHOLE,
  ASLEEP,
  FinalPhotoScene,
  FINAL_HAND,
  FINAL_SKULL,
  HallwayScene,
  HookBedroomScene,
  HouseScene,
  KitchenPhotoScene,
  LivingPhotoScene,
  NextPhotoScene,
  StreetScene,
  walkPose,
} from "./photoScenes";

const C = HORROR_THEME.colors;
const P = HORROR_LAYOUT.phone;
const BG = HORROR_LAYOUT.blurredBackground;
const PEEP = HORROR_LAYOUT.peephole;

type ShotProps = { t0: number; dur: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* Fotos em tela cheia -------------------------------------------------- */

const PhotoFrame: React.FC<{
  children: React.ReactNode;
  stamp: string;
  page?: number;
  pages?: number;
  shutterAt?: number;
}> = ({ children, stamp, page, pages, shutterAt }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Scene3D>{children}</Scene3D>
      <PhotoChrome stamp={stamp} page={page} pages={pages} />
      {shutterAt !== undefined ? <ShutterFlash at={shutterAt} frame={frame} /> : null}
    </AbsoluteFill>
  );
};

export const StreetPhotoShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="03/12 18:31" page={0} pages={3} shutterAt={rel(sfxAt("shutter1"), t0)}>
      <StreetScene t={frame / dur} />
    </PhotoFrame>
  );
};

export const HousePhotoShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="03/12 19:12" page={1} pages={3}>
      <HouseScene t={frame / dur} />
    </PhotoFrame>
  );
};

export const HallwayPhotoShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="03/12 19:40" page={2} pages={3}>
      <HallwayScene t={frame / dur} />
    </PhotoFrame>
  );
};

/** "Uma figura alta…": dentro da mesma foto, a câmera sobe até o crânio de perfil. */
export const RevealShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const t = frame / dur;
  return (
    <PhotoFrame stamp="03/12 19:40" page={2} pages={3}>
      <HallwayScene
        t={t}
        headYaw={mix(-0.9, -1.4, smooth(prog(frame, dur * 0.25, dur)))}
        cam={[
          { pos: [0.1, 1.2, -1.3], target: [0.3, 1.45, -3.1], fov: 48 },
          { pos: [0.3, 2.2, -1.75], target: [0.34, 2.24, -3.25], fov: 34 },
        ]}
      />
    </PhotoFrame>
  );
};

export const NextPhotoShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="04/12 03:12">
      <NextPhotoScene t={frame / dur} />
    </PhotoFrame>
  );
};

export const KitchenPhotoShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="04/12 19:40" shutterAt={rel(sfxAt("shutter24"), t0)}>
      <KitchenPhotoScene t={frame / dur} />
    </PhotoFrame>
  );
};

export const LivingPhotoShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  return (
    <PhotoFrame stamp="05/12 19:40" shutterAt={rel(sfxAt("shutter48"), t0)}>
      <LivingPhotoScene t={frame / dur} />
    </PhotoFrame>
  );
};

/* Quarto ---------------------------------------------------------------- */

/** O quarto de verdade, do mesmo canto da foto; ele ergue os olhos para a câmera. */
export const BedroomRealShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const lookAt = rel(line("n01b").start, t0) + 4;
  return (
    <Scene3D>
      <HookBedroomScene
        t={frame / dur}
        lookUp={smooth(prog(frame, lookAt, lookAt + 30))}
        cam={[
          { pos: [-1.88, 2.38, 2.08], target: [0.35, 0.62, -1.45], fov: 47 },
          { pos: [-1.7, 2.3, 1.85], target: [0.3, 0.75, -1.5], fov: 42 },
        ]}
      />
    </Scene3D>
  );
};

/** "Algumas horas depois": a luz da janela passa de dia para noite; o celular acende. */
export const DayToNightShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const buzzAt = rel(sfxAt("buzz1"), t0);
  const lit = prog(frame, buzzAt, buzzAt + 4);
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [-0.35, 1.3, 0.75], target: [1.45, 0.6, -1.85], fov: 56 }}
        to={{ pos: [-0.1, 1.2, 0.35], target: [1.4, 0.58, -1.95], fov: 50 }}
        t={frame / dur}
        shake={0.002}
      />
      <Bedroom frame={frame} dayToNight={smooth(prog(frame, 0, buzzAt - 6))} nightstandPhone={{ lit }} />
    </Scene3D>
  );
};

export const SleepShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [1.15, 1.05, -1.25], target: [0.05, 0.62, -2.0], fov: 50 }}
        to={{ pos: [1.1, 1.0, -1.4], target: [0.05, 0.62, -2.0], fov: 46 }}
        t={frame / dur}
        shake={0.002}
      />
      <Bedroom frame={frame} light="night" nightstandPhone={{ lit: 0 }}>
        <Person pose={{ ...ASLEEP, breath: Math.sin(frame / 14) }} />
      </Bedroom>
    </Scene3D>
  );
};

export const WakeShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const at = rel(sfxAt("buzzWake"), t0);
  const lit = prog(frame, at, at + 4);
  const stir = smooth(prog(frame, at + 3, at + 20));
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [1.0, 1.15, -0.75], target: [1.25, 0.55, -2.05], fov: 52 }}
        to={{ pos: [1.05, 1.05, -1.05], target: [1.3, 0.56, -2.05], fov: 46 }}
        t={frame / dur}
        shake={0.002}
      />
      <Bedroom frame={frame} light="dawn" nightstandPhone={{ lit }}>
        <Person pose={blendPose(ASLEEP, { ...ASLEEP, headYaw: 0.5, headPitch: 0.05, rArm: [-1.4, 0, 0.2] }, stir)} />
      </Bedroom>
    </Scene3D>
  );
};

/* Time-lapses: 24, 48 e 72 horas -------------------------------------- */

/** Presença "fantasma" do protagonista em lugares diferentes a cada poucos quadros. */
const lapseSlot = (frame: number, slots: number, hold = 5, seed = 1) => {
  const i = Math.floor(frame / hold);
  const r = seeded(seed * 1000 + i)();
  return Math.floor(r * (slots + 1)) - 1; // -1 = ninguém
};

/** Relógio acelerado: começa e termina devagar, borrado no meio. */
const lapseClock = (frame: number, dur: number, from: number, hours: number) => {
  const k = smooth(clamp01(frame / dur));
  const speed = Math.sin(Math.PI * clamp01(frame / dur));
  return { hours: from + hours * k, blur: speed };
};

export const KitchenLapseShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const clk = lapseClock(frame, dur, 19.67, 24);
  const slot = frame < dur * 0.82 ? lapseSlot(frame, 3, 5, 24) : -1;
  const spots: PersonPose[] = [
    { ...POSES.holdPhone, pos: KITCHEN.counterSpot, yaw: Math.PI },
    { ...POSES.sit, pos: [-0.55, 0, 1.3], yaw: Math.PI, spinePitch: 0.2 },
    { ...POSES.stand, pos: [0.9, 0, 0.4], yaw: -2.2 },
  ];
  // A figura surge no vão escuro quando a noite volta.
  const creature = frame > dur * 0.7 && (frame > dur * 0.85 || frame % 4 < 2);
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [1.55, 1.7, 1.85], target: [-1.9, 1.35, -1.2], fov: 60 }}
        to={{ pos: [1.45, 1.68, 1.65], target: [-1.95, 1.38, -1.25], fov: 56 }}
        t={frame / dur}
        shake={0.0015}
      />
      <Kitchen frame={frame} light="lapse" clockHours={clk.hours} clockBlur={clk.blur}>
        {slot >= 0 ? <Person pose={spots[slot]} /> : null}
        {creature ? (
          <Creature pose={{ pos: KITCHEN.darkDoorway, yaw: 0.25, frame, lean: 0.3, headPitch: 0.15, headTilt: -0.1 }} />
        ) : null}
      </Kitchen>
    </Scene3D>
  );
};

export const LivingLapseShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const clk = lapseClock(frame, dur, 19.67, 24);
  const slot = frame < dur * 0.8 ? lapseSlot(frame, 2, 5, 48) : 0;
  const spots: PersonPose[] = [
    { ...POSES.sit, pos: [0.4, 0, 1.25], yaw: Math.PI, headPitch: 0.05 },
    { ...POSES.sit, ...POSES.holdPhone, pelvisY: 0.5, lLeg: POSES.sit.lLeg, rLeg: POSES.sit.rLeg, lKnee: POSES.sit.lKnee, rKnee: POSES.sit.rKnee, pos: [-0.3, 0, 1.25], yaw: Math.PI },
  ];
  const creature = frame > dur * 0.6 && (frame > dur * 0.8 || frame % 4 < 2);
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [1.7, 1.75, 2.55], target: [-1.22, 1.15, -0.17], fov: 56 }}
        to={{ pos: [1.55, 1.7, 2.35], target: [-1.3, 1.2, -0.2], fov: 52 }}
        t={frame / dur}
        shake={0.0015}
      />
      <LivingRoom frame={frame} light="lapse" clockHours={clk.hours} clockBlur={clk.blur}>
        {slot >= 0 ? <Person pose={spots[slot]} /> : null}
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
    </Scene3D>
  );
};

const CORNER_CREATURE = { pos: LIVING.darkCorner, yaw: -0.55, lean: 0.22, headPitch: 0.18, headTilt: 0.12, headYaw: -0.15 };

/** 72 h: o tempo corre; a figura deixa a poltrona e passa a ficar de pé no canto. */
export const Lapse72Shot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const clk = lapseClock(frame, dur, 19.67, 24);
  const slot = lapseSlot(frame, 2, 4, 72);
  const holdPose = { ...POSES.sit, ...POSES.holdPhone, pelvisY: 0.5, lLeg: POSES.sit.lLeg, rLeg: POSES.sit.rLeg, lKnee: POSES.sit.lKnee, rKnee: POSES.sit.rKnee };
  const spots: PersonPose[] = [
    { ...holdPose, pos: [0.4, 0, 1.25], yaw: Math.PI },
    { ...holdPose, pos: [-0.25, 0, 1.25], yaw: Math.PI, spinePitch: 0.25 },
  ];
  const phase = frame / dur;
  const strobe = frame % 4 < 2;
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [-0.9, 1.95, 2.5], target: [1.67, 0.95, -0.56], fov: 60 }}
        to={{ pos: [-0.8, 1.85, 2.3], target: [1.7, 1.0, -0.65], fov: 55 }}
        t={phase}
        shake={0.0015}
      />
      <LivingRoom frame={frame} light="lapse" clockHours={clk.hours} clockBlur={clk.blur}>
        {slot >= 0 ? <Person pose={spots[slot]} phone={{ lit: 1 }} /> : <Person pose={spots[0]} phone={{ lit: 1 }} />}
        {phase > 0.15 && phase < 0.5 && strobe ? (
          <Creature pose={{ ...CORNER_CREATURE, pos: [1.25, 0, -2.25], yaw: -0.2, frame }} />
        ) : null}
        {phase > 0.55 && (phase > 0.8 || strobe) ? <Creature pose={{ ...CORNER_CREATURE, frame }} /> : null}
      </LivingRoom>
    </Scene3D>
  );
};

/** "…mesmo quando não olhava para o celular": ele baixa o aparelho; ela está no canto. */
export const PresenceShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const lowerAt = rel(line("n07d").start, t0) + 55;
  const lower = smooth(prog(frame, lowerAt, lowerAt + 30));
  const sitPhone: PersonPose = {
    ...POSES.sit,
    ...POSES.holdPhone,
    pelvisY: 0.5,
    lLeg: POSES.sit.lLeg,
    rLeg: POSES.sit.rLeg,
    lKnee: POSES.sit.lKnee,
    rKnee: POSES.sit.rKnee,
    pos: [0.4, 0, 1.25],
    yaw: Math.PI,
  };
  const lowered: PersonPose = { ...sitPhone, ...POSES.sit, pos: sitPhone.pos, yaw: Math.PI, headPitch: -0.05, headYaw: -0.35, spinePitch: 0.05 };
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [0.85, 1.42, 2.25], target: [1.0, 1.1, -1.5], fov: 50 }}
        to={{ pos: [0.78, 1.4, 2.05], target: [1.45, 1.35, -1.7], fov: 44 }}
        t={frame / dur}
        shake={0.0025}
      />
      <LivingRoom frame={frame} clockHours={19.9}>
        <Person pose={blendPose(sitPhone, lowered, lower)} phone={{ lit: 1 - lower * 0.6 }} />
        <Creature pose={{ ...CORNER_CREATURE, frame }} />
        <Spot p={[1.2, 2.45, -0.6]} target={[2.0, 1.9, -1.9]} color={C.tvGlow} intensity={6} angle={0.4} penumbra={1} decay={2} distance={4} />
      </LivingRoom>
    </Scene3D>
  );
};

/* Delegacia -------------------------------------------------------------- */

const SHOW_PHONE: PersonPose = {
  pos: POLICE.visitor,
  yaw: Math.PI,
  spinePitch: 0.22,
  headPitch: 0.1,
  rArm: [-1.35, 0.15, 0.05],
  rElbow: 0.35,
  lArm: [-0.6, -0.2, -0.2],
  lElbow: 1.1,
};

const SLUMPED: PersonPose = {
  pos: POLICE.visitor,
  yaw: Math.PI,
  spinePitch: 0.3,
  headPitch: 0.45,
  rArm: [-0.2, 0, 0.05],
  rElbow: 0.4,
  lArm: [-0.1, 0, -0.05],
  lElbow: 0.2,
};

const OFFICER_STAND: PersonPose = {
  ...POSES.stand,
  pos: POLICE.standingOfficer,
  yaw: -0.6,
  lArm: [-0.4, -0.9, -0.2],
  rArm: [-0.4, 0.9, 0.2],
  lElbow: 1.6,
  rElbow: 1.6,
};

export const PoliceWideShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const t = frame / dur;
  const enter = smooth(prog(frame, 0, dur * 0.6));
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [-2.65, 1.8, 2.6], target: [0.05, 1.05, -0.45], fov: 52 }}
        to={{ pos: [-2.4, 1.75, 2.3], target: [0.1, 1.1, -0.5], fov: 48 }}
        t={t}
        shake={0.004}
      />
      <Police frame={frame}>
        <Person variant="officerSeated" pose={{ ...POSES.sit, pos: POLICE.seatedOfficer, headPitch: -0.1 * enter }} />
        <Person variant="officerStanding" pose={OFFICER_STAND} />
        <Person
          pose={blendPose(
            { ...walkPose(frame / 4), pos: [POLICE.visitor[0] - 0.35, 0, POLICE.visitor[2] + 0.7], yaw: Math.PI - 0.3 },
            SHOW_PHONE,
            enter,
          )}
          phone={{ lit: 1 }}
        />
      </Police>
    </Scene3D>
  );
};

/** Eles balançam a cabeça; ele murcha. */
export const PoliceDismissShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sayAt = rel(line("n08d").start, t0);
  const shake = Math.sin(((frame - sayAt) / fps) * 7) * 0.22 * prog(frame, sayAt, sayAt + 6) * (1 - prog(frame, sayAt + 30, sayAt + 40));
  const slump = smooth(prog(frame, sayAt + 18, sayAt + 50));
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [-0.95, 1.6, 1.95], target: [0.5, 1.15, -1.0], fov: 50 }}
        to={{ pos: [-0.85, 1.58, 1.75], target: [0.5, 1.15, -1.0], fov: 47 }}
        t={frame / dur}
        shake={0.002}
      />
      <Police frame={frame}>
        <Person variant="officerSeated" pose={{ ...POSES.sit, pos: POLICE.seatedOfficer, headYaw: shake * 0.6, spinePitch: -0.1 }} />
        <Person variant="officerStanding" pose={{ ...OFFICER_STAND, headYaw: shake, yaw: -0.45 }} />
        <Person pose={blendPose(SHOW_PHONE, SLUMPED, slump)} phone={{ lit: 1 - slump * 0.7 }} />
      </Police>
    </Scene3D>
  );
};

/* Escondendo os aparelhos ------------------------------------------------ */

const DROP_IDS = ["drop1", "drop2", "drop3", "drop4"] as const;

export const DrawerShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const drops = DROP_IDS.map((id) => rel(sfxAt(id), t0));
  const closeAt = rel(sfxAt("drawer"), t0);
  const open = 1 - smooth(prog(frame, closeAt - 12, closeAt));
  const landed = drops.filter((d) => frame >= d).length;
  const drawerZ = BEDROOM.dresserDrawer[2] - open * 0.38;
  // Aparelho em queda (6 quadros antes de cada deixa), relativo à gaveta.
  const falling = drops.findIndex((d) => frame >= d - 6 && frame < d);
  const fallK = falling >= 0 ? (frame - (drops[falling] - 6)) / 6 : 0;
  const fallY = 0.4 * (1 - fallK * fallK);
  const devicePos: V3[] = [
    [-0.25, -0.105, 0.02],
    [0.12, -0.1, -0.05],
    [0.3, -0.1, 0.06],
    [-0.02, -0.1, 0.1],
  ];
  const fp = falling >= 0 ? devicePos[falling] : null;
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [0.5, 1.5, 1.15], target: [1.2, 0.66, 1.82], fov: 48 }}
        to={{ pos: [0.6, 1.42, 1.28], target: [1.2, 0.68, 1.84], fov: 44 }}
        t={frame / dur}
        shake={0.002}
      />
      <Bedroom frame={frame} light="night" drawerOpen={open} devicesInDrawer={landed}>
        {fp ? (
          <group position={[BEDROOM.dresserDrawer[0], BEDROOM.dresserDrawer[1] + fallY, drawerZ]}>
            {falling === 0 ? <Tablet p={fp} r={[0.3 * (1 - fallK), 0.2, 0]} /> : null}
            {falling === 1 ? <OldPhone p={fp} r={[0.4 * (1 - fallK), -0.4, 0]} /> : null}
            {falling === 2 ? <Phone3D p={fp} r={[0.5 * (1 - fallK), 0.6, 0]} screen="home" lit={0} /> : null}
            {falling === 3 ? <Watch p={fp} r={[0, 1.1, 0.4 * (1 - fallK)]} /> : null}
          </group>
        ) : null}
        <Laptop p={[1.85, 0.765, 1.35]} r={[0, -0.3, 0]} />
        <Spot p={[0.75, 1.95, 1.25]} target={[1.2, 0.68, 1.8]} color={C.lampWarm} intensity={16} angle={0.5} penumbra={0.8} decay={2} distance={4} shadow />
      </Bedroom>
    </Scene3D>
  );
};

/* Alívio, batidas e o olho mágico --------------------------------------- */

const BED_EDGE: PersonPose = {
  ...POSES.sit,
  pos: [-0.55, 0.02, -0.95],
  yaw: -Math.PI / 2,
  spinePitch: 0.45,
  headPitch: 0.35,
  lArm: [-0.75, 0, 0.1],
  rArm: [-0.75, 0, -0.1],
  lElbow: 1.0,
  rElbow: 1.0,
};

export const ReliefShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const turnAt = rel(line("n10").start, t0);
  const up = smooth(prog(frame, turnAt - 4, turnAt + 16));
  const turn = smooth(prog(frame, turnAt + 10, turnAt + 34));
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [1.0, 1.45, -2.15], target: [-1.0, 0.95, -0.35], fov: 52 }}
        to={{ pos: [0.85, 1.4, -1.95], target: [-1.1, 1.0, -0.25], fov: 48 }}
        t={frame / dur}
        shake={0.002}
      />
      <Bedroom frame={frame} light="night" nightstandPhone={null}>
        <Spot p={[-2.0, 2.0, 1.2]} target={[-0.55, 1.0, -0.95]} color={C.moonDim} intensity={10} angle={0.5} penumbra={0.9} decay={2} distance={5} />
        <Person
          pose={{
            ...BED_EDGE,
            breath: Math.sin(frame / 12),
            spinePitch: mix(0.45, 0.15, up),
            headPitch: mix(0.35, -0.05, up),
            headYaw: 0.8 * turn,
            spineYaw: 0.15 * turn,
          }}
        />
      </Bedroom>
    </Scene3D>
  );
};

const knockShake = (frame: number, knocks: number[]) =>
  knocks.reduce((acc, k) => {
    const d = frame - k;
    if (d < 0 || d > 6) return acc;
    return acc + Math.sin(d * 2.4) * 0.004 * (1 - d / 6);
  }, 0);

export const KnockShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const knocks = ["knock1", "knock2", "knock3"].map((id) => rel(sfxAt(id), t0));
  // Sombra de "alguém" corta a luz por baixo da porta durante as batidas.
  const shadow = prog(frame, knocks[0] - 8, knocks[0]) * (1 - prog(frame, knocks[2] + 6, knocks[2] + 14));
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [0.15, 1.4, -2.6], target: [0.0, 1.1, 0], fov: 50 }}
        to={{ pos: [0.12, 1.4, -2.1], target: [0.0, 1.15, 0], fov: 46 }}
        t={frame / dur}
        shake={0.002}
      />
      <Hallway frame={frame} doorShake={knockShake(frame, knocks)} porchLeak={1 - 0.55 * shadow} tv={1} />
    </Scene3D>
  );
};

export const ApproachShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step0 = rel(sfxAt("step1"), t0);
  const stepLen = (sfxAt("step2") - sfxAt("step1")) * fps;
  const walkEnd = rel(sfxAt("step3"), t0) + stepLen * 0.6;
  const k = clamp01((frame - step0 + stepLen * 0.5) / (walkEnd - step0 + stepLen * 0.5));
  const z = mix(-2.35, AT_PEEPHOLE.pos?.[2] ?? -0.45, 1 - (1 - k) * (1 - k));
  const phase = (Math.PI * (frame - step0)) / stepLen;
  const lean = smooth(prog(frame, walkEnd - 4, dur));
  const walking: PersonPose = { ...walkPose(phase * (1 - lean)), pos: [0.02, 0, z], spinePitch: 0.12 };
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [-0.25, 1.45, -3.9], target: [0.05, 1.35, 0], fov: 46 }}
        to={{ pos: [-0.2, 1.5, -2.6], target: [0.05, 1.45, 0], fov: 42 }}
        t={frame / dur}
        shake={0.003}
      />
      <Hallway frame={frame} porchLeak={0.6} tv={0.5}>
        <Person pose={blendPose(walking, AT_PEEPHOLE, lean)} />
      </Hallway>
    </Scene3D>
  );
};

/** Visão pelo olho mágico: lente circular grande-angular, varanda vazia. */
export const PeepholeShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const downFrom = rel(line("n12a").start, t0);
  const down = smooth(prog(frame, downFrom, downFrom + 50));
  const eye: V3 = [EXTERIOR.peepholeEye[0] + 0.06, 1.73, EXTERIOR.peepholeEye[2]];
  const ahead: V3 = [-4.0, 1.35, 0.15];
  const floor: V3 = [EXTERIOR.doormat[0] + 0.05, 0.2, EXTERIOR.doormat[2]];
  const target: V3 = [mix(ahead[0], floor[0], down), mix(ahead[1], floor[1], down), mix(ahead[2], floor[2], down)];
  const r = PEEP.radius;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(circle at 50% ${PEEP.centerY}px, #000 ${r * 0.78}px, rgba(0,0,0,0.55) ${r * 0.93}px, transparent ${r}px)`,
          maskImage: `radial-gradient(circle at 50% ${PEEP.centerY}px, #000 ${r * 0.78}px, rgba(0,0,0,0.55) ${r * 0.93}px, transparent ${r}px)`,
          transform: `scale(${1.02 + 0.03 * (frame / dur)})`,
        }}
      >
        <Scene3D>
          <MovingCamera from={{ pos: eye, target, fov: 108 }} to={{ pos: eye, target, fov: 108 }} t={0} shake={0.004} near={0.05} />
          <Exterior frame={frame} realLamps={[1, 2]} doormatPhone={0.35} porchLight={1} fog={0.02} />
        </Scene3D>
      </AbsoluteFill>
      {/* anel da lente: borda escura e reflexo frio */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${PEEP.centerY}px, transparent ${r * 0.72}px, rgba(0,0,0,0.65) ${r * 0.97}px, #000 ${r * 1.02}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 38% ${PEEP.centerY - r * 0.45}px, rgba(190,210,255,0.07) 0px, transparent ${r * 0.35}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** O celular no capacho: a tela acende; a câmera desce até a última foto. */
export const DoormatShot: React.FC<ShotProps> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chime = rel(sfxAt("chimeLast"), t0);
  const lit = 0.35 + 0.65 * prog(frame, chime, chime + 5);
  const flatAt = Math.round(dur * 0.48);
  const flat = smooth(prog(frame, flatAt, flatAt + 12));
  const h = handheld2D(frame, fps, 0.5);
  const push = prog(frame, flatAt, dur);
  const ph = EXTERIOR.doormat;
  return (
    <AbsoluteFill>
      <Scene3D>
        <MovingCamera
          from={{ pos: [ph[0] + 0.75, 1.15, ph[2] + 0.55], target: [ph[0], ph[1], ph[2]], fov: 46 }}
          to={{ pos: [ph[0] + 0.12, 0.62, ph[2] + 0.06], target: [ph[0], ph[1], ph[2]], fov: 40 }}
          t={prog(frame, 0, flatAt + 12)}
          shake={0.002}
          near={0.02}
        />
        <Exterior frame={frame} realLamps={[1]} doormatPhone={lit} porchLight={1} fog={0.02} />
      </Scene3D>
      {frame >= flatAt ? (
        <AbsoluteFill style={{ opacity: flat }}>
          <BlurredScene blur={BG.blurPx} width={BG.width} height={BG.height} dim={0.55}>
            <MovingCamera
              from={{ pos: [ph[0] + 0.02, 0.9, ph[2] + 0.01], target: [ph[0], 0, ph[2]], fov: 60 }}
              to={{ pos: [ph[0] + 0.02, 0.9, ph[2] + 0.01], target: [ph[0], 0, ph[2]], fov: 60 }}
              t={0}
              shake={0}
            />
            <Exterior frame={frame} realLamps={[1]} porchLight={1} fog={0.02} />
          </BlurredScene>
          <Phone
            cx={P.centerX + h.x}
            cy={P.centerY + h.y}
            scale={mix(1.0, 1.45, smooth(push))}
            rotZ={-20 + h.r}
            glow={1}
          >
            <ViewerScreen time="03:33" stamp="07/12 03:33">
              <Scene3D width={SCREEN.width} height={SCREEN.height - 320}>
                <FinalPhotoScene cam={FINAL_CAM_TIGHT} t={0} raise={0} />
              </Scene3D>
            </ViewerScreen>
          </Phone>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* A última foto ---------------------------------------------------------- */

export const FINAL_CAM_TIGHT: [CamKey, CamKey] = [
  { pos: [0.2, 1.65, -1.25], target: [0.02, 1.5, 0], fov: 58 },
  { pos: [0.2, 1.65, -1.25], target: [0.02, 1.5, 0], fov: 58 },
];

export const FinalPhotoShot: React.FC<ShotProps> = ({ t0 }) => {
  const frame = useCurrentFrame();
  const backFrom = rel(line("n14a").start, t0);
  const back = prog(frame, backFrom, backFrom + 40);
  const raiseFrom = rel(sfxAt("breathHand"), t0);
  const raise = smooth(prog(frame, raiseFrom, rel(line("n14b").end, t0)));
  const tight = FINAL_CAM_TIGHT[0];
  const drift: CamKey = { ...tight, pos: [0.2, 1.66, -1.4], fov: 56 };
  const wide: CamKey = { pos: [0.05, 1.72, -4.7], target: [0.1, 1.78, -0.8], fov: 56 };
  const widen: CamKey = { ...wide, pos: [0.05, 1.72, -4.5], fov: 54 };
  const inBack = back > 0;
  return (
    <PhotoFrame stamp="07/12 03:33" shutterAt={rel(sfxAt("shutterLast"), t0)}>
      <FinalPhotoScene
        cam={inBack ? [drift, widen] : [tight, drift]}
        t={inBack ? back : prog(frame, 0, backFrom)}
        raise={raise}
      />
    </PhotoFrame>
  );
};

/** "Como se estivesse tentando me dizer adeus": a mão e o crânio, de perto. */
export const HandShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wave = Math.sin((frame / fps) * 2.4) * 0.5 * prog(frame, 10, 30);
  const s = FINAL_SKULL;
  const h = FINAL_HAND;
  // Do crânio até a mão que acena, num deslize lateral lento.
  return (
    <PhotoFrame stamp="07/12 03:33">
      <FinalPhotoScene
        cam={[
          { pos: [s[0] + 0.1, s[1] - 0.15, s[2] - 1.3], target: [s[0], s[1] - 0.03, s[2]], fov: 40 },
          { pos: [(s[0] + h[0]) / 2 + 0.05, 2.0, s[2] - 1.85], target: [(s[0] + h[0]) / 2, 2.22, s[2]], fov: 50 },
        ]}
        t={frame / dur}
        raise={1}
        wave={wave}
      />
    </PhotoFrame>
  );
};

/* Epílogo ----------------------------------------------------------------- */

export const EpilogueDayShot: React.FC<ShotProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const tp: V3 = [KITCHEN.table[0] + 0.05, KITCHEN.table[1] + 0.01, KITCHEN.table[2] + 0.05];
  return (
    <Scene3D>
      <MovingCamera
        from={{ pos: [tp[0] + 0.55, 1.45, tp[2] + 1.05], target: tp, fov: 46 }}
        to={{ pos: [tp[0] + 0.35, 1.25, tp[2] + 0.7], target: tp, fov: 42 }}
        t={frame / dur}
        shake={0.002}
      />
      <Kitchen frame={frame} light="day">
        <Phone3D p={tp} r={[0, -0.25, 0]} screen="homeGap" lit={1} glow={0.4} />
      </Kitchen>
    </Scene3D>
  );
};

import { HORROR } from "../../../config/horrorTheme";
import { BUILD_096, Scp096 } from "../../../horror/characters/Scp096";
import { BUILD_HUMAN, Human, NEUTRAL_FACE } from "../../../horror/characters/Human";
import {
  P096_SIT_HIDE,
  P096_STAND,
  P096_STAND_HIDE,
  PH_SIT_DESK,
  fear,
  idle,
  offsetPose,
  run096,
  sob,
  walkHuman,
} from "../../../horror/characters/poses";
import { ease, lerp, lerp3, ramp, smooth, track, type Vec3 } from "../../../horror/lib/anim";
import { AmbientCold, Beam, Dust, Fluorescent } from "../../../horror/stage/atmosphere";
import { Corridor, MonitorRoom, SteelDoor } from "../../../horror/stage/sets";
import { cam, handheld, impactShake, useShot } from "../../../horror/shot";
import { headWorld, Moving096, Place, ShotFrame, toWorld } from "../../../horror/ShotFrame";
import { B } from "../beats";
import { CellAtmos, SIT_AT, SIT_YAW, SURVIVOR_AT, SURVIVOR_YAW } from "./common";

const C = HORROR.colors;

/** 0:00 "SCP-096…" — corredor, luz falhando, silhueta ao fundo. */
export const S01Silhouette: React.FC = () => {
  const { t, at } = useShot();
  const blackout = t > at(1.2) && t < at(1.5) ? 0 : 1;
  const z096 = t < at(1.5) ? -20 : -13;
  const camera = handheld(cam([0.15, 1.55, -0.3 - t * 0.6], [0, 1.6, -20], 34), t, 0.6);
  return (
    <ShotFrame camera={camera} fog="cold" fade={1 - smooth(t, 0, 0.7)}>
      <AmbientCold k={0.6} />
      <group position={[0, 0, 4]}>
        <Corridor t={t} length={34} lit={[0, 1, 5, 6]} flickerDensity={0.22} lights={blackout} seed={3} shadowLight={6} />
      </group>
      <Place at={[0.1, 0, z096]} yaw={0}>
        <Scp096 pose={sob(idle(P096_STAND_HIDE, t), t, 0.6)} />
      </Place>
      <pointLight position={[0, 2.9, z096 - 1.2]} color={C.fluorescent} intensity={14 * blackout} distance={5} decay={1.5} />
      <Dust t={t} center={[0, 1.6, -6]} size={[3, 3, 12]} count={220} />
    </ShotFrame>
  );
};


/** "…eu vi o rosto dele," — rosto do sobrevivente na luz do monitor. */
export const S02SurvivorEyes: React.FC = () => {
  const { t, d } = useShot();
  const pose = fear(offsetPose(PH_SIT_DESK, { spine: [0.1, 0, 0], neck: [0.05, 0.15, 0] }), t, 0.8);
  const head = headWorld(pose, BUILD_HUMAN, SURVIVOR_AT, SURVIVOR_YAW, 0.12);
  const k = t / d;
  const camera = handheld(
    cam([head[0] + 0.38 - k * 0.08, head[1] + 0.03, head[2] - 0.85 + k * 0.15], [head[0], head[1] - 0.04, head[2]], 32),
    t,
    0.4,
  );
  return (
    <ShotFrame camera={camera} fog="dark">
      <AmbientCold k={0.4} />
      <MonitorRoom t={t} roomLight={0} />
      <pointLight position={[head[0] + 0.3, head[1] - 0.1, head[2] - 0.6]} color={C.monitor} intensity={0.55} distance={2} decay={1.6} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={{ ...NEUTRAL_FACE, eyes: 1.35, brows: 0.9, mouth: 0.4, look: [0.5, -0.3] }} />
      </Place>
    </ShotFrame>
  );
};

/** "…e ele veio atrás de mim." — investida no corredor vermelho, corte seco. */
export const S03Charge: React.FC = () => {
  const { t, at } = useShot();
  const runStart = 0.1;
  const state = (tt: number) => {
    const k = Math.max(0, tt - runStart);
    return { at: [0.2, 0, -34 + k * HORROR.motion.run096Speed * 1.3] as Vec3, yaw: 0, pose: run096(tt) };
  };
  const steps = Array.from({ length: 8 }, (_, i) => runStart + i / (HORROR.motion.run096Freq * 2));
  const camera = impactShake(handheld(cam([-0.4, 0.55, 0], [0.2, 1.5, -12], 42), t, 1.5), t, steps, 0.6);
  const cut = t > at(5.5);
  return (
    <ShotFrame camera={camera} fog="alarm" blurY={1.2} fade={cut ? 1 : 0} red={0.3}>
      <AmbientCold k={0.3} red={1} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={42} lit={[]} lights={0.15} alarm={1} seed={4} />
      </group>
      <Moving096 t={t} state={state} />
      {[-6, -14, -22].map((z) => (
        <pointLight key={z} position={[0.8, 2.6, z]} color={C.emergency} intensity={HORROR.light.emergency * 0.6} distance={10} decay={1.4} />
      ))}
    </ShotFrame>
  );
};

/** "Eu trabalho na Fundação SCP há 11 anos…" — o sobrevivente caminhando. */
export const S04Walk: React.FC = () => {
  const { t } = useShot();
  const z = -9 + t * 0.62;
  const camera = handheld(cam([0.35, 1.5, z + 2.5], [0, 1.42, z - 1], 36), t, 0.8);
  return (
    <ShotFrame camera={camera} fog="cold">
      <AmbientCold k={0.8} />
      <group position={[0, 0, 6]}>
        <Corridor t={t} length={46} lit={[1, 2, 3, 4]} flickerDensity={0.04} seed={5} shadowLight={3} doors={[{ z: -14, side: -1 }, { z: -22, side: 1 }]} />
      </group>
      <pointLight position={[0.6, 1.9, z + 1.6]} color={C.fluorescent} intensity={2.2} distance={4} decay={1.6} />
      <Place at={[0, 0, z]} yaw={0}>
        <Human pose={walkHuman(t)} face={{ ...NEUTRAL_FACE, eyes: 0.85, look: [0, -0.4] }} />
      </Place>
      <Dust t={t} center={[0, 1.5, z]} size={[3, 3, 8]} count={160} />
    </ShotFrame>
  );
};

const DOORS = [
  { z: -4, side: 1 as const, dent: 0.0 },
  { z: -9, side: 1 as const, dent: 0.35, status: C.emergency },
  { z: -14, side: 1 as const, dent: 0.0 },
  { z: -19, side: 1 as const, dent: 0.15 },
];

/** "…criaturas que desafiam a lógica, cadáveres…" — portas de contenção. */
export const S05Doors: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const z = lerp(-1.5, -10.5, k);
  const camera = handheld(cam([-1.1, 1.6, z], [1.6, 1.3, z - 1.9], 46), t, 0.7);
  return (
    <ShotFrame camera={camera} fog="cold">
      <AmbientCold k={0.6} />
      <group position={[0, 0, 2]}>
        <Corridor t={t} length={30} lit={[0, 1, 2, 3, 4]} flickerDensity={0.12} seed={6} doors={DOORS.map((x) => ({ ...x, z: x.z - 2 }))} />
      </group>
      <Dust t={t} center={[0, 1.6, z - 2]} size={[3, 3, 7]} count={160} />
    </ShotFrame>
  );
};

/** "…experimentos que fizeram homens implorarem…" — porta amassada por dentro. */
export const S05bDentedDoor: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.inOut(t / d);
  const camera = handheld(cam(lerp3([-0.9, 1.4, -6.2], [0.1, 1.5, -8.6], k), [1.6, 1.45, -11], 38), t, 0.6);
  return (
    <ShotFrame camera={camera} fog="cold">
      <AmbientCold k={0.5} />
      <group position={[0, 0, 2]}>
        <Corridor t={t} length={30} lit={[1, 2, 3]} flickerDensity={0.25} seed={7} shadowLight={2} doors={DOORS.map((x) => ({ ...x, z: x.z - 2 }))} />
      </group>
      {/* luz fraca e trêmula atrás do visor */}
      <pointLight position={[2.2, 1.7, -11]} color={C.emergency} intensity={2 + Math.sin(t * 23) * 1.2} distance={2} />
      <Dust t={t} center={[0.5, 1.6, -9]} size={[3, 3, 5]} count={160} />
    </ShotFrame>
  );
};

/** "…mas nada, nada me preparou para o SCP-096." — a porta da cela. */
export const S06CellDoor: React.FC = () => {
  const { t, d, at } = useShot();
  const k = ease.inOut(Math.min(1, t / d));
  const lamp = t > at(B.scp096a + 0.35) && t < at(B.scp096a + 0.55) ? 0.1 : 1;
  const camera = handheld(cam(lerp3([0.35, 0.8, -4.5], [0.15, 0.95, -9.4], k), [0, 2.35, -14], 38), t, 0.5);
  return (
    <ShotFrame camera={camera} fog="deep">
      <AmbientCold k={0.35} />
      <group position={[0, 0, 0]}>
        <Corridor t={t} length={14} lit={[]} lights={0.12} seed={8} />
      </group>
      <group position={[0, 0, -13.85]}>
        <SteelDoor w={1.9} h={3} plaque="SCP-096" window={false} status={C.emergency} />
      </group>
      <Fluorescent at={[0, 3.24, -12.6]} level={lamp} light shadow intensity={HORROR.light.fluorescent * 1.4} />
      <Beam at={[0, 3.2, -12.6]} length={3.2} rBottom={1.4} opacity={0.05 * lamp} />
      <Dust t={t} center={[0, 1.6, -12.5]} size={[2.5, 3, 2.5]} count={180} opacity={0.4} />
    </ShotFrame>
  );
};

// ───────────── Dentro da cela ─────────────

/** "Nós o chamávamos de O Cara Tímido." — plano geral alto, a criatura no canto. */
export const S07CellWide: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const camera = cam([2.05, 4.45, 2.1], lerp3([-1.2, 0.8, -1.3], [-1.4, 0.75, -1.45], k), lerp(62, 50, k));
  return (
    <ShotFrame camera={camera} fog="cell">
      <CellAtmos t={t} />
      <Place at={SIT_AT} yaw={SIT_YAW}>
        <Scp096 pose={sob(idle(P096_SIT_HIDE, t), t, 0.5)} />
      </Place>
    </ShotFrame>
  );
};

/** "Ele ficava sentado, sozinho, numa cela de contenção," — rente ao chão. */
export const S08CellFloor: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const ang = lerp(-0.35, 0.25, k);
  const r = 3.1;
  const p = toWorld([Math.sin(ang) * r, 0.42, Math.cos(ang) * r], SIT_AT, SIT_YAW);
  const target = toWorld([0, 0.8, 0.2], SIT_AT, SIT_YAW);
  return (
    <ShotFrame camera={handheld(cam(p, target, 44), t, 0.6)} fog="cell">
      <CellAtmos t={t} />
      <Place at={SIT_AT} yaw={SIT_YAW}>
        <Scp096 pose={sob(idle(P096_SIT_HIDE, t), t, 0.8)} />
      </Place>
    </ShotFrame>
  );
};

const STAND_AT: Vec3 = [-1.55, 0, -1.55];
const STAND_YAW = -2.36; // de frente para o canto

/** "…quase 3 metros de altura, pele pálida," — contra-plongée subindo o corpo. */
export const S09Height: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.inOut(t / d);
  const pose = sob(idle(offsetPose(P096_STAND, { neck: [0.25, 0, 0], head: [0.2, 0, 0] }), t), t, 0.35);
  const base = toWorld([0, 0.25, 0], STAND_AT, STAND_YAW);
  const top = toWorld([0, 2.45, 0], STAND_AT, STAND_YAW);
  const camera = cam([0.55, 0.22, 0.6], lerp3(base, top, k), lerp(50, 56, k));
  return (
    <ShotFrame camera={handheld(camera, t, 0.5)} fog="cell">
      <CellAtmos t={t} />
      <Place at={STAND_AT} yaw={STAND_YAW}>
        <Scp096 pose={pose} />
      </Place>
    </ShotFrame>
  );
};

/** "…braços compridos demais e um rosto que ele escondia entre as mãos." */
export const S10Hands: React.FC = () => {
  const { t, at } = useShot();
  const pose = sob(idle(P096_SIT_HIDE, t, 0.3), t, 0.9);
  const head = headWorld(pose, BUILD_096, SIT_AT, SIT_YAW, 0.12);
  const k = ease.inOut(ramp(t, at(B.rosto) - 0.3, at(B.maos) + 0.4));
  const start = toWorld([1.5, 0.5, 1.9], SIT_AT, SIT_YAW);
  const startT = toWorld([0.3, 0.55, 0.5], SIT_AT, SIT_YAW);
  const end = toWorld([0.55, head[1] + 0.3, 1.75], SIT_AT, SIT_YAW);
  const camera = cam(lerp3(start, end, k), lerp3(startT, head, k), track(t, [[0, 44], [at(B.maos) + 0.4, 30]]));
  return (
    <ShotFrame camera={handheld(camera, t, 0.5)} fog="cell">
      <CellAtmos t={t} />
      <Place at={SIT_AT} yaw={SIT_YAW}>
        <Scp096 pose={pose} />
      </Place>
    </ShotFrame>
  );
};

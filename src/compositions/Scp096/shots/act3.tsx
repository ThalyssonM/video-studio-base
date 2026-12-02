import { HORROR } from "../../../config/horrorTheme";
import { GUARD_LOOK, Human, NEUTRAL_FACE } from "../../../horror/characters/Human";
import {
  P096_SCREAM,
  P096_SIT_HIDE,
  P096_STAND_HIDE,
  PH_AIM,
  PH_SIT_DESK,
  PH_STAND,
  blendPose,
  fear,
  idle,
  offsetPose,
  run096,
  sob,
} from "../../../horror/characters/poses";
import { BUILD_096, Scp096 } from "../../../horror/characters/Scp096";
import { clamp, ease, flicker, lerp, lerp3, noise1, ramp, rng, smooth, type Vec3 } from "../../../horror/lib/anim";
import { boxGeometry, icoGeometry } from "../../../horror/lib/geometry";
import { glowMat, stdMat } from "../../../horror/lib/materials";
import type { Pose } from "../../../horror/rig/skeleton";
import { AmbientCold, Dust } from "../../../horror/stage/atmosphere";
import { Corridor, MonitorRoom, SteelDoor } from "../../../horror/stage/sets";
import { cam, handheld, impactShake, useShot } from "../../../horror/shot";
import { headWorld, Moving096, Place, ShotFrame, toWorld } from "../../../horror/ShotFrame";
import { B } from "../beats";
import { CellAtmos, SIT_AT, SIT_YAW, SURVIVOR_AT, SURVIVOR_YAW } from "./common";
import { MainFeedFor } from "./feeds";

const C = HORROR.colors;
const MO = HORROR.motion;

/** Passadas do 096 (tempos locais) para tremor de câmera. */
const footfalls = (from: number, to: number) => {
  const out: number[] = [];
  for (let x = from; x < to; x += 1 / (MO.run096Freq * 2)) out.push(x);
  return out;
};

/** "Primeiro, ele começou a chorar," — no monitor, os soluços aumentam. */
export const S21Crying: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const amt = lerp(1.0, 2.4, k);
  const pose = sob(idle(P096_SIT_HIDE, t, 0.2, 1.5), t, amt);
  return (
    <ShotFrame camera={handheld(cam(lerp3([0.06, 1.2, -1.22], [0.02, 1.18, -1.42], k), [-0.06, 1.12, -2.0], 34), t, 0.25)} fog="deep">
      <AmbientCold k={0.3} />
      <MonitorRoom t={t} roomLight={0} mainScreen={<MainFeedFor t={t} pose={pose} camera={{ pos: [0.4, 3.3, 0.6], target: [-1.35, 0.45, -1.4], fov: 24 }} />} />
    </ShotFrame>
  );
};

/** Pose do grito com tremor violento. */
const screamPose = (t: number, k: number): Pose => {
  const sh = noise1(t * 22, 5) * 0.06 * k;
  return offsetPose(P096_SCREAM, { head: [sh, noise1(t * 19, 6) * 0.08 * k, sh], jaw: -0.12 + Math.abs(noise1(t * 9, 2)) * 0.12, chest: [noise1(t * 17, 7) * 0.03, 0, 0] });
};

/** "…depois gritou," — levanta de súbito, cabeça para trás, mandíbula escancarada. */
export const S22Scream: React.FC = () => {
  const { t, at } = useShot();
  const k = ease.out(ramp(t, at(B.gritou), at(B.gritou) + 0.38));
  const base = blendPose(sob(P096_SIT_HIDE, t, 1.5), screamPose(t, 1), k);
  const pose = offsetPose(base, { jaw: -(1 - k) });
  const head = headWorld(pose, BUILD_096, SIT_AT, SIT_YAW, 0.1);
  const p = toWorld([1.1, 0.45, 2.3], SIT_AT, SIT_YAW);
  const camera = impactShake(cam(p, lerp3(toWorld([0, 0.8, 0.4], SIT_AT, SIT_YAW), head, k), 44), t, [at(B.gritou) + 0.2, at(B.gritou) + 0.5], 1.2);
  const lamp = k > 0 ? flicker(t, 9, 14, 0.35) : 1;
  return (
    <ShotFrame camera={handheld(camera, t, 1 + k)} fog="cell" blurX={k * 1.5}>
      <CellAtmos t={t} light={lamp} />
      <Place at={SIT_AT} yaw={SIT_YAW}>
        <Scp096 pose={pose} />
      </Place>
    </ShotFrame>
  );
};

/** Pose do sobrevivente segurando a cabeça com as duas mãos. */
const clutchPose = (t: number, bend: number): Pose =>
  fear(
    offsetPose(PH_SIT_DESK, {
      spine: [0.25 * bend, 0, 0],
      chest: [0.15 * bend, 0, 0],
      neck: [0.2 * bend, noise1(t * 3, 1) * 0.2, 0],
      head: [0.25 * bend, 0, noise1(t * 2.3, 9) * 0.15],
      faceL: 1,
      faceR: 1,
      handLFace: [0.1, 0.1, 0.02],
      handRFace: [-0.1, 0.1, 0.02],
      elbowL: [1, 0, 0.6],
      elbowR: [-1, 0, 0.6],
      palmL: [-1, 0, 0],
      palmR: [1, 0, 0],
      curl: 0.5,
    }),
    t,
    1.4,
  );

/** "…um som tão horrível…" — o sobrevivente agarra a cabeça; telas em pane. */
export const S23aClutch: React.FC = () => {
  const { t } = useShot();
  const camera = impactShake(handheld(cam([-0.75, 1.3, -1.6], [0, 1.08, -0.95], 42), t, 2.2), t, [0.05, 0.6, 1.1], 0.6);
  return (
    <ShotFrame camera={camera} fog="deep" blurX={1.2}>
      <AmbientCold k={0.4} />
      <MonitorRoom t={t} roomLight={flicker(t, 3, 12, 0.4) * 0.3} glitch={1} />
      <pointLight position={[0.1, 1.35, -1.55]} color={C.screenFlicker} intensity={2.5 + 2 * flicker(t, 4, 20, 0.5)} distance={2.5} decay={1.6} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={clutchPose(t, ease.out(ramp(t, 0, 0.4)))} face={{ eyes: 0.5, look: [0, 0], brows: 1, mouth: 0.8 }} />
      </Place>
    </ShotFrame>
  );
};

/** Close extremo: a boca escancarada do 096. */
export const S23bMaw: React.FC = () => {
  const { t, d } = useShot();
  const pose = screamPose(t + 2, 1.2);
  const head = headWorld(pose, BUILD_096, SIT_AT, SIT_YAW, 0.1);
  const k = ease.inOut(t / d);
  const fwd: Vec3 = [Math.sin(SIT_YAW), 0, Math.cos(SIT_YAW)];
  const dist = lerp(0.62, 0.48, k);
  const camera = handheld(cam([head[0] + fwd[0] * dist + 0.08, head[1] + 0.32, head[2] + fwd[2] * dist], head, 38), t, 3);
  return (
    <ShotFrame camera={impactShake(camera, t, [0, 0.3, 0.6], 0.5)} fog="cell" blurX={1.2}>
      <CellAtmos t={t} light={0.5 + 0.5 * flicker(t, 11, 14, 0.4)} />
      <Place at={SIT_AT} yaw={SIT_YAW}>
        <Scp096 pose={pose} />
      </Place>
    </ShotFrame>
  );
};

/** "…rasgando por dentro do meu crânio." — curvado sobre a mesa. */
export const S23cDesk: React.FC = () => {
  const { t } = useShot();
  const camera = handheld(cam([0.7, 1.75, 0.3], [0, 0.95, -1.1], 42), t, 2);
  return (
    <ShotFrame camera={impactShake(camera, t, [0.2, 0.7], 0.5)} fog="deep">
      <AmbientCold k={0.35} />
      <MonitorRoom t={t} roomLight={flicker(t, 5, 12, 0.5) * 0.25} glitch={1} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={clutchPose(t, 1.6)} face={{ eyes: 0.4, look: [0, 0], brows: 1, mouth: 0.8 }} />
      </Place>
    </ShotFrame>
  );
};

/** "O alarme disparou," — as luzes caem para o vermelho. */
export const S24Alarm: React.FC = () => {
  const { t, at } = useShot();
  const on = t >= at(B.alarme + 0.5) ? 1 : 0;
  return (
    <ShotFrame camera={handheld(cam([0.6, 0.5, 0], [0, 1.6, -14], 40), t, 0.5)} fog={on ? "alarm" : "cold"} red={on * 0.25}>
      <AmbientCold k={0.4} red={on} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={34} lit={[0, 1, 2, 3]} alarm={on} lights={1} seed={11} doors={[{ z: -10, side: 1 }, { z: -18, side: -1 }]} />
      </group>
    </ShotFrame>
  );
};

/** "…as portas de contenção começaram a fechar, mas já era tarde." */
export const S25BlastDoor: React.FC = () => {
  const { t, at } = useShot();
  const closed = ease.inOut(ramp(t, at(B.portas + 0.5), at(B.levantou + 0.5))) * 0.82;
  const state = (tt: number) => ({
    at: [0.3, 0, -40 + Math.max(0, tt - at(B.jaEraTarde)) * MO.run096Speed * 1.4] as Vec3,
    yaw: 0,
    pose: run096(tt),
  });
  return (
    <ShotFrame camera={handheld(cam([-0.5, 0.35, 0], [0, 1.2, -9], 44), t, 0.6)} fog="alarm" red={0.25}>
      <AmbientCold k={0.35} red={1} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={46} lit={[]} lights={0.1} alarm={1} seed={12} blastDoor={{ z: -11, closed }} />
      </group>
      {t > at(B.jaEraTarde) ? <Moving096 t={t} state={state} /> : null}
    </ShotFrame>
  );
};

// ───────────── Fuga da cela ─────────────

const CENTER_AT: Vec3 = [0, 0, -1.3];

/** "O SCP-096 levantou a cabeça" — silhueta contra o vermelho da porta. */
export const S26LiftHead: React.FC = () => {
  const { t, at } = useShot();
  const lift = smooth(t, at(B.levantou + 1.2), at(B.cabeca + 0.6));
  const lean = smooth(t, at(B.cabeca + 0.3), at(B.correr));
  const pose = offsetPose(sob(P096_STAND_HIDE, t, 1 - lift), {
    neck: [-0.55 * lift, 0, 0],
    head: [-0.35 * lift, 0, 0],
    spine: [0.15 * lean, 0, 0],
    chest: [0.12 * lean, 0, 0],
    hips: [0, -0.1 * lean, 0],
  });
  const camera = handheld(cam([0.7, 0.35, -3.0], [0, 2.0, 0.5], 46), t, 0.6);
  return (
    <ShotFrame camera={camera} fog="cell" red={0.3}>
      <CellAtmos t={t} alarm={1} />
      <pointLight position={[0, 2.5, 2.3]} color={C.emergency} intensity={HORROR.light.emergency * 0.8} distance={8} />
      <Place at={CENTER_AT} yaw={0}>
        <Scp096 pose={pose} />
      </Place>
    </ShotFrame>
  );
};

/** "…e começou a correr," — investida contra a porta da cela, que cede. */
export const S27Breach: React.FC = () => {
  const { t, at } = useShot();
  const tRun = at(B.correr);
  const hit = tRun + 0.42;
  const state = (tt: number) => {
    const k = Math.max(0, tt - tRun);
    return { at: [0, 0, CENTER_AT[2] + k * k * 18 + k * 3] as Vec3, yaw: 0, pose: run096(tt) };
  };
  const broken = t >= hit;
  const fly = Math.max(0, t - hit);
  const flash = Math.max(0, 1 - Math.abs(t - hit) / 0.08) * 0.6;
  const camera = impactShake(handheld(cam([0.9, 0.4, -2.6], [0, 1.4, 2.5], 50), t, 1.4), t, [hit, ...footfalls(tRun, hit)], 1.3);
  return (
    <ShotFrame camera={camera} fog="cell" red={0.3} flash={flash} blurX={broken ? 1.5 : 0.5}>
      <CellAtmos t={t} alarm={1} breach={broken ? 1 : 0} />
      <Moving096 t={t} state={state} />
      {broken ? (
        <group position={[0, 1.5 + fly * 2, 2.5 + fly * 12]} rotation={[-fly * 3, fly * 1.5, 0]}>
          <group position={[0, -1.5, 0]} rotation={[0, Math.PI, 0]}>
            <SteelDoor w={1.8} h={3} window={false} dent={0.9} />
          </group>
        </group>
      ) : null}
      <Debris t={t} t0={hit} origin={[0, 1.5, 2.4]} dir={[0, 0.3, 1]} />
      <Dust t={t} center={[0, 1.5, 2]} size={[3, 3, 2]} count={200} fall={broken ? 0.4 : 0} opacity={0.5} />
    </ShotFrame>
  );
};

/** Detritos balísticos determinísticos. */
export const Debris: React.FC<{ t: number; t0: number; origin: Vec3; dir: Vec3; count?: number; spread?: number }> = ({ t, t0, origin, dir, count = 26, spread = 4 }) => {
  if (t < t0) return null;
  const r = rng(Math.floor(t0 * 100));
  const dt = t - t0;
  const mat = stdMat(C.concrete, { roughness: 0.9 });
  const steel = stdMat(C.metalDark, { roughness: 0.5, metalness: 0.5 });
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const v: Vec3 = [dir[0] * 6 + (r() - 0.5) * spread, dir[1] * 6 + r() * 3, dir[2] * 6 + (r() - 0.5) * spread];
        const y = Math.max(0.03, origin[1] + v[1] * dt - 4.9 * dt * dt);
        const s = 0.03 + r() * 0.08;
        return (
          <mesh
            key={i}
            position={[origin[0] + v[0] * dt, y, origin[2] + v[2] * dt]}
            rotation={[dt * 9 * r(), dt * 7 * r(), 0]}
            geometry={i % 3 === 0 ? boxGeometry(s * 2, s * 0.3, s * 1.4) : icoGeometry(s, 0)}
            material={i % 3 === 0 ? steel : mat}
            castShadow
          />
        );
      })}
    </>
  );
};

/** "…não como um animal," — câmera recua à frente da criatura (plano baixo). */
export const S28aChaseFront: React.FC = () => {
  const { t } = useShot();
  const v = MO.run096Speed * 0.75;
  const z096 = -6 - t * v;
  const gap = 3.6 + Math.sin(t * 2.2) * 0.4;
  const state = (tt: number) => ({ at: [0.15, 0, -6 - tt * v] as Vec3, yaw: Math.PI, pose: run096(tt) });
  const camera = impactShake(handheld(cam([-0.25, 0.55, z096 - gap], [0.1, 1.45, z096], 48), t, 2), t, footfalls(0, 3), 0.7);
  return (
    <ShotFrame camera={camera} fog="alarm" red={0.25} blurY={1.2}>
      <AmbientCold k={0.35} red={1} />
      <group position={[0, 0, 6]}>
        <Corridor t={t} length={80} lit={[]} lights={0.1} alarm={1} seed={13} spacing={4} />
      </group>
      <Moving096 t={t} state={state} samples={4} />
      <pointLight position={[0, 2.8, z096 - 1]} color={C.emergency} intensity={30} distance={8} />
    </ShotFrame>
  );
};

/** "…não como uma pessoa." — travelling lateral, braços longos se debatendo. */
export const S28bChaseSide: React.FC = () => {
  const { t } = useShot();
  const v = MO.run096Speed * 0.75;
  const z096 = -6 - t * v;
  const state = (tt: number) => ({ at: [0.5, 0, -6 - tt * v] as Vec3, yaw: Math.PI, pose: run096(tt) });
  const camera = impactShake(handheld(cam([-1.25, 0.6, z096 + 0.6], [0.5, 1.35, z096 - 0.4], 56), t, 2), t, footfalls(0, 3), 0.5);
  return (
    <ShotFrame camera={camera} fog="alarm" red={0.25} blurX={2.2}>
      <AmbientCold k={0.35} red={1} />
      <group position={[0, 0, 6]}>
        <Corridor t={t} length={80} lit={[]} lights={0.1} alarm={1} seed={14} />
      </group>
      <Moving096 t={t} state={state} samples={4} opacity={0.3} />
      <pointLight position={[0.2, 2.8, z096]} color={C.emergency} intensity={30} distance={8} />
    </ShotFrame>
  );
};

/** "Ele atravessou o corredor como uma máquina feita para matar." */
export const S29Traverse: React.FC = () => {
  const { t, at } = useShot();
  const t0 = at(B.atravessou + 0.4);
  const speed = MO.run096Speed * 1.35;
  const zOf = (tt: number) => -48 + Math.max(0, tt - t0) * speed;
  const state = (tt: number) => ({ at: [0.25, 0, zOf(tt)] as Vec3, yaw: 0, pose: run096(tt) });
  const z = zOf(t);
  // a câmera acompanha com atraso (chicote) quando ele passa
  const camZ = -18;
  const follow = clamp((z - (camZ - 6)) / 8);
  const target: Vec3 = [lerp(0, 0.25, follow), lerp(1.3, 1.4, follow), lerp(-40, z + 2, follow)];
  const whip = Math.max(0, 1 - Math.abs(z - camZ) / 4);
  const steps = footfalls(t0, t0 + 4).filter((s) => Math.abs(zOf(s) - camZ) < 10);
  return (
    <ShotFrame camera={impactShake(handheld(cam([0.95, 0.42, camZ], target, 46), t, 0.8), t, steps, 1.1)} fog="alarm" red={0.25} blurX={whip * HORROR.fx.motionBlurPx}>
      <AmbientCold k={0.35} red={1} />
      <group position={[0, 0, 6]}>
        <Corridor t={t} length={70} lit={[]} lights={0.1} alarm={1} seed={15} doors={[{ z: -20, side: -1 }, { z: -36, side: 1 }]} />
      </group>
      <Moving096 t={t} state={state} samples={4} opacity={0.3} />
    </ShotFrame>
  );
};

/** "As paredes tremiam," — impactos, poeira caindo, luzes balançando. */
export const S30Tremble: React.FC = () => {
  const { t, at } = useShot();
  const hits = [at(B.paredes + 0.1), at(B.paredes + 0.45), at(B.paredes + 0.8), at(B.paredes + 1.1)];
  return (
    <ShotFrame camera={impactShake(handheld(cam([-0.7, 1.0, 0], [0.4, 2.2, -6], 46), t, 1), t, hits, 1.6)} fog="alarm" red={0.25}>
      <AmbientCold k={0.35} red={1} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={30} lit={[1]} lights={0.4} flickerDensity={0.5} alarm={1} seed={16} />
      </group>
      <Dust t={t} center={[0, 2, -4]} size={[3, 2.6, 6]} count={380} fall={0.5} opacity={0.6} color={C.dustImpact} />
    </ShotFrame>
  );
};

/** "…as portas de aço se dobravam," — a porta estufa a cada golpe e cede. */
export const S31DoorBend: React.FC = () => {
  const { t, at } = useShot();
  const hits = [at(B.portasAco + 0.15), at(B.portasAco + 0.66), at(B.dobravam + 0.05), at(B.dobravam + 0.45)];
  const burst = at(B.guardas - 0.15);
  const dent = hits.reduce((acc, h, i) => acc + (t > h ? ease.outExpo(ramp(t, h, h + 0.12)) * (0.2 + i * 0.06) : 0), 0);
  const fly = Math.max(0, t - burst);
  const flash = Math.max(0, 1 - Math.abs(t - burst) / 0.1) * 0.5;
  return (
    <ShotFrame camera={impactShake(handheld(cam([-0.3, 1.3, 0.5], [0, 1.25, -4], 44), t, 0.8), t, [...hits, burst], 1.3)} fog="alarm" red={0.25} flash={flash}>
      <AmbientCold k={0.4} red={1} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={7.2} lit={[0, 1]} lights={0.35} flickerDensity={0.4} alarm={1} seed={17} />
      </group>
      <group position={[0, 0, -4.15 + fly * 9]} rotation={[-fly * 2.5, fly * 0.8, 0]}>
        <SteelDoor w={1.6} h={2.6} window={false} dent={Math.min(1, dent)} dentAt={[0.1, 1.4]} status={C.emergency} />
      </group>
      <Debris t={t} t0={burst} origin={[0, 1.3, -4]} dir={[0, 0.2, 1]} />
      <pointLight position={[0.3, 2.6, -2.2]} color={C.emergency} intensity={45} distance={7} />
      <pointLight position={[-0.6, 1.8, -1]} color={C.coldFill} intensity={3} distance={6} />
      <Dust t={t} center={[0, 1.6, -3]} size={[3, 3, 3]} count={240} fall={0.3} opacity={0.5} />
    </ShotFrame>
  );
};

const GUARDS: { x: number; z: number; seed: number }[] = [
  { x: -0.9, z: -3.2, seed: 1 },
  { x: 0.85, z: -2.6, seed: 2 },
  { x: -0.15, z: -1.4, seed: 3 },
];

/** Guarda com fuzil; `hitAt` (tempo local) faz o corpo ser arremessado. */
const Guard: React.FC<{ x: number; z: number; seed: number; t: number; firing: boolean; hitAt?: number }> = ({ x, z, seed, t, firing, hitAt }) => {
  const hit = hitAt !== undefined && t > hitAt ? t - hitAt : -1;
  const recoil = firing ? Math.max(0, noise1(t * 30, seed)) * 0.04 : 0;
  const pose = offsetPose(PH_AIM, { hips: [0, 0, recoil], chest: [-recoil * 2, 0, 0] });
  const muzzle = firing && (Math.floor(t * 30 + seed * 3) % 3 === 0);
  if (hit >= 0) {
    const side = x < 0 ? -1 : 1;
    const k = Math.min(1, hit / 0.5);
    return (
      <group position={[x + side * k * 1.2, 0.2 * Math.sin(k * Math.PI) + 0.05, z + k * 2.5]} rotation={[k * 1.3, 0, side * k * 1.45]}>
        <Human pose={blendPose(PH_STAND, offsetPose(PH_STAND, { handL: [0.4, 0.5, 0.3], handR: [-0.4, 0.5, 0.3] }), k)} look={GUARD_LOOK} />
      </group>
    );
  }
  return (
    <group position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
      <Human pose={pose} look={GUARD_LOOK} face={NEUTRAL_FACE} prop="rifle" />
      {muzzle ? (
        <>
          <mesh position={[-0.05, 1.36, 0.95]} geometry={icoGeometry(0.07, 0)} material={glowMat(C.muzzleFlash, 4)} />
          <pointLight position={[-0.05, 1.4, 1.0]} color={C.muzzleLight} intensity={18} distance={6} />
        </>
      ) : null}
    </group>
  );
};

/** "…os guardas tentaram detê-lo," — rajadas no corredor vermelho. */
export const S32Guards: React.FC = () => {
  const { t, at } = useShot();
  const firing = t > at(B.guardas + 0.45);
  const state = (tt: number) => ({ at: [0.2, 0, -30 + tt * 5] as Vec3, yaw: 0, pose: run096(tt, 0.7) });
  return (
    <ShotFrame camera={handheld(cam([0.35, 0.55, 1.4], [-0.2, 1.3, -12], 50), t, firing ? 1.8 : 0.8)} fog="alarm" red={0.25}>
      <AmbientCold k={0.4} red={1} />
      <group position={[0, 0, 4]}>
        <Corridor t={t} length={40} lit={[]} lights={0.2} alarm={1} seed={18} />
      </group>
      {GUARDS.map((g) => (
        <Guard key={g.seed} {...g} t={t} firing={firing} />
      ))}
      <Moving096 t={t} state={state} samples={2} />
    </ShotFrame>
  );
};

/** "…mas ele passou por eles como se não fossem nada." */
export const S33Through: React.FC = () => {
  const { t, at } = useShot();
  const speed = MO.run096Speed * 1.1;
  const zOf = (tt: number) => -26 + tt * speed;
  const state = (tt: number) => ({ at: [0.1, 0, zOf(tt)] as Vec3, yaw: 0, pose: run096(tt) });
  const hitTime = (gz: number) => (gz + 26) / speed;
  const cut = t > at(B.nada3 + 0.35);
  const passing = Math.max(0, 1 - Math.abs(zOf(t) - 0.5) / 3);
  return (
    <ShotFrame
      camera={impactShake(handheld(cam([1.3, 0.45, 1.2], [-0.4, 1.2, -4], 52), t, 1.6), t, GUARDS.map((g) => hitTime(g.z)), 1.4)}
      fog="alarm"
      red={0.25}
      fade={cut ? 1 : 0}
      blurX={passing * HORROR.fx.motionBlurPx}
    >
      <AmbientCold k={0.4} red={1} />
      <group position={[0, 0, 4]}>
        <Corridor t={t} length={40} lit={[]} lights={0.2} alarm={1} seed={18} />
      </group>
      {GUARDS.map((g) => (
        <Guard key={g.seed} {...g} t={t} firing={t < hitTime(g.z)} hitAt={hitTime(g.z)} />
      ))}
      <Moving096 t={t} state={state} samples={4} opacity={0.3} />
    </ShotFrame>
  );
};

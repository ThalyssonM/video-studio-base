import { CINEMATIC } from "../../../config/theme";
import { STAGE } from "../../../config/layout";
import {
  keys3,
  pulses,
  ramp,
  rand,
  type Vec3,
} from "../../../cinematic/core/anim";
import { CameraRig, Stage, useShotTime } from "../../../cinematic/core/stage";
import { Scp682, type CreatureHit } from "../../../cinematic/creature/Scp682";
import {
  Human,
  groundPose,
  humanLandmarks,
} from "../../../cinematic/people/Human";
import {
  aiming,
  idle,
  mixPose,
  shouting,
} from "../../../cinematic/people/poses";
import { Chamber } from "../../../cinematic/sets/Chamber";
import { Smoke, Sparks, Spot, Tracers } from "../../../cinematic/fx/Fx";
import { Flash } from "../../../cinematic/post/Overlays";
import {
  E,
  ENV,
  Grade,
  acidLevel,
  alarmLevel,
  toWorld,
  type ShotProps,
} from "./common";

const C = CINEMATIC.colors;
const CH = STAGE.chamber;

// ------------------------------------------------------------ criatura fora do tanque

const zAt = (T: number) => {
  // avança sob os tiros, para, cria placas e volta a avançar
  if (T < 60.6) return 2.4 + Math.max(0, T - 54.2) * 0.52;
  if (T < 67.2) return 2.4 + 6.4 * 0.52;
  return 2.4 + 6.4 * 0.52 + (T - 67.2) * 0.45;
};
const walkingAt = (T: number) => (T < 60.5 || T > 67.3 ? 1 : 0.0);

const skullHits: CreatureHit[] = E.skullHits.map((at, i) => ({
  at,
  part: "head",
  p: [i % 2 ? 0.32 : -0.28, 0.34, 0.55 + i * 0.25] as const,
}));
const torsoHits: CreatureHit[] = E.fleshHits
  .filter((at) => !E.skullHits.includes(at))
  .map((at, i) => ({
    at,
    part: "body",
    s: 0.72 + rand(`th-${i}`) * 0.18,
    angle: 1.0 + rand(`ta-${i}`) * 1.1,
  }));
const armorHits: CreatureHit[] = E.ricochets.map((at, i) => ({
  at,
  part: "body",
  s: 0.62 + rand(`rh-${i}`) * 0.3,
  angle: 0.7 + rand(`ra-${i}`) * 1.7,
  armored: true,
}));
const HITS = [...skullHits, ...torsoHits, ...armorHits];

/** Estado do SCP-682 ao sair do tanque e enfrentar a segurança (54,2–71,2 s). */
export const outsideCreature = (T: number) => {
  const z = zAt(T);
  const skullKick = pulses(T, E.skullHits, 0.18);
  return {
    time: T,
    pos: [0.5, 0, z] as Vec3,
    rotY: Math.sin(T * 0.6) * 0.06,
    travel: z - 2.4,
    walk: walkingAt(T),
    crouch: 0.3,
    headLift: 0.35 + ramp(T, 60.7, 61.4) * -0.15 + ramp(T, 66.6, 67.4) * 0.15,
    headPitch: -skullKick * 0.35 + ramp(T, 60.7, 61.4) * 0.12,
    headYaw: Math.sin(T * 0.9) * 0.12 + skullKick * 0.2,
    jaw:
      0.12 +
      ramp(T, E.creatureGrowl[0], E.creatureGrowl[0] + 0.4) *
        0.2 *
        (1 - ramp(T, 62.4, 63)) +
      skullKick * 0.3,
    plates: ramp(T, E.platesStart, E.platesEnd, (x) => x),
    wounds: 0.12,
    eyeGlow: 1.15 + ramp(T, 60.8, 61.8) * 0.5,
    tailSwing: 0.5,
    wet: true,
    hits: HITS,
  };
};

const Creature: React.FC<{ T: number; eyeLight?: boolean }> = ({
  T,
  eyeLight,
}) => {
  const s = outsideCreature(T);
  return (
    <Scp682 {...s} position={s.pos} rotationY={s.rotY} eyeLight={eyeLight} />
  );
};

const headWorld = (T: number): Vec3 => {
  const s = outsideCreature(T);
  return toWorld([0, 1.75 + s.headLift * 0.9, 3.55], s.pos, s.rotY);
};
const chestWorld = (T: number): Vec3 => {
  const s = outsideCreature(T);
  return toWorld([0, 1.35, 1.2], s.pos, s.rotY);
};

// ------------------------------------------------------------ equipe de segurança

const GUARDS: Vec3[] = [
  [-3.0, 0, 11.4],
  [0.6, 0, 12.4],
  [3.6, 0, 11.0],
];
const ALL_SHOTS = [...E.gunfire, ...E.gunfire2];

const guardYaw = (g: Vec3, T: number) => {
  const c = chestWorld(T);
  return Math.atan2(c[0] - g[0], c[2] - g[2]);
};
/** Boca do cano no espaço do guarda (mesma pose de mira usada na cena). */
const MUZZLE_LOCAL: Vec3 = (() => {
  const m = humanLandmarks(groundPose(aiming(0, 0)), [0, 0, 0], 0).rifleMuzzle;
  return [m.x, m.y, m.z];
})();
const muzzleWorld = (gi: number, T: number): Vec3 =>
  toWorld(MUZZLE_LOCAL, GUARDS[gi], guardYaw(GUARDS[gi], T));

const muzzleOf = (gi: number, T: number) =>
  Math.min(
    1,
    pulses(
      T,
      ALL_SHOTS.filter((_, i) => i % 3 === gi),
      0.035,
    ),
  );

const Guards: React.FC<{ T: number; retreat?: number }> = ({
  T,
  retreat = 0,
}) => (
  <group>
    {GUARDS.map((g, gi) => {
      const m = muzzleOf(gi, T);
      const pos: Vec3 = [g[0], 0, g[2] + retreat * (1 + gi * 0.3)];
      return (
        <Human
          key={gi}
          outfit="guard"
          pose={aiming(T + gi, m)}
          position={pos}
          rotationY={guardYaw(pos, T)}
          muzzle={m}
        />
      );
    })}
  </group>
);

/** Traçantes de todos os disparos em andamento (e ricochetes nas placas). */
const Gunfire: React.FC<{ T: number }> = ({ T }) => {
  const shots = ALL_SHOTS.map((at, i) => {
    const gi = i % 3;
    const head = i % 4 === 1;
    const tgt = head ? headWorld(at) : chestWorld(at);
    const jitter: Vec3 = [
      rand(`tj-x-${i}`, -0.5, 0.5),
      rand(`tj-y-${i}`, -0.3, 0.4),
      rand(`tj-z-${i}`, -0.4, 0.4),
    ];
    return {
      at,
      from: muzzleWorld(gi, at),
      to: [tgt[0] + jitter[0], tgt[1] + jitter[1], tgt[2] + jitter[2]] as Vec3,
    };
  });
  const bounces = E.ricochets.map((at, i) => {
    const c = chestWorld(at);
    const from: Vec3 = [
      c[0] + rand(`rb-x-${i}`, -0.6, 0.6),
      c[1] + 0.7,
      c[2] + rand(`rb-z-${i}`, -0.8, 0.5),
    ];
    return {
      at: at + 0.01,
      from,
      to: [
        from[0] + rand(`rb-dx-${i}`, -6, 6),
        from[1] + rand(`rb-dy-${i}`, 1, 5),
        from[2] + rand(`rb-dz-${i}`, -6, 2),
      ] as Vec3,
    };
  });
  return (
    <group>
      <Tracers time={T} shots={[...shots, ...bounces]} />
      {E.ricochets.map((at, i) => {
        const c = chestWorld(at);
        return (
          <Sparks
            key={i}
            time={T}
            at={at}
            origin={[
              c[0] + rand(`rb-x-${i}`, -0.6, 0.6),
              c[1] + 0.7,
              c[2] + rand(`rb-z-${i}`, -0.8, 0.5),
            ]}
            dir={[rand(`rs-${i}`, -1, 1), 0.8, 0.6]}
            count={36}
            speed={6}
            seed={`ric-${i}`}
          />
        );
      })}
    </group>
  );
};

const ChamberSet: React.FC<{ T: number }> = ({ T }) => (
  <group>
    <Chamber
      time={T}
      acid={acidLevel(T, CH.acidFull, CH.acidLow)}
      alarm={alarmLevel(T)}
      power={0.4}
      readout={0.15}
      glassBreakAt={E.glassBreak}
    />
    {/* luz de serviço sobre a linha da equipe e contraluz vindo da porta */}
    <Spot
      position={[0.5, 6.5, 13.5]}
      target={[0.5, 0, 11]}
      angle={0.75}
      penumbra={0.7}
      intensity={140}
      distance={16}
      color={C.fluorescent}
    />
    <pointLight
      position={[0, 3.2, 15.5]}
      color={C.fluorescent}
      intensity={14}
      distance={9}
    />
  </group>
);

const muzzleFlashTotal = (T: number) => Math.min(1, pulses(T, ALL_SHOTS, 0.03));

/** 54,2–56,6 s — "A equipe de segurança abriu fogo." Por trás da equipe. */
export const FireShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [1.55, 1.72, 14.1]],
            [2.4, [1.35, 1.7, 13.6]],
          ])}
          target={[0.3, 1.5, 3.8]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1.4}
          shake={muzzleFlashTotal(T) * 0.15}
        />
        <ChamberSet T={T} />
        <Creature T={T} eyeLight />
        <Guards T={T} />
        <Gunfire T={T} />
        <Smoke
          time={T}
          center={[0.5, 1.2, 4.5]}
          spread={[6, 1.5, 2]}
          count={10}
          color={C.smokeGlass}
          opacity={0.25}
          scale={3}
          seed="glass-smoke"
        />
      </Stage>
      <Flash amount={muzzleFlashTotal(T) * 0.12} />
    </Grade>
  );
};

/** 56,6–60,6 s — "Os disparos atravessaram o crânio e o torso, mas ele continuou avançando." */
export const HitsShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const h = headWorld(T);
  const z = zAt(T);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [-1.5, 0.75, z + 5.6]],
            [4.0, [-1.25, 0.7, z + 5.0]],
          ])}
          target={[h[0], h[1] - 0.3, h[2]]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1.3}
          shake={
            pulses(T, E.fleshHits, 0.12) * 0.4 + muzzleFlashTotal(T) * 0.08
          }
        />
        <ChamberSet T={T} />
        <Creature T={T} eyeLight />
        <Gunfire T={T} />
        {E.fleshHits.map((at, i) => (
          <Sparks
            key={i}
            time={T}
            at={at}
            origin={E.skullHits.includes(at) ? headWorld(at) : chestWorld(at)}
            dir={[0, 0.4, -1]}
            count={26}
            speed={3}
            color={C.fleshHot}
            life={0.6}
            seed={`blood-${i}`}
          />
        ))}
        <pointLight
          position={[h[0] - 1.5, h[1] + 1, h[2] + 2.5]}
          color={C.muzzle}
          intensity={muzzleFlashTotal(T) * 30}
          distance={8}
        />
      </Stage>
      <Flash amount={muzzleFlashTotal(T) * 0.1} />
    </Grade>
  );
};

/** 60,6–62,6 s — "Então aconteceu algo pior." A criatura para e encara. */
export const WorseShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const h = headWorld(T);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [h[0] + 1.3, h[1] + 0.05, h[2] + 4.4]],
            [2.0, [h[0] + 0.75, h[1] + 0.1, h[2] + 3.2]],
          ])}
          target={[h[0], h[1], h[2] - 0.2]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.5}
        />
        <ChamberSet T={T} />
        <Creature T={T} eyeLight />
      </Stage>
    </Grade>
  );
};

/** 62,6–67,2 s — "O SCP-682 começou a desenvolver placas ósseas sobre o corpo." Órbita. */
export const PlatesShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const s = outsideCreature(T);
  const a = -2.1 + t * 0.32;
  const center = toWorld([0, 1.4, 0.6], s.pos, s.rotY);
  const r = 4.9 - t * 0.25;
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={[
            center[0] + Math.sin(a) * r,
            2.9 + t * 0.12,
            center[2] + Math.cos(a) * r,
          ]}
          target={center}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.6}
          shake={pulses(T, E.boneCracks, 0.12) * 0.25}
        />
        <ChamberSet T={T} />
        <Creature T={T} eyeLight />
        <pointLight
          position={[center[0] - 2, 4, center[2] + 1]}
          color={C.fluorescentWarm}
          intensity={12}
          distance={9}
        />
      </Stage>
    </Grade>
  );
};

/** 67,2–71,2 s — "As balas ricocheteavam. Ele estava se adaptando…" Sobre o ombro da criatura. */
export const RicochetShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const s = outsideCreature(T);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={toWorld(
            keys3(t, [
              [0, [-1.7, 2.9, -1.4]],
              [4.0, [-1.5, 2.75, -0.8]],
            ]),
            s.pos,
            s.rotY,
          )}
          target={[0.6, 1.4, 11.5]}
          fov={STAGE.lens.normal}
          time={T}
          handheld={1.2}
          shake={pulses(T, E.ricochets, 0.1) * 0.2}
        />
        <ChamberSet T={T} />
        <Creature T={T} />
        <Guards T={T} retreat={ramp(T, 68.9, 71.2)} />
        <Gunfire T={T} />
      </Stage>
      <Flash amount={muzzleFlashTotal(T) * 0.08} />
    </Grade>
  );
};

/** 71,2–73,2 s — "Daruoxx gritou para eu correr." */
export const ShoutShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const pos: Vec3 = [-5.4, 0, 10.4];
  const mouth = T > 71.85 ? 0.65 + 0.35 * Math.abs(Math.sin(T * 9)) : 0.25;
  const pose = mixPose(idle(T, 1), shouting(T), ramp(T, 71.5, 71.95));
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [-3.65, 1.55, 12.45]],
            [2.0, [-3.95, 1.58, 12.1]],
          ])}
          target={[-5.3, 1.45, 10.5]}
          fov={STAGE.lens.tele}
          time={T}
          handheld={1.8}
          shake={muzzleFlashTotal(T) * 0.05 + ramp(T, 71.9, 72.1) * 0.15}
        />
        <ChamberSet T={T} />
        <Guards T={T} retreat={1} />
        <Human
          outfit="daruoxx"
          pose={pose}
          position={pos}
          rotationY={0.75}
          expression={{ fear: 1, mouth }}
        />
        <pointLight
          position={[-4.8, 2.4, 11.2]}
          color={C.emergency}
          intensity={10 * (0.5 + 0.5 * Math.sin(T * 5.6))}
          distance={4}
        />
        <pointLight
          position={[-4.6, 1.5, 11.6]}
          color={C.fluorescent}
          intensity={1.2}
          distance={3}
        />
      </Stage>
    </Grade>
  );
};

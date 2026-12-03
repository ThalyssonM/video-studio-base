import { CINEMATIC } from "../../../config/theme";
import { STAGE } from "../../../config/layout";
import { keys3, pulse, ramp, type Vec3 } from "../../../cinematic/core/anim";
import { CameraRig, Stage, useShotTime } from "../../../cinematic/core/stage";
import { Scp682 } from "../../../cinematic/creature/Scp682";
import { Human } from "../../../cinematic/people/Human";
import {
  idle,
  leaningConsole,
  mixPose,
  seatedTyping,
} from "../../../cinematic/people/poses";
import { Chamber } from "../../../cinematic/sets/Chamber";
import { Smoke } from "../../../cinematic/fx/Fx";
import { Flash } from "../../../cinematic/post/Overlays";
import {
  E,
  ENV,
  Grade,
  TANK,
  acidLevel,
  alarmLevel,
  tankCreature,
  toWorld,
  type ShotProps,
} from "./common";

const C = CINEMATIC.colors;
const CH = STAGE.chamber;

const acidAt = (T: number) => acidLevel(T, CH.acidFull, CH.acidLow);
const readoutAt = (T: number) => 1 - ramp(T, E.drainStart, E.acidLowAt) * 0.85;

/** Criatura no tanque com o estado contínuo do relato. */
const TankCreature: React.FC<{ T: number; eyeLight?: boolean }> = ({
  T,
  eyeLight,
}) => {
  const s = tankCreature(T);
  return (
    <Scp682 {...s} position={s.pos} rotationY={s.rotY} eyeLight={eyeLight} />
  );
};

/** Converte local → mundo com a pose atual da criatura. */
const cw = (T: number, p: Vec3) => {
  const s = tankCreature(T);
  return toWorld(p, s.pos, s.rotY);
};

const ChamberSet: React.FC<{ T: number; power?: number }> = ({
  T,
  power = 0.45,
}) => (
  <Chamber
    time={T}
    acid={acidAt(T)}
    agitation={
      ramp(T, E.drainStart, E.drainStart + 0.5) *
        (1 - ramp(T, E.acidLowAt, E.acidLowAt + 2)) *
        0.8 +
      ramp(T, E.headRise - 0.2, E.headRise) * 0.6
    }
    alarm={alarmLevel(T)}
    power={power}
    readout={readoutAt(T)}
    glassBreakAt={E.glassBreak}
  />
);

/** 27,8–32,6 s — "O SCP-682 estava dentro da câmara, submerso em ácido." Plano geral descendo. */
export const ChamberWideShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  return (
    <Grade>
      <Stage {...ENV.chamber}>
        <CameraRig
          position={keys3(t, [
            [0, [9.5, 11.5, 15]],
            [4.8, [6.2, 6.4, 11.5]],
          ])}
          target={keys3(t, [
            [0, [0, 0.5, 0]],
            [4.8, [0, 1.2, 0]],
          ])}
          fov={STAGE.lens.wide}
          time={T}
          handheld={0.4}
        />
        <ChamberSet T={T} power={0.55} />
        <TankCreature T={T} />
        <Human
          outfit="narrator"
          pose={seatedTyping(T)}
          position={[-4.2, 0, CH.consoleZ + 1.0]}
          rotationY={Math.PI}
        />
        <Human
          outfit="daruoxx"
          pose={idle(T)}
          position={[0.6, 0, 6.2]}
          rotationY={Math.PI - 0.2}
        />
      </Stage>
    </Grade>
  );
};

/** 32,6–35,5 s — "Era o único jeito de manter aquela coisa imóvel." Submerso, de perto. */
export const SubmergedShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const cam = keys3(t, [
    [0, [-2.6, 2.4, -0.5]],
    [2.9, [-2.4, 1.9, 1.6]],
  ]);
  return (
    <Grade>
      <Stage {...ENV.underwater}>
        <CameraRig
          position={toWorld(cam, TANK.pos, TANK.rotY)}
          target={toWorld([0, 0.8, 1.2], TANK.pos, TANK.rotY)}
          fov={STAGE.lens.normal}
          time={T}
          handheld={0.4}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} />
        <pointLight
          position={toWorld([-2.5, 3.2, 1], TANK.pos, TANK.rotY)}
          color={C.acid}
          intensity={14}
          distance={9}
        />
      </Stage>
    </Grade>
  );
};

/** 35,5–39,3 s — "Daruoxx estava analisando os níveis químicos quando o alarme disparou." */
export const AnalysisShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const a = ramp(T, E.alarm, E.alarm + 0.35);
  const pose = mixPose(leaningConsole(T), idle(T, 0.6), a * 0.7);
  pose.headY = -a * 0.75;
  pose.headX = -0.12 - a * 0.1;
  return (
    <Grade>
      <Stage {...(a > 0.5 ? ENV.chamberAlarm : ENV.chamber)}>
        <CameraRig
          position={keys3(t, [
            [0, [0.75, 1.8, 9.75]],
            [3.8, [0.45, 1.75, 9.35]],
          ])}
          target={[-1.35, 1.4, 7.3]}
          fov={STAGE.lens.normal}
          time={T}
          shake={pulse(T, E.alarm, 0.4) * 0.25}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} />
        <Human
          outfit="daruoxx"
          pose={pose}
          position={[-1.4, 0, CH.consoleZ + 0.78]}
          rotationY={Math.PI}
          expression={{ fear: a * 0.9, mouth: a * 0.25 }}
        />
        <pointLight
          position={[-1.4, 1.6, CH.consoleZ + 0.2]}
          color={a > 0.5 ? C.emergency : C.monitor}
          intensity={2.4 + a * 4}
          distance={3}
        />
      </Stage>
      <Flash amount={pulse(T, E.alarm, 0.15) * 0.25} color={C.emergency} />
    </Grade>
  );
};

/** 39,3–41,7 s — "A concentração do ácido estava caindo." O nível desce no vidro. */
export const DrainShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [3.4, 0.7, 9.2]],
            [2.4, [2.9, 0.8, 8.4]],
          ])}
          target={[0.4, 2.3, 0]}
          fov={STAGE.lens.wide}
          time={T}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} />
      </Stage>
    </Grade>
  );
};

/** 41,7–44,3 s — "Antes que pudéssemos reagir…" As garras se contraem. */
export const ClawShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const foot: Vec3 = [1.75, 0.2, 1.4];
  return (
    <Grade>
      <Stage {...ENV.underwater}>
        <CameraRig
          position={cw(
            T,
            keys3(t, [
              [0, [3.4, 0.6, 3.4]],
              [2.6, [3.05, 0.48, 2.95]],
            ]),
          )}
          target={cw(T, foot)}
          fov={STAGE.lens.normal}
          time={T}
          shake={
            (pulse(T, E.clawScrapes[0], 0.2) +
              pulse(T, E.clawScrapes[1], 0.2)) *
            0.15
          }
        />
        <ChamberSet T={T} />
        <TankCreature T={T} />
        <pointLight
          position={cw(T, [2.6, 1.6, 2.4])}
          color={C.emergency}
          intensity={8 * (0.6 + 0.4 * Math.sin(T * 5.6))}
          distance={6}
        />
        <pointLight
          position={cw(T, [1.5, 1.2, 3.2])}
          color={C.acid}
          intensity={5}
          distance={4}
        />
      </Stage>
    </Grade>
  );
};

/** 44,3–46,3 s — "…o SCP-682 começou a se mover." O corpo se ajeita no ácido raso. */
export const StirShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [6.3, 5.0, -3.3]],
            [2.0, [6.0, 4.4, -2.6]],
          ])}
          target={[0.2, 0.6, 0.2]}
          fov={STAGE.lens.wide}
          time={T}
          shake={pulse(T, E.bodyShift, 0.3) * 0.2}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} />
        <Smoke
          time={T}
          center={[0, 1.4, 0]}
          spread={[10, 0.6, 6]}
          count={12}
          color={C.acidMist}
          opacity={0.22}
          scale={3.5}
          seed="stir"
        />
      </Stage>
    </Grade>
  );
};

/** 46,3–49,7 s — "A criatura ergueu a cabeça e abriu a boca." Contra-plongée e rugido. */
export const HeadRiseShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const s = tankCreature(T);
  const head = toWorld(
    [0, 1.1 + s.headLift * 1.25, 3.6 - s.headLift * 0.3],
    s.pos,
    s.rotY,
  );
  const roar =
    ramp(T, E.roar[0], E.roar[0] + 0.15) *
    (1 - ramp(T, E.roar[1] - 0.4, E.roar[1]));
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={keys3(t, [
            [0, [4.3, 1.05, 3.7]],
            [3.4, [3.9, 0.95, 3.55]],
          ])}
          target={[head[0], head[1] - 0.2, head[2]]}
          fov={STAGE.lens.wide}
          time={T}
          handheld={1.2}
          shake={roar * 0.7 + pulse(T, E.headRise, 0.3) * 0.3}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} eyeLight />
        <Smoke
          time={T}
          center={[head[0], head[1] - 0.6, head[2]]}
          spread={[2.5, 0.8, 2]}
          count={8}
          color={C.acidSmoke}
          opacity={0.2}
          scale={2.5}
          seed="rise"
        />
      </Stage>
      <Flash amount={pulse(T, E.jawOpen, 0.12) * 0.18} color={C.emergency} />
    </Grade>
  );
};

/** 49,7–54,2 s — "O ácido escorria pelo corpo dele, mas a pele já estava se regenerando." */
export const RegenShot: React.FC<ShotProps> = ({ start }) => {
  const { t, T } = useShotTime(start);
  const lunge = ramp(T, E.lunge, E.glassBreak);
  return (
    <Grade>
      <Stage {...ENV.chamberAlarm}>
        <CameraRig
          position={cw(
            T,
            // a câmera fica dentro do tanque até o vidro estourar
            keys3(t, [
              [0, [-3.6, 2.5, 0.6]],
              [3.8, [-3.05, 2.3, 0.9]],
              [4.5, [-3.4, 2.3, 1.5]],
            ]),
          )}
          target={cw(
            T,
            keys3(t, [
              [0, [0, 1.3, 1.6]],
              [3.8, [0, 1.6, 3.4]],
            ]),
          )}
          fov={STAGE.lens.normal}
          time={T}
          shake={lunge * 0.8 + pulse(T, E.glassBreak, 0.3)}
        />
        <ChamberSet T={T} />
        <TankCreature T={T} eyeLight />
        <Smoke
          time={T}
          center={cw(T, [0, 2.2, 2]) as Vec3}
          spread={[2.5, 1, 3]}
          count={10}
          color={C.acidSteam}
          opacity={0.22}
          scale={2}
          rise={0.35}
          seed="steam"
        />
        <pointLight
          position={cw(T, [-1.5, 2.6, 2.2])}
          color={C.acid}
          intensity={6}
          distance={5}
        />
      </Stage>
      <Flash amount={pulse(T, E.glassBreak, 0.1) * 0.5} />
    </Grade>
  );
};

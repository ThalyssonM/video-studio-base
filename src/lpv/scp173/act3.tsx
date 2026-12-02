/**
 * Ato 3 (1:30,15–2:35,25): sozinho com o 173 — olhos ardendo, rádio, aproximação
 * nas piscadas, colapso, a voz no alto-falante, a porta aberta atrás de Daniel,
 * a fuga, a equipe de segurança, o 173 imóvel e o quarto escuro anos depois.
 */
import { LPV } from "../../config/lpvTheme";
import type { Shot } from "../engine/shot";
import {
  blinkCurve,
  easeIn,
  easeInOut,
  easeOut,
  lerp3,
  range,
  sine,
  walkCycle,
  type Vec3,
} from "../lib/anim";
import { EyeCloseup } from "../models/EyeCloseup";
import { Human, type Face, type Pose } from "../models/Human";
import { Flashlight, Radio, Rifle } from "../models/Props";
import { Scp173 } from "../models/Scp173";
import { BEDROOM, Bedroom } from "../sets/Bedroom";
import { CELL, ContainmentCell, type CellProps } from "../sets/ContainmentCell";
import { EyeLight } from "./act1";
import { Body, Cam } from "./common";
import {
  EYE,
  FPS,
  POS,
  at,
  flashlightPose,
  jumps,
  move,
  offset,
  riflePose,
  toward,
  yawTo,
} from "./stage";

const M = LPV.motion;
const P = LPV.people;

const HARRIS_DEAD: Vec3 = [3.5, 0, 3.95];
const bodies = (
  <>
    <Body outfit="miller" position={POS.miller} yaw={1.05} />
    <Body outfit="harris" position={HARRIS_DEAD} yaw={2.6} neck={-0.9} />
  </>
);

/** Daniel recua devagar em direção à porta durante o impasse. */
const danielAt = (T: number): Vec3 =>
  lerp3(POS.daniel, POS.danielDoor, sine(range(T, 98.8, 117)));

/** Saltos do 173 nas micro-piscadas de Daniel (cada vez mais perto). */
const BLINKS = [105.15, 105.65, 106.15];
const STEP = (k: number): Vec3 => lerp3(POS.statueStandoff, POS.statueClose, k);
const STANDOFF_JUMPS: Array<[number, Vec3]> = [
  [BLINKS[0] + 0.1, STEP(0.4)],
  [BLINKS[1] + 0.1, STEP(0.72)],
  [BLINKS[2] + 0.1, STEP(1)],
];
const statueAt = (T: number) => jumps(T, POS.statueStandoff, STANDOFF_JUMPS);

const Alone: React.FC<{ T: number; frame: number } & Partial<CellProps>> = ({
  T,
  frame,
  ...rest
}) => (
  <ContainmentCell
    frame={frame}
    time={T}
    lights={[0, 0.8, 0.35, 0]}
    flickerRate={[0, 0.015, 0.04, 0]}
    alarm={1}
    beams={0.05}
    {...rest}
  />
);

/** Daniel no impasse (lanterna apontada para o 173). */
const DanielStanding: React.FC<{
  T: number;
  target: Vec3;
  pose?: Pose;
  face?: Face;
  radio?: boolean;
  led?: number;
  position?: Vec3;
}> = ({ T, target, pose, face, radio, led = 0, position }) => {
  const p = position ?? danielAt(T);
  return (
    <Human
      outfit="daniel"
      position={p}
      yaw={yawTo(p, target)}
      breathe={T * 1.7}
      pose={pose ?? flashlightPose(0.22)}
      face={{ wide: 0.9, brow: 1, ...face }}
      rightHand={<Flashlight beam={0.1} castShadow />}
      leftHand={radio ? <Radio led={led} /> : undefined}
    />
  );
};

const RADIO_POSE: Pose = {
  ...flashlightPose(0.22),
  lArm: [-0.75, -0.45, 0.25],
  lElbow: 2.3,
  headPitch: -0.04,
};

/** Silhueta parada do lado de fora da porta. */
const Stranger = () => (
  <Human
    outfit="silhouette"
    position={[2.45, 0, 6.25]}
    yaw={Math.PI}
    castShadow
  />
);

const GUARDS: Array<{ from: Vec3; to: Vec3; seed: number }> = [
  { from: [2.5, 0, 6.4], to: [1.65, 0, 3.0], seed: 1 },
  { from: [2.6, 0, 7.4], to: [2.95, 0, 2.85], seed: 2 },
  { from: [2.4, 0, 8.2], to: [2.25, 0, 4.05], seed: 3 },
];

const Guards: React.FC<{
  T: number;
  enter: number;
  aim: (i: number, p: Vec3) => Vec3;
}> = ({ T, enter, aim }) => (
  <>
    {GUARDS.map((g, i) => {
      const k = range(T, enter + i * 0.25, enter + 1.6 + i * 0.25);
      const p = lerp3(g.from, g.to, sine(k));
      const w = walkCycle(T * 8 + i, k > 0 && k < 1 ? 0.8 : 0);
      const target = aim(i, p);
      return (
        <Human
          key={i}
          outfit="guard"
          position={[p[0], w.bob, p[2]]}
          yaw={yawTo(p, target)}
          breathe={T + i}
          pose={{
            ...riflePose(0.35),
            lHip: w.lHip,
            rHip: w.rHip,
            lKnee: w.lKnee,
            rKnee: w.rKnee,
          }}
          face={{ wide: 0.4, brow: 0.6 }}
          rightHand={<Rifle light beam={0.12} intensity={34} />}
        />
      );
    })}
  </>
);

export const act3: Array<Omit<Shot, "start" | "end">> = [
  {
    id: "32-olhos-ardendo",
    line: "Meus olhos estavam ardendo, eu sentia lágrimas escorrendo pelo rosto, mas não podia limpá-las.",
    grade: "alarm",
    render: ({ t, T }) => {
      const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(T * Math.PI * 2 * 0.9));
      return (
        <>
          <EyeLight red={pulse * 0.22} keyLight={0.85} />
          <EyeCloseup
            skin={P.skinDaniel}
            iris={P.irisBrown}
            brow={P.hairDark}
            side={-1}
            wide={0.7}
            bloodshot={0.25 + 0.75 * easeInOut(range(T, 90.3, 94.2))}
            tears={range(T, 92.2, 95.6)}
            look={[Math.sin(T * 31) * 0.004, Math.cos(T * 27) * 0.004]}
          />
          <Cam
            T={T}
            position={[-0.35, 0.0, 13.4 - t * 0.45]}
            target={[0, -0.4, 0]}
            fov={30}
            shake={0.7}
            seed={21}
          />
        </>
      );
    },
  },
  {
    id: "33-se-piscasse",
    line: "Eu sabia que se piscasse, morreria.",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173
            position={POS.statueStandoff}
            yaw={yawTo(POS.statueStandoff, d)}
          />
          {bodies}
          <group
            position={[d[0] - 0.12, 1.25, d[2] - 0.3]}
            rotation={[
              -Math.PI / 2 + 0.05,
              yawTo(d, POS.statueStandoff),
              0,
              "YXZ",
            ]}
          >
            <Flashlight beam={0.1} castShadow />
          </group>
          <Cam
            T={T}
            position={toward(d, POS.statueStandoff, 0.12, EYE)}
            target={at(POS.statueStandoff, 1.45)}
            fov={40 - t * 1.4}
            shake={1.0}
            seed={22}
          />
        </>
      );
    },
    post: ({ T }) => ({
      blink: 0.42 * blinkCurve(T, 96.85, FPS, 5, 6, 8),
      blur: 0.25 + 0.15 * Math.sin(T * 3),
      vignette: 1.15,
    }),
  },
  {
    id: "34-radio",
    line: "Comecei a gritar pelo rádio, pedi ajuda,",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173
            position={POS.statueStandoff}
            yaw={yawTo(POS.statueStandoff, d)}
          />
          {bodies}
          <DanielStanding
            T={T}
            target={POS.statueStandoff}
            pose={RADIO_POSE}
            radio
            led={Math.sin(T * 6) > 0 ? 1 : 0}
            face={{ mouth: 0.55 + 0.3 * Math.abs(Math.sin(T * 8.3)) }}
          />
          <Cam
            T={T}
            position={offset(
              toward(d, POS.statueStandoff, 1.0, 1.6),
              POS.statueStandoff,
              0,
              0.55 - t * 0.03,
              1.6,
            )}
            target={at(d, 1.55)}
            fov={36}
            shake={1.4}
            seed={23}
            fill={1.5}
          />
        </>
      );
    },
  },
  {
    id: "35-ninguem-respondeu",
    line: "pedi para alguém abrir a porta, ninguém respondeu.",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173
            position={POS.statueStandoff}
            yaw={yawTo(POS.statueStandoff, d)}
          />
          {bodies}
          <DanielStanding
            T={T}
            target={POS.statueStandoff}
            pose={
              T < 103.4
                ? RADIO_POSE
                : { ...RADIO_POSE, lArm: [-0.9, -0.4, 0.1], lElbow: 1.5 }
            }
            radio
            led={T < 103.2 && Math.sin(T * 6) > 0 ? 1 : 0}
            face={{
              mouth: T < 102.95 ? 0.5 + 0.3 * Math.abs(Math.sin(T * 8.3)) : 0.2,
            }}
          />
          <Cam
            T={T}
            position={offset(
              d,
              POS.statueStandoff,
              0.85 - t * 0.06,
              -0.32,
              1.84,
            )}
            target={at(POS.statueStandoff, 1.3)}
            fov={42}
            shake={0.9}
            seed={24}
          />
        </>
      );
    },
  },
  {
    id: "36-mais-perto",
    line: "A criatura estava cada vez mais perto.",
    grade: "alarm",
    render: ({ T, frame }) => {
      const d = danielAt(T);
      const s = statueAt(T);
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173 position={s.pos} yaw={yawTo(s.pos, d)} />
          {bodies}
          <group
            position={[d[0] - 0.12, 1.25, d[2] - 0.3]}
            rotation={[-Math.PI / 2 + 0.05, yawTo(d, s.pos), 0, "YXZ"]}
          >
            <Flashlight beam={0.1} castShadow />
          </group>
          <Cam
            T={T}
            position={toward(d, s.pos, 0.12, EYE)}
            target={at(s.pos, 1.45)}
            fov={42}
            shake={0.9}
            seed={25}
          />
        </>
      );
    },
    post: ({ T }) => ({
      blink: Math.max(...BLINKS.map((b) => blinkCurve(T, b, FPS, 2, 3, 3))),
      vignette: 1.1,
    }),
  },
  {
    id: "37-manter-abertos",
    line: "Eu tentei manter os olhos abertos,",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      const s = POS.statueClose;
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173 position={s} yaw={yawTo(s, d)} />
          {bodies}
          <DanielStanding
            T={T}
            target={s}
            pose={{
              ...flashlightPose(0.3),
              side: Math.sin(T * 1.7) * 0.05,
              lean: 0.05,
              drop: 0.03,
              lKnee: 0.12,
              rKnee: 0.1,
              headRoll: Math.sin(T * 1.3) * 0.06,
            }}
            face={{
              blink: 0.25 + 0.15 * Math.sin(T * 2.2),
              wide: 0.4,
              brow: 1,
              mouth: 0.25,
            }}
          />
          <Cam
            T={T}
            position={offset(s, d, 0.3, 0.62 - t * 0.03, 1.75)}
            target={at(d, 1.5)}
            fov={38}
            shake={0.8}
            seed={26}
            fill={1.0}
          />
        </>
      );
    },
  },
  {
    id: "38-colapso",
    line: "mas meu corpo estava entrando em colapso.",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      const s = POS.statueClose;
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173 position={s} yaw={yawTo(s, d)} />
          {bodies}
          <Cam
            T={T}
            position={toward(d, s, 0.12, EYE - 0.12 * easeIn(range(t, 0, 2)))}
            target={at(s, 1.4)}
            fov={42}
            roll={0.2 * easeInOut(range(t, 0, 2.1)) + Math.sin(T * 1.5) * 0.04}
            shake={1.6}
            seed={27}
          />
        </>
      );
    },
    post: ({ t, T }) => ({
      blink: 0.2 + 0.35 * Math.abs(Math.sin(T * 1.9)) * range(t, 0, 1.2),
      blur: 0.4 + 0.4 * range(t, 0, 2),
      double: 0.35 + 0.45 * range(t, 0, 2),
      distort: 0.35,
      vignette: 1.25,
    }),
  },
  {
    id: "39-alto-falante",
    line: "Então eu ouvi a voz do meu supervisor pelo alto-falante.",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => (
      <>
        <Alone T={T} frame={frame} speakerLed={T > 111.85 ? 1 : 0} />
        <pointLight
          position={[
            CELL.speaker[0] + 0.6,
            CELL.speaker[1] + 0.5,
            CELL.speaker[2] - 0.9,
          ]}
          color={LPV.palette.fluorescent}
          intensity={4}
          distance={3}
          decay={2}
        />
        <Cam
          T={T}
          position={move(
            t,
            dur,
            [
              CELL.speaker[0] + 0.32,
              CELL.speaker[1] - 0.28,
              CELL.speaker[2] - 1.05,
            ],
            [
              CELL.speaker[0] + 0.18,
              CELL.speaker[1] - 0.12,
              CELL.speaker[2] - 0.62,
            ],
            sine,
          )}
          target={CELL.speaker}
          fov={40}
          shake={0.4}
          seed={28}
        />
      </>
    ),
  },
  {
    id: "40-nao-olhe",
    line: "Ele disse, Daniel, não olhe para a porta.",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const d = danielAt(T);
      const s = POS.statueClose;
      const twitch = T > 116.8 && T < 117.1 ? -0.38 : 0;
      return (
        <>
          <Alone T={T} frame={frame} />
          <Scp173 position={s} yaw={yawTo(s, d)} />
          {bodies}
          <DanielStanding
            T={T}
            target={s}
            face={{ wide: 0.85, brow: 1, eyeYaw: twitch, mouth: 0.15 }}
            pose={{ ...flashlightPose(0.95), headRoll: 0.02 }}
          />
          <Cam
            T={T}
            position={offset(
              toward(d, s, 0.88 - t * 0.04, 1.66),
              s,
              0,
              0.08,
              1.66,
            )}
            target={at(d, 1.68)}
            fov={32}
            shake={0.6}
            seed={29}
            fill={1.0}
          />
        </>
      );
    },
  },
  {
    id: "41-porta-aberta",
    line: "Eu não entendi, até perceber que a porta estava aberta, e que alguém estava parado do lado de fora.",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => {
      const open = easeInOut(range(T, 119.6, 120.7));
      const s = POS.statueClose;
      return (
        <>
          <Alone T={T} frame={frame} doorOpen={open} spill={1} />
          <Scp173 position={s} yaw={yawTo(s, POS.danielDoor)} />
          {bodies}
          <DanielStanding T={T} target={s} position={POS.danielDoor} />
          {open > 0.2 ? <Stranger /> : null}
          <Cam
            T={T}
            position={move(t, dur, [-3.7, 1.75, 3.35], [-3.3, 1.7, 3.45], sine)}
            target={[2.2, 1.25, 3.5]}
            fov={54}
            shake={0.5}
            seed={30}
          />
        </>
      );
    },
  },
  {
    id: "42-nao-consegui-olhar",
    line: "Eu não sei quem era, não consegui olhar, não podia tirar os olhos da criatura.",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => {
      const s = POS.statueClose;
      const d = POS.danielDoor;
      return (
        <>
          <Alone T={T} frame={frame} doorOpen={1} spill={1.1} />
          <Scp173 position={s} yaw={yawTo(s, d)} />
          {bodies}
          <Human
            outfit="daniel"
            position={d}
            yaw={yawTo(d, s)}
            breathe={T * 1.7}
            pose={{ lArm: [-0.1, 0, 0.1], rArm: [-0.1, 0, -0.1] }}
          />
          <Stranger />
          <Cam
            T={T}
            position={move(
              t,
              dur,
              toward(d, s, 0.14, EYE),
              toward(d, s, 0.42, EYE - 0.04),
              sine,
            )}
            target={at(s, 1.5)}
            fov={40}
            shake={0.7}
            seed={31}
          />
        </>
      );
    },
    post: ({ T }) => ({ vignette: 1.1, blur: 0.15 + 0.1 * Math.sin(T * 2) }),
  },
  {
    id: "43-corre",
    line: "Então ouvi o supervisor gritar, corre!",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => {
      const s = POS.statueClose;
      const d = POS.danielDoor;
      const shout = T > 130.5;
      return (
        <>
          <Alone T={T} frame={frame} doorOpen={1} spill={1.1} />
          <Scp173 position={s} yaw={yawTo(s, d)} />
          {bodies}
          <DanielStanding
            T={T}
            target={s}
            position={d}
            pose={flashlightPose(0.95)}
            face={{ wide: shout ? 1 : 0.8, brow: 1, mouth: shout ? 0.6 : 0.1 }}
          />
          <Cam
            T={T}
            position={offset(
              toward(d, s, 0.95 - 0.5 * easeIn(range(t, 0, dur)), 1.66),
              s,
              0,
              -0.05,
              1.66,
            )}
            target={at(d, 1.7)}
            fov={34}
            shake={shout ? 2.5 : 0.6}
            seed={32}
            fill={0.7}
          />
        </>
      );
    },
  },
  {
    id: "44-joguei-para-tras",
    line: "Eu me joguei para trás,",
    grade: "alarm",
    render: ({ t, T, frame }) => {
      const s = POS.statueClose;
      const k = easeIn(range(t, 0.05, 1.3));
      const p = lerp3(POS.danielDoor, [2.5, 0, 5.5], k);
      return (
        <>
          <Alone T={T} frame={frame} doorOpen={1} spill={1.1} />
          <Scp173 position={s} yaw={yawTo(s, POS.danielDoor)} />
          {bodies}
          <DanielStanding
            T={T}
            target={s}
            position={p}
            pose={{
              ...flashlightPose(0.2),
              lean: -0.55 * k,
              lArm: [-1.6 * k, 0, 0.4 * k],
              lHip: 0.6 * k,
              lKnee: 0.5 * k,
              rHip: -0.2 * k,
            }}
            face={{ wide: 1, brow: 1, mouth: 0.5 }}
          />
          <Cam
            T={T}
            position={[-1.3, 1.5, 2.55 + t * 0.15]}
            target={[2.4, 1.15, 4.3 + t * 0.4]}
            fov={50}
            shake={3.5}
            seed={33}
          />
        </>
      );
    },
    post: ({ t }) => ({ blur: 0.25 + 0.5 * range(t, 0.4, 1.3) }),
  },
  {
    id: "45-cai-no-corredor",
    line: "atravessei a porta e caí no corredor.",
    grade: "alarm",
    render: ({ T, frame }) => {
      const s = POS.statueClose;
      const back = range(T, 132.75, 133.9);
      const fall = easeIn(range(T, 133.85, 134.3));
      const z = 5.4 + sine(back) * 0.9 + fall * 0.25;
      const close = easeInOut(range(T, 134.25, 134.95));
      return (
        <>
          <Alone T={T} frame={frame} doorOpen={1 - close} spill={1.1} />
          <Scp173 position={s} yaw={yawTo(s, POS.danielDoor)} />
          {bodies}
          <Human
            outfit="daniel"
            position={[2.45, 0.12 * fall, z]}
            yaw={Math.PI}
            breathe={T * 2}
            fall={[-(Math.PI / 2) * fall, 0, 0]}
            pose={{
              lean: -0.35 * (1 - fall),
              lArm: [-1.2, 0, 0.5],
              rArm: [-1.0, 0, -0.5],
              lHip: 0.5 + 0.4 * fall,
              rHip: 0.3,
              lKnee: 0.6 * fall,
              rKnee: 0.9 * fall,
            }}
            face={{ wide: 1, brow: 1, mouth: 0.6 }}
          />
          <Cam
            T={T}
            position={[3.75, 0.48, 8.55]}
            target={[2.4, 0.75, 5.2]}
            fov={48}
            shake={fall > 0 && fall < 1 ? 4 : 1.6}
            seed={34}
          />
        </>
      );
    },
  },
  {
    id: "46-equipe-de-seguranca",
    line: "Quando a equipe de segurança entrou, encontraram Miller e Harris mortos.",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => (
      <>
        <Alone
          T={T}
          frame={frame}
          doorOpen={easeOut(range(T, 135.3, 135.9))}
          spill={1}
          lights={[0, 0.35, 0, 0]}
          flickerRate={[0, 0.06, 0, 0]}
        />
        {bodies}
        <Guards
          T={T}
          enter={135.5}
          aim={(i, p) => {
            if (T > 138.26 && i !== 0)
              return [HARRIS_DEAD[0], -0.6, HARRIS_DEAD[2]];
            if (T > 137.6) return [POS.miller[0], -0.4, POS.miller[2]];
            return [p[0] - 1 + i, 0.4, p[2] - 4];
          }}
        />
        <Cam
          T={T}
          position={move(t, dur, [-2.6, 1.6, -2.2], [-2.3, 1.58, -1.75], sine)}
          target={[2.2, 1.0, 3.8]}
          fov={50}
          shake={0.8}
          seed={35}
        />
      </>
    ),
  },
  {
    id: "47-imovel",
    line: "SCP-173 estava de volta ao centro da cela, imóvel, como se nada tivesse acontecido.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => {
      const k = easeInOut(range(t, 0, dur));
      return (
        <>
          <ContainmentCell
            frame={frame}
            time={T}
            lights={[0, 1, 0.4, 0]}
            flickerRate={[0, 0.0, 0.01, 0]}
            alarm={1 - range(T, 140.2, 142.5)}
            doorOpen={1}
            spill={0.8}
            beams={0.08}
          />
          <Scp173 position={POS.statue} />
          {bodies}
          <Guards T={T} enter={0} aim={() => at(POS.statue, 1.1)} />
          <Cam
            T={T}
            position={lerp3(
              [1.55, 1.72, 3.6],
              [0.2, 1.62, POS.statue[2] + 0.95],
              k,
            )}
            target={lerp3([0, 1.15, POS.statue[2]], [0, 1.6, POS.statue[2]], k)}
            fov={44 - 8 * k}
            shake={0.35}
            seed={36}
          />
        </>
      );
    },
  },
  {
    id: "48-quarto-escuro",
    line: "Eu nunca mais voltei ao site 19, e até hoje, quando estou sozinho em um quarto escuro,",
    grade: "night",
    render: ({ t, T, dur }) => {
      const seat = BEDROOM.seat;
      return (
        <>
          <Bedroom time={T} />
          <Human
            outfit="daniel"
            position={seat}
            yaw={0.35}
            breathe={T}
            pose={{
              drop: 0.37,
              lHip: 1.45,
              rHip: 1.4,
              lKnee: 1.5,
              rKnee: 1.45,
              lean: 0.32 - 0.12 * sine(range(t, 3.5, 5.5)),
              lArm: [-0.55, 0, 0.12],
              rArm: [-0.55, 0, -0.12],
              lElbow: 1.0,
              rElbow: 1.0,
              headPitch: 0.25 - 0.4 * sine(range(t, 3.5, 5.5)),
            }}
            face={{ wide: 0.3 * range(t, 4, 6), brow: 0.6 }}
          />
          <Scp173
            position={BEDROOM.corner}
            yaw={yawTo(BEDROOM.corner, seat)}
            castShadow={false}
            visible={T > 151.45}
          />
          <Cam
            T={T}
            position={move(t, dur, [1.25, 1.3, 1.85], [0.55, 1.18, 1.45], sine)}
            target={[seat[0], 1.0 - 0.05 * sine(range(t, 3.5, 5.5)), seat[2]]}
            fov={44 - 8 * sine(range(t, 0, dur))}
            shake={0.6}
            seed={37}
          />
        </>
      );
    },
    post: ({ t }) => ({ fade: 1 - easeOut(range(t, 0, 0.6)) }),
  },
  {
    id: "49-nao-piscar",
    line: "eu tento não piscar.",
    grade: "night",
    render: ({ t, T }) => (
      <>
        <EyeLight keyLight={0.45} />
        <EyeCloseup
          skin={P.skinDaniel}
          iris={P.irisBrown}
          brow={P.hairDark}
          side={-1}
          wide={0.5}
          bloodshot={0.55}
          tears={0.25}
          blink={easeIn(range(T, 154.7, 155.12))}
        />
        <Cam
          T={T}
          position={[-0.3, 0.05, 12.4 - t * 0.6]}
          target={[0, -0.1, 0]}
          fov={30}
          shake={0.35}
          seed={38}
        />
      </>
    ),
    post: ({ T }) => ({
      blink: blinkCurve(T, 154.95, FPS, M.blinkClose + 3, 120, 0),
      fade: range(T, 155.08, 155.22),
    }),
  },
];

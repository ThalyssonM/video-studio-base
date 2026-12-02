/**
 * Ato 2 (0:34,75–1:30,15): a noite do incidente — procedimento, o primeiro estalo
 * (Miller), o pânico de Harris, os saltos impossíveis do 173 e o segundo estalo.
 */
import { LPV } from "../../config/lpvTheme";
import type { Shot } from "../engine/shot";
import {
  blinkCurve,
  easeIn,
  easeInOut,
  easeOut,
  keys3,
  lerp3,
  range,
  sine,
  walkCycle,
  type Vec3,
} from "../lib/anim";
import { EyeCloseup } from "../models/EyeCloseup";
import { Human } from "../models/Human";
import { Flashlight, Rifle } from "../models/Props";
import { Scp173 } from "../models/Scp173";
import { ContainmentCell, type CellProps } from "../sets/ContainmentCell";
import { EyeLight } from "./act1";
import { Body, Cam, Team } from "./common";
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
  speak,
  toward,
  yawTo,
} from "./stage";

const P = LPV.people;
const S = POS.statue;

const NIGHT_LIGHTS = [0.55, 1, 0.6, 0.35];
/** Planos junto à porta: a luminária de lá ilumina Harris no painel. */
const DOOR_LIGHTS = [0.45, 0.9, 0.6, 1.0];

const Night: React.FC<{ T: number; frame: number } & Partial<CellProps>> = ({
  T,
  frame,
  ...rest
}) => (
  <ContainmentCell
    frame={frame}
    time={T}
    lights={NIGHT_LIGHTS}
    beams={0.05}
    {...rest}
  />
);

/** Queda de luz curta (0 = apagado) ao redor de cada instante. */
const dropout = (T: number, times: number[], len = 0.08) =>
  times.some((x) => T >= x - len && T < x) ? 0 : 1;

const INSPECT: Vec3 = [0.72, 0, -0.72];
const MILLER_BACK: Vec3 = [0.45, 0, 0.55];
const DANIEL_FWD: Vec3 = [1.3, 0, 1.0];

const S26_JUMPS: Array<[number, Vec3]> = [
  [74.45, [-0.45, 0, 0.3]],
  [75.3, [-1.5, 0, -1.05]],
  [76.35, [-2.35, 0, -2.45]],
];
const S27_SPOT: Vec3 = [-1.25, 0, -3.4];

const MILLER_YAW = 1.05;
const deadMiller = (
  <Body key="miller" outfit="miller" position={POS.miller} yaw={MILLER_YAW} />
);
const HARRIS_DEAD: Vec3 = [3.5, 0, 3.95];
const deadHarris = (
  <Body
    key="harris"
    outfit="harris"
    position={HARRIS_DEAD}
    yaw={2.6}
    neck={-0.9}
  />
);

export const act2: Array<Omit<Shot, "start" | "end">> = [
  {
    id: "11-tres-funcionarios",
    line: "Naquela noite, éramos três funcionários dentro da cela,",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <Night T={T} frame={frame} />
        <Scp173 position={S} />
        <Team T={T} target={at(S, 1.0)} shadows />
        <Cam
          T={T}
          position={move(
            t,
            dur,
            [-0.5, 1.78, -3.75],
            [-0.42, 1.74, -3.35],
            sine,
          )}
          target={[0.25, 1.38, 2.0]}
          fov={46}
          shake={0.7}
        />
      </>
    ),
  },
  {
    id: "12-eu-miller-harris",
    line: "eu, Miller e um segurança chamado Harris.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const cam = (p: Vec3) =>
        offset(toward(p, S, 0.92, 1.66), S, 0, 0.12, 1.66);
      const pos = keys3(
        t,
        [
          [0, cam(POS.daniel)],
          [0.25, cam(POS.daniel)],
          [0.78, cam(POS.miller)],
          [1.2, cam(POS.miller)],
          [1.62, cam(POS.harris)],
        ],
        easeInOut,
      );
      const tgt = keys3(
        t,
        [
          [0, at(POS.daniel, 1.68)],
          [0.25, at(POS.daniel, 1.68)],
          [0.78, at(POS.miller, 1.66)],
          [1.2, at(POS.miller, 1.66)],
          [1.62, at(POS.harris, 1.7)],
        ],
        easeInOut,
      );
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173 position={S} />
          <Team T={T} target={at(S, 1.0)} />
          <Cam
            T={T}
            position={pos}
            target={tgt}
            fov={36}
            shake={0.6}
            fill={1.2}
          />
        </>
      );
    },
  },
  {
    id: "13-procedimento",
    line: "O procedimento era simples, dois mantinham os olhos na criatura enquanto o terceiro",
    grade: "cold",
    render: ({ t, T, frame, dur }) => {
      const k = range(t, 0.3, 3.0);
      const walking = k > 0 && k < 1;
      const mp = lerp3(POS.miller, INSPECT, sine(k));
      const w = walkCycle(((k * 2.6) / 0.7) * Math.PI, walking ? 0.8 : 0);
      const crouch = easeInOut(range(t, 3.0, 3.8));
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173 position={S} />
          <Team
            T={T}
            target={at(S, 1.0)}
            miller={{
              position: [mp[0], w.bob, mp[2]],
              yaw: k < 1 ? yawTo(POS.miller, INSPECT) : yawTo(INSPECT, S),
              pose: {
                ...flashlightPose(0.45 + crouch * 0.4),
                lHip: w.lHip + crouch * 1.3,
                rHip: w.rHip + crouch * 0.9,
                lKnee: w.lKnee + crouch * 1.9,
                rKnee: w.rKnee + crouch * 1.5,
                drop: crouch * 0.42,
                lean: crouch * 0.35,
              },
            }}
          />
          <Cam
            T={T}
            position={move(t, dur, [3.9, 3.55, 4.3], [3.45, 3.4, 3.75], sine)}
            target={[0.15, 0.6, -0.2]}
            fov={48}
            shake={0.5}
          />
        </>
      );
    },
  },
  {
    id: "14-inspecao-troca",
    line: "fazia a inspeção, depois trocávamos de posição.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const up = easeInOut(range(T, 47.4, 47.95));
      const back = range(T, 47.95, 49.4);
      const crouch = 1 - up;
      const mp = lerp3(INSPECT, MILLER_BACK, sine(back));
      const wm = walkCycle(
        ((back * 1.4) / 0.7) * Math.PI,
        back > 0 && back < 1 ? 0.7 : 0,
      );
      const dk = range(T, 47.75, 49.4);
      const dp = lerp3(POS.daniel, DANIEL_FWD, sine(dk));
      const wd = walkCycle(
        ((dk * 1.75) / 0.7) * Math.PI,
        dk > 0 && dk < 1 ? 0.75 : 0,
      );
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173 position={S} />
          <Team
            T={T}
            target={at(S, 0.9)}
            miller={{
              position: [mp[0], wm.bob, mp[2]],
              yaw:
                back > 0
                  ? yawTo(INSPECT, MILLER_BACK) +
                    Math.PI * (1 - Math.min(1, back * 4)) * 0
                  : yawTo(INSPECT, S),
              pose: {
                ...flashlightPose(0.75 * crouch + 0.2),
                lHip: wm.lHip + crouch * 1.3,
                rHip: wm.rHip + crouch * 0.9,
                lKnee: wm.lKnee + crouch * 1.9,
                rKnee: wm.rKnee + crouch * 1.5,
                drop: crouch * 0.42,
                lean: crouch * 0.35,
                headPitch: 0.25 * crouch,
              },
              face: { brow: 0.4 },
            }}
            daniel={{
              position: [dp[0], wd.bob, dp[2]],
              pose: {
                ...flashlightPose(0.2),
                lHip: wd.lHip,
                rHip: wd.rHip,
                lKnee: wd.lKnee,
                rKnee: wd.rKnee,
              },
            }}
          />
          <Cam
            T={T}
            position={[1.85 - t * 0.04, 1.0, -2.05]}
            target={[0.15, 0.85, -1.05]}
            fov={48}
            shake={0.6}
          />
        </>
      );
    },
  },
  {
    id: "15-olho-harris",
    line: "Ninguém podia olhar para o lado,",
    grade: "cold",
    render: ({ t, T }) => (
      <>
        <EyeLight warm keyLight={0.8} />
        <EyeCloseup
          skin={P.skinHarris}
          iris={P.irisBrown}
          brow={P.hairDark}
          side={1}
          wide={0.45}
          bloodshot={0.15}
        />
        <Cam
          T={T}
          position={[0.35, 0.15, 13.2 - t * 0.35]}
          target={[0, -0.05, 0]}
          fov={30}
          shake={0.3}
        />
      </>
    ),
  },
  {
    id: "16-olho-daniel",
    line: "ninguém podia fechar os olhos ao mesmo tempo,",
    grade: "cold",
    render: ({ t, T }) => (
      <>
        <EyeLight keyLight={0.9} />
        <EyeCloseup
          skin={P.skinDaniel}
          iris={P.irisBrown}
          brow={P.hairDark}
          side={-1}
          wide={0.55}
          bloodshot={0.25 + t * 0.03}
        />
        <Cam
          T={T}
          position={[-0.3, 0.1, 12.8 - t * 0.3]}
          target={[0, -0.05, 0]}
          fov={30}
          shake={0.35}
        />
      </>
    ),
  },
  {
    id: "17-deu-errado",
    line: "mas naquela noite alguma coisa deu errado.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <Night
          T={T}
          frame={frame}
          flickerRate={[
            0.01,
            T > 56.25 ? 0.4 : 0.012,
            0.01,
            T > 56.4 ? 0.2 : 0.005,
          ]}
        />
        <Scp173 position={S} />
        <Team T={T} target={at(S, 1.0)} shadows />
        <Cam
          T={T}
          position={move(t, dur, [2.75, 1.85, 4.35], [2.55, 1.8, 4.0], sine)}
          target={[-0.1, 1.15, S[2]]}
          fov={46}
          shake={0.7}
        />
      </>
    ),
  },
  {
    id: "18-harris-avisou",
    line: "Harris avisou que precisava piscar,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const h = POS.harris;
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173 position={S} />
          <Team
            T={T}
            target={at(S, 1.0)}
            harris={{
              face: {
                wide: 0.75,
                brow: 0.95,
                mouth: speak(T, 57.65, 58.95),
                blink: Math.min(0.55, blinkCurve(T, 58.7, FPS, 3, 2, 4)),
              },
            }}
          />
          <Cam
            T={T}
            position={offset(
              toward(h, S, 0.82 - t * 0.05, 1.64),
              S,
              0,
              -0.14,
              1.64,
            )}
            target={at(h, 1.7)}
            fov={34}
            shake={0.7}
            fill={1.1}
          />
        </>
      );
    },
  },
  {
    id: "19-miller-respondeu",
    line: "Miller respondeu que estava olhando.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const m = POS.miller;
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173 position={S} />
          <Team
            T={T}
            target={at(S, 1.0)}
            miller={{
              face: { wide: 0.45, brow: 0.5, mouth: speak(T, 59.85, 60.95) },
            }}
          />
          <Cam
            T={T}
            position={offset(
              toward(m, S, 0.8 - t * 0.04, 1.64),
              S,
              0,
              0.13,
              1.64,
            )}
            target={at(m, 1.68)}
            fov={34}
            shake={0.6}
            fill={0.8}
          />
        </>
      );
    },
  },
  {
    id: "20-estalo",
    line: "Eu também estava, então ouvimos um estalo.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const out = T >= 63.2;
      return (
        <>
          <Night
            T={T}
            frame={frame}
            lights={out ? [0, 0, 0, 0] : NIGHT_LIGHTS}
            flickerRate={[0.01, T > 62.8 ? 0.3 : 0.01, 0.01, 0.01]}
            ambient={out ? 0 : 1}
            dust={!out}
          />
          <Scp173 position={S} />
          <Team
            T={T}
            target={at(S, 1.0)}
            daniel={{ light: !out }}
            miller={{ light: !out }}
            harris={{ light: !out, face: { blink: 0.9 } }}
            shadows
          />
          <Cam
            T={T}
            position={offset(POS.daniel, S, 1.0 - t * 0.06, -0.38, 1.82)}
            target={at(S, 1.35)}
            fov={44}
            shake={0.6}
          />
        </>
      );
    },
    post: ({ T }) => ({ exposure: T >= 63.2 ? 0.0 : 1 }),
  },
  {
    id: "21-ao-lado-de-miller",
    line: "(estalo)",
    grade: "cold",
    render: ({ t, T, frame }) => (
      <>
        <Night T={T} frame={frame} flickerRate={[0.05, 0.08, 0.05, 0.05]} />
        <Scp173
          position={POS.statueMiller}
          yaw={yawTo(POS.statueMiller, POS.miller)}
        />
        <Team
          T={T}
          target={at(POS.statueMiller, 1.0)}
          miller={{ hidden: true }}
          daniel={{ face: { wide: 1, brow: 1, mouth: 0.3 } }}
          harris={{ face: { wide: 1, brow: 1 } }}
        />
        <Body
          outfit="miller"
          position={POS.miller}
          yaw={MILLER_YAW}
          fall={0.22 * easeIn(range(t, 0.15, 0.84))}
          neck={0.95}
        />
        <Cam
          T={T}
          position={[-0.75, 1.55, 3.65]}
          target={[0.45, 1.3, 1.5]}
          fov={40}
          shake={1.8}
          seed={8}
        />
      </>
    ),
    post: ({ t }) => ({
      flash: [
        0.05 * (1 - range(t, 0, 0.12)),
        0.05 * (1 - range(t, 0, 0.12)),
        0.06 * (1 - range(t, 0, 0.12)),
      ],
    }),
  },
  {
    id: "22-miller-caiu",
    line: "Miller caiu no chão, seu pescoço estava quebrado.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const fall = 0.22 + 0.78 * easeIn(range(t, 0, 0.5));
      const roll = easeOut(range(t, 0.4, 3.2));
      return (
        <>
          <Night T={T} frame={frame} flickerRate={[0.02, 0.03, 0.02, 0.02]} />
          <Scp173
            position={POS.statueMiller}
            yaw={yawTo(POS.statueMiller, POS.miller)}
          />
          <Team
            T={T}
            target={at(POS.statueMiller, 1.0)}
            miller={{ hidden: true }}
          />
          <Body
            outfit="miller"
            position={POS.miller}
            yaw={MILLER_YAW}
            fall={fall}
            neck={0.95}
          />
          <group
            position={[0.55 - roll * 0.2, 0.028, 2.35 + roll * 0.15]}
            rotation={[0, -2.0 + roll * 1.2, Math.PI / 2]}
          >
            <Flashlight beam={0.08} intensity={12} castShadow />
          </group>
          <Cam
            T={T}
            position={[1.55, 0.34, 3.75 - t * 0.05]}
            target={[-0.2, 0.3, 2.3]}
            fov={44}
            shake={0.5}
            fill={0.6}
          />
        </>
      );
    },
  },
  {
    id: "23-gritei",
    line: "Eu gritei para Harris não desviar os olhos,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const d = POS.daniel;
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173
            position={POS.statueMiller}
            yaw={yawTo(POS.statueMiller, POS.miller)}
          />
          {deadMiller}
          <Team
            T={T}
            target={at(POS.statueMiller, 1.0)}
            miller={{ hidden: true }}
            daniel={{
              face: {
                wide: 1,
                brow: 1,
                mouth: T < 69.95 ? 0.75 + 0.2 * Math.sin(T * 9) : 0.3,
              },
              pose: { ...flashlightPose(0.85), headYaw: 0.25, lean: 0.05 },
            }}
          />
          <Cam
            T={T}
            position={offset(
              toward(d, POS.statueMiller, 0.78 - t * 0.04, 1.64),
              POS.statueMiller,
              0,
              -0.18,
              1.64,
            )}
            target={at(d, 1.7)}
            fov={34}
            shake={1.4}
            seed={5}
            fill={1.3}
          />
        </>
      );
    },
  },
  {
    id: "24-panico",
    line: "mas ele entrou em pânico,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const h = POS.harris;
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173
            position={POS.statueMiller}
            yaw={yawTo(POS.statueMiller, POS.miller)}
          />
          {deadMiller}
          <Team
            T={T}
            target={at(POS.statueMiller, 1.0)}
            miller={{ hidden: true }}
            harris={{
              pose: {
                ...riflePose(0.5),
                headYaw: -1.0 * easeInOut(range(t, 0.4, 1.3)),
                lean: -0.05,
              },
              face: {
                wide: 1,
                brow: 1,
                mouth: 0.35 + 0.15 * Math.sin(T * 11),
                eyeYaw: Math.sin(T * 7) * 0.25 - 0.3 * range(t, 0.4, 1.3),
              },
            }}
          />
          <Cam
            T={T}
            position={offset(
              toward(h, POS.statueMiller, 0.72, 1.66),
              POS.statueMiller,
              0,
              0.1,
              1.66,
            )}
            target={at(h, 1.7)}
            fov={36}
            shake={2.2}
            seed={9}
            fill={1.3}
          />
        </>
      );
    },
  },
  {
    id: "25-correu",
    line: "tentou correr até a porta.",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const k = easeInOut(range(t, 0.05, 1.67)) * 0.8;
      const hp = lerp3(POS.harris, POS.harrisPanel, k);
      const w = walkCycle(t * 9.5, 1.25);
      return (
        <>
          <Night T={T} frame={frame} />
          <Scp173
            position={POS.statueMiller}
            yaw={yawTo(POS.statueMiller, POS.miller)}
          />
          {deadMiller}
          <Team
            T={T}
            target={at(POS.statueMiller, 1.0)}
            miller={{ hidden: true }}
            harris={{
              position: [hp[0], w.bob * 1.4, hp[2]],
              yaw: yawTo(POS.harris, POS.harrisPanel),
              pose: {
                ...riflePose(1.0),
                lHip: w.lHip * 1.3,
                rHip: w.rHip * 1.3,
                lKnee: w.lKnee * 1.4,
                rKnee: w.rKnee * 1.4,
                lean: 0.25,
              },
              face: { wide: 1, brow: 1, mouth: 0.5 },
              beam: 0.06,
            }}
          />
          <Cam
            T={T}
            position={[3.1, 1.62, 4.35]}
            target={[-0.5, 1.2, 1.2]}
            fov={46}
            shake={3.5}
            seed={11}
          />
        </>
      );
    },
  },
  {
    id: "26-se-mover",
    line: "Eu vi a criatura se mover, não foi como uma pessoa correndo,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const j = jumps(T, POS.statueMiller, S26_JUMPS);
      const lit = dropout(
        T,
        S26_JUMPS.map(([x]) => x),
      );
      const look = keys3(
        T,
        [
          [73.42, at(POS.statueMiller, 1.2)],
          [74.45, at(POS.statueMiller, 1.2)],
          [74.75, at(S26_JUMPS[0][1], 1.2)],
          [75.3, at(S26_JUMPS[0][1], 1.2)],
          [75.6, at(S26_JUMPS[1][1], 1.2)],
          [76.35, at(S26_JUMPS[1][1], 1.2)],
          [76.65, at(S26_JUMPS[2][1], 1.2)],
        ],
        easeOut,
      );
      return (
        <>
          <Night
            T={T}
            frame={frame}
            lights={NIGHT_LIGHTS.map((l) => l * lit)}
            ambient={lit}
          />
          <Scp173
            position={j.pos}
            yaw={yawTo(j.pos, POS.daniel)}
            smear={j.smear}
          />
          {deadMiller}
          <Team
            T={T}
            target={at(j.pos, 1.0)}
            miller={{ hidden: true }}
            daniel={{ hidden: true }}
            harris={{ hidden: true }}
          />
          <group
            position={[POS.daniel[0] - 0.15, 1.25, POS.daniel[2] - 0.35]}
            rotation={[-Math.PI / 2 + 0.06, yawTo(POS.daniel, j.pos), 0, "YXZ"]}
          >
            <Flashlight beam={0.1} castShadow />
          </group>
          <Cam
            T={T}
            position={toward(POS.daniel, j.pos, 0.12, EYE)}
            target={look}
            fov={46 - t * 1.2}
            shake={0.8 + j.jolt * 6}
            seed={13}
          />
        </>
      );
    },
    post: ({ T }) => {
      const j = jumps(T, POS.statueMiller, S26_JUMPS);
      return {
        exposure:
          dropout(
            T,
            S26_JUMPS.map(([x]) => x),
          ) *
          (1 - j.jolt * 0.3),
        chroma: 0.35 + j.jolt * 1.5,
      };
    },
  },
  {
    id: "27-arrancada",
    line: "foi como se ela tivesse sido arrancada de um lugar e colocada em outro.",
    grade: "cold",
    render: ({ T, frame }) => {
      const gone = T >= 78.42;
      const lit = dropout(T, [78.42], 0.1);
      const pan = easeInOut(range(T, 79.7, 80.02));
      const target = lerp3(at(S27_SPOT, 1.25), at(POS.statueFar, 1.25), pan);
      return (
        <>
          <Night
            T={T}
            frame={frame}
            lights={NIGHT_LIGHTS.map((l) => l * lit)}
            ambient={lit}
          />
          {gone ? (
            <Scp173
              position={POS.statueFar}
              yaw={yawTo(POS.statueFar, POS.daniel)}
            />
          ) : (
            <Scp173 position={S27_SPOT} yaw={yawTo(S27_SPOT, POS.daniel)} />
          )}
          {deadMiller}
          <group
            position={[POS.daniel[0] - 0.15, 1.25, POS.daniel[2] - 0.35]}
            rotation={[
              -Math.PI / 2 + 0.06,
              yawTo(POS.daniel, gone && pan > 0.5 ? POS.statueFar : S27_SPOT),
              0,
              "YXZ",
            ]}
          >
            <Flashlight beam={0.1} />
          </group>
          <Cam
            T={T}
            position={toward(POS.daniel, S27_SPOT, 0.12, EYE)}
            target={target}
            fov={30}
            shake={0.9}
            seed={14}
          />
        </>
      );
    },
    post: ({ T }) => {
      const panSpeed = range(T, 79.7, 79.86) * (1 - range(T, 79.86, 80.02));
      return { exposure: dropout(T, [78.42], 0.1), blur: panSpeed * 1.6 };
    },
  },
  {
    id: "28-outro-lado",
    line: "Em um segundo estava do outro lado da sala,",
    grade: "cold",
    render: ({ t, T, frame }) => (
      <>
        <Night
          T={T}
          frame={frame}
          lights={DOOR_LIGHTS}
          flickerRate={[0.02, 0.02, 0.02, 0.03]}
        />
        <Scp173
          position={POS.statueFar}
          yaw={yawTo(POS.statueFar, POS.harrisPanel)}
        />
        {deadMiller}
        <HarrisAtPanel T={T} />
        <Team
          T={T}
          target={at(POS.statueFar, 1.0)}
          miller={{ hidden: true }}
          harris={{ hidden: true }}
        />
        <Cam
          T={T}
          position={[3.0, 1.8, -4.85 + t * 0.03]}
          target={[4.5, 1.25, 3.0]}
          fov={50}
          shake={0.6}
          seed={15}
        />
      </>
    ),
  },
  {
    id: "29-atras-de-harris",
    line: "no seguinte estava atrás de Harris.",
    grade: "cold",
    render: ({ t, T, frame }) => (
      <>
        <Night
          T={T}
          frame={frame}
          lights={DOOR_LIGHTS}
          flickerRate={[0.02, 0.03, 0.02, 0.04]}
        />
        <Scp173
          position={POS.statueBehindHarris}
          yaw={yawTo(POS.statueBehindHarris, POS.harrisPanel)}
        />
        {deadMiller}
        <HarrisAtPanel T={T} />
        <Team
          T={T}
          target={at(POS.statueBehindHarris, 1.0)}
          miller={{ hidden: true }}
          harris={{ hidden: true }}
        />
        <Cam
          T={T}
          position={[1.25, 1.65, 1.85 + t * 0.05]}
          target={[3.55, 1.3, 4.15]}
          fov={44}
          shake={0.7}
          seed={16}
        />
      </>
    ),
  },
  {
    id: "30-outro-estalo",
    line: "Eu ouvi outro estalo,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const out = T >= 87.3 && T < 87.62;
      const after = T >= 87.62;
      return (
        <>
          <Night
            T={T}
            frame={frame}
            lights={
              out ? [0, 0, 0, 0] : after ? [0, 0.85, 0.5, 0.7] : DOOR_LIGHTS
            }
            flickerRate={[0.2, 0.25, 0.2, 0.3]}
            ambient={out ? 0 : 1}
          />
          {after ? (
            <>
              <Scp173
                position={POS.statueStandoff}
                yaw={yawTo(POS.statueStandoff, POS.daniel)}
              />
              {deadHarris}
            </>
          ) : (
            <>
              <Scp173
                position={POS.statueBehindHarris}
                yaw={yawTo(POS.statueBehindHarris, POS.harrisPanel)}
              />
              <HarrisAtPanel T={T} />
            </>
          )}
          {deadMiller}
          <Team
            T={T}
            target={at(
              after ? POS.statueStandoff : POS.statueBehindHarris,
              1.0,
            )}
            miller={{ hidden: true }}
            harris={{ hidden: true }}
            daniel={{ light: !out }}
          />
          <Cam
            T={T}
            position={[1.3, 1.65, 1.95 + t * 0.04]}
            target={[3.55, 1.1, 4.1]}
            fov={46}
            shake={after ? 1.5 : 0.8}
            seed={17}
          />
        </>
      );
    },
    post: ({ T }) => ({ exposure: T >= 87.3 && T < 87.62 ? 0 : 1 }),
  },
  {
    id: "31-sozinho",
    line: "fiquei sozinho com aquilo.",
    grade: "alarm",
    render: ({ t, T, frame, dur }) => (
      <>
        <Night
          T={T}
          frame={frame}
          lights={[0, 0.85, 0.35, 0]}
          flickerRate={[0, 0.02, 0.05, 0]}
          alarm={easeInOut(range(T, 88.4, 89.4))}
        />
        <Scp173
          position={POS.statueStandoff}
          yaw={yawTo(POS.statueStandoff, POS.daniel)}
        />
        {deadMiller}
        {deadHarris}
        <Team
          T={T}
          target={at(POS.statueStandoff, 1.0)}
          miller={{ hidden: true }}
          harris={{ hidden: true }}
          daniel={{ face: { wide: 1, brow: 1 } }}
        />
        <Cam
          T={T}
          position={move(t, dur, [-4.05, 3.6, 4.55], [-3.95, 3.5, 4.4], sine)}
          target={[1.1, 0.55, 1.0]}
          fov={52}
          shake={0.2}
        />
      </>
    ),
  },
];

/** Harris tentando abrir a porta pelo painel, de frente para a parede. */
const HarrisAtPanel: React.FC<{ T: number }> = ({ T }) => {
  const pound = Math.abs(Math.sin(T * 7.5));
  return (
    <Human
      outfit="harris"
      position={POS.harrisPanel}
      yaw={0.25}
      breathe={T * 2.2}
      pose={{
        rArm: [-1.55 - pound * 0.25, 0.1, -0.1],
        rElbow: 0.5 + pound * 0.4,
        lArm: [-0.6, 0.2, 0.3],
        lElbow: 0.9,
        headYaw: Math.sin(T * 2.3) * 0.5,
        lean: 0.1,
      }}
      face={{ wide: 1, brow: 1, mouth: 0.45 + 0.2 * Math.sin(T * 9) }}
      leftHand={<Rifle light beam={0.04} intensity={14} />}
    />
  );
};

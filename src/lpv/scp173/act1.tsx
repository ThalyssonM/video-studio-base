/**
 * Ato 1 (0:00–0:34,75): abertura, Daniel e o Site-19, sala de observação,
 * a estátua e a lembrança do homem que piscou.
 */
import { LPV } from "../../config/lpvTheme";
import type { Shot } from "../engine/shot";
import { AimedSpot } from "../fx/Lights";
import {
  blinkCurve,
  easeInOut,
  easeOut,
  range,
  sine,
  walkCycle,
} from "../lib/anim";
import { EyeCloseup } from "../models/EyeCloseup";
import { Human } from "../models/Human";
import { Clipboard, Flashlight } from "../models/Props";
import { Scp173 } from "../models/Scp173";
import { ContainmentCell } from "../sets/ContainmentCell";
import { Corridor } from "../sets/Corridor";
import { Body, Cam } from "./common";
import { FPS, POS, move, offset, yawTo } from "./stage";

const M = LPV.motion;
const PAL = LPV.palette;
const P = LPV.people;
const S = POS.statue;

/** Close de olho: iluminação própria (fundo preto). */
export const EyeLight: React.FC<{
  red?: number;
  keyLight?: number;
  warm?: boolean;
}> = ({ red = 0, keyLight = 1, warm = false }) => (
  <>
    <color attach="background" args={[PAL.void]} />
    <hemisphereLight args={["#56707c", "#100808", 0.22]} />
    <AimedSpot
      position={[1.5, 7, 8]}
      target={[0, 0, 0]}
      color={warm ? PAL.flashlight : PAL.fluorescent}
      intensity={150 * keyLight}
      angle={0.45}
      penumbra={0.9}
      castShadow
    />
    {red > 0 ? (
      <pointLight
        position={[-5, -1, 4]}
        color={PAL.emergencyRed}
        intensity={40 * red}
        distance={14}
        decay={1.5}
      />
    ) : null}
  </>
);

/** Memória: um homem diante da estátua sob a luz vermelha. */
const memoryCell = (frame: number, T: number) => (
  <ContainmentCell
    frame={frame}
    time={T}
    lights={[0, 0.75, 0.3, 0]}
    flickerRate={[0, 0.05, 0.02, 0]}
    alarm={1}
    beams={0.05}
    obsLight={0}
    ambient={0.9}
  />
);
const MEMORY_MAN: [number, number, number] = [0.15, 0, 1.6];
const OBS_DANIEL: [number, number, number] = [-5.8, 1.45, 0.05];

export const act1: Array<Omit<Shot, "start" | "end">> = [
  {
    id: "01-abertura",
    line: "SCP-173,",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <ContainmentCell
          frame={frame}
          time={T}
          lights={[0, 1, 0, 0]}
          flickerRate={[0, 0.03, 0, 0]}
          beams={0.09}
          obsLight={0}
        />
        <Scp173 position={S} />
        <Cam
          T={T}
          position={move(t, dur, [0.35, 1.55, 4.4], [0.25, 1.5, 3.55], sine)}
          target={[0, 1.25, S[2]]}
          fov={42}
        />
      </>
    ),
    post: ({ t }) => ({ fade: 1 - easeOut(range(t, 0, 1.0)) }),
  },
  {
    id: "02-rosto",
    line: "eu sobrevivi à criatura que mata quando você pisca.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <ContainmentCell
          frame={frame}
          time={T}
          lights={[0, 1, 0, 0]}
          flickerRate={[0, 0.02, 0, 0]}
          beams={0.07}
          obsLight={0}
        />
        <Scp173 position={S} />
        <pointLight
          position={[0.6, 1.3, 0.2]}
          color={PAL.fluorescent}
          intensity={0.8}
          distance={3}
        />
        <Cam
          T={T}
          position={move(t, dur, [0.18, 1.62, 0.75], [0.12, 1.62, 0.3], sine)}
          target={[0, 1.58, S[2]]}
          fov={34}
          shake={0.7}
        />
      </>
    ),
    post: ({ T }) => ({ blink: blinkCurve(T, 5.08, FPS, M.blinkClose, 30, 0) }),
  },
  {
    id: "03-mais-perto",
    line: "(pausa)",
    grade: "cold",
    render: ({ T, frame }) => (
      <>
        <ContainmentCell
          frame={frame}
          time={T}
          lights={[0, 1, 0, 0]}
          flickerRate={[0, 0.0, 0, 0]}
          beams={0.05}
          obsLight={0}
        />
        <Scp173 position={[0, 0, S[2] + 0.62]} />
        <pointLight
          position={[0.5, 1.4, 0.4]}
          color={PAL.fluorescent}
          intensity={0.8}
          distance={3}
        />
        <Cam
          T={T}
          position={[0.12, 1.62, 0.3]}
          target={[0, 1.6, S[2]]}
          fov={34}
          shake={0.4}
        />
      </>
    ),
    post: ({ t }) => ({
      blink: 1 - easeOut(range(t, 0, 0.16)),
      fade: easeInOut(range(t, 0.72, 1.02)),
    }),
  },
  {
    id: "04-daniel-corredor",
    line: "Meu nome é Daniel, eu trabalhava no site 19,",
    grade: "cold",
    render: ({ t, T, frame }) => {
      const dist = t * 0.92;
      const z = -11 + dist;
      const w = walkCycle((dist / 0.72) * Math.PI, 0.85);
      return (
        <>
          <Corridor frame={frame} time={T} focusZ={z} />
          <Human
            outfit="daniel"
            position={[0.25 + w.sway * 0.4, w.bob, z]}
            yaw={0.02}
            breathe={T}
            pose={{
              lHip: w.lHip,
              rHip: w.rHip,
              lKnee: w.lKnee,
              rKnee: w.rKnee,
              rArm: [w.rArm, 0, -0.08],
              lArm: [-0.75, 0.1, 0.12],
              lElbow: 1.25,
              headPitch: 0.12 - 0.12 * sine(range(t, 1.6, 2.4)),
              twist: w.sway,
            }}
            face={{ brow: 0.15 }}
            leftHand={<Clipboard />}
          />
          <Cam
            T={T}
            position={[0.05, 1.62, z + 2.7]}
            target={[0.2, 1.48, z - 1]}
            fov={40}
            shake={1.2}
            fill={1.6}
          />
        </>
      );
    },
  },
  {
    id: "05-site-19",
    line: "uma instalação onde mantínhamos coisas que nunca deveriam existir.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <Corridor
          frame={frame}
          time={T}
          focusZ={-27}
          badFixture={8}
          badRate={T > 12.3 ? 0.3 : 0.02}
          beams={0.05}
        />
        <Cam
          T={T}
          position={move(
            t,
            dur,
            [-0.55, 1.35, -18.5],
            [-0.3, 1.42, -25.5],
            sine,
          )}
          target={[0.1, 1.3, -34]}
          fov={44}
        />
      </>
    ),
  },
  {
    id: "06-observacao",
    line: "Durante quase dois anos, meu trabalho foi observar uma criatura conhecida como SCP-173.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <ContainmentCell
          frame={frame}
          time={T}
          lights={[0.55, 1, 0.55, 0]}
          beams={0.06}
          obsLight={1}
        />
        <Scp173 position={S} />
        <Human
          outfit="daniel"
          position={OBS_DANIEL}
          yaw={yawTo(OBS_DANIEL, S)}
          breathe={T}
          pose={{
            lArm: [-0.75, 0.1, 0.12],
            lElbow: 1.2,
            rArm: [-0.25, 0, -0.1],
            rElbow: 0.5,
            headPitch: 0.32,
          }}
          face={{ brow: 0.2 }}
          leftHand={<Clipboard />}
        />
        <Cam
          T={T}
          position={move(
            t,
            dur,
            offset(OBS_DANIEL, S, 1.3, 0.62, 3.42),
            offset(OBS_DANIEL, S, 0.85, 0.5, 3.3),
            easeInOut,
          )}
          target={move(t, dur, [-1.2, 1.7, -0.9], [0, 1.4, S[2]], easeInOut)}
          fov={46 - 8 * easeInOut(range(t, 0, dur))}
          shake={0.8}
        />
      </>
    ),
  },
  {
    id: "07-estatua-velha",
    line: "Ela parecia uma estátua velha,",
    grade: "cold",
    render: ({ t, T, frame, dur }) => (
      <>
        <ContainmentCell
          frame={frame}
          time={T}
          lights={[0, 1, 0, 0]}
          beams={0.08}
          obsLight={0}
        />
        <Scp173 position={S} />
        <AimedSpot
          position={[1.2, 0.5, S[2] + 1.8]}
          target={[0, 1.0, S[2]]}
          color={PAL.fluorescent}
          intensity={4}
          angle={0.6}
          penumbra={0.9}
        />
        <Cam
          T={T}
          position={[0.55, 0.32, S[2] + 1.35]}
          target={move(t, dur, [0, 0.15, S[2]], [0, 1.55, S[2]], easeInOut)}
          fov={52}
          shake={0.6}
        />
      </>
    ),
  },
  {
    id: "08-concreto",
    line: "feita de concreto, com manchas de sujeira e uma aparência grotesca.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => {
      const a = 1.15 - 1.0 * easeInOut(range(t, 0, dur));
      const r = 0.95;
      return (
        <>
          <ContainmentCell
            frame={frame}
            time={T}
            lights={[0, 1, 0, 0]}
            beams={0.05}
            obsLight={0}
          />
          <Scp173 position={S} />
          <AimedSpot
            position={[1.4, 1.9, S[2] + 0.4]}
            target={[0, 1.5, S[2]]}
            color={PAL.fluorescent}
            intensity={3}
            angle={0.4}
            penumbra={0.8}
          />
          <Cam
            T={T}
            position={[Math.sin(a) * r, 1.66, S[2] + Math.cos(a) * r]}
            target={[0, 1.58, S[2]]}
            fov={33}
            shake={0.5}
          />
        </>
      );
    },
  },
  {
    id: "09-nao-era-estatua",
    line: "Mas aquilo não era uma estátua.",
    grade: "cold",
    render: ({ t, T, frame, dur }) => {
      const dark = T > 29.24 && T < 29.5;
      const moved = T >= 29.5;
      return (
        <>
          <ContainmentCell
            frame={frame}
            time={T}
            lights={dark ? [0, 0, 0, 0] : [0, 1, 0, 0]}
            flickerRate={[0, 0.0, 0, 0]}
            beams={0.04}
            obsLight={0}
            dust={!dark}
          />
          <Scp173 position={[0, 0, S[2] + (moved ? 0.2 : 0)]} />
          {dark ? null : (
            <AimedSpot
              position={[0.9, 1.7, S[2] + 1.0]}
              target={[0, 1.6, S[2]]}
              color={PAL.fluorescent}
              intensity={2.5}
              angle={0.5}
              penumbra={0.9}
            />
          )}
          <Cam
            T={T}
            position={move(
              t,
              dur,
              [0.05, 1.63, S[2] + 0.85],
              [0.03, 1.63, S[2] + 0.7],
              sine,
            )}
            target={[0, 1.62, S[2]]}
            fov={36}
            shake={0.3}
          />
        </>
      );
    },
    post: ({ T }) => ({ exposure: T > 29.24 && T < 29.5 ? 0.15 : 1 }),
  },
  {
    id: "10a-lembranca",
    line: "Eu vi um homem morrer na minha frente",
    grade: "memory",
    render: ({ t, T, frame }) => (
      <>
        {memoryCell(frame, T)}
        <Scp173 position={[0, 0, -0.9]} />
        <Human
          outfit="guard"
          position={MEMORY_MAN}
          yaw={Math.PI - 0.05}
          breathe={T * 1.6}
          pose={{
            rArm: [-1.32 + Math.sin(T * 9) * 0.012, 0.05, -0.12],
            rElbow: 0.12,
            lArm: [-0.1, 0, 0.1],
            lElbow: 0.3,
          }}
          face={{ wide: 0.8, brow: 0.9 }}
          rightHand={<Flashlight beam={0.12} />}
        />
        <Cam
          T={T}
          position={[0.75, 1.72, 4.3 - t * 0.08]}
          target={[0.05, 1.2, -0.6]}
          fov={44}
          shake={0.8}
        />
      </>
    ),
  },
  {
    id: "10b-piscou",
    line: "porque piscou",
    grade: "memory",
    render: ({ T }) => (
      <>
        <EyeLight red={0.35} />
        <EyeCloseup
          skin={P.skinGuard}
          iris={P.irisGreen}
          brow={P.hairBrown}
          wide={0.4}
          bloodshot={0.2}
          blink={blinkCurve(T, 32.52, FPS, 4, 60, 0)}
        />
        <Cam
          T={T}
          position={[0.3, 0.1, 12.5]}
          target={[0, -0.1, 0]}
          fov={30}
          shake={0.4}
        />
      </>
    ),
  },
  {
    id: "10c-escuro",
    line: "por menos de",
    grade: "memory",
    render: ({ T }) => (
      <Cam T={T} position={[0, 1.6, 4]} target={[0, 1.2, 0]} fov={40} />
    ),
    post: () => ({ fade: 1 }),
  },
  {
    id: "10d-morto",
    line: "um segundo.",
    grade: "memory",
    render: ({ t, T, frame }) => (
      <>
        {memoryCell(frame, T)}
        <Scp173 position={[0.05, 0, 1.05]} yaw={0.1} />
        <Body outfit="guard" position={[0.65, 0, 1.75]} yaw={-0.4} />
        <group position={[-0.2, 0.03, 2.35]} rotation={[0, 1.1, Math.PI / 2]}>
          <Flashlight beam={0.06} intensity={14} />
        </group>
        <Cam
          T={T}
          position={[0.75, 1.72, 4.22 - t * 0.04]}
          target={[0.05, 1.0, -0.2]}
          fov={44}
          shake={0.5}
        />
      </>
    ),
    post: ({ t, dur }) => ({ fade: easeInOut(range(t, dur - 0.45, dur)) }),
  },
];

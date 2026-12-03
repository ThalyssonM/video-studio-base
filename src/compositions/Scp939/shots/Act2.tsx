import { HORROR } from "../../../config/theme";
import { Dust, Smoke, Sparks } from "../../../components/horror3d/Atmosphere";
import { Creature } from "../../../components/horror3d/Creature";
import { CORRIDOR, Corridor, HangingLamp, Room } from "../../../components/horror3d/Environment";
import { Researcher } from "../../../components/horror3d/Researcher";
import { ShotCamera } from "../../../components/horror3d/ShotCamera";
import { Stage } from "../../../components/horror3d/Stage";
import { idle, mixPose, scared, walk, withPose } from "../../../components/horror3d/poses";
import { flicker, noise1 } from "../../../components/horror3d/util";
import { creatureGait, lerp, type ShotProps, smooth, useShotTime, wingDoors } from "../shared";

const C = HORROR.colors;
const H = CORRIDOR.height;

/** 43.95 — "Até que ouvimos uma voz no corredor": param e viram a cabeça. */
export const VoiceHeard: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const stop = smooth(T, 44.3, 44.75);
  const turn = smooth(T, 45.0, 45.5);
  const z = -10 + Math.min(t, 0.75) * 0.9;
  const base = (ph: number, seed: number) => mixPose(walk(ph, 0.3), idle(t, seed, 0.7), stop);
  return (
    <Stage dur={dur} fog={[3, 24]}>
      <ShotCamera frame={frame} position={[0.1, 1.62, z + 3.0 - k * 0.5]} target={[0, 1.5, z]} fov={36} />
      <Corridor length={40} lamp={(i) => flicker(frame, i, 0.02)} focusZ={z} doors={wingDoors("green")} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...base(t * 0.85, 1), headYaw: turn * 1.15, torsoYaw: turn * 0.35 })}
        expression={{ ...scared(t, turn * 0.8, 1), gazeX: turn }}
        position={[-0.5, 0, z]}
      />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...base(t * 0.85 + 0.5, 2), headYaw: turn * 1.0, torsoYaw: turn * 0.3, lShoulder: [-0.6, 0.15], lElbow: -1.1 })}
        expression={{ ...scared(t, turn * 0.7, 2), gazeX: turn }}
        position={[0.5, 0, z - 0.1]}
        holdTablet
      />
      <Dust frame={frame} center={[0, 1.8, z + 1]} size={[3, 2, 5]} opacity={0.3} />
    </Stage>
  );
};

/** 46.45 — "Darwalks, me ajuda": ponto de vista para o fundo escuro e vazio. */
export const EmptyCorridorPOV: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const far = (i: number) => (i >= 6 ? flicker(frame, i * 3, 0.45) * 0.7 : i >= 4 ? 0 : 0.6);
  const shadow = smooth(T, 47.7, 48.3);
  return (
    <Stage dur={dur} fog={[2, 30]}>
      <ShotCamera frame={frame} position={[-0.3, 1.62, -6 - k * 0.6]} target={[0.1, 1.2, -30]} fov={lerp(38, 26, k)} handheld={0.014} />
      <Corridor length={40} lamp={far} focusZ={-26} maxLights={3} doors={wingDoors("green")} />
      {/* algo cruza o fundo, quase invisível */}
      <Creature pose={creatureGait(T, 1.4, 0.9)} position={[lerp(-2.6, 3, shadow), 0, -29]} rotationY={Math.PI / 2} scale={0.8} shadowed={0.92} />
      <Smoke frame={frame} center={[0, 0.4, -24]} spread={[3, 0.5, 10]} opacity={0.12} />
    </Stage>
  );
};

/** 48.6 — Darwalks dá um passo em direção à voz; o narrador o segura. */
export const DarwalksStep: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const step = smooth(T, 49.2, 50.6);
  const freeze = smooth(T, 51.0, 51.5);
  const grab = smooth(T, 52.8, 53.4);
  const dz = -step * 0.7;
  const dPose = withPose({
    ...mixPose(idle(t, 3, 0.5), walk(0.25 + step * 0.5, 0.4), step * (1 - freeze)),
    headYaw: Math.PI * 0.0,
    headPitch: -0.05,
  });
  return (
    <Stage dur={dur} fog={[2, 20]}>
      <ShotCamera frame={frame} position={[1.45 - k * 0.2, 1.6, -9.2 + k * 0.2]} target={[-0.1, 1.4, -11.6 + dz * 0.5]} fov={44} />
      <Corridor length={40} lamp={(i) => flicker(frame, i + 2, 0.06)} focusZ={-11} doors={wingDoors("green")} />
      <Researcher
        variant="darwalks"
        pose={dPose}
        expression={{ ...scared(t, 0.35 + freeze * 0.4, 3), mouth: 0.25 * (1 - freeze) }}
        position={[0.3, 0, -11.6 + dz]}
        rotationY={Math.PI}
      />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 4, 0.7), rShoulder: [-1.3 * grab, -0.2 - 0.25 * grab], rElbow: -0.2 - (1 - grab) * 0.2, headYaw: 0.4 })}
        expression={scared(t, 0.75, 4)}
        position={[-0.5, 0, -10.9 - grab * 0.25]}
        rotationY={Math.PI + 0.5}
      />
      <Dust frame={frame} center={[0, 1.7, -11]} size={[3, 2, 3]} opacity={0.3} />
    </Stage>
  );
};

/** 56.3 — "Dessa vez era a minha": close do narrador reconhecendo a própria voz. */
export const OwnVoice: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const realize = smooth(T, 59.8, 60.4);
  const right = smooth(T, 60.8, 61.3);
  const lamp = (i: number) => flicker(frame, i * 5 + 1, 0.1 + realize * 0.15);
  return (
    <Stage dur={dur} fog={[1, 14]}>
      <ShotCamera frame={frame} position={[0.12, 1.69, -8.6 - k * 0.35]} target={[0, 1.64, -10.3]} fov={lerp(32, 28, k)} handheld={0.008 + realize * 0.006} />
      <Corridor length={40} lamp={lamp} focusZ={-10} doors={wingDoors("green")} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 5, 0.8), headYaw: right * -0.45, headPitch: -0.03 })}
        expression={{ ...scared(t, 0.45 + realize * 0.55, 5), mouth: realize * 0.55, gazeX: -right }}
        position={[0, 0, -10.3]}
      />
      <pointLight position={[-0.9, 1.4, -9.4]} color={C.emergency} intensity={0.8} distance={2} />
      <Dust frame={frame} center={[0, 1.7, -9.8]} size={[1.2, 1, 1]} count={100} opacity={0.3} />
    </Stage>
  );
};

/** 62.9 — "Ele estava ao meu lado": os dois se encaram. */
export const SideBySide: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const look = smooth(T, 63.0, 63.4);
  const back = smooth(T, 63.6, 64.0);
  return (
    <Stage dur={dur} fog={[2, 18]}>
      <ShotCamera frame={frame} position={[0.05, 1.62, -7.7 - k * 0.3]} target={[0, 1.55, -10.4]} fov={42} handheld={0.012} />
      <Corridor length={40} lamp={(i) => flicker(frame, i * 2, 0.12)} focusZ={-10} doors={wingDoors("green")} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 6, 0.8), headYaw: -look * 0.9 })}
        expression={{ ...scared(t, 0.95, 6), gazeX: -look }}
        position={[-0.3, 0, -10.4]}
      />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 7, 0.8), headYaw: back * 0.8 })}
        expression={{ ...scared(t, 0.85, 7), gazeX: back }}
        position={[0.3, 0, -10.45]}
      />
    </Stage>
  );
};

/** 65.6 — "A voz vinha de uma sala vazia": entramos na sala; só a lâmpada balança. */
export const EmptyRoom: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const swing = Math.sin(T * 2.1) * 0.25;
  const lamp = flicker(frame, 33, 0.12) * 10;
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.02}>
      <ShotCamera frame={frame} position={[0, 1.55, 2.4 - k * 1.4]} target={[0.2, 1.1, -3]} fov={40} handheld={0.016} />
      <Room size={[5, 3, 7]} position={[0, 0, -1]} />
      {/* batente da porta em primeiro plano */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.75, 1.3, 2.3]}>
          <boxGeometry args={[0.15, 2.6, 0.25]} />
          <meshStandardMaterial color={C.metalDark} flatShading />
        </mesh>
      ))}
      {/* mesa, cadeira tombada, papéis */}
      <mesh position={[-1.2, 0.75, -2.8]}>
        <boxGeometry args={[1.6, 0.08, 0.8]} />
        <meshStandardMaterial color={C.metal} flatShading />
      </mesh>
      {[-1.9, -0.5].map((x) => (
        <mesh key={x} position={[x, 0.37, -2.8]}>
          <boxGeometry args={[0.06, 0.75, 0.6]} />
          <meshStandardMaterial color={C.metalDark} flatShading />
        </mesh>
      ))}
      <group position={[0.6, 0.25, -1.6]} rotation={[0, 0.7, Math.PI / 2]}>
        <mesh>
          <boxGeometry args={[0.45, 0.05, 0.45]} />
          <meshStandardMaterial color="#2a2c30" flatShading />
        </mesh>
        <mesh position={[0, 0.25, -0.22]}>
          <boxGeometry args={[0.45, 0.5, 0.05]} />
          <meshStandardMaterial color="#2a2c30" flatShading />
        </mesh>
      </group>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-0.6 + i * 0.35, 0.006, -0.8 - (i % 2) * 0.5]} rotation={[-Math.PI / 2, 0, i * 0.7]}>
          <planeGeometry args={[0.21, 0.29]} />
          <meshStandardMaterial color="#b9b6ad" />
        </mesh>
      ))}
      <HangingLamp position={[0.2, 2.5, -2]} intensity={lamp} swing={swing} />
      <pointLight position={[0, 2.2, 1.5]} color={C.fluorescentLight} intensity={1.6} distance={6} />
      {/* sombra que passa pela parede do fundo */}
      <mesh position={[lerp(2.5, -2.5, smooth(T, 66.6, 67.5)), 1.1, -4.45]}>
        <planeGeometry args={[1.6, 1.0]} />
        <meshBasicMaterial color="#000" transparent opacity={0.55} />
      </mesh>
      <Dust frame={frame} center={[0, 1.6, -1.5]} size={[3, 2, 3]} opacity={0.35} />
    </Stage>
  );
};

/** 67.65 — Darwalks chama a segurança pelo rádio; interferência. */
export const RadioCall: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const raise = smooth(T, 68.1, 68.7);
  const static_ = smooth(T, 71.4, 72.0);
  const ledV = T > 70.7 ? 0.5 + 0.5 * Math.abs(noise1(T * 20, 1)) : raise * 0.3;
  const lamp = (i: number) => flicker(frame, i * 7, 0.05 + static_ * 0.35);
  return (
    <Stage dur={dur} fog={[1, 14]}>
      <ShotCamera frame={frame} position={[-0.35 + Math.sin(k * 1.2) * 0.4, 1.7, -9.1 - k * 0.25]} target={[0.35, 1.68, -10.4]} fov={30} handheld={0.01} />
      <Corridor length={40} lamp={lamp} focusZ={-10} doors={wingDoors("green")} />
      <Researcher
        variant="darwalks"
        pose={withPose({
          ...idle(t, 8, 0.8),
          rShoulder: [-1.25 * raise, -0.1 + 0.4 * raise],
          rElbow: -0.2 - 1.75 * raise,
          headPitch: 0.06,
          headYaw: 0.15,
        })}
        expression={{ ...scared(t, 0.7 + static_ * 0.2, 8), mouth: T < 70 && T > 68.8 ? 0.3 + 0.3 * Math.abs(Math.sin(T * 9)) : 0.15 }}
        position={[0.35, 0, -10.4]}
        rotationY={-0.15}
        holdRadio
        radioLed={ledV}
      />
      <Researcher variant="narrator" pose={withPose({ ...idle(t, 9, 0.8), headYaw: -0.6 })} expression={scared(t, 0.8, 9)} position={[-0.55, 0, -10.9]} rotationY={0.3} />
    </Stage>
  );
};

/** 72.95 — "Não entrem. As criaturas escaparam": alarme, celas abrem em vermelho. */
export const AlarmBreach: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const alarm = smooth(T, 73.0, 73.3);
  const pulse = 0.5 + 0.5 * Math.sin(T * Math.PI * 2 * 1.4);
  const open = smooth(T, 74.4, 75.4);
  const beaconAngle = T * 7;
  return (
    <Stage dur={dur} fog={[2, 24]} redFlash={alarm * (1 - smooth(T, 73.3, 73.8))}>
      <ShotCamera frame={frame} position={[-0.9, 2.2, -4 - k * 0.6]} target={[0.3, 1.2, -16]} fov={42} shake={0.008 + alarm * 0.01} />
      <Corridor
        length={40}
        lamp={(i) => (1 - alarm * 0.6) * flicker(frame, i * 9, 0.08)}
        emergency={alarm * (0.35 + 0.65 * pulse)}
        focusZ={-10}
        doors={wingDoors(alarm > 0.5 ? "red" : "green", (i) => (i === 2 || i === 3 ? open : 0))}
      />
      {/* sinalizador giratório */}
      <group position={[0, H - 0.2, -7]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.12, 0.18, 8]} />
          <meshStandardMaterial color={C.emergency} emissive={C.emergency} emissiveIntensity={alarm * 2.5} />
        </mesh>
        <spotLight
          position={[0, 0, 0]}
          target-position={[Math.cos(beaconAngle) * 4, -1, -7 + Math.sin(beaconAngle) * 4]}
          color={C.emergency}
          intensity={alarm * 40}
          angle={0.5}
          penumbra={0.6}
          distance={14}
        />
      </group>
      <Researcher variant="narrator" pose={withPose({ ...idle(t, 10, 1), headYaw: 0.3 })} expression={scared(t, 1, 10)} position={[-0.5, 0, -8.5]} rotationY={Math.PI} />
      <Researcher variant="darwalks" pose={withPose({ ...idle(t, 11, 1), rShoulder: [-0.6, -0.1], rElbow: -1 })} expression={scared(t, 1, 11)} position={[0.45, 0, -8.7]} rotationY={Math.PI} holdRadio radioLed={Math.abs(noise1(T * 20))} />
      <Smoke frame={frame} center={[0, 0.4, -12]} spread={[3, 0.4, 10]} color="#5a1a18" opacity={0.14} />
      <Sparks frame={frame} startFrame={Math.round((74.4 - p.start) * 30)} origin={[1.6, 2.2, -10]} count={30} />
    </Stage>
  );
};

/** 76.05 — Luzes estouram; algo atravessa o corredor correndo. */
export const LightsOut: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const out = (i: number) => 1 - smooth(T, 76.25 + (9 - i) * 0.06, 76.3 + (9 - i) * 0.06);
  const pulse = 0.5 + 0.5 * Math.sin(T * Math.PI * 2 * 1.4);
  const run = smooth(T, 77.4, 79.3);
  const recoil = smooth(T, 77.6, 78.0);
  return (
    <Stage dur={dur} fog={[2, 26]} ambient={0.015}>
      <ShotCamera frame={frame} position={[0.2, 1.75, -6 + t * 0.1]} target={[0, 1.2, -20]} fov={40} shake={0.006 + run * 0.03 * (1 - smooth(T, 79.3, 79.9))} />
      <Corridor length={40} lamp={(i) => out(i) * 0.9} emergency={0.12 + smooth(T, 76.8, 77.2) * 0.6 * pulse} focusZ={-14} doors={wingDoors("red", (i) => (i === 2 || i === 3 ? 1 : 0))} />
      {[0, 2, 4].map((i) => (
        <Sparks key={i} frame={frame} startFrame={Math.round((76.25 + (9 - i) * 0.06 - p.start) * 30)} origin={[0, H - 0.1, 4 - 4 * (i + 0.5)]} count={25} seed={i} />
      ))}
      <Creature
        pose={creatureGait(T, 2.6, 1, { crouch: 0.15, headPitch: 0.1 })}
        position={[lerp(-2.0, 1.2, run), 0, lerp(-24, -12, run)]}
        rotationY={0.25}
        scale={0.85}
        shadowed={0.45}
      />
      <pointLight position={[0, 2.4, -26]} color={C.emergency} intensity={16 * smooth(T, 76.8, 77.2)} distance={14} decay={1.3} />
      <Researcher variant="narrator" pose={withPose({ ...idle(t, 12, 1), torsoPitch: -0.1 * recoil, lShoulder: [-0.9 * recoil, 0.3], lElbow: -1.3 * recoil })} position={[-0.6, 0, -7.2]} rotationY={Math.PI} />
      <Researcher variant="darwalks" pose={withPose({ ...idle(t, 13, 1), torsoPitch: -0.12 * recoil })} position={[0.55, 0, -7.5]} rotationY={Math.PI} />
      <Dust frame={frame} center={[0, 1.6, -10]} size={[3, 2.5, 8]} color="#ff9a90" opacity={0.35} />
    </Stage>
  );
};


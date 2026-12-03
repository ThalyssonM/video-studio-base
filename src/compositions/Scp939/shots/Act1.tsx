import { HORROR } from "../../../config/theme";
import { Dust, LightShaft, Smoke } from "../../../components/horror3d/Atmosphere";
import { Creature } from "../../../components/horror3d/Creature";
import { BlastDoor, CORRIDOR, Corridor, HangingLamp, Room } from "../../../components/horror3d/Environment";
import { Researcher } from "../../../components/horror3d/Researcher";
import { ShotCamera } from "../../../components/horror3d/ShotCamera";
import { Stage } from "../../../components/horror3d/Stage";
import { idle, mixPose, scared, walk, withPose } from "../../../components/horror3d/poses";
import { flicker, lerp3, noise1 } from "../../../components/horror3d/util";
import { NEUTRAL } from "../../../components/horror3d/Researcher";
import { creatureGait, lerp, type ShotProps, smooth, staggerOn, useShotTime, wingDoors } from "../shared";

const C = HORROR.colors;
const H = CORRIDOR.height;

/** 0.0 — Abertura: corredor em pulso vermelho, algo agachado ao fundo. */
export const ColdOpen: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const pulse = 0.25 + 0.2 * (0.5 + 0.5 * Math.sin(T * 3));
  return (
    <Stage dur={dur} fog={[2, 26]} fadeIn={24} ambient={0.02}>
      <ShotCamera frame={frame} position={[0.3, 1.15, 3 - k * 1.6]} target={[0, 0.9, -12]} fov={38} handheld={0.01} />
      <Corridor length={30} lamp={() => 0} emergency={pulse} focusZ={-8} doors={wingDoors("off")} />
      <Creature pose={creatureGait(T, 0, 0, { crouch: 0.7, headTilt: Math.sin(T * 1.5) * 0.3, headPitch: 0.2 })} position={[0.2, 0, -11]} rotationY={Math.PI * 0.92} scale={0.85} shadowed={0.6} />
      <pointLight position={[0.4, 2.2, -14.5]} color={C.emergency} intensity={14} distance={9} />
      <pointLight position={[-1, 0.4, -9]} color={C.emergency} intensity={2} distance={4} />
      <Smoke frame={frame} center={[0, 0.4, -9]} spread={[3, 0.5, 10]} color="#5a1a18" opacity={0.18} />
      <Dust frame={frame} center={[0, 1.4, -1]} size={[3, 2.5, 6]} color="#ff8a80" opacity={0.35} />
    </Stage>
  );
};

/** 2.4 — "Eu ouvi minha própria voz no escuro": rosto do narrador na penumbra. */
export const NarratorDark: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const dart = smooth(T, 3.5, 3.8) - smooth(T, 5.0, 5.6);
  return (
    <Stage dur={dur} fog={[1, 9]} ambient={0.015}>
      <ShotCamera frame={frame} position={[0.05, 1.68, -0.1 + 1.7 - k * 0.35]} target={[0, 1.64, -0.1]} fov={30} />
      <Corridor length={20} lamp={() => 0} emergency={0.12} focusZ={-3} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 1, 0.6), headYaw: dart * 0.35, headPitch: -0.04 })}
        expression={{ ...scared(t, 0.55 + dart * 0.3, 1), gazeX: dart * 0.9 }}
        position={[0, 0, -0.1]}
      />
      <pointLight position={[0.9, 1.9, 0.9]} color={C.fluorescentLight} intensity={1.6} distance={3} />
      <pointLight position={[-0.8, 1.5, -1]} color={C.emergency} intensity={4} distance={3} />
      <Dust frame={frame} center={[0, 1.7, 0.4]} size={[1.5, 1, 1]} count={120} opacity={0.3} />
    </Stage>
  );
};

/** 7.25 — "Até aquela noite na Fundação SCP": luzes acendem em sequência. */
export const LightsOn: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const lamp = (i: number) => staggerOn(T, 7.35, 9 - i, 0.14) * flicker(frame, i, 0.04);
  return (
    <Stage dur={dur} fog={[3, 30]}>
      <ShotCamera frame={frame} position={[1.0, 2.6, 3.5 - k * 0.8]} target={[-0.2, 1.1, -20]} fov={44} />
      <Corridor length={40} lamp={lamp} focusZ={-6} maxLights={4} doors={wingDoors("green")} fill={staggerOn(T, 8.4, 0, 0) * 2} />
      <Smoke frame={frame} center={[0, 0.3, -10]} spread={[3, 0.3, 16]} opacity={0.1} />
      <Dust frame={frame} center={[0, 2, -3]} size={[3.4, 2.5, 10]} opacity={0.4} />
    </Stage>
  );
};

/** 9.8 — Os dois pesquisadores caminham em direção à câmera. */
export const WalkIn: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const z = -6 + t * 1.15;
  const lookD = smooth(T, 13.1, 13.6);
  return (
    <Stage dur={dur} fog={[3, 26]}>
      <ShotCamera
        frame={frame}
        position={[0.25 + lookD * 0.25, 1.6, z + 3.4 - lookD * 0.6]}
        target={[lookD * 0.35, 1.45, z]}
        fov={36}
      />
      <Corridor length={40} lamp={(i) => flicker(frame, i, 0.01)} focusZ={z} doors={wingDoors("green")} />
      <Researcher variant="narrator" pose={walk(t * 0.95)} expression={{ ...NEUTRAL, blink: 0 }} position={[-0.5, 0, z]} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...walk(t * 0.95 + 0.5), headYaw: lookD * 0.55, lShoulder: [-0.7, 0.1], lElbow: -1.2 })}
        position={[0.5, 0, z + 0.1]}
        holdTablet
      />
      <Dust frame={frame} center={[0, 1.8, z + 1]} size={[3, 2, 6]} opacity={0.35} />
    </Stage>
  );
};

/** 14.3 — Chegando à porta blindada; ela se abre para a ala vermelha. */
export const BlastDoorOpen: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const open = smooth(T, 17.2, 19.4);
  const walkK = Math.min(t, 2.2);
  const z = 1.6 - walkK * 0.9;
  const stop = smooth(t, 1.8, 2.3);
  const pose = (ph: number) => mixPose(walk(ph), idle(t, ph * 3, 0.2), stop);
  return (
    <Stage dur={dur} fog={[3, 24]}>
      <ShotCamera frame={frame} position={[0.9, 1.35, 3.6 - k * 1.2]} target={[0, 1.4, -4]} fov={40} />
      <Corridor length={14} lamp={(i) => (i < 2 ? 1 : 0.4)} focusZ={1} zStart={6} />
      <BlastDoor z={-1.5} open={open} lamp={T > 16.8 ? "green" : "red"} />
      {/* ala de contenção além da porta */}
      <group position={[0, 0, -1.8]}>
        <Corridor length={26} zStart={0} lamp={() => 0.35} emergency={0.5} focusZ={-4} doors={wingDoors("green").map((d) => ({ ...d, z: d.z - 1 }))} />
      </group>
      <Researcher variant="narrator" pose={pose(t * 0.9)} position={[-0.55, 0, z]} rotationY={Math.PI} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...pose(t * 0.9 + 0.5), lShoulder: [-1.0 - smooth(T, 15.9, 16.4) * 0.4, 0.15], lElbow: -1.0 })}
        position={[0.55, 0, z - 0.1]}
        rotationY={Math.PI}
        holdTablet
      />
      <Smoke frame={frame} center={[0, 0.5, -6]} spread={[3, 0.5, 6]} color="#6a2020" opacity={0.14 * open} />
    </Stage>
  );
};

/** 20.6 — SCP-939 visto pelo vidro da cela: vislumbres parciais. */
export const CellGlimpse: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const turn = smooth(T, 22.9, 23.8);
  const approach = smooth(T, 21.0, 24.2);
  const jaw = smooth(T, 25.0, 26.0) * 0.55;
  const cx = lerp(-2.4, -0.1, approach);
  const cz = lerp(-4.0, -3.4, approach);
  return (
    <Stage dur={dur} fog={[1, 10]} ambient={0.02}>
      <ShotCamera frame={frame} position={[0.25, 1.4, 2.6 - k * 0.9]} target={[cx * 0.3, 1.0, -2.5]} fov={36} handheld={0.008} />
      {/* sala de observação */}
      <Room size={[5, 3, 4]} position={[0, 0, 1.55]} omit={["back"]} />
      {/* cela */}
      <Room size={[8, 3.4, 6]} position={[0, 0, -3.6]} wallColor={C.concreteDark} omit={["front"]} />
      {/* parede com janela de vidro grosso */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.75, 1.5, -0.45]}>
          <boxGeometry args={[1.5, 3, 0.4]} />
          <meshStandardMaterial color={C.concreteDark} roughness={0.9} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 0.25, -0.45]}>
        <boxGeometry args={[2, 0.5, 0.4]} />
        <meshStandardMaterial color={C.concreteDark} flatShading />
      </mesh>
      <mesh position={[0, 2.55, -0.45]}>
        <boxGeometry args={[2, 0.9, 0.4]} />
        <meshStandardMaterial color={C.concreteDark} flatShading />
      </mesh>
      <mesh position={[0, 1.3, -0.45]}>
        <boxGeometry args={[2, 1.6, 0.08]} />
        <meshStandardMaterial color="#9fb3c4" transparent opacity={0.08} roughness={0.05} metalness={0.9} />
      </mesh>
      <Creature
        pose={creatureGait(T, 0.45, 0.35 * (1 - turn), {
          headYaw: turn * 0.7 + Math.sin(T * 0.8) * 0.1,
          headTilt: turn * 0.35,
          neckRaise: turn * 0.3,
          jaw,
          crouch: 0.4,
        })}
        position={[cx, 0, cz]}
        rotationY={Math.PI / 2 - turn * 1.25}
        scale={0.8}
        shadowed={0.35}
      />
      <HangingLamp position={[0.6, 2.8, -3.8]} intensity={9} color={C.emergency} swing={Math.sin(T * 0.9) * 0.08} />
      <pointLight position={[-1.5, 2.6, -6.2]} color={C.emergency} intensity={8} distance={6} />
      <pointLight position={[1.6, 1.0, -0.9]} color={C.emergency} intensity={3} distance={3} />
      <pointLight position={[0, 2.4, 1.8]} color={C.fluorescentLight} intensity={1.2} distance={4} />
      <Smoke frame={frame} center={[0, 0.3, -3.5]} spread={[5, 0.3, 3]} color="#4a1210" opacity={0.2} />
      <Dust frame={frame} center={[0, 1.4, -2.5]} size={[4, 2.5, 3]} color="#ff9a90" opacity={0.3} />
    </Stage>
  );
};

/** 26.4 — Briefing no posto de controle: alto-falante com luz pulsando. */
export const Briefing: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const pan = smooth(T, 27.2, 29.2);
  const speaking = (T < 33 ? 1 : 0) * (0.5 + 0.5 * Math.abs(noise1(T * 6, 2)));
  const nod = smooth(T, 32.0, 32.4) - smooth(T, 32.6, 33.1);
  const camPos = lerp3([1.2, 2.0, -0.2], [0.6, 1.62, 1.7], pan);
  const camTgt = lerp3([1.65, 1.95, -1.2], [0.15, 1.6, -0.8], pan);
  return (
    <Stage dur={dur} fog={[2, 12]}>
      <ShotCamera frame={frame} position={camPos} target={camTgt} fov={36} />
      <Room size={[4.4, 3, 5]} position={[0, 0, -0.5]} />
      {/* interfone na parede */}
      <group position={[1.65, 1.95, -2.9]}>
        <mesh>
          <boxGeometry args={[0.36, 0.5, 0.08]} />
          <meshStandardMaterial color={C.metal} metalness={0.5} roughness={0.5} flatShading />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 0.12 - i * 0.04, 0.045]}>
            <boxGeometry args={[0.26, 0.012, 0.01]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
        <mesh position={[0, -0.18, 0.05]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color={C.signalRed} emissive={C.signalRed} emissiveIntensity={0.3 + speaking * 3} />
        </mesh>
        <pointLight position={[0, -0.18, 0.3]} color={C.signalRed} intensity={speaking * 0.6} distance={1.5} />
      </group>
      {/* porta para a ala, com luz vermelha */}
      <mesh position={[-0.6, 1.2, -2.95]}>
        <boxGeometry args={[1.5, 2.4, 0.1]} />
        <meshStandardMaterial color={C.metal} metalness={0.5} roughness={0.5} flatShading />
      </mesh>
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 2, 0.25), headYaw: 0.5, headPitch: -0.12 + nod * 0.25 })}
        expression={{ ...scared(t, 0.25 + smooth(T, 30, 32) * 0.3, 2), mouth: 0 }}
        position={[-0.35, 0, -1.4]}
        rotationY={0.35}
      />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 4, 0.3), headYaw: lerp(0.4, -0.5, smooth(T, 32.4, 33)) , headPitch: -0.12 })}
        expression={scared(t, 0.3, 4)}
        position={[0.45, 0, -1.55]}
        rotationY={0.2}
        holdTablet
      />
      <HangingLamp position={[0, 2.7, -1.2]} intensity={5} />
      <Dust frame={frame} center={[0, 1.8, -1]} size={[3, 2, 3]} opacity={0.3} />
    </Stage>
  );
};

/** 33.9 — "A princípio, tudo parecia normal": caminhada pela ala, de costas. */
export const WingWalk: React.FC<ShotProps> = (p) => {
  const { frame, t, dur, k } = useShotTime(p);
  const z = -0.5 - t * 0.9;
  return (
    <Stage dur={dur} fog={[3, 30]}>
      <ShotCamera frame={frame} position={[0.4, 1.9, 2.8 - k * 1.6]} target={[0, 1.2, -14]} fov={42} />
      <Corridor length={40} lamp={(i) => flicker(frame, i, 0.005)} focusZ={z - 2} doors={wingDoors("green")} />
      <Researcher variant="narrator" pose={walk(t * 0.85, 0.3)} position={[-0.45, 0, z]} rotationY={Math.PI} />
      <Researcher variant="darwalks" pose={walk(t * 0.85 + 0.5, 0.3)} position={[0.5, 0, z - 0.2]} rotationY={Math.PI} holdTablet />
      <Smoke frame={frame} center={[0, 0.3, -10]} spread={[3, 0.3, 14]} opacity={0.08} />
    </Stage>
  );
};

/** 36.4 — "As luzes estavam funcionando": contra-plongée na luminária. */
export const LampsHum: React.FC<ShotProps> = (p) => {
  const { frame, dur, k } = useShotTime(p);
  return (
    <Stage dur={dur} fog={[2, 20]}>
      <ShotCamera frame={frame} position={[0.6, 1.2, -3.0 - k * 1.0]} target={[0, H, -6 - k * 1.5]} fov={46} />
      <Corridor length={24} lamp={(i) => 0.96 + 0.04 * Math.sin(frame * 3.1 + i)} focusZ={-6} doors={wingDoors("green")} />
      <LightShaft position={[0, H - 0.1, -6]} length={3} radius={1.1} opacity={0.035} />
      <LightShaft position={[0, H - 0.1, -10]} length={3} radius={1.1} opacity={0.03} />
      <Dust frame={frame} center={[0, 2.2, -6]} size={[2, 1.6, 4]} count={300} opacity={0.6} />
    </Stage>
  );
};

/** 38.2 — "as portas estavam trancadas": luz verde de trava. */
export const DoorLocked: React.FC<ShotProps> = (p) => {
  const { frame, dur, k } = useShotTime(p);
  const x = CORRIDOR.width / 2;
  return (
    <Stage dur={dur} fog={[1, 14]}>
      <ShotCamera frame={frame} position={[x - 1.5, 1.55, -0.1 - k * 0.6]} target={[x, 1.75, -1.35]} fov={42} />
      <Corridor length={20} lamp={() => 1} focusZ={-2} doors={wingDoors("green")} />
      <Dust frame={frame} center={[1, 1.8, -2]} size={[1.5, 1.5, 2]} count={120} opacity={0.35} />
    </Stage>
  );
};

/** 40.2 — Sensores: rosto de Darwalks iluminado de verde pelo tablet. */
export const SensorCheck: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const nod = smooth(T, 42.6, 42.9) - smooth(T, 43.0, 43.4);
  return (
    <Stage dur={dur} fog={[1, 12]}>
      <ShotCamera frame={frame} position={[0.2, 1.72, -8 + 1.8 - k * 0.25]} target={[0.4, 1.58, -8]} fov={32} />
      <Corridor length={24} lamp={() => 0.55} focusZ={-8} doors={wingDoors("green")} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 5, 0.1), headPitch: 0.35 - nod * 0.2, lShoulder: [-1.1, 0.25], lElbow: -1.15 })}
        expression={{ ...NEUTRAL, gazeX: 0.1, blink: 0 }}
        position={[0.45, 0, -8]}
        rotationY={0.15}
        holdTablet
      />
      <Researcher variant="narrator" pose={idle(t, 6, 0.1)} position={[-0.6, 0, -8.6]} rotationY={0.5} />
      <pointLight position={[0.38, 1.3, -7.6]} color={C.signalGreen} intensity={0.5} distance={0.9} decay={2} />
      <Dust frame={frame} center={[0.3, 1.6, -7.5]} size={[1.5, 1.2, 1.5]} count={100} opacity={0.3} />
    </Stage>
  );
};

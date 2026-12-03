import { HORROR } from "../../../config/theme";
import { Dust, LightShaft, Smoke } from "../../../components/horror3d/Atmosphere";
import { Creature } from "../../../components/horror3d/Creature";
import { Corridor, EmergencyExit, HangingLamp, Room, SecurityMonitor } from "../../../components/horror3d/Environment";
import { NEUTRAL, Researcher } from "../../../components/horror3d/Researcher";
import { ShotCamera } from "../../../components/horror3d/ShotCamera";
import { Stage } from "../../../components/horror3d/Stage";
import { blinkAt, idle, scared, walk, withPose } from "../../../components/horror3d/poses";
import { flicker, noise1 } from "../../../components/horror3d/util";
import { creatureGait, lerp, type ShotProps, smooth, useShotTime } from "../shared";

const C = HORROR.colors;

/** Pose sentada contra a parede, joelhos dobrados. */
const sitting = (t: number) =>
  withPose({
    ...idle(t, 9, 0.4),
    bob: -0.78,
    torsoPitch: -0.12,
    lHip: -1.45,
    rHip: -1.35,
    lKnee: 1.75,
    rKnee: 1.65,
    lShoulder: [-0.9, 0.35],
    rShoulder: [-0.85, -0.35],
    lElbow: -1.2,
    rElbow: -1.25,
    headPitch: 0.35,
  });

/** Escada de emergência vista por dentro, porta fechada. */
const Stairwell: React.FC<{ T: number; frame: number; lamp?: number; green?: number }> = ({ T, frame, lamp = 1, green = 1 }) => (
  <>
    <Room size={[3.6, 3.2, 5]} position={[0, 0, -6.6]} wallColor={C.concreteDark} omit={["front"]} />
    <EmergencyExit z={-4} open={0} lever={1} greenLamp={green * (0.8 + 0.2 * Math.sin(T * 1.3))} />
    <HangingLamp position={[-0.8, 2.6, -6.6]} intensity={3.2 * lamp * flicker(frame, 71, 0.05)} color="#d6c8a8" />
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[1, 0.1 + i * 0.2, -7.4 - i * 0.28]}>
        <boxGeometry args={[1.4, 0.2, 0.3]} />
        <meshStandardMaterial color={C.metalDark} flatShading />
      </mesh>
    ))}
  </>
);

/** 128.85 — A equipe de segurança encontra o narrador sozinho. */
export const FoundAlone: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const enter = smooth(T, 129.0, 130.6);
  const toDoor = smooth(T, 131.4, 133.2);
  const sweep = Math.sin(T * 1.7) * 0.5;
  const camPos: [number, number, number] = [lerp(0.6, 0.9, toDoor), lerp(1.1, 1.4, toDoor), lerp(-7.4, -7.0, toDoor)];
  const camTgt: [number, number, number] = [lerp(-1.1, 0.0, toDoor), lerp(0.6, 1.3, toDoor), lerp(-5.5, -4.0, toDoor)];
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.015}>
      <ShotCamera frame={frame} position={camPos} target={camTgt} fov={44} handheld={0.01} />
      <Stairwell T={T} frame={frame} lamp={0.6} />
      <Researcher variant="narrator" pose={sitting(t)} expression={{ ...scared(t, 0.6, 3), mouth: 0.1, blink: blinkAt(t, 2) }} position={[-1.25, 0, -5.2]} rotationY={Math.PI / 2 + 0.3} />
      {[0, 1].map((g) => (
        <group key={g}>
          <Researcher
            variant="guard"
            pose={withPose({ ...walk(t * 0.8 + g * 0.5, 0.6), rShoulder: [-1.35, -0.1], rElbow: -0.15 })}
            position={[0.3 + g * 0.7, 0, lerp(-9.5, -7.6 - g * 0.5, enter)]}
            rotationY={-0.25 - g * 0.2}
            holdFlashlight
          />
          <spotLight
            position={[0.15 + g * 0.7, 1.35, lerp(-9.3, -7.3 - g * 0.5, enter)]}
            target-position={[-1.2 + sweep * (g ? -0.6 : 0.6), 0.6, -5.2]}
            color="#f2eedb"
            intensity={30 * enter}
            angle={0.32}
            penumbra={0.5}
            distance={9}
          />
        </group>
      ))}
      <LightShaft position={[0.3, 1.35, -7.4]} rotation={[1.35, 0, 0.5]} length={2.5} radius={0.6} color="#f2eedb" opacity={0.025 * enter} />
      <Dust frame={frame} center={[-0.5, 1.2, -6]} size={[2.5, 2, 3]} opacity={0.45} />
      <Smoke frame={frame} center={[0, 0.3, -6]} spread={[2, 0.2, 2]} count={6} opacity={0.08} />
    </Stage>
  );
};

/** 133.4 — O relatório: sala de segurança, monitores com ruído e o corredor vazio. */
export const ReportRoom: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const spike = smooth(T, 136.2, 136.4) - smooth(T, 136.7, 137.2);
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.02}>
      <ShotCamera frame={frame} position={[lerp(-1.1, 0.7, k), 1.45, 0.6 - k * 0.3]} target={[lerp(-0.6, 0.4, k), 1.4, -1.6]} fov={40} handheld={0.006} />
      <Room size={[5, 3, 5]} position={[0, 0, 0]} />
      {/* parede de monitores */}
      {[-1.5, -0.8, -0.1, 0.6, 1.3].map((x, i) =>
        [1.15, 1.65].map((y, j) => (
          <SecurityMonitor key={`${i}${j}`} position={[x, y, -2.1]} frame={frame} seed={i * 2 + j} glow={0.6 + (i === 2 && j === 0 ? spike * 1.5 : 0) + 0.15 * Math.sin(T * 3 + i)} />
        )),
      )}
      {/* mesa e pasta do relatório */}
      <mesh position={[0, 0.78, -1.45]}>
        <boxGeometry args={[3.6, 0.06, 0.9]} />
        <meshStandardMaterial color={C.metalDark} flatShading />
      </mesh>
      <mesh position={[-0.2, 0.83, -1.2]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.32, 0.03, 0.42]} />
        <meshStandardMaterial color="#6e5a3a" flatShading />
      </mesh>
      <mesh position={[-0.2, 0.85, -1.2]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.04, 0.012, 0.3]} />
        <meshStandardMaterial color={C.signalRed} />
      </mesh>
      <pointLight position={[0, 1.4, -1.6]} color={C.monitor} intensity={1.8 + spike * 2} distance={4} />
      <HangingLamp position={[0.8, 2.6, -0.6]} intensity={1.2} color="#d6c8a8" />
      <Dust frame={frame} center={[0, 1.4, -1]} size={[3, 2, 2]} opacity={0.3} />
    </Stage>
  );
};

/** 140.65 — "Existe uma coisa que nunca contei a ninguém": close assombrado. */
export const Confession: React.FC<ShotProps> = (p) => {
  const { frame, t, dur, k } = useShotTime(p);
  return (
    <Stage dur={dur} fog={[1, 8]} ambient={0.012}>
      <ShotCamera frame={frame} position={[0.04, 1.66, 1.55 - k * 0.4]} target={[0, 1.62, 0]} fov={lerp(31, 27, k)} handheld={0.006} />
      <Room size={[4, 3, 4]} position={[0, 0, 0]} wallColor={C.concreteDark} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 11, 0.3), headPitch: 0.05 })}
        expression={{ ...NEUTRAL, fear: 0.35, grief: 0.6, blink: blinkAt(t, 5), gazeX: noise1(t * 0.3, 1) * 0.1 }}
        position={[0, 0, 0]}
      />
      <pointLight position={[-0.7, 1.9, 0.8]} color="#d6c8a8" intensity={1.1} distance={2.5} />
      <pointLight position={[0.9, 1.5, -0.6]} color={C.emergency} intensity={1.4} distance={2.2} />
    </Stage>
  );
};

/**
 * 144.8 — Final: pelo visor da porta, o próprio narrador pede ajuda,
 * e a criatura surge atrás dele.
 */
export const FinalWindow: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const appear = smooth(T, 145.8, 146.6);
  const plead = T > 149.9 ? Math.abs(Math.sin((T - 149.9) * 7)) : T > 146.2 && T < 147.2 ? Math.abs(Math.sin((T - 146.2) * 7)) * 0.6 : 0.1;
  const rise = smooth(T, 148.4, 150.2);
  const cut = smooth(T, 151.35, 151.5);
  const red = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(T * 5), 2);
  return (
    <Stage dur={dur} fog={[0.5, 10]} ambient={0.01} black={cut} fadeOut={0}>
      <ShotCamera frame={frame} position={[0.02, 1.72, lerp(-6.6, -5.25, Math.pow(k, 0.8))]} target={[0, 1.7, -3.9]} fov={lerp(40, 26, k)} handheld={0.006 + rise * 0.004} />
      <Stairwell T={T} frame={frame} lamp={0.4} green={0.3} />
      {/* corredor do outro lado, visível pelo visor */}
      <Corridor length={20} zStart={16} lamp={() => 0} emergency={0} focusZ={0} />
      <pointLight position={[0.5, 2.3, -2.8]} color={C.emergency} intensity={2.5 * red} distance={3} />
      <pointLight position={[0.05, 1.25, -3.85]} color="#b9d0e6" intensity={0.5 * appear} distance={0.9} />
      {/* o "eu" do outro lado, mão no vidro */}
      <group position={[0.04, -0.06, -3.66 + (1 - appear) * 1.6]}>
        <Researcher
          variant="narrator"
          pose={withPose({ ...idle(t, 13, 1), headPitch: 0.02, headRoll: Math.sin(T * 0.7) * 0.05 })}
          expression={{ fear: 1, grief: 0.5, mouth: 0.35 + plead * 0.65, gazeX: 0, blink: 0 }}
          position={[0.02, 0.02, 0]}
          rotationY={Math.PI}
        />
      </group>
      <Creature
        pose={creatureGait(T, 0, 0, { jaw: 0.2 + rise * 0.65, neckRaise: 0.95 * rise, headPitch: 0.25 - rise * 0.25, headTilt: -0.35, crouch: 0.6 - rise * 0.5 })}
        position={[-0.3, -0.25 + rise * 0.45, -1.1 + rise * 0.25]}
        rotationY={Math.PI - 0.1}
        scale={0.9}
        shadowed={0.25}
      />
      <pointLight position={[0.6, 2.5, -2.2]} color={C.emergency} intensity={4 * rise * red} distance={3.5} />
    </Stage>
  );
};

/** 151.95 — Encerramento: a criatura no escuro escuta... e avança para a câmera. */
export const Outro: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const listen = Math.sin(T * 0.9) * 0.35;
  const name = smooth(T, 159.4, 160.6);
  const advance = smooth(T, 161.4, 163.4);
  const lunge = smooth(T, 163.0, 163.55);
  const blackout = smooth(T, 163.55, 163.65);
  const pulse = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(T * Math.PI * 2 * 0.5), 2);
  return (
    <Stage dur={dur} fog={[1.5, 20]} ambient={0.012} black={blackout} fadeOut={0} fadeIn={12}>
      <ShotCamera frame={frame} position={[0.05, 1.05, lerp(-2.0, -4.4, k)]} target={[0, 0.95, -12]} fov={lerp(42, 34, k)} handheld={0.01} shake={lunge * 0.04} />
      <Corridor length={30} zStart={4} lamp={(i) => (i === 3 ? flicker(frame, 5, 0.5) * 0.3 : 0)} emergency={0.25 * pulse} focusZ={-9} />
      <Creature
        pose={creatureGait(T, 0.7 * advance, 0.5 * advance, {
          jaw: 0.08 + name * 0.4 + lunge * 0.5,
          headTilt: listen * (1 - advance),
          headYaw: Math.sin(T * 0.5) * 0.15 * (1 - advance),
          neckRaise: 0.35 + name * 0.15 - advance * 0.3,
          crouch: 0.5 + advance * 0.2,
        })}
        position={[0, 0, lerp(-11, -7.2, advance) + lunge * 1.9]}
        rotationY={0}
        scale={0.9}
        shadowed={0.35}
      />
      <pointLight position={[0, 2.6, -14]} color={C.emergency} intensity={10 * pulse} distance={10} />
      <pointLight position={[0.8, 1.6, -6]} color={C.emergency} intensity={2.5 * pulse} distance={4} />
      <Smoke frame={frame} center={[0, 0.35, -9]} spread={[3, 0.4, 8]} color="#5a1a18" opacity={0.18} />
      <Dust frame={frame} center={[0, 1.3, -5]} size={[3, 2.5, 6]} color="#ff9a90" opacity={0.3} />
    </Stage>
  );
};

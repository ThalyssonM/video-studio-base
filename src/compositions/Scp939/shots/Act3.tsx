import { HORROR } from "../../../config/theme";
import { Dust, Smoke, Sparks } from "../../../components/horror3d/Atmosphere";
import { Creature } from "../../../components/horror3d/Creature";
import { Corridor, EmergencyExit, HangingLamp, Room } from "../../../components/horror3d/Environment";
import { Researcher } from "../../../components/horror3d/Researcher";
import { ShotCamera } from "../../../components/horror3d/ShotCamera";
import { Stage } from "../../../components/horror3d/Stage";
import { idle, mixPose, run, scared, withPose } from "../../../components/horror3d/poses";
import { creatureGait, lerp, type ShotProps, smooth, useShotTime, wingDoors } from "../shared";

const C = HORROR.colors;

/** Estrobo vermelho de emergência (0..1). */
const strobe = (T: number, rate = 1.4) => 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(T * Math.PI * 2 * rate), 2);

/** Corredor no escuro, só emergência. */
const DarkWing: React.FC<{ T: number; focusZ: number; level?: number; closed?: boolean }> = ({ T, focusZ, level = 1, closed }) => (
  <Corridor length={60} zStart={6} lamp={() => 0} emergency={strobe(T) * level} focusZ={focusZ} doors={wingDoors("red", (i) => (!closed && (i === 2 || i === 3) ? 1 : 0))} />
);

/** 79.95 — Fuga: os dois correm em direção à câmera; uma voz atrás deles. */
export const RunFront: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const z = -30 + t * 4.2;
  const glance = smooth(T, 83.4, 83.7) - smooth(T, 84.6, 85.0);
  const behind = smooth(T, 84.0, 86.5);
  return (
    <Stage dur={dur} fog={[2, 20]} ambient={0.02}>
      <ShotCamera frame={frame} position={[0.1, 1.45, z + 3.2]} target={[0, 1.3, z - 4]} fov={42} shake={0.025} />
      <DarkWing T={T} focusZ={z} />
      <Researcher
        variant="narrator"
        pose={run(t * 1.6)}
        expression={scared(t, 1, 1)}
        position={[-0.45, 0, z]}
      />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...run(t * 1.6 + 0.45), headYaw: glance * 1.3, headPitch: -0.1 })}
        expression={{ ...scared(t, 1, 2), gazeX: glance }}
        position={[0.5, 0, z - 0.4]}
      />
      {/* algo vermelho se move no fundo */}
      <Creature pose={creatureGait(T, 2.2, 0.9)} position={[lerp(-1.5, 0.4, behind), 0, z - 11 + behind * 2]} rotationY={0.2} scale={0.85} shadowed={0.65} />
      <Dust frame={frame} center={[0, 1.5, z + 1]} size={[3, 2.5, 5]} color="#ff9a90" opacity={0.35} rush={1} />
    </Stage>
  );
};

/** 86.75 — "Só que ele estava correndo comigo": close do narrador correndo, sem olhar para trás. */
export const RunSide: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const z = -20 + t * 4.2;
  return (
    <Stage dur={dur} fog={[2, 16]} ambient={0.02}>
      <ShotCamera frame={frame} position={[-0.05, 1.6, z + 2.3]} target={[0.05, 1.4, z - 0.6]} fov={42} shake={0.022} />
      <DarkWing T={T} focusZ={z} closed />
      <Researcher variant="narrator" pose={withPose({ ...run(t * 1.6), headPitch: -0.1 })} expression={{ ...scared(t, 0.9, 3), mouth: 0.2, gazeX: 0 }} position={[-0.25, 0, z]} />
      <Researcher variant="darwalks" pose={run(t * 1.6 + 0.4)} expression={scared(t, 1, 4)} position={[0.6, 0, z - 1.3]} />
      <Creature pose={creatureGait(T, 2.4, 1)} position={[0.1, 0, z - 9]} rotationY={0} scale={0.85} shadowed={0.75} />
      <Dust frame={frame} center={[0, 1.5, z]} size={[3, 2.5, 4]} color="#ff9a90" opacity={0.3} rush={1} />
    </Stage>
  );
};

/** 90.0 — Passos e garras raspando no chão (só as patas). */
export const ClawsScrape: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const z = -16 + t * 2.4;
  const speed = 1.6;
  const strike = (k: number) => Math.round((90.0 + k * (1 / speed) * 0.5 - p.start) * 30);
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.02}>
      <ShotCamera frame={frame} position={[1.25, 0.35, z - 1.7]} target={[0, 0.25, z + 0.3]} fov={50} shake={0.012} />
      <DarkWing T={T} focusZ={z} />
      <Creature pose={creatureGait(T, speed, 0.8, { crouch: 0.4 })} position={[0, 0, z - 0.3]} rotationY={0} scale={0.85} shadowed={0.15} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Sparks key={k} frame={frame} startFrame={strike(k)} origin={[k % 2 ? 0.75 : -0.75, 0.03, z + 0.35 - 0.1 * k]} count={18} seed={k + 20} spread={0.8} />
      ))}
      <pointLight position={[0.6, 0.5, z + 2]} color={C.emergency} intensity={2 * strobe(T)} distance={3} />
      <Smoke frame={frame} center={[0, 0.15, z]} spread={[2, 0.1, 3]} color="#6a2020" opacity={0.15} scale={1.5} />
    </Stage>
  );
};

/** 92.5 — Várias criaturas no escuro, chamando ao mesmo tempo. */
export const ManyVoices: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const jaw = (seed: number) => Math.max(0, Math.sin(T * 2.3 + seed)) * 0.6;
  const st = strobe(T, 1.1);
  return (
    <Stage dur={dur} fog={[2, 22]} ambient={0.015}>
      <ShotCamera frame={frame} position={[0.0, 1.7, -2 - k * 1.2]} target={[0, 1.0, -16]} fov={40} shake={0.01} />
      <Corridor length={40} lamp={() => 0} emergency={st * 0.7} focusZ={-10} doors={wingDoors("red", () => 1)} />
      {[
        { x: -0.9, z: -8, r: 0.3, s: 1 },
        { x: 1.0, z: -12, r: -0.4, s: 2 },
        { x: -0.4, z: -16.5, r: 0.1, s: 3 },
      ].map((c) => (
        <Creature
          key={c.s}
          pose={creatureGait(T, 0.3, 0.25, { jaw: jaw(c.s), neckRaise: 0.4 + 0.2 * Math.sin(T + c.s), headTilt: Math.sin(T * 1.7 + c.s) * 0.4, headYaw: Math.sin(T * 0.9 + c.s) * 0.3 })}
          position={[c.x, 0, c.z]}
          rotationY={c.r}
          scale={0.82}
          shadowed={0.5}
        />
      ))}
      <pointLight position={[0, 2.5, -20]} color={C.emergency} intensity={12 * st} distance={12} />
      <Smoke frame={frame} center={[0, 0.4, -12]} spread={[3, 0.4, 10]} color="#5a1a18" opacity={0.18} />
      <Dust frame={frame} center={[0, 1.4, -5]} size={[3, 2.5, 6]} color="#ff9a90" opacity={0.35} />
    </Stage>
  );
};

/** 96.6 — "Elas sabiam exatamente o que dizer": cabeça cega, mandíbula abrindo. */
export const HeadCloseUp: React.FC<ShotProps> = (p) => {
  const { frame, T, dur, k } = useShotTime(p);
  const jaw = smooth(T, 97.3, 98.6) * 0.7;
  return (
    <Stage dur={dur} fog={[0.5, 8]} ambient={0.01}>
      <ShotCamera frame={frame} position={[0.55, 1.15, -6.0 - k * 0.3]} target={[-0.05, 1.0, -8.4]} fov={34} handheld={0.01} />
      <Corridor length={30} lamp={() => 0} emergency={0.1} focusZ={-8} />
      <Creature
        pose={creatureGait(T, 0, 0, { jaw, neckRaise: 0.5, headTilt: 0.25 + Math.sin(T * 0.8) * 0.1, headYaw: 0.15, breath: Math.sin(T * 3) * 0.5 + 0.5 })}
        position={[-0.3, 0, -10.2]}
        rotationY={0.25}
        scale={0.85}
      />
      <pointLight position={[1.2, 2.0, -8.6]} color={C.emergency} intensity={6 * strobe(T, 0.8)} distance={4} />
      <pointLight position={[-1.2, 0.6, -7.4]} color="#5a7a9a" intensity={0.8} distance={3} />
      <Smoke frame={frame} center={[0, 1.0, -7.8]} spread={[0.6, 0.3, 0.3]} count={4} color="#9a7070" opacity={0.08 + 0.06 * Math.sin(T * 3)} scale={0.8} />
    </Stage>
  );
};

/** Saída de emergência no fim do corredor (z=-4): cena compartilhada pelos planos seguintes. */
const ExitSet: React.FC<{ T: number; open: number; lever: number; corridorLight?: number }> = ({ T, open, lever, corridorLight = 1 }) => (
  <>
    <Corridor length={30} zStart={26} lamp={() => 0} emergency={strobe(T) * corridorLight} focusZ={0} />
    <EmergencyExit z={-4} open={open} lever={lever} />
    {/* escada de emergência do outro lado */}
    <Room size={[3.6, 3.2, 4]} position={[0, 0, -6.2]} omit={["front"]} wallColor={C.concreteDark} />
    <HangingLamp position={[-0.8, 2.6, -6.6]} intensity={3.5} color="#d6c8a8" />
    <pointLight position={[0.6, 2.4, -1.2]} color={C.emergency} intensity={9 * strobe(T) * corridorLight} distance={7} decay={1.4} />
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[1, 0.1 + i * 0.2, -7.4 - i * 0.28]}>
        <boxGeometry args={[1.4, 0.2, 0.3]} />
        <meshStandardMaterial color={C.metalDark} flatShading />
      </mesh>
    ))}
  </>
);

/** 99.3 — Chegam à porta; Darwalks puxa a alavanca manual. */
export const ExitReach: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const arrive = smooth(T, 99.3, 100.6);
  const pull = smooth(T, 101.6, 102.5);
  const open = smooth(T, 102.2, 103.6) * 0.88;
  const nz = lerp(4, -2.7, arrive);
  const dz = lerp(5, -3.0, arrive);
  const runPose = (ph: number, seed: number) => mixPose(run(ph), idle(t, seed, 1), arrive);
  return (
    <Stage dur={dur} fog={[2, 16]} ambient={0.02}>
      <ShotCamera frame={frame} position={[-1.45, 1.75, 0.4]} target={[0.7, 1.25, -4]} fov={46} shake={0.01} />
      <ExitSet T={T} open={open} lever={pull} />
      <Researcher variant="narrator" pose={withPose({ ...runPose(t * 1.6, 1), headYaw: -0.6 * arrive })} expression={scared(t, 1, 5)} position={[-0.3, 0, nz]} rotationY={Math.PI} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...runPose(t * 1.6 + 0.4, 2), rShoulder: [-1.4 * arrive + pull * 0.8, -0.5 * arrive], rElbow: -0.4, torsoYaw: -0.3 * arrive })}
        expression={scared(t, 1, 6)}
        position={[lerp(0.4, 0.85, arrive), 0, dz]}
        rotationY={Math.PI - 0.4 * arrive}
      />
      <Dust frame={frame} center={[0, 1.5, -2]} size={[3, 2.5, 4]} color="#c0ffd0" opacity={0.3} />
    </Stage>
  );
};

/** 103.8 — Contraplano da escada: o narrador passa; Darwalks segura a porta. */
export const ExitHold: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const pass = smooth(T, 103.9, 104.9);
  const hold = smooth(T, 105.0, 105.6);
  const open = 0.88 - hold * 0.04 + Math.sin(T * 9) * 0.004 * hold;
  return (
    <Stage dur={dur} fog={[2, 16]} ambient={0.02}>
      <ShotCamera frame={frame} position={[0.6, 1.3, -7.2]} target={[0, 1.4, -3]} fov={46} shake={0.006 + hold * 0.006} />
      <ExitSet T={T} open={open} lever={1} />
      <Researcher
        variant="narrator"
        pose={withPose({ ...mixPose(run(t * 1.4), idle(t, 1, 1), pass), torsoPitch: 0.45 * (1 - pass) + 0.1 })}
        expression={scared(t, 1, 7)}
        position={[lerp(-0.2, -1.0, pass), 0, lerp(-3.0, -5.6, pass)]}
        rotationY={pass * 0.6}
      />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 3, 1), lShoulder: [-2.9 * hold - 1.2 * (1 - hold), 0.25], rShoulder: [-2.9 * hold - 1.2 * (1 - hold), -0.25], lElbow: -0.3, rElbow: -0.3, crouch: hold * 0.25 })}
        expression={{ ...scared(t, 1, 8), mouth: 0.5 + 0.2 * Math.sin(T * 6) }}
        position={[0.2, 0, -3.75]}
        rotationY={Math.PI}
      />
      <Dust frame={frame} center={[0, 1.5, -5]} size={[3, 2.5, 3]} color="#c0ffd0" opacity={0.3} />
    </Stage>
  );
};

/** 107.2 — "Ouvi a minha própria voz do outro lado": por cima do ombro de Darwalks, o escuro. */
export const VoiceBeyond: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const turn = smooth(T, 110.4, 111.4);
  const shape = smooth(T, 110.0, 112.8);
  return (
    <Stage dur={dur} fog={[2, 22]} ambient={0.015}>
      <ShotCamera frame={frame} position={[1.0, 1.45, -7.4 + k * 0.4]} target={[-0.2, 1.3, 6]} fov={44} handheld={0.01} />
      <ExitSet T={T} open={0.84} lever={1} corridorLight={0.5} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 4, 1), lShoulder: [-2.9, 0.25], rShoulder: [-2.9, -0.25], lElbow: -0.3, rElbow: -0.3, crouch: 0.1, headYaw: turn * 0.9, headPitch: -0.05 })}
        expression={{ ...scared(t, 1, 4), gazeX: turn }}
        position={[0.35, 0, -3.75]}
        rotationY={Math.PI}
      />
      <Creature pose={creatureGait(T, 0, 0, { jaw: 0.35 * shape, neckRaise: 0.3, headTilt: 0.4 })} position={[-0.4, 0, 9]} rotationY={Math.PI} scale={0.85} shadowed={0.7} />
      <pointLight position={[0, 2.4, 12]} color={C.emergency} intensity={12 * shape} distance={8} />
      <Smoke frame={frame} center={[0, 0.4, 6]} spread={[3, 0.4, 8]} color="#5a1a18" opacity={0.16} />
    </Stage>
  );
};

/** 113.25 — Darwalks olha para o narrador: medo vira saudade. */
export const DarwalksLook: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur, k } = useShotTime(p);
  const soften = smooth(T, 116.0, 119.0);
  const away = smooth(T, 119.6, 120.6);
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.02}>
      <ShotCamera frame={frame} position={[0.15, 1.66, -5.6 + k * 0.3]} target={[0.2, 1.62, -3.75]} fov={lerp(32, 28, k)} handheld={0.008} />
      <ExitSet T={T} open={0.84} lever={1} corridorLight={0.6} />
      <Researcher
        variant="darwalks"
        pose={withPose({ ...idle(t, 5, 1 - soften * 0.6), lShoulder: [-2.9, 0.25], rShoulder: [-2.9, -0.25], lElbow: -0.3, rElbow: -0.3, crouch: 0.1, headYaw: away * 0.9, headPitch: -0.05 })}
        expression={{ fear: lerp(1, 0.25, soften), grief: soften, mouth: 0.25 * (1 - soften) + soften * 0.08, gazeX: away, blink: soften > 0.9 ? Math.max(0, Math.sin((T - 118.8) * 4)) * 0.4 : 0 }}
        position={[0.2, 0, -3.75]}
        rotationY={Math.PI}
      />
      <pointLight position={[-0.4, 1.9, -4.9]} color="#d6c8a8" intensity={1.2} distance={2.5} />
    </Stage>
  );
};

/** 120.9 — Ele solta a porta e corre para a voz; o narrador estende a mão. */
export const LetGo: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const release = smooth(T, 121.0, 121.5);
  const runK = smooth(T, 121.9, 123.3);
  const reach = smooth(T, 123.8, 124.4);
  const open = 0.84 - release * 0.22;
  return (
    <Stage dur={dur} fog={[2, 20]} ambient={0.015}>
      <ShotCamera frame={frame} position={[0.2, 1.7, -7.8 + reach * 0.3]} target={[0.05, 1.2, 4]} fov={44} shake={0.008 + reach * 0.01} />
      <ExitSet T={T} open={open} lever={1} corridorLight={0.6} />
      <Researcher
        variant="darwalks"
        pose={mixPose(withPose({ ...idle(t, 6, 0.6), lShoulder: [-2.9 * (1 - release), 0.25], rShoulder: [-2.9 * (1 - release), -0.25], crouch: 0.1 * (1 - release) }), run(t * 1.4), runK)}
        position={[0.2, 0, lerp(-3.75, 3.5, smooth(T, 121.8, 124.8))]}
        rotationY={Math.PI * (1 - smooth(T, 121.3, 121.8))}
      />
      <Researcher
        variant="narrator"
        pose={withPose({ ...idle(t, 7, 1), rShoulder: [-1.5 * reach, -0.1], rElbow: -0.1, torsoPitch: 0.25 * reach })}
        expression={{ ...scared(t, 1, 9), mouth: 0.6 * reach }}
        position={[-0.4, 0, -6.3 + reach * 0.6]}
        rotationY={0}
      />
    </Stage>
  );
};

/** 125.0 — A criatura salta do escuro e o arrasta. */
export const TheTaking: React.FC<ShotProps> = (p) => {
  const { frame, t, T, dur } = useShotTime(p);
  const lunge = smooth(T, 125.2, 125.75);
  const drag = smooth(T, 125.75, 127.3);
  const flash = Math.max(0, Math.sin((T - 125.2) * 30)) * (1 - smooth(T, 125.2, 126.2));
  const cx = lerp(-3.4, 0.0, lunge) + drag * 1.8;
  const cz = lerp(5.2, 3.9, lunge) + drag * 3.5;
  return (
    <Stage dur={dur} fog={[2, 18]} ambient={0.02} redFlash={flash}>
      <ShotCamera frame={frame} position={[-0.2, 1.05, -6.4]} target={[0.2, 0.9, 3.8]} fov={lerp(40, 30, smooth(T, 125.0, 125.6))} shake={0.02 + lunge * 0.05 * (1 - smooth(T, 126.4, 127.4))} />
      <ExitSet T={T} open={0.62} lever={1} corridorLight={1.2} />
      <Creature
        pose={creatureGait(T, 2.6 * (1 - lunge * 0.6), 0.9, { jaw: 0.9 * lunge * (1 - drag * 0.6), neckRaise: 0.4 * lunge, headPitch: -0.1 })}
        position={[cx, 0, cz]}
        rotationY={lerp(Math.PI * 0.55, Math.PI * 0.85, drag)}
        scale={0.88}
        shadowed={0.15}
      />
      {/* Darwalks é derrubado e puxado para o escuro */}
      <Researcher
        variant="darwalks"
        pose={withPose({ ...run(t * 1.4), torsoPitch: -0.4 * lunge + drag * 0.2, torsoRoll: lunge * 0.9, lShoulder: [-2.6 * lunge, 0.6], rShoulder: [-2.6 * lunge, -0.6] })}
        expression={{ fear: 1, mouth: 1, gazeX: 0, blink: 0, grief: 0 }}
        position={[lerp(0.2, 0.6, lunge) + drag * 2.0, -drag * 0.6, 3.6 + drag * 4]}
        rotationY={Math.PI + lunge * 1.4}
      />
      <pointLight position={[-1.5, 2.6, 4.5]} color={C.emergency} intensity={20 * (0.5 + 0.5 * strobe(T, 3))} distance={8} />
      <Dust frame={frame} center={[0, 1.2, 3]} size={[3, 2.5, 4]} color="#ff9a90" opacity={0.4} rush={0.5} />
    </Stage>
  );
};

/** 127.6 — "A porta fechou": batida, poeira, só a luz verde. */
export const DoorSlam: React.FC<ShotProps> = (p) => {
  const { frame, T, dur } = useShotTime(p);
  const slam = smooth(T, 127.65, 127.9);
  const impact = Math.round((127.9 - p.start) * 30);
  return (
    <Stage dur={dur} fog={[1, 12]} ambient={0.015}>
      <ShotCamera frame={frame} position={[0.3, 1.2, -7.6]} target={[0, 1.2, -4]} fov={44} shake={0.05 * (smooth(T, 127.88, 127.92) - smooth(T, 128.0, 128.5))} />
      <ExitSet T={T} open={0.62 * (1 - slam)} lever={1} corridorLight={1 - slam} />
      <Sparks frame={frame} startFrame={impact} origin={[0, 0.05, -3.9]} count={40} color="#c8c0b0" spread={3} />
      <Smoke frame={frame} center={[0, 0.3, -4.4]} spread={[2.5, 0.3, 0.6]} count={8} color="#9aa0a8" opacity={0.18 * smooth(T, 127.9, 128.2)} scale={1.6} />
    </Stage>
  );
};


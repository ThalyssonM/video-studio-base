import { useMemo } from "react";
import { HORROR_THEME } from "../../../../config/theme";
import { Door, Gable } from "../architecture";
import { Phone3D } from "../Devices";
import {
  Box,
  Cyl,
  Dust,
  Halo,
  Ico,
  LightPool,
  seeded,
  Spot,
  Std,
  useNoiseTexture,
  type V3,
  Atmosphere,
} from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Rua residencial à noite. Rua ao longo de z (x∈[-3.5,3.5]), calçadas
 * x∈[3.5,5.5] e [-5.5,-3.5]. Casa do protagonista à esquerda, porta
 * da frente em x=-10 (virada para +x), z=0; varanda, capacho e portão.
 */
export const EXTERIOR = {
  frontDoor: [-10, 0, 0] as V3,
  peepholeEye: [-9.93, 1.55, 0] as V3,
  doormat: [-9.55, 0.2, 0] as V3,
  gate: [-5.5, 0, 0] as V3,
  farLamp: [4.9, 0, -44] as V3,
};

type House = { z: number; side: 1 | -1; w: number; d: number; h: number; color: string; lit: number[] };

const LAMPS: { x: number; z: number }[] = [
  { x: 4.9, z: 14 },
  { x: -4.9, z: 4 },
  { x: 4.9, z: -8 },
  { x: -4.9, z: -20 },
  { x: 4.9, z: -32 },
  { x: -4.9, z: -44 },
  { x: 4.9, z: -44 },
  { x: 4.9, z: -58 },
  { x: -4.9, z: -70 },
];

const StreetLamp: React.FC<{ x: number; z: number; flicker: number; real: boolean }> = ({
  x,
  z,
  flicker,
  real,
}) => {
  const side = x > 0 ? -1 : 1;
  return (
    <group position={[x, 0.12, z]}>
      <Cyl p={[0, 2.6, 0]} rt={0.05} rb={0.08} h={5.2} seg={6} m={{ c: "#2a2d31", metal: 0.5 }} />
      <Box p={[side * 0.55, 5.15, 0]} s={[1.1, 0.06, 0.06]} m={{ c: "#2a2d31" }} />
      <Box p={[side * 1.05, 5.08, 0]} s={[0.36, 0.1, 0.18]} m={{ c: "#1d1f22" }} />
      <Box p={[side * 1.05, 5.02, 0]} s={[0.3, 0.02, 0.14]} m={{ c: "#ffffff", emissive: C.streetLamp, ei: 2 * flicker }} cast={false} />
      <Halo p={[side * 1.05, 4.95, 0]} size={1.9} color={C.streetLamp} opacity={0.5 * flicker} />
      <LightPool p={[side * 1.05, 0.02, 0]} size={[6.5, 6.5]} color={C.streetLamp} opacity={0.16 * flicker} />
      {real ? (
        <pointLight position={[side * 1.05, 4.8, 0]} color={C.streetLamp} intensity={22 * flicker} distance={16} decay={1.7} />
      ) : null}
    </group>
  );
};

const HouseBlock: React.FC<{ house: House }> = ({ house }) => {
  const { z, side, w, d, h, color, lit } = house;
  const x = side * (9 + d / 2);
  const front = side * 9; // fachada voltada para a rua
  return (
    <group>
      <Box p={[x, h / 2, z]} s={[d, h, w]} m={{ c: color, rough: 0.95 }} />
      <Gable p={[x, h, z]} w={d + 0.6} h={1.6} len={w + 0.4} m={{ c: C.roof }} />
      <Box p={[front - side * 0.01, 1.05, z + 0.3]} s={[0.05, 2.1, 0.95]} m={{ c: "#221d19" }} />
      {[-1, 1].map((k, i) => (
        <Box
          key={k}
          p={[front - side * 0.01, 1.7, z + k * (w * 0.3)]}
          s={[0.05, 0.9, 0.9]}
          m={
            lit[i]
              ? { c: "#000000", emissive: C.windowLit, ei: 0.35 * lit[i] }
              : { c: "#0d1018", rough: 0.2, metal: 0.3 }
          }
          cast={false}
        />
      ))}
    </group>
  );
};

export const Exterior: React.FC<{
  frame: number;
  /** Índices dos postes com luz real (perto da câmera). */
  realLamps?: number[];
  porchLight?: number;
  /** Celular no capacho (tela acesa 0..1). */
  doormatPhone?: number | null;
  /** Porta da frente entreaberta (protagonista entrando). */
  frontDoorOpen?: number;
  fog?: number;
  children?: React.ReactNode;
}> = ({
  frame,
  realLamps = [],
  porchLight = 1,
  doormatPhone = null,
  frontDoorOpen = 0,
  fog = 0.018,
  children,
}) => {
  const asphalt = useNoiseTexture(C.asphalt, [6, 60], 0.12, 31);
  const concrete = useNoiseTexture(C.concrete, [4, 50], 0.1, 32);
  const t = frame / 30;
  const houses = useMemo(() => {
    const rnd = seeded(99);
    const out: House[] = [];
    for (let z = 22; z > -95; z -= 12 + Math.floor(rnd() * 4)) {
      for (const side of [1, -1] as const) {
        if (side === -1 && z < 8 && z > -8) continue; // casa do protagonista
        out.push({
          z: z + (side === 1 ? 4 : 0),
          side,
          w: 7 + rnd() * 3,
          d: 7 + rnd() * 3,
          h: 2.9 + rnd() * 1.6,
          color: ["#353a42", "#3d3a36", "#30353b", "#3a3f44"][Math.floor(rnd() * 4)],
          lit: [rnd() > 0.75 ? 1 : 0, rnd() > 0.85 ? 1 : 0],
        });
      }
    }
    return out;
  }, []);
  const trees = useMemo(() => {
    const rnd = seeded(5);
    const out: { p: V3; s: number }[] = [];
    for (let z = 18; z > -90; z -= 9 + rnd() * 8) {
      const side = rnd() > 0.5 ? 1 : -1;
      out.push({ p: [side * (6.4 + rnd() * 1.2), 0, z], s: 0.8 + rnd() * 0.6 });
    }
    return out;
  }, []);

  return (
    <group>
      <Atmosphere color={C.nightExterior} density={fog} />

      {/* Chão: rua, calçadas, grama */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -35]} receiveShadow>
        <planeGeometry args={[7, 140]} />
        <Std m={{ c: "#ffffff", map: asphalt, rough: 0.55, metal: 0.15 }} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 4.5, 0.12, -35]} receiveShadow>
            <planeGeometry args={[2, 140]} />
            <Std m={{ c: "#ffffff", map: concrete, rough: 0.9 }} />
          </mesh>
          <Box p={[s * 3.5, 0.06, -35]} s={[0.12, 0.12, 140]} m={{ c: "#4a4d52" }} cast={false} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 14, 0.1, -35]} receiveShadow>
            <planeGeometry args={[17, 140]} />
            <Std m={{ c: C.grass, rough: 1 }} />
          </mesh>
        </group>
      ))}
      {/* faixa central tracejada */}
      {Array.from({ length: 30 }, (_, i) => (
        <Box key={i} p={[0, 0.005, 20 - i * 4.5]} s={[0.1, 0.01, 2]} m={{ c: "#6d6a60", rough: 0.8 }} cast={false} />
      ))}

      {houses.map((h, i) => (
        <HouseBlock key={i} house={h} />
      ))}
      {trees.map((tr, i) => (
        <group key={i} position={tr.p} scale={tr.s}>
          <Cyl p={[0, 1.2, 0]} rt={0.1} rb={0.16} h={2.4} seg={5} m={{ c: "#1d1916" }} />
          <Ico p={[0, 3.0, 0]} sc={[1.4, 1.7, 1.4]} detail={0} m={{ c: C.foliage, rough: 1 }} />
          <Ico p={[0.4, 3.8, 0.2]} sc={[0.9, 1.0, 0.9]} detail={0} m={{ c: C.foliage, rough: 1 }} />
        </group>
      ))}
      {/* carros estacionados */}
      {[
        [2.6, 6, 0.0],
        [-2.6, -26, Math.PI],
        [2.6, -50, 0.02],
      ].map(([x, z, yaw], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, yaw, 0]}>
          <Box p={[0, 0.55, 0]} s={[1.8, 0.6, 4.2]} m={{ c: ["#2b3038", "#3a2f2e", "#23272c"][i], rough: 0.35, metal: 0.5 }} />
          <Box p={[0, 1.08, -0.2]} s={[1.6, 0.5, 2.2]} m={{ c: "#101318", rough: 0.15, metal: 0.6 }} />
          {[
            [-0.85, 1.3],
            [0.85, 1.3],
            [-0.85, -1.3],
            [0.85, -1.3],
          ].map(([wx, wz], k) => (
            <Cyl key={k} p={[wx, 0.32, wz]} r={[0, 0, Math.PI / 2]} rt={0.32} rb={0.32} h={0.22} seg={8} m={{ c: "#0b0b0c" }} />
          ))}
        </group>
      ))}

      {/* Casa do protagonista */}
      <group>
        <Box p={[-13.5, 1.6, 0]} s={[7, 3.2, 10]} m={{ c: C.wallExterior, rough: 0.95 }} />
        <Gable p={[-13.5, 3.2, 0]} w={7.8} h={1.8} len={10.4} m={{ c: C.roof }} />
        {/* janela acesa fraca */}
        <Box p={[-9.99, 1.8, 2.6]} s={[0.05, 0.9, 1.1]} m={{ c: "#000000", emissive: C.windowLit, ei: 0.12 }} cast={false} />
        <Box p={[-9.99, 1.8, -2.8]} s={[0.05, 0.9, 1.1]} m={{ c: "#0d1018", rough: 0.2 }} cast={false} />
        <Door p={[-10, 0.18, 0]} yaw={Math.PI / 2} w={0.9} h={2.12} open={frontDoorOpen} peephole color="#3b2f27" />
        {/* interior iluminado visto pela porta aberta */}
        {frontDoorOpen > 0.01 ? (
          <>
            <Box p={[-10.8, 1.2, 0]} s={[1.4, 2.4, 1.0]} m={{ c: "#3a3128", emissive: C.lampWarm, ei: 0.25 }} cast={false} />
            <pointLight position={[-10.3, 1.6, 0]} color={C.lampWarm} intensity={2.5} distance={5} decay={2} />
          </>
        ) : null}
        {/* varanda */}
        <Box p={[-9.3, 0.09, 0]} s={[1.4, 0.18, 2.8]} m={{ c: "#46484b", rough: 0.9 }} />
        <Box p={[-8.5, 0.05, 0]} s={[0.4, 0.1, 1.2]} m={{ c: "#46484b" }} />
        <Box p={[-9.55, 0.19, 0]} s={[0.55, 0.015, 0.85]} m={{ c: "#2a2420", rough: 1 }} cast={false} />
        {/* caminho até o portão */}
        <Box p={[-7.0, 0.11, 0]} s={[3, 0.02, 1.1]} m={{ c: "#3b3d40" }} cast={false} />
        {/* cerca baixa com portão aberto */}
        {[1, -1].map((s) =>
          Array.from({ length: 14 }, (_, i) => (
            <Box key={`${s}${i}`} p={[-5.55, 0.5, s * (0.75 + i * 0.35)]} s={[0.05, 0.85, 0.08]} m={{ c: "#2c2723" }} />
          )),
        )}
        {[1, -1].map((s) => (
          <Box key={s} p={[-5.55, 0.75, s * 3.0]} s={[0.04, 0.06, 4.6]} m={{ c: "#2c2723" }} />
        ))}
        <Box p={[-5.9, 0.5, 0.7]} r={[0, 1.1, 0]} s={[0.04, 0.85, 1.3]} m={{ c: "#2c2723" }} />
        {/* luminária da varanda */}
        <Box p={[-9.95, 2.35, 0.75]} s={[0.08, 0.22, 0.14]} m={{ c: "#1a1b1d" }} />
        <Box p={[-9.88, 2.32, 0.75]} s={[0.06, 0.14, 0.1]} m={{ c: "#ffffff", emissive: C.streetLamp, ei: 1.6 * porchLight }} cast={false} />
        <Halo p={[-9.8, 2.32, 0.75]} size={0.9} color={C.streetLamp} opacity={0.45 * porchLight} />
        <Spot
          p={[-9.75, 2.32, 0.75]}
          target={[-8.2, 0, 0.1]}
          color={C.streetLamp}
          intensity={18 * porchLight}
          angle={1.05}
          penumbra={0.7}
          decay={1.8}
          distance={10}
          shadow
        />
        {doormatPhone !== null ? (
          <Phone3D p={EXTERIOR.doormat} r={[0, 0.35, 0]} screen="photo" lit={doormatPhone} glow={1.4} />
        ) : null}
      </group>

      {LAMPS.map((l, i) => (
        <StreetLamp
          key={i}
          x={l.x}
          z={l.z}
          real={realLamps.includes(i)}
          flicker={i === 6 ? 0.75 + 0.25 * Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3)) : 1}
        />
      ))}

      <hemisphereLight args={[C.moonDim, "#050608", 0.45]} />
      <directionalLight position={[-20, 30, -40]} color={C.moon} intensity={0.25} />
      <Dust frame={frame} box={[[-8, 0.3, -12], [6, 4, 8]]} color="#8ea0bd" opacity={0.25} size={0.03} count={200} />
      {children}
    </group>
  );
};

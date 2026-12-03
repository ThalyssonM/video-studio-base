import * as THREE from "three";
import { HORROR_THEME } from "../../../../config/theme";
import { Door, Frame, Wall } from "../architecture";
import {
  Box,
  Cyl,
  Dust,
  Halo,
  Ico,
  LightPool,
  Spot,
  Std,
  usePlankTexture,
  type V3,
  Atmosphere,
} from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Corredor da casa. Porta da frente em z=0 (vista de dentro, olhando +z);
 * o corredor segue até z=-7.5. x∈[-0.7,0.7], pé-direito 2.5.
 * Vãos: banheiro (x=-0.7, z∈[-2.6,-1.75], fechado), quarto (x=-0.7,
 * z∈[-5.6,-4.7], aberto), sala (x=+0.7, z∈[-4.2,-3.3], luz azul da TV),
 * cozinha (x=+0.7, z∈[-7.3,-6.4], luz fria).
 */
export const HALLWAY = {
  frontDoor: [0, 0, 0] as V3,
  peephole: [0, 1.55, -0.03] as V3,
  length: 7.5,
};

export const Hallway: React.FC<{
  frame: number;
  /** Deslocamento da porta da frente (batidas), em metros. */
  doorShake?: number;
  /** 0..1 brilho da luz da varanda que vaza por baixo da porta. */
  porchLeak?: number;
  /** Luz da TV na sala (0 = apagada). */
  tv?: number;
  children?: React.ReactNode;
}> = ({ frame, doorShake = 0, porchLeak = 1, tv = 1, children }) => {
  const floorTex = usePlankTexture(C.floorWood, [1.2, 6], 9);
  const wall = { c: C.wallHall, rough: 0.95 };
  const t = frame / 30;
  const tvFlicker = tv * (0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1));

  return (
    <group>
      <Atmosphere color={C.night} density={0.07} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.75]} receiveShadow>
        <planeGeometry args={[1.4, 7.6]} />
        <Std m={{ c: "#ffffff", map: floorTex, rough: 0.75 }} />
      </mesh>
      {/* passadeira */}
      <Box p={[0, 0.006, -3.6]} s={[0.75, 0.012, 5.6]} m={{ c: "#2a2320", rough: 1 }} cast={false} />
      <Box p={[0, 2.55, -3.75]} s={[1.6, 0.1, 7.8]} m={{ c: C.ceiling }} cast={false} />

      {/* Parede da porta da frente e parede do fundo */}
      <Wall axis="x" from={-0.76} to={0.76} at={0.06} h={2.5} m={wall} openings={[{ a: -0.45, b: 0.45, y0: 0, y1: 2.12 }]} />
      <Wall axis="x" from={-0.76} to={0.76} at={-7.56} h={2.5} m={wall} />
      <Wall
        axis="z"
        from={-7.5}
        to={0}
        at={-0.76}
        h={2.5}
        m={wall}
        openings={[
          { a: -2.6, b: -1.75, y0: 0, y1: 2.24 },
          { a: -5.6, b: -4.7, y0: 0, y1: 2.24 },
        ]}
      />
      <Wall
        axis="z"
        from={-7.5}
        to={0}
        at={0.76}
        h={2.5}
        m={wall}
        openings={[
          { a: -4.2, b: -3.3, y0: 0, y1: 2.24 },
          { a: -7.3, b: -6.4, y0: 0, y1: 2.24 },
        ]}
      />

      {/* Porta da frente (olho mágico) + luz da varanda vazando por baixo */}
      <Door p={[0, 0, 0.06]} yaw={Math.PI} w={0.9} h={2.12} peephole shake={doorShake} color="#3b2f27" />
      <mesh position={[0, 0.008, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.86, 0.05]} />
        <meshBasicMaterial color={C.streetLamp} transparent opacity={0.9 * porchLeak} toneMapped={false} />
      </mesh>
      <LightPool p={[0, 0.013, -0.25]} size={[1.3, 0.9]} color={C.streetLamp} opacity={0.22 * porchLeak} />

      {/* Portas laterais */}
      <Door p={[-0.76, 0, -2.175]} yaw={Math.PI / 2} w={0.85} h={2.24} />
      <Door p={[-0.76, 0, -5.15]} yaw={Math.PI / 2} w={0.9} h={2.24} open={Math.PI - 0.15} />
      {/* interiores escuros vistos pelos vãos */}
      <Box p={[-1.6, 1.25, -5.15]} s={[1.6, 2.5, 2.2]} m={{ c: "#121318", side: THREE.BackSide }} cast={false} />
      <Box p={[1.6, 1.25, -3.75]} s={[1.6, 2.5, 2.2]} m={{ c: "#141821", side: THREE.BackSide }} cast={false} />
      <Box p={[1.6, 1.25, -6.85]} s={[1.6, 2.5, 2.2]} m={{ c: "#1a1d22", side: THREE.BackSide }} cast={false} />

      {/* Móveis e objetos */}
      <Box p={[0.5, 0.42, -0.9]} s={[0.36, 0.84, 0.9]} m={{ c: C.woodDark }} />
      <Cyl p={[0.5, 0.88, -0.75]} rt={0.1} rb={0.06} h={0.07} seg={8} m={{ c: "#3b3d42" }} />
      {/* cabideiro com casacos (silhuetas) */}
      <Cyl p={[-0.55, 0.95, -0.6]} rt={0.02} rb={0.03} h={1.9} m={{ c: C.woodDark }} />
      <Ico p={[-0.52, 1.45, -0.55]} sc={[0.16, 0.42, 0.12]} detail={0} m={{ c: "#22262e" }} />
      <Ico p={[-0.56, 1.5, -0.68]} sc={[0.14, 0.36, 0.1]} detail={0} m={{ c: "#2b2722" }} />
      <Frame p={[-0.73, 1.6, -3.6]} yaw={Math.PI / 2} w={0.5} h={0.4} />
      <Frame p={[0.73, 1.55, -1.9]} yaw={-Math.PI / 2} w={0.38} h={0.5} tone="#2f2a26" />
      <Frame p={[0, 1.6, -7.49]} w={0.6} h={0.8} tone="#262a30" />

      {/* Luminárias de teto */}
      {[-1.2, -3.6, -6.0].map((z, i) => (
        <Cyl key={z} p={[0, 2.49, z]} rt={0.14} rb={0.1} h={0.04} seg={10} m={{ c: i === 1 ? "#cfc2a8" : "#5a5850", emissive: i === 1 ? C.lampWarm : "#000000", ei: i === 1 ? 0.6 : 0 }} cast={false} />
      ))}

      {/* Luz */}
      <hemisphereLight args={[C.moonDim, "#060606", 0.28]} />
      <pointLight position={[0, 2.3, -3.6]} color={C.lampWarm} intensity={1.6} distance={6} decay={2} />
      {/* cozinha ao fundo: contraluz que desenha as silhuetas */}
      <Spot p={[0.25, 2.0, -7.2]} target={[0, 0.2, -1.5]} color={C.moon} intensity={45} angle={0.6} penumbra={0.8} distance={12} decay={1.8} shadow />
      <pointLight position={[1.6, 1.6, -6.85]} color={C.moon} intensity={3} distance={4} decay={2} />
      {/* TV da sala */}
      <pointLight position={[1.4, 1.0, -3.75]} color={C.tvGlow} intensity={3.5 * tvFlicker} distance={4} decay={2} />
      <LightPool p={[0.2, 0.014, -3.75]} size={[1.2, 1.2]} color={C.tvGlow} opacity={0.12 * tvFlicker} />
      {/* varanda (fora): brilho no olho mágico */}
      <Halo p={[0, 1.55, 0.0]} size={0.06} color={C.streetLamp} opacity={0.5 * porchLeak} />
      <pointLight position={[0, 0.2, -0.4]} color={C.streetLamp} intensity={0.5 * porchLeak} distance={2.2} decay={2} />
      <Dust frame={frame} box={[[-0.6, 0.2, -7], [0.6, 2.4, -0.2]]} opacity={0.3} />
      {children}
    </group>
  );
};

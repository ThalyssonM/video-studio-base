import { HORROR_THEME } from "../../../../config/theme";
import { Frame, Wall, WindowBlinds } from "../architecture";
import { Atmosphere, Box, Cyl, Dust, Halo, Spot, Std, useTileTexture, type V3 } from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Delegacia: sala com paredes de bloco, luz fluorescente fria, mesa ao
 * centro (z≈-0.6), policial sentado atrás dela e outro em pé à direita.
 * O protagonista fica do lado de cá da mesa (z≈+0.5).
 */
export const POLICE = {
  desk: [0, 0, -0.6] as V3,
  seatedOfficer: [0.05, 0, -1.25] as V3,
  standingOfficer: [1.15, 0, -1.05] as V3,
  visitor: [-0.1, 0, 0.42] as V3,
};

export const Police: React.FC<{ frame: number; children?: React.ReactNode }> = ({ frame, children }) => {
  const floorTex = useTileTexture("#4a4f4c", [6, 6], 2, 2, 0.25, 41);
  const blockTex = useTileTexture(C.wallPolice, [3, 4], 2, 4, 0.22, 42);
  const wall = { c: "#ffffff", map: blockTex, rough: 0.95 };
  const t = frame / 30;
  // Fluorescente com tremulação rara e sutil.
  const buzz = 0.93 + 0.07 * (Math.sin(t * 31) > 0.97 ? -1 : 1) * Math.abs(Math.sin(t * 0.7));

  return (
    <group>
      <Atmosphere color={"#0a0d0d"} density={0.04} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 6.4]} />
        <Std m={{ c: "#ffffff", map: floorTex, rough: 0.55 }} />
      </mesh>
      <Box p={[0, 2.85, 0]} s={[6.6, 0.1, 6.6]} m={{ c: "#3a3f3e" }} cast={false} />
      <Wall axis="x" from={-3.06} to={3.06} at={-3.06} h={2.8} m={wall} baseboard={false} />
      <Wall axis="x" from={-3.06} to={3.06} at={3.06} h={2.8} m={wall} baseboard={false} />
      <Wall axis="z" from={-3} to={3} at={-3.06} h={2.8} m={wall} baseboard={false} openings={[{ a: -1.6, b: 0.2, y0: 1.0, y1: 2.1 }]} />
      <Wall axis="z" from={-3} to={3} at={3.06} h={2.8} m={wall} baseboard={false} />
      <WindowBlinds p={[-3.06, 1.55, -0.7]} yaw={Math.PI / 2} w={1.8} h={1.1} slatAngle={0.2} />
      <mesh position={[-4.2, 1.6, -0.7]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial color="#070b14" fog={false} />
      </mesh>

      {/* Painéis fluorescentes */}
      {[
        [0, -0.6],
        [0, 1.6],
      ].map(([x, z], i) => (
        <group key={i}>
          <Box p={[x, 2.78, z]} s={[1.2, 0.06, 0.5]} m={{ c: "#ffffff", emissive: C.fluorescent, ei: 1.4 * buzz }} cast={false} />
          <Halo p={[x, 2.7, z]} size={1.6} color={C.fluorescent} opacity={0.25 * buzz} />
        </group>
      ))}

      {/* Mesa com monitor, papéis, caneca e luminária */}
      <group position={POLICE.desk}>
        <Box p={[0, 0.74, 0]} s={[1.7, 0.05, 0.85]} m={{ c: "#5d5a55", rough: 0.6 }} />
        <Box p={[-0.6, 0.37, 0]} s={[0.45, 0.72, 0.8]} m={{ c: "#4a4b4c", metal: 0.3 }} />
        <Box p={[0.82, 0.37, 0]} s={[0.04, 0.72, 0.8]} m={{ c: "#4a4b4c" }} />
        <Box p={[0.35, 1.02, -0.22]} s={[0.55, 0.36, 0.04]} m={{ c: "#16181a", rough: 0.4 }} />
        <mesh position={[0.35, 1.02, -0.198]}>
          <planeGeometry args={[0.5, 0.31]} />
          <meshBasicMaterial color="#26354a" toneMapped={false} />
        </mesh>
        <Box p={[0.35, 0.8, -0.2]} s={[0.06, 0.12, 0.06]} m={{ c: "#16181a" }} />
        <Box p={[0.3, 0.775, 0.05]} s={[0.45, 0.015, 0.15]} m={{ c: "#202224" }} />
        <Box p={[-0.35, 0.772, 0.1]} r={[0, 0.2, 0]} s={[0.22, 0.008, 0.3]} m={{ c: "#cfcabd" }} cast={false} />
        <Box p={[-0.3, 0.78, 0.12]} r={[0, -0.15, 0]} s={[0.22, 0.008, 0.3]} m={{ c: "#d9d5c9" }} cast={false} />
        <Cyl p={[-0.7, 0.82, -0.15]} rt={0.04} rb={0.035} h={0.1} seg={8} m={{ c: "#8b2f2a" }} />
      </group>
      {/* Cadeira do policial */}
      <group position={[0.05, 0, -1.3]}>
        <Box p={[0, 0.48, 0]} s={[0.48, 0.07, 0.46]} m={{ c: "#1c1e21" }} />
        <Box p={[0, 0.85, -0.22]} s={[0.46, 0.6, 0.06]} m={{ c: "#1c1e21" }} />
        <Cyl p={[0, 0.24, 0]} rt={0.03} rb={0.03} h={0.45} m={{ c: "#2a2c2f" }} />
      </group>
      {/* Arquivos de aço, quadro de avisos, bebedouro */}
      {[1.9, 2.45].map((x) => (
        <group key={x}>
          <Box p={[x, 0.66, -2.7]} s={[0.5, 1.32, 0.6]} m={{ c: "#6b716f", metal: 0.4, rough: 0.5 }} />
          {[0.35, 0.75, 1.15].map((y) => (
            <Box key={y} p={[x, y, -2.395]} s={[0.4, 0.012, 0.01]} m={{ c: "#2c2f2e" }} cast={false} />
          ))}
        </group>
      ))}
      <Box p={[-0.6, 1.7, -3.0]} s={[1.6, 0.9, 0.03]} m={{ c: "#6a5844" }} />
      {Array.from({ length: 7 }, (_, i) => (
        <Box
          key={i}
          p={[-1.2 + (i % 4) * 0.38, 1.88 - Math.floor(i / 4) * 0.42, -2.98]}
          r={[0, 0, ((i * 13) % 7) * 0.02 - 0.06]}
          s={[0.24, 0.3, 0.005]}
          m={{ c: i % 3 === 0 ? "#cfc9bb" : "#bfb9a8" }}
          cast={false}
        />
      ))}
      <Frame p={[1.3, 1.85, -3.0]} w={0.5} h={0.4} tone="#3b4150" />
      <Cyl p={[2.7, 0.55, 1.2]} rt={0.16} rb={0.16} h={1.1} seg={8} m={{ c: "#c7cbcc" }} />
      <Cyl p={[2.7, 1.3, 1.2]} rt={0.13} rb={0.13} h={0.4} seg={8} m={{ c: "#5d7c96", rough: 0.2, opacity: 0.8 }} />

      <hemisphereLight args={[C.fluorescent, "#1a1c1b", 0.55 * buzz]} />
      <pointLight position={[0, 2.5, -0.6]} color={C.fluorescent} intensity={5 * buzz} distance={8} decay={2} />
      <pointLight position={[0, 2.5, 1.6]} color={C.fluorescent} intensity={4 * buzz} distance={8} decay={2} />
      <Spot p={[0.6, 2.7, 0.9]} target={[0, 0, -0.4]} color={C.fluorescent} intensity={14 * buzz} angle={0.9} penumbra={0.9} decay={1.8} distance={8} shadow />
      <Dust frame={frame} box={[[-2.5, 0.4, -2.5], [2.5, 2.6, 2.5]]} opacity={0.2} />
      {children}
    </group>
  );
};

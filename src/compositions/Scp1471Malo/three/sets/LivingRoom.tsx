import * as THREE from "three";
import { HORROR_THEME } from "../../../../config/theme";
import { Frame, Wall, WallClock, WindowBlinds } from "../architecture";
import { Atmosphere, Box, Cyl, Dust, Halo, Ico, LightPool, Spot, Std, usePlankTexture, type V3 } from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Sala. x∈[-2.6,2.6], z∈[-2.6,2.6], pé-direito 2.6.
 * TV na parede do fundo (z=-2.6); sofá de costas para a câmera (z≈1.1);
 * poltrona à esquerda, virada para o sofá (onde a criatura se senta);
 * canto escuro ao fundo à direita (onde ela aparece "de verdade").
 */
export const LIVING = {
  sofaSeat: [0.15, 0, 1.05] as V3,
  armchair: [-1.85, 0, -0.35] as V3,
  armchairYaw: 1.05,
  darkCorner: [2.05, 0, -1.95] as V3,
  clock: [-2.53, 1.95, -0.9] as V3,
};

export type LivingLight = "night" | "lapse";

export const LivingRoom: React.FC<{
  frame: number;
  light?: LivingLight;
  /** Hora do relógio (pode passar de 24). Em "lapse" também move o sol. */
  clockHours?: number;
  clockBlur?: number;
  tv?: number;
  children?: React.ReactNode;
}> = ({ frame, light = "night", clockHours = 19.67, clockBlur = 0, tv = 1, children }) => {
  const floorTex = usePlankTexture("#352920", [3, 3], 21);
  const wall = { c: C.wallLiving, rough: 0.95 };
  const t = frame / 30;
  const flick = tv * (0.8 + 0.2 * Math.sin(t * 6.1) * Math.sin(t * 1.7 + 2));
  const h = ((clockHours % 24) + 24) % 24;
  const phase = THREE.MathUtils.clamp((h - 6) / 13, 0, 1);
  const daylight = light === "lapse" ? Math.max(0, Math.sin(phase * Math.PI)) : 0;
  const sunZ = THREE.MathUtils.lerp(-3, 2.5, phase);

  return (
    <group>
      <Atmosphere color={C.night} density={0.05} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 5.2]} />
        <Std m={{ c: "#ffffff", map: floorTex, rough: 0.8 }} />
      </mesh>
      <Box p={[0, 2.65, 0]} s={[5.4, 0.1, 5.4]} m={{ c: C.ceiling }} cast={false} />
      <Wall axis="x" from={-2.66} to={2.66} at={-2.66} h={2.6} m={wall} />
      <Wall axis="x" from={-2.66} to={2.66} at={2.66} h={2.6} m={wall} openings={[{ a: -2.3, b: -1.4, y0: 0, y1: 2.24 }]} />
      <Wall axis="z" from={-2.6} to={2.6} at={-2.66} h={2.6} m={wall} />
      <Wall axis="z" from={-2.6} to={2.6} at={2.66} h={2.6} m={wall} openings={[{ a: -1.4, b: 0.1, y0: 0.9, y1: 2.15 }]} />
      <Box p={[-1.85, 1.25, 3.4]} s={[1.4, 2.5, 1.4]} m={{ c: "#0b0c10", side: THREE.BackSide }} cast={false} />

      {/* Janela com cortinas + céu */}
      <WindowBlinds p={[2.66, 1.52, -0.65]} yaw={-Math.PI / 2} w={1.5} h={1.25} slats={false} />
      <Ico p={[2.5, 1.3, -1.5]} sc={[0.06, 1.25, 0.18]} detail={0} m={{ c: "#2b2730", rough: 1 }} />
      <Ico p={[2.5, 1.3, 0.2]} sc={[0.06, 1.25, 0.18]} detail={0} m={{ c: "#2b2730", rough: 1 }} />
      <mesh position={[4, 1.6, -0.65]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial color={daylight > 0.2 ? "#6d7a8c" : "#0a1120"} fog={false} />
      </mesh>

      {/* TV + rack */}
      <Box p={[0, 0.25, -2.38]} s={[1.9, 0.5, 0.42]} m={{ c: C.woodDark }} />
      <Box p={[0, 1.08, -2.52]} s={[1.32, 0.78, 0.06]} m={{ c: "#0c0d10", rough: 0.4 }} />
      <mesh position={[0, 1.08, -2.488]}>
        <planeGeometry args={[1.24, 0.7]} />
        <meshBasicMaterial color={C.tvGlow} transparent opacity={0.25 + 0.55 * flick} toneMapped={false} />
      </mesh>
      <Halo p={[0, 1.08, -2.4]} size={2.2} color={C.tvGlow} opacity={0.12 * flick} />

      {/* Sofá (de costas para a câmera) */}
      <group position={[0.15, 0, 1.15]}>
        <Box p={[0, 0.22, 0]} s={[2.1, 0.44, 0.9]} m={{ c: C.fabric }} />
        <Box p={[0, 0.5, 0.36]} s={[2.1, 0.62, 0.2]} m={{ c: C.fabric }} />
        <Box p={[-1.0, 0.36, 0]} s={[0.18, 0.4, 0.9]} m={{ c: C.fabricDark }} />
        <Box p={[1.0, 0.36, 0]} s={[0.18, 0.4, 0.9]} m={{ c: C.fabricDark }} />
        <Ico p={[-0.45, 0.5, -0.05]} sc={[0.42, 0.08, 0.36]} m={{ c: C.fabricDark }} />
        <Ico p={[0.45, 0.5, -0.05]} sc={[0.42, 0.08, 0.36]} m={{ c: C.fabricDark }} />
      </group>

      {/* Poltrona (virada para o sofá) */}
      <group position={LIVING.armchair} rotation={[0, LIVING.armchairYaw, 0]}>
        <Box p={[0, 0.22, 0]} s={[0.9, 0.44, 0.85]} m={{ c: C.fabricWarm }} />
        <Box p={[0, 0.65, -0.36]} s={[0.9, 0.9, 0.16]} m={{ c: C.fabricWarm }} />
        <Box p={[-0.42, 0.38, 0]} s={[0.12, 0.42, 0.85]} m={{ c: "#3d342e" }} />
        <Box p={[0.42, 0.38, 0]} s={[0.12, 0.42, 0.85]} m={{ c: "#3d342e" }} />
      </group>

      {/* Mesa de centro, tapete, abajur, estante */}
      <Box p={[0.15, 0.2, -0.25]} s={[1.0, 0.4, 0.55]} m={{ c: C.wood }} />
      <Box p={[0.15, 0.006, -0.1]} s={[2.8, 0.012, 2.2]} m={{ c: "#2c2a2e", rough: 1 }} cast={false} />
      <Cyl p={[2.1, 0.75, 1.95]} rt={0.015} rb={0.02} h={1.5} m={{ c: "#202226" }} />
      <Cyl p={[2.1, 1.6, 1.95]} rt={0.14} rb={0.2} h={0.26} seg={8} m={{ c: "#4c4740" }} />
      <Box p={[-2.45, 1.0, 1.9]} s={[0.36, 2.0, 1.1]} m={{ c: C.woodDark }} />
      {[0.4, 0.85, 1.3, 1.75].map((y) => (
        <Box key={y} p={[-2.3, y, 1.9]} s={[0.04, 0.02, 1.0]} m={{ c: "#1e1915" }} cast={false} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <Box
          key={i}
          p={[-2.38, 0.52 + Math.floor(i / 5) * 0.45, 1.45 + (i % 5) * 0.18]}
          s={[0.2, 0.2 + ((i * 7) % 5) * 0.012, 0.05]}
          m={{ c: ["#3a2f2a", "#2d3440", "#3c3a30", "#2f2a33"][i % 4] }}
          cast={false}
        />
      ))}
      <WallClock p={LIVING.clock} yaw={Math.PI / 2} hours={clockHours} blur={clockBlur} />
      <Frame p={[0.9, 1.7, -2.6]} w={0.45} h={0.6} tone="#2a2e36" />
      <Frame p={[-0.9, 1.75, -2.6]} w={0.4} h={0.4} tone="#33302c" />

      {/* Luz */}
      <hemisphereLight args={[C.moon, "#060606", 0.8 + daylight * 0.9]} />
      <Spot
        p={[0, 1.1, -2.3]}
        target={[0, 0.8, 2]}
        color={C.tvGlow}
        intensity={40 * flick}
        angle={1.0}
        penumbra={0.9}
        decay={1.7}
        distance={9}
        shadow
      />
      <pointLight position={[0, 1.2, -1.6]} color={C.tvGlow} intensity={6 * flick} distance={5} decay={2} />
      {light === "lapse" && daylight > 0.02 ? (
        <>
          <Spot p={[6, 4, sunZ]} target={[0, 0.3, -0.4]} color={C.sunPatch} intensity={260 * daylight} angle={0.4} penumbra={0.4} decay={1.3} distance={20} shadow />
          <LightPool p={[1.2, 0.013, -0.65 + (phase - 0.5) * 1.6]} size={[1.6, 1.2]} color={C.sunPatch} opacity={0.15 * daylight} />
        </>
      ) : null}
      <pointLight position={[2.0, 2.0, 0.8]} color={C.moonDim} intensity={2.5} distance={5} decay={2} />
      <Dust frame={frame} box={[[-2.2, 0.3, -2.2], [2.2, 2.4, 2.2]]} opacity={0.25} />
      {children}
    </group>
  );
};

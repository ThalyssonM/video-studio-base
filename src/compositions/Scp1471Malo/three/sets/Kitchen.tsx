import * as THREE from "three";
import { HORROR_THEME } from "../../../../config/theme";
import { Frame, Wall, WallClock, WindowBlinds } from "../architecture";
import { Atmosphere, Box, Cyl, Dust, Halo, LightPool, Spot, Std, useTileTexture, type V3 } from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Cozinha. x∈[-2.2,2.2], z∈[-2.2,2.2], pé-direito 2.6.
 * Bancada na parede do fundo (z=-2.2) com janela sobre a pia;
 * vão escuro (para o corredor) no fundo à esquerda, x∈[-1.95,-1.1].
 * Relógio na parede esquerda. Mesa no centro-esquerda.
 */
export const KITCHEN = {
  darkDoorway: [-1.52, 0, -2.55] as V3,
  counterSpot: [0.75, 0, -1.25] as V3,
  table: [-0.55, 0.77, 0.75] as V3,
  clock: [-2.12, 1.95, -0.2] as V3,
};

/** dawn: manhã fria · day: dia nublado (epílogo) · night: luminária acesa · lapse: tempo passando (0..1 = 1 dia). */
export type KitchenLight = "dawn" | "day" | "night" | "lapse";

export const Kitchen: React.FC<{
  frame: number;
  light: KitchenLight;
  /** Hora do relógio (pode passar de 24). Em "lapse" também move o sol. */
  clockHours?: number;
  /** Borrão do ponteiro dos minutos (time-lapse rápido). */
  clockBlur?: number;
  /** Multiplicador da luminária pendente (noite). */
  pendant?: number;
  children?: React.ReactNode;
}> = ({ frame, light, clockHours = 7.6, clockBlur = 0, pendant = 1, children }) => {
  const floorTex = useTileTexture(C.floorTile, [5, 5], 2, 2, 0.4, 13);
  const wall = { c: C.wallKitchen, rough: 0.95 };
  const cab = { c: "#2f3538", rough: 0.7 };
  const counter = { c: "#5b5d5e", rough: 0.5 };

  // Sol atravessando a janela durante o time-lapse (dia → noite).
  const h = ((clockHours % 24) + 24) % 24;
  const phase = THREE.MathUtils.clamp((h - 6) / 13, 0, 1);
  const daylight =
    light === "lapse" ? Math.max(0, Math.sin(phase * Math.PI)) : light === "night" ? 0 : 1;
  const sunX = THREE.MathUtils.lerp(3.5, -3.5, light === "lapse" ? phase : 0);
  const isNight = light === "night" || (light === "lapse" && daylight < 0.12);
  const sky = light === "day" ? "#7d8796" : light === "dawn" ? "#55647a" : daylight > 0.2 ? "#6f7d90" : "#0b1220";
  const ambient = light === "day" ? 2.0 : light === "dawn" ? 1.5 : 1.1 + daylight * 1.0;

  return (
    <group>
      <Atmosphere color={C.night} density={light === "day" ? 0.02 : 0.045} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 4.4]} />
        <Std m={{ c: "#ffffff", map: floorTex, rough: 0.6 }} />
      </mesh>
      <Box p={[0, 2.65, 0]} s={[4.6, 0.1, 4.6]} m={{ c: C.ceiling }} cast={false} />
      <Wall
        axis="x"
        from={-2.26}
        to={2.26}
        at={-2.26}
        h={2.6}
        m={wall}
        openings={[
          { a: -1.95, b: -1.1, y0: 0, y1: 2.24 },
          { a: 0.2, b: 1.4, y0: 1.15, y1: 2.05 },
        ]}
      />
      <Wall axis="x" from={-2.26} to={2.26} at={2.26} h={2.6} m={wall} />
      <Wall axis="z" from={-2.2} to={2.2} at={-2.26} h={2.6} m={wall} />
      <Wall axis="z" from={-2.2} to={2.2} at={2.26} h={2.6} m={wall} />
      {/* vão escuro ao fundo */}
      <Box p={[-1.52, 1.25, -3.2]} s={[1.4, 2.5, 1.8]} m={{ c: "#101216", side: THREE.BackSide }} cast={false} />
      <pointLight position={[-1.5, 1.8, -3.7]} color={C.moonDim} intensity={4} distance={3.5} decay={2} />

      {/* Janela + céu */}
      <WindowBlinds p={[0.8, 1.6, -2.26]} w={1.2} h={0.9} slats={false} />
      <mesh position={[0.8, 1.6, -3.5]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial color={sky} fog={false} />
      </mesh>

      {/* Bancada, armários, pia, fogão, geladeira */}
      <Box p={[0.65, 0.44, -1.92]} s={[3.1, 0.88, 0.6]} m={cab} />
      <Box p={[0.65, 0.9, -1.92]} s={[3.16, 0.04, 0.64]} m={counter} />
      {[-0.55, 0.15, 1.45, 2.0].map((x) => (
        <Box key={x} p={[x, 0.45, -1.615]} s={[0.012, 0.8, 0.01]} m={{ c: "#1b1f21" }} cast={false} />
      ))}
      <Box p={[0.8, 0.88, -1.92]} s={[0.6, 0.06, 0.42]} m={{ c: "#2a2d30", metal: 0.6, rough: 0.3 }} />
      <Cyl p={[0.8, 1.05, -2.12]} rt={0.015} rb={0.02} h={0.3} m={{ c: C.metal, metal: 0.8, rough: 0.3 }} />
      <Box p={[-0.35, 0.93, -1.92]} s={[0.6, 0.02, 0.55]} m={{ c: "#141618", rough: 0.4 }} />
      {[-0.5, -0.2].map((x) =>
        [-2.02, -1.8].map((z) => (
          <Cyl key={`${x}${z}`} p={[x, 0.945, z]} rt={0.08} rb={0.08} h={0.01} seg={10} m={{ c: "#2b2e31" }} cast={false} />
        )),
      )}
      <Box p={[-0.6, 1.95, -2.0]} s={[1.1, 0.7, 0.36]} m={cab} />
      <Box p={[1.85, 1.95, -2.0]} s={[0.7, 0.7, 0.36]} m={cab} />
      <Box p={[1.85, 0.95, 0.3]} s={[0.7, 1.9, 0.7]} m={{ c: "#8c8f92", rough: 0.4, metal: 0.2 }} />
      <Box p={[1.49, 1.25, 0.15]} s={[0.02, 0.4, 0.03]} m={{ c: "#3a3d40" }} cast={false} />
      {/* objetos */}
      <Cyl p={[0.2, 1.0, -1.95]} rt={0.07} rb={0.09} h={0.16} seg={8} m={{ c: "#2e3236", metal: 0.4 }} />
      <Box p={[1.4, 1.06, -2.0]} s={[0.22, 0.28, 0.26]} m={{ c: "#1d1f22" }} />
      <Cyl p={[1.05, 0.96, -1.75]} rt={0.04} rb={0.035} h={0.09} seg={8} m={{ c: "#c9c3b6" }} />

      {/* Mesa e cadeiras */}
      <Box p={[-0.55, 0.75, 0.75]} s={[1.2, 0.05, 0.8]} m={{ c: C.wood, rough: 0.7 }} />
      {[
        [-1.08, 0.42],
        [-0.02, 0.42],
        [-1.08, 1.08],
        [-0.02, 1.08],
      ].map(([x, z], i) => (
        <Box key={i} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} m={{ c: C.woodDark }} />
      ))}
      {[
        [-0.55, -0.0, 0],
        [-0.55, 1.5, Math.PI],
      ].map(([x, z, yaw], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, yaw, 0]}>
          <Box p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} m={{ c: C.woodDark }} />
          <Box p={[0, 0.72, -0.19]} s={[0.42, 0.5, 0.04]} m={{ c: C.woodDark }} />
          {[
            [-0.18, -0.18],
            [0.18, -0.18],
            [-0.18, 0.18],
            [0.18, 0.18],
          ].map(([lx, lz], k) => (
            <Box key={k} p={[lx, 0.22, lz]} s={[0.035, 0.45, 0.035]} m={{ c: C.woodDark }} />
          ))}
        </group>
      ))}
      <Cyl p={[-0.3, 0.82, 0.62]} rt={0.045} rb={0.04} h={0.1} seg={8} m={{ c: "#a49d90" }} />

      {/* Relógio (passagem do tempo) e quadro */}
      <WallClock p={KITCHEN.clock} yaw={Math.PI / 2} hours={clockHours} blur={clockBlur} />
      <Frame p={[-2.19, 1.6, 1.2]} yaw={Math.PI / 2} w={0.5} h={0.6} tone="#30332f" />

      {/* Luminária pendente sobre a mesa */}
      <Cyl p={[-0.55, 2.35, 0.75]} rt={0.005} rb={0.005} h={0.6} m={{ c: "#111" }} cast={false} />
      <Cyl p={[-0.55, 1.98, 0.75]} rt={0.08} rb={0.24} h={0.18} seg={10} m={{ c: "#202326", side: THREE.DoubleSide }} cast={false} />
      {isNight ? (
        <>
          <pointLight position={[-0.55, 1.85, 0.75]} color={C.lampWarm} intensity={9 * pendant} distance={6} decay={2} />
          <Halo p={[-0.55, 1.88, 0.75]} size={0.5} color={C.lampWarm} opacity={0.35 * pendant} />
        </>
      ) : null}

      {/* Luz */}
      <hemisphereLight args={[light === "day" ? C.daylight : C.dawn, "#0a0a0a", ambient * 0.5]} />
      {daylight > 0.02 ? (
        <Spot
          p={[sunX, 4.2, -6]}
          target={[0.3, 0.6, -0.5]}
          color={light === "dawn" ? C.dawn : C.sunPatch}
          intensity={(light === "day" ? 160 : 260) * daylight}
          angle={0.45}
          penumbra={0.4}
          decay={1.3}
          distance={20}
          shadow
        />
      ) : null}
      <pointLight position={[0.4, 2.2, 0.5]} color={C.moonDim} intensity={2.2} distance={6} decay={2} />
      {light === "lapse" ? (
        <LightPool p={[0.6 + (0.5 - phase) * 1.6, 0.012, -0.7]} size={[1.4, 1.1]} color={C.sunPatch} opacity={0.18 * daylight} />
      ) : null}
      <Dust frame={frame} box={[[-1.8, 0.4, -2], [1.8, 2.3, 1.8]]} opacity={0.25} />
      {children}
    </group>
  );
};

import { useMemo } from "react";
import * as THREE from "three";
import { HORROR_THEME } from "../../../../config/theme";
import { Door, Frame, Wall, WindowBlinds } from "../architecture";
import { Phone3D, OldPhone, Tablet, Watch } from "../Devices";
import {
  Box,
  Cyl,
  Dust,
  Halo,
  Ico,
  jitterGeometry,
  LightPool,
  Spot,
  Std,
  usePlankTexture,
  type V3,
  Atmosphere,
} from "../primitives";

const C = HORROR_THEME.colors;

/**
 * Quarto do protagonista. x∈[-2.2,2.2], z∈[-2.4,2.4], pé-direito 2.6.
 * Porta (para o corredor) na parede x=-2.2, z∈[0.9,1.8].
 * Janela com persiana na parede x=+2.2, z∈[-1.1,0.3].
 */
export const BEDROOM = {
  bedTop: 0.52,
  nightstandPhone: [1.33, 0.56, -2.08] as V3,
  doorway: [-2.55, 0, 1.35] as V3,
  cornerCam: [-1.95, 2.42, 2.15] as V3,
  dresserDrawer: [1.2, 0.78, 2.15] as V3,
};

export type BedroomLight = "night" | "dawn" | "day";

type LightParams = { hemiColor: string; hemi: number; spotColor: string; spot: number; sky: string; fill: number };

const LIGHTS: Record<BedroomLight, LightParams> = {
  night: { hemiColor: C.moon, hemi: 0.55, spotColor: C.moon, spot: 110, sky: "#0c1322", fill: 2.0 },
  dawn: { hemiColor: C.dawn, hemi: 1.1, spotColor: C.dawn, spot: 230, sky: "#5f6f86", fill: 1.2 },
  day: { hemiColor: C.daylight, hemi: 1.6, spotColor: C.sunPatch, spot: 320, sky: "#8d9aab", fill: 1.4 },
};

const mixParams = (a: LightParams, b: LightParams, t: number): LightParams => ({
  hemiColor: "#" + new THREE.Color(a.hemiColor).lerp(new THREE.Color(b.hemiColor), t).getHexString(),
  hemi: a.hemi + (b.hemi - a.hemi) * t,
  spotColor: "#" + new THREE.Color(a.spotColor).lerp(new THREE.Color(b.spotColor), t).getHexString(),
  spot: a.spot + (b.spot - a.spot) * t,
  sky: "#" + new THREE.Color(a.sky).lerp(new THREE.Color(b.sky), t).getHexString(),
  fill: a.fill + (b.fill - a.fill) * t,
});

export const Bedroom: React.FC<{
  frame: number;
  light?: BedroomLight;
  /** 0..1 telefone na mesa de cabeceira aceso. */
  nightstandPhone?: { lit: number; faceDown?: boolean } | null;
  /** Gaveta superior da cômoda: 0 fechada, 1 aberta. */
  drawerOpen?: number;
  /** Aparelhos já dentro da gaveta (0..4). */
  devicesInDrawer?: number;
  /** Mistura dia→noite (0 = dia, 1 = noite); substitui `light` quando definida. */
  dayToNight?: number;
  /** Porta do quarto aberta (rad). */
  doorOpen?: number;
  children?: React.ReactNode;
}> = ({
  frame,
  light = "night",
  nightstandPhone = null,
  drawerOpen = 0,
  devicesInDrawer = 0,
  doorOpen = Math.PI - 0.12,
  dayToNight,
  children,
}) => {
  const L = dayToNight === undefined ? LIGHTS[light] : mixParams(LIGHTS.day, LIGHTS.night, dayToNight);
  const floorTex = usePlankTexture(C.floorWood, [3, 3], 4);
  const blanketGeo = useMemo(
    () => jitterGeometry(new THREE.BoxGeometry(1.64, 0.14, 1.55, 6, 1, 6), 0.05, 77),
    [],
  );
  const wall = { c: C.wallBedroom, rough: 0.95 };
  const dawn = dayToNight === undefined ? light !== "night" : dayToNight < 0.5;
  const drawerZ = BEDROOM.dresserDrawer[2] - drawerOpen * 0.38;

  return (
    <group>
      <Atmosphere color={C.night} density={dawn ? 0.03 : 0.05} />

      {/* Piso, teto e paredes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 4.8]} />
        <Std m={{ c: "#ffffff", map: floorTex, rough: 0.8 }} />
      </mesh>
      <Box p={[0, 2.65, 0]} s={[4.6, 0.1, 5]} m={{ c: C.ceiling }} cast={false} />
      <Wall axis="x" from={-2.26} to={2.26} at={-2.46} h={2.6} m={wall} />
      <Wall axis="x" from={-2.26} to={2.26} at={2.46} h={2.6} m={wall} />
      <Wall axis="z" from={-2.4} to={2.4} at={-2.26} h={2.6} m={wall} openings={[{ a: 0.9, b: 1.8, y0: 0, y1: 2.24 }]} />
      <Wall axis="z" from={-2.4} to={2.4} at={2.26} h={2.6} m={wall} openings={[{ a: -1.1, b: 0.3, y0: 0.95, y1: 2.1 }]} />

      {/* Porta e corredor escuro atrás dela */}
      <Door p={[-2.26, 0, 1.35]} yaw={Math.PI / 2} open={doorOpen} h={2.24} />
      <Box p={[-3.0, 1.3, 1.35]} s={[1.4, 2.6, 2.6]} m={{ c: "#5d6474", side: THREE.BackSide }} cast={false} recv={false} />
      <pointLight position={[-3.4, 2.1, 0.6]} color={C.moonDim} intensity={dawn ? 10 : 16} distance={5} decay={2} />

      {/* Janela + vista noturna */}
      <WindowBlinds p={[2.26, 1.52, -0.4]} yaw={-Math.PI / 2} w={1.4} h={1.15} slatAngle={0.75} />
      <mesh position={[3.4, 1.6, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial color={L.sky} fog={false} />
      </mesh>

      {/* Cama */}
      <Box p={[0.2, 0.15, -1.3]} s={[1.62, 0.3, 2.12]} m={{ c: C.woodDark }} />
      <Box p={[0.2, 0.4, -1.3]} s={[1.52, 0.2, 2.02]} m={{ c: "#c8c6c0", rough: 1 }} />
      <Box p={[0.2, 0.72, -2.37]} s={[1.72, 1.0, 0.08]} m={{ c: C.woodDark }} />
      <Ico p={[-0.17, 0.58, -2.05]} sc={[0.34, 0.09, 0.2]} m={{ c: "#b9b8b3", rough: 1 }} />
      <Ico p={[0.57, 0.58, -2.05]} sc={[0.34, 0.09, 0.2]} m={{ c: "#b0afa9", rough: 1 }} />
      <mesh geometry={blanketGeo} position={[0.2, 0.53, -0.95]} castShadow receiveShadow>
        <Std m={{ c: C.fabric, rough: 1 }} />
      </mesh>

      {/* Mesa de cabeceira + abajur apagado */}
      <Box p={[1.33, 0.275, -2.1]} s={[0.5, 0.55, 0.42]} m={{ c: C.wood }} />
      <Box p={[1.33, 0.36, -1.885]} s={[0.42, 0.012, 0.01]} m={{ c: C.woodDark }} cast={false} />
      <Cyl p={[1.43, 0.6, -2.2]} rt={0.05} rb={0.07} h={0.1} m={{ c: "#2a2c30" }} />
      <Cyl p={[1.43, 0.82, -2.2]} rt={0.1} rb={0.16} h={0.2} seg={8} m={{ c: "#5c564c" }} />
      {nightstandPhone ? (
        <Phone3D
          p={BEDROOM.nightstandPhone}
          r={[0, 0.35, nightstandPhone.faceDown ? Math.PI : 0]}
          screen="lock"
          lit={nightstandPhone.faceDown ? 0 : nightstandPhone.lit}
        />
      ) : null}

      {/* Escrivaninha + cadeira (parede da janela) */}
      <Box p={[1.88, 0.74, 1.3]} s={[0.6, 0.04, 1.2]} m={{ c: C.wood }} />
      {[
        [1.65, 0.8],
        [2.1, 0.8],
        [1.65, 1.8],
        [2.1, 1.8],
      ].map(([x, z], i) => (
        <Box key={i} p={[x, 0.36, z]} s={[0.04, 0.72, 0.04]} m={{ c: C.woodDark }} />
      ))}
      <Box p={[1.95, 0.77, 1.55]} s={[0.3, 0.015, 0.22]} m={{ c: "#2b2e34", rough: 0.4, metal: 0.5 }} />
      <Box p={[1.3, 0.46, 1.3]} s={[0.44, 0.05, 0.44]} m={{ c: C.fabricDark }} />
      <Box p={[1.1, 0.75, 1.3]} s={[0.05, 0.55, 0.42]} m={{ c: C.fabricDark }} />
      <Cyl p={[1.3, 0.22, 1.3]} rt={0.025} rb={0.025} h={0.44} m={{ c: "#202226" }} />

      {/* Cômoda com gaveta que abre (esconder os aparelhos) */}
      <Box p={[1.2, 0.47, 2.18]} s={[1.3, 0.94, 0.44]} m={{ c: C.wood }} />
      <Box p={[1.2, 0.47, 1.955]} s={[1.24, 0.012, 0.01]} m={{ c: C.woodDark }} cast={false} />
      <Box p={[1.2, 0.25, 1.955]} s={[1.24, 0.012, 0.01]} m={{ c: C.woodDark }} cast={false} />
      <group position={[1.2, 0.78, drawerZ]}>
        <Box p={[0, 0, -0.205]} s={[1.24, 0.27, 0.03]} m={{ c: C.wood }} />
        <Box p={[0, -0.12, 0]} s={[1.18, 0.02, 0.4]} m={{ c: C.woodDark }} />
        <Box p={[-0.6, -0.01, 0]} s={[0.02, 0.22, 0.4]} m={{ c: C.woodDark }} />
        <Box p={[0.6, -0.01, 0]} s={[0.02, 0.22, 0.4]} m={{ c: C.woodDark }} />
        <Box p={[0, -0.01, 0.2]} s={[1.18, 0.22, 0.02]} m={{ c: C.woodDark }} />
        <Cyl p={[0, 0.02, -0.23]} r={[Math.PI / 2, 0, 0]} rt={0.015} rb={0.015} h={0.03} m={{ c: C.metal, metal: 0.8 }} />
        {devicesInDrawer > 0 ? <Tablet p={[-0.25, -0.105, 0.02]} r={[0, 0.2, 0]} /> : null}
        {devicesInDrawer > 1 ? <OldPhone p={[0.12, -0.1, -0.05]} r={[0, -0.4, 0]} /> : null}
        {devicesInDrawer > 2 ? (
          <Phone3D p={[0.3, -0.1, 0.06]} r={[0, 0.6, 0]} screen="home" lit={0.0} />
        ) : null}
        {devicesInDrawer > 3 ? <Watch p={[-0.02, -0.1, 0.1]} r={[0, 1.1, 0]} /> : null}
      </group>

      {/* Tapete e quadros */}
      <Box p={[0.2, 0.006, 0.55]} s={[2.3, 0.012, 1.4]} m={{ c: "#262a31", rough: 1 }} cast={false} />
      <Frame p={[-0.25, 1.75, -2.39]} w={0.5} h={0.65} tone="#2c313b" />
      <Frame p={[0.65, 1.68, -2.39]} w={0.35} h={0.45} tone="#33302b" />
      <Frame p={[-2.19, 1.6, -1.0]} yaw={Math.PI / 2} w={0.7} h={0.5} tone="#252b33" />

      {/* Luz */}
      <hemisphereLight args={[L.hemiColor, "#0a0a0c", L.hemi]} />
      <pointLight position={[0.2, 2.3, 0.4]} color={C.moonDim} intensity={L.fill} distance={6} decay={2} />
      <Spot
        p={[4.6, 3.0, -0.6]}
        target={[0.0, 0.2, -0.9]}
        color={L.spotColor}
        intensity={L.spot}
        angle={0.42}
        penumbra={0.5}
        decay={1.6}
        distance={14}
        shadow
      />
      <LightPool p={[0.9, 0.53, -0.6]} size={[2.2, 1.6]} color={L.spotColor} opacity={dawn ? 0.06 : 0.04} />
      <Halo p={[2.3, 1.5, -0.4]} size={1.8} color={L.spotColor} opacity={dawn ? 0.18 : 0.1} />
      <Dust frame={frame} box={[[-1.5, 0.3, -2.2], [2.0, 2.4, 2.0]]} color={dawn ? "#b8c4d6" : "#8899b8"} opacity={0.35} />
      {children}
    </group>
  );
};

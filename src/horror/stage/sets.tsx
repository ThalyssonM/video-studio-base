import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { flicker, type Vec3 } from "../lib/anim";
import { boxGeometry, cylGeometry, planeGeometry } from "../lib/geometry";
import { glowMat, stdMat } from "../lib/materials";
import {
  auxScreenTexture,
  concreteTexture,
  floorTexture,
  hazardTexture,
  metalTexture,
  plaqueTexture,
} from "../lib/textures";
import { Beacon, Fluorescent } from "./atmosphere";

/**
 * Cenários da instalação. Coordenadas em metros, piso em y = 0.
 * Cada cenário recebe o tempo da tomada (`t`) para luzes que falham e alarmes.
 */

const C = HORROR.colors;
const M = HORROR.motion;

const Box: React.FC<{ at: Vec3; size: Vec3; mat: THREE.Material; rot?: Vec3; shadow?: boolean }> = ({ at, size, mat, rot, shadow = true }) => (
  <mesh position={at} rotation={rot} geometry={boxGeometry(size[0], size[1], size[2])} material={mat} castShadow={shadow} receiveShadow />
);

// ───────────────────────── Porta metálica ─────────────────────────

/** Porta de aço reforçada com visor, faixa de risco e luz de status. */
export const SteelDoor: React.FC<{
  w?: number;
  h?: number;
  status?: string;
  plaque?: string;
  /** Afundamento por impactos (0..1) — deforma a chapa para fora (+z local). */
  dent?: number;
  dentAt?: [number, number];
  window?: boolean;
}> = ({ w = 1.2, h = 2.3, status = C.standbyLed, plaque, dent = 0, dentAt = [0, 1.3], window = true }) => {
  const panel = useMemo(() => {
    const g = new THREE.BoxGeometry(w, h, 0.09, 10, 14, 1);
    if (dent > 0) {
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i) + h / 2;
        const d = Math.hypot(x - dentAt[0], (y - dentAt[1]) * 0.8);
        const k = Math.exp(-(d * d) / 0.18) * dent * 0.45;
        p.setZ(i, p.getZ(i) + k + Math.sin(x * 13 + y * 7) * 0.01 * dent);
      }
      g.computeVertexNormals();
    }
    g.translate(0, h / 2, 0);
    return g;
  }, [w, h, dent, dentAt]);
  const steel = stdMat("#ffffff", { map: metalTexture(21, C.metal, [1, 2]), roughness: 0.55, metalness: 0.55 });
  const frame = stdMat("#ffffff", { map: metalTexture(22, C.metalDark, [1, 3], false), roughness: 0.6, metalness: 0.5 });
  return (
    <group>
      <mesh geometry={panel} material={steel} castShadow receiveShadow />
      <Box at={[-w / 2 - 0.08, h / 2 + 0.04, 0]} size={[0.16, h + 0.08, 0.22]} mat={frame} />
      <Box at={[w / 2 + 0.08, h / 2 + 0.04, 0]} size={[0.16, h + 0.08, 0.22]} mat={frame} />
      <Box at={[0, h + 0.12, 0]} size={[w + 0.32, 0.16, 0.22]} mat={frame} />
      <mesh position={[0, 0.12, 0.05]} geometry={planeGeometry(w, 0.14)} material={stdMat("#ffffff", { map: hazardTexture([2, 1]), roughness: 0.8 })} />
      {window && dent < 0.4 ? (
        <>
          <Box at={[0, h * 0.62, 0.03]} size={[0.32, 0.22, 0.04]} mat={stdMat(C.glass, { roughness: 0.1, metalness: 0.6 })} />
          <Box at={[0, h * 0.62, 0.045]} size={[0.36, 0.26, 0.01]} mat={frame} shadow={false} />
        </>
      ) : null}
      <Box at={[w * 0.36, h * 0.47, 0.07]} size={[0.06, 0.2, 0.06]} mat={frame} />
      <mesh position={[w / 2 + 0.08, h * 0.62, 0.12]} geometry={boxGeometry(0.05, 0.05, 0.02)} material={glowMat(status, 2.2)} />
      {plaque ? (
        <mesh position={[0, h * 0.84, 0.052]} geometry={planeGeometry(Math.min(0.8, w * 0.5), Math.min(0.4, w * 0.25))} material={stdMat("#ffffff", { map: plaqueTexture(plaque), roughness: 0.6, metalness: 0.3 })} />
      ) : null}
    </group>
  );
};

// ───────────────────────── Corredor ─────────────────────────

export type CorridorProps = {
  t: number;
  length?: number;
  width?: number;
  height?: number;
  /** Espaçamento das luminárias. */
  spacing?: number;
  /** Índices de luminárias com luz real (as demais só brilham). */
  lit?: number[];
  /** Chance de falha por janela de tempo (0..1). */
  flickerDensity?: number;
  /** Nível geral das fluorescentes (0 = apagadas). */
  lights?: number;
  /** Alarme vermelho (0..1). */
  alarm?: number;
  /** Portas laterais: posição z (negativa) e lado (-1 esquerda, 1 direita). */
  doors?: { z: number; side: 1 | -1; plaque?: string; dent?: number; status?: string }[];
  /** Porta de contenção que desce do teto (0 = aberta, 1 = fechada). */
  blastDoor?: { z: number; closed: number };
  seed?: number;
  shadowLight?: number;
};

export const Corridor: React.FC<CorridorProps> = ({
  t,
  length = 44,
  width = 3.2,
  height = 3.3,
  spacing = 4,
  lit = [0, 1, 2],
  flickerDensity = 0.08,
  lights = 1,
  alarm = 0,
  doors = [],
  blastDoor,
  seed = 1,
  shadowLight = -1,
}) => {
  const hw = width / 2;
  const n = Math.floor(length / spacing);
  const wall = stdMat("#ffffff", { map: concreteTexture(seed, C.concrete, [length / 3.3, 1]), roughness: 0.92 });
  const band = stdMat("#ffffff", { map: concreteTexture(seed + 1, C.hospitalGreen, [length / 3.3, 0.4]), roughness: 0.8 });
  const floor = stdMat("#ffffff", { map: floorTexture(seed, C.concreteDark, [width / 2, length / 2]), roughness: 0.75 });
  const ceil = stdMat("#ffffff", { map: concreteTexture(seed + 2, C.concreteDark, [length / 4, 1]), roughness: 0.95 });
  const pipe = stdMat(C.metal, { roughness: 0.45, metalness: 0.6 });
  const rib = stdMat("#ffffff", { map: concreteTexture(seed + 3, C.concrete, [0.3, 1]), roughness: 0.9 });
  const zc = -length / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} geometry={planeGeometry(width, length)} material={floor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, zc]} geometry={planeGeometry(width, length)} material={ceil} receiveShadow />
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh rotation={[0, -s * Math.PI / 2, 0]} position={[s * hw, height / 2, zc]} geometry={planeGeometry(length, height)} material={wall} receiveShadow />
          <mesh rotation={[0, -s * Math.PI / 2, 0]} position={[s * (hw - 0.012), 0.6, zc]} geometry={planeGeometry(length, 1.2)} material={band} receiveShadow />
          {/* rodapé e corrimão de impacto */}
          <Box at={[s * (hw - 0.04), 1.05, zc]} size={[0.06, 0.08, length]} mat={stdMat(C.metalDark, { roughness: 0.6, metalness: 0.4 })} shadow={false} />
        </group>
      ))}
      {/* tubulações e eletrocalha */}
      <mesh position={[-hw + 0.25, height - 0.25, zc]} rotation={[Math.PI / 2, 0, 0]} geometry={cylGeometry(0.09, 0.09, length, 8)} material={pipe} castShadow />
      <mesh position={[-hw + 0.5, height - 0.18, zc]} rotation={[Math.PI / 2, 0, 0]} geometry={cylGeometry(0.05, 0.05, length, 6)} material={pipe} />
      <Box at={[hw - 0.35, height - 0.15, zc]} size={[0.4, 0.08, length]} mat={stdMat(C.metalDark, { roughness: 0.7 })} shadow={false} />
      {Array.from({ length: n + 1 }).map((_, i) => {
        const z = -i * spacing;
        const fl = flicker(t, seed * 13 + i, M.flickerRate, flickerDensity) * lights * (1 - alarm * 0.85);
        return (
          <group key={i}>
            <Fluorescent at={[0, height - 0.06, z - spacing / 2]} level={fl} light={lit.includes(i)} shadow={shadowLight === i} />
            {([-1, 1] as const)
              .filter((s) => !doors.some((d) => d.side === s && Math.abs(d.z - z) < 1.1))
              .map((s) => (
                <Box key={s} at={[s * (hw - 0.09), height / 2, z]} size={[0.18, height, 0.45]} mat={rib} />
              ))}
            {i % 2 === 0 ? (
              <Beacon at={[hw - 0.12, height - 0.35, z - 0.5]} t={t} level={alarm} light={alarm > 0 && i < 12} phase={i * 1.3} />
            ) : null}
          </group>
        );
      })}
      {doors.map((d, i) => (
        <group key={i} position={[d.side * (hw - 0.02), 0, d.z]} rotation={[0, -d.side * Math.PI / 2, 0]}>
          <SteelDoor plaque={d.plaque} dent={d.dent} status={alarm > 0.5 ? C.emergency : d.status} />
        </group>
      ))}
      {blastDoor ? (
        <group position={[0, (1 - blastDoor.closed) * height, blastDoor.z]}>
          <Box at={[0, height / 2, 0]} size={[width, height, 0.35]} mat={stdMat("#ffffff", { map: metalTexture(31, C.metalDark, [2, 2]), roughness: 0.5, metalness: 0.6 })} />
          <mesh position={[0, 0.25, 0.18]} geometry={planeGeometry(width, 0.4)} material={stdMat("#ffffff", { map: hazardTexture([5, 1]) })} />
        </group>
      ) : null}
      {/* fundo do corredor */}
      <mesh position={[0, height / 2, -length]} geometry={planeGeometry(width, height)} material={wall} />
    </group>
  );
};

// ───────────────────────── Cela do SCP-096 ─────────────────────────

/** Cubo de aço hermético de 5 m, uma luz protegida por grade, câmera no canto. */
export const Cell: React.FC<{
  t: number;
  light?: number;
  alarm?: number;
  /** Porta arrancada (0 = intacta, 1 = arrancada). */
  breach?: number;
  shadows?: boolean;
  swing?: number;
  floor?: boolean;
}> = ({ t, light = 1, alarm = 0, breach = 0, shadows = true, swing = 0, floor = true }) => {
  const S = 5;
  const wallM = stdMat("#ffffff", { map: metalTexture(96, C.steelCell, [2, 2]), roughness: 0.62, metalness: 0.45 });
  const floorM = stdMat("#ffffff", { map: metalTexture(97, C.metalDark, [3, 3]), roughness: 0.7, metalness: 0.35 });
  const lampLevel = light * (1 - alarm * 0.55);
  const sw = Math.sin(t * 1.3) * swing;
  return (
    <group>
      {floor ? <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={planeGeometry(S, S)} material={floorM} receiveShadow /> : null}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, S, 0]} geometry={planeGeometry(S, S)} material={wallM} receiveShadow />
      <mesh position={[0, S / 2, -S / 2]} geometry={planeGeometry(S, S)} material={wallM} receiveShadow />
      <mesh position={[-S / 2, S / 2, 0]} rotation={[0, Math.PI / 2, 0]} geometry={planeGeometry(S, S)} material={wallM} receiveShadow />
      <mesh position={[S / 2, S / 2, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={planeGeometry(S, S)} material={wallM} receiveShadow />
      {/* parede frontal com vão da porta */}
      <group position={[0, 0, S / 2]} rotation={[0, Math.PI, 0]}>
        <mesh position={[-1.7, S / 2, 0]} geometry={planeGeometry(1.6, S)} material={wallM} receiveShadow />
        <mesh position={[1.7, S / 2, 0]} geometry={planeGeometry(1.6, S)} material={wallM} receiveShadow />
        <mesh position={[0, 4, 0]} geometry={planeGeometry(1.8, 2)} material={wallM} receiveShadow />
        <group position={[0, 0, 0.05]}>
          {breach < 1 ? <SteelDoor w={1.8} h={3} window={false} status={alarm > 0.3 ? C.emergency : C.standbyLed} /> : null}
        </group>
      </group>
      {breach > 0 ? (
        <group position={[0.3, 0.06, 1.2]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <SteelDoor w={1.8} h={3} window={false} dent={0.9} dentAt={[0.2, 1.6]} />
        </group>
      ) : null}
      {/* corredor do lado de fora da porta da cela */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5.5]} geometry={planeGeometry(5, 6)} material={floorM} />
      <mesh position={[0, 2.5, 8.4]} rotation={[0, Math.PI, 0]} geometry={planeGeometry(5, 5)} material={wallM} />
      <pointLight position={[0, 2.6, 5.5]} color={alarm > 0 ? C.emergency : C.fluorescent} intensity={alarm > 0 ? 40 : 8} distance={8} />
      {/* ralo */}
      {floor ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.005, 0.3]} geometry={planeGeometry(0.4, 0.4)} material={stdMat(C.drain, { roughness: 0.5, metalness: 0.6 })} /> : null}
      {/* luminária com grade */}
      <group position={[0, S - 0.05, 0]} rotation={[sw, 0, sw * 0.5]}>
        <mesh geometry={cylGeometry(0.25, 0.3, 0.12, 8)} material={stdMat(C.metalDark, { metalness: 0.5 })} />
        <mesh position={[0, -0.1, 0]} geometry={cylGeometry(0.16, 0.16, 0.05, 10)} material={glowMat(C.fluorescentWarm, 0.2 + lampLevel * 3)} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.2, -0.16, Math.sin((i * Math.PI) / 2) * 0.2]} geometry={boxGeometry(0.015, 0.14, 0.015)} material={stdMat(C.metalDark)} />
        ))}
        {lampLevel > 0.02 ? (
          <spotLight
            position={[0, -0.18, 0]}
            target-position={[0, -S, 0]}
            angle={1.0}
            penumbra={0.7}
            color={C.fluorescentWarm}
            intensity={HORROR.light.cellTop * lampLevel}
            distance={12}
            decay={1.6}
            castShadow={shadows}
            shadow-mapSize={[HORROR.light.shadowMapSize, HORROR.light.shadowMapSize]}
            shadow-bias={-0.0015}
          />
        ) : null}
      </group>
      {/* câmera de vigilância */}
      <group position={[S / 2 - 0.25, S - 0.3, S / 2 - 0.25]} rotation={[0.5, Math.PI * 0.25 + Math.PI, 0]}>
        <mesh geometry={boxGeometry(0.16, 0.14, 0.34)} material={stdMat(C.cameraHousing, { roughness: 0.5 })} />
        <mesh position={[0, 0, 0.18]} geometry={cylGeometry(0.05, 0.05, 0.04, 8)} rotation={[Math.PI / 2, 0, 0]} material={stdMat(C.matteBlack, { roughness: 0.1 })} />
        <mesh position={[0.05, 0.05, 0.17]} geometry={boxGeometry(0.02, 0.02, 0.01)} material={glowMat(C.emergency, 2.5)} />
      </group>
      {alarm > 0 ? <Beacon at={[-S / 2 + 0.2, S - 0.4, S / 2 - 0.4]} t={t} level={alarm} /> : null}
    </group>
  );
};

// ───────────────────────── Sala de monitoramento ─────────────────────────

export const MonitorRoom: React.FC<{
  t: number;
  /** Conteúdo da tela principal (normalmente uma <FeedScreen />). */
  mainScreen?: React.ReactNode;
  /** Tela onde aparece a fotografia (ao lado da principal). */
  photoScreen?: React.ReactNode;
  alarm?: number;
  /** Interferência nas telas (grito). */
  glitch?: number;
  roomLight?: number;
}> = ({ t, mainScreen, photoScreen, alarm = 0, glitch = 0, roomLight = 0.1 }) => {
  const wall = stdMat("#ffffff", { map: concreteTexture(41, C.concreteDark, [2, 1]), roughness: 0.95 });
  const floor = stdMat("#ffffff", { map: floorTexture(42, C.monitorRoomFloor, [3, 2]), roughness: 0.8 });
  const desk = stdMat("#ffffff", { map: metalTexture(43, C.console, [3, 1], false), roughness: 0.6, metalness: 0.3 });
  const bezel = stdMat(C.plasticDark, { roughness: 0.55 });
  const screens: { x: number; y: number; kind: "corridor" | "data" | "static" }[] = [
    { x: -1.25, y: 1.18, kind: "corridor" },
    { x: 1.25, y: 1.18, kind: "data" },
    { x: -1.25, y: 1.68, kind: "corridor" },
    { x: 0, y: 1.68, kind: "corridor" },
    { x: 1.25, y: 1.68, kind: "static" },
    { x: -0.62, y: 2.12, kind: "data" },
    { x: 0.62, y: 2.12, kind: "corridor" },
  ];
  const glitchOn = glitch > 0 && Math.sin(t * 37) > 0.2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={planeGeometry(7, 5)} material={floor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]} geometry={planeGeometry(7, 5)} material={wall} />
      <mesh position={[0, 1.5, -2.2]} geometry={planeGeometry(7, 3)} material={wall} receiveShadow />
      <mesh position={[-3.5, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} geometry={planeGeometry(5, 3)} material={wall} receiveShadow />
      <mesh position={[3.5, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={planeGeometry(5, 3)} material={wall} receiveShadow />
      <mesh position={[0, 1.5, 2.5]} rotation={[0, Math.PI, 0]} geometry={planeGeometry(7, 3)} material={wall} receiveShadow />
      {/* console */}
      <Box at={[0, 0.74, -1.65]} size={[4.4, 0.05, 0.9]} mat={desk} />
      <Box at={[0, 0.37, -2.0]} size={[4.4, 0.72, 0.2]} mat={desk} />
      <Box at={[0, 0.83, -2.12]} size={[4.4, 0.16, 0.12]} mat={desk} />
      {screens.map((s, i) => (
        <group key={i} position={[s.x, s.y, -2.0]} rotation={[0.05, -s.x * 0.12, 0]}>
          <Box at={[0, 0, -0.05]} size={[0.62, 0.48, 0.12]} mat={bezel} />
          <mesh position={[0, 0, 0.012]} geometry={planeGeometry(0.54, 0.4)} material={glowMat("#ffffff", glitchOn ? 0.2 : 0.9 * (1 - glitch * 0.5), { map: auxScreenTexture(glitch > 0 ? "static" : s.kind, i + 1) })} />
        </group>
      ))}
      {/* tela principal (feed da cela) e terminal da fotografia */}
      <group position={[0, 1.18, -2.0]} rotation={[0.05, 0, 0]}>
        <Box at={[0, 0, -0.05]} size={[0.9, 0.62, 0.12]} mat={bezel} />
        <group position={[0, 0, 0.013]}>{mainScreen}</group>
      </group>
      <group position={[0.62, 0.98, -1.55]} rotation={[-0.15, -0.35, 0]}>
        <Box at={[0, 0, -0.06]} size={[0.5, 0.38, 0.1]} mat={bezel} />
        <Box at={[0, -0.24, -0.08]} size={[0.08, 0.12, 0.06]} mat={bezel} />
        <group position={[0, 0, -0.005]}>{photoScreen}</group>
      </group>
      {/* teclado, caneca, papéis */}
      <Box at={[-0.05, 0.78, -1.35]} size={[0.46, 0.025, 0.16]} mat={bezel} />
      <mesh position={[-0.72, 0.82, -1.4]} geometry={cylGeometry(0.045, 0.04, 0.11, 8)} material={stdMat(C.mug, { roughness: 0.4 })} />
      <Box at={[-1.2, 0.772, -1.45]} size={[0.3, 0.005, 0.4]} mat={stdMat(C.paper, { roughness: 0.9 })} rot={[0, 0.3, 0]} />
      <Box at={[-1.05, 0.778, -1.38]} size={[0.24, 0.006, 0.32]} mat={stdMat(C.paperOld, { roughness: 0.9 })} rot={[0, -0.2, 0]} />
      {/* cadeira */}
      <group position={[0, 0, -0.85]}>
        <Box at={[0, 0.47, 0]} size={[0.5, 0.08, 0.48]} mat={stdMat(C.rubber, { roughness: 0.8 })} />
        <Box at={[0, 0.85, 0.26]} size={[0.48, 0.62, 0.07]} mat={stdMat(C.rubber, { roughness: 0.8 })} rot={[-0.12, 0, 0]} />
        <mesh position={[0, 0.22, 0]} geometry={cylGeometry(0.03, 0.03, 0.44, 6)} material={stdMat(C.metal, { metalness: 0.6 })} />
      </group>
      {/* luz da sala (noite: quase apagada) e brilho frio das telas */}
      <Fluorescent at={[0, 2.95, -0.5]} level={roomLight} light shadow={false} intensity={HORROR.light.fluorescent * 0.8} />
      <pointLight position={[0, 1.35, -1.75]} color={C.monitor} intensity={HORROR.light.monitorGlow * (glitchOn ? 0.3 : 1)} distance={5} decay={2} />
      <pointLight position={[-1.2, 1.7, -1.5]} color={C.monitorBlue} intensity={HORROR.light.monitorGlow * 0.5} distance={4} decay={1.8} />
      {alarm > 0 ? <Beacon at={[2.6, 2.7, -2.1]} t={t} level={alarm} /> : null}
    </group>
  );
};

// ───────────────────────── Sala de segurança ─────────────────────────

export const SecurityRoom: React.FC<{
  t: number;
  lights?: number;
  /** Luz do corredor que vaza por baixo da porta (cor e intensidade). */
  gapColor?: string;
  gapLevel?: number;
  /** Posições x dos pés que bloqueiam a fresta (sombras). */
  feet?: number[];
  handle?: number;
  dent?: number;
  dentAt?: [number, number];
  /** Porta arrombada: 0..1 (voando para dentro). */
  blast?: number;
  alarm?: number;
  speaker?: number;
}> = ({ t, lights = 1, gapColor = C.emergency, gapLevel = 0.6, feet = [], handle = 0, dent = 0, dentAt = [0, 1.2], blast = 0, alarm = 0, speaker = 0 }) => {
  const wall = stdMat("#ffffff", { map: concreteTexture(51, C.concrete, [2, 1]), roughness: 0.95 });
  const band = stdMat("#ffffff", { map: concreteTexture(52, C.hospitalGreen, [2, 0.4]), roughness: 0.85 });
  const floor = stdMat("#ffffff", { map: floorTexture(53, C.concreteDark, [2, 2]), roughness: 0.8 });
  const desk = stdMat("#ffffff", { map: metalTexture(54, C.securityDesk, [2, 1], false), roughness: 0.6, metalness: 0.3 });
  const locker = stdMat("#ffffff", { map: metalTexture(55, C.locker, [1, 2], false), roughness: 0.6, metalness: 0.4 });
  const doorX = 0.6;
  // porta voando para dentro e caindo deitada ao lado da mesa
  const by = blast > 0 ? Math.min(1, blast) : 0;
  const doorPos: Vec3 = [doorX - by * 1.7, 0.06 * by + Math.sin(by * Math.PI) * 0.9, 2.2 - by * 1.6];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={planeGeometry(4.4, 4.4)} material={floor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]} geometry={planeGeometry(4.4, 4.4)} material={wall} />
      {[
        { p: [0, 1.5, -2.2] as Vec3, r: 0 },
        { p: [-2.2, 1.5, 0] as Vec3, r: Math.PI / 2 },
        { p: [2.2, 1.5, 0] as Vec3, r: -Math.PI / 2 },
      ].map((w, i) => (
        <group key={i} position={w.p} rotation={[0, w.r, 0]}>
          <mesh geometry={planeGeometry(4.4, 3)} material={wall} receiveShadow />
          <mesh position={[0, -0.9, 0.01]} geometry={planeGeometry(4.4, 1.2)} material={band} receiveShadow />
        </group>
      ))}
      {/* parede da porta (z = +2.2), com vão */}
      <Box at={[(-2.2 + (doorX - 0.55)) / 2, 1.5, 2.22]} size={[doorX - 0.55 + 2.2, 3, 0.05]} mat={wall} />
      <Box at={[(2.2 + doorX + 0.55) / 2, 1.5, 2.22]} size={[2.2 - doorX - 0.55, 3, 0.05]} mat={wall} />
      <Box at={[doorX, 2.6, 2.22]} size={[1.1, 0.8, 0.05]} mat={wall} />
      {/* fresta de luz sob a porta, interrompida pelos pés */}
      {blast <= 0 ? (
        <group position={[doorX, 0.012, 2.26]}>
          <mesh geometry={boxGeometry(1.0, 0.022, 0.01)} material={glowMat(gapColor, 0.2 + gapLevel * 3)} />
          {feet.map((fx, i) => (
            <mesh key={i} position={[fx, 0, -0.004]} geometry={boxGeometry(0.11, 0.03, 0.012)} material={stdMat(C.black)} />
          ))}
        </group>
      ) : null}
      {/* luz do corredor atrás da porta */}
      <pointLight position={[doorX, 1.2, 3.4]} color={gapColor} intensity={(blast > 0 ? 30 : 3) * gapLevel} distance={8} decay={1.4} />
      {/* porta */}
      <group position={doorPos} rotation={[-by * (Math.PI / 2 - 0.04), by * 0.7, 0]}>
        <group rotation={[0, Math.PI, 0]}>
          <SteelDoor w={1.0} h={2.15} dent={dent} dentAt={dentAt} window={false} status={C.emergency} />
        </group>
        {/* maçaneta (lado de dentro, -z) */}
        <group position={[-0.36, 1.0, -0.08]} rotation={[0, 0, -handle * 0.9]}>
          <mesh position={[0.07, 0, 0]} geometry={boxGeometry(0.16, 0.025, 0.03)} material={stdMat(C.metal, { metalness: 0.8, roughness: 0.3 })} />
          <mesh geometry={cylGeometry(0.03, 0.03, 0.04, 8)} rotation={[Math.PI / 2, 0, 0]} material={stdMat(C.metal, { metalness: 0.8, roughness: 0.3 })} />
        </group>
      </group>
      {/* mesa (esconderijo) */}
      <Box at={[0, 0.84, -1.7]} size={[1.9, 0.06, 0.9]} mat={desk} />
      <Box at={[-0.92, 0.42, -1.7]} size={[0.05, 0.84, 0.86]} mat={desk} />
      <Box at={[0.92, 0.42, -1.7]} size={[0.05, 0.84, 0.86]} mat={desk} />
      <Box at={[0, 0.5, -2.12]} size={[1.8, 0.6, 0.03]} mat={desk} />
      <Box at={[0.4, 1.03, -1.9]} size={[0.5, 0.32, 0.06]} mat={stdMat(C.plasticDark)} />
      {/* corredor do lado de fora (visto pelo vão da porta) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[doorX, 0, 3.8]} geometry={planeGeometry(6, 3.2)} material={floor} receiveShadow />
      <mesh position={[doorX, 1.6, 5.3]} rotation={[0, Math.PI, 0]} geometry={planeGeometry(6, 3.2)} material={wall} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[doorX, 3, 3.8]} geometry={planeGeometry(6, 3.2)} material={wall} />
      {/* armários */}
      {[0, 1, 2].map((i) => (
        <group key={i} position={[-2.0, 0, -1.2 + i * 0.62]}>
          <Box at={[0, 0.95, 0]} size={[0.38, 1.9, 0.6]} mat={locker} />
          <mesh position={[0.195, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} geometry={planeGeometry(0.3, 0.05)} material={stdMat(C.grille)} />
        </group>
      ))}
      {/* interruptor */}
      <Box at={[doorX + 0.75, 1.3, 2.18]} size={[0.08, 0.12, 0.02]} mat={stdMat(C.paper, { roughness: 0.6 })} />
      {/* alto-falante */}
      <group position={[1.9, 2.85, 1.9]}>
        <mesh geometry={cylGeometry(0.15, 0.12, 0.1, 10)} material={stdMat(C.speaker, { roughness: 0.6 })} />
        <mesh position={[0, -0.06, 0]} geometry={cylGeometry(0.11, 0.11, 0.01, 10)} material={stdMat(C.grille, { roughness: 0.9 })} />
        <mesh position={[0.12, -0.03, 0.06]} geometry={boxGeometry(0.02, 0.02, 0.02)} material={glowMat(C.emergency, 0.3 + speaker * 3)} />
      </group>
      {/* iluminação interna */}
      <Fluorescent at={[0, 2.95, 0]} level={lights} light={lights > 0.02} shadow intensity={HORROR.light.fluorescent * 1.1} />
      {/* LED de standby (única luz no escuro) */}
      <mesh position={[0.62, 1.06, -1.86]} geometry={boxGeometry(0.012, 0.012, 0.01)} material={glowMat(C.standbyLed, 2.5)} />
      <pointLight position={[0.62, 1.06, -1.7]} color={C.standbyLed} intensity={0.25} distance={2.5} decay={2} />
      {alarm > 0 ? <Beacon at={[doorX, 2.85, 2.05]} t={t} level={alarm} /> : null}
    </group>
  );
};

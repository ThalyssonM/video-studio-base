import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/theme";
import { floorTexture, metalTexture, staticTexture, wallTexture } from "./textures";
import type { Vec3 } from "./util";

const C = HORROR.colors;
const L = HORROR.light;

export const CORRIDOR = { width: 3.6, height: 3.2, lampSpacing: 4 } as const;

const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.1, flatShading: true, ...extra });

export type CellDoorSpec = {
  z: number;
  side: 1 | -1;
  /** Luz de status: "green" travada/ok, "red" alarme, "off". */
  lamp: "green" | "red" | "off";
  /** Abertura 0..1 (porta deslizante). */
  open?: number;
};

type CorridorProps = {
  /** Comprimento (m) a partir de z=zStart em direção a -Z. */
  length: number;
  zStart?: number;
  /** Intensidade (0..1) de cada luminária fluorescente, pelo índice. */
  lamp: (i: number) => number;
  /** Nível de emergência vermelha (0..1) e pulso atual (0..1). */
  emergency?: number;
  /** Z de referência: cria luzes reais apenas para as luminárias próximas. */
  focusZ: number;
  maxLights?: number;
  doors?: CellDoorSpec[];
  /** Parede no fim do corredor (com porta de emergência, se exitDoor). */
  endWall?: boolean;
  /** Luz fria tênue de preenchimento ao longo do corredor. */
  fill?: number;
};

/** Corredor de contenção: concreto, piso metálico, tubulações, luminárias e portas de cela. */
export const Corridor: React.FC<CorridorProps> = ({
  length,
  zStart = 4,
  lamp,
  emergency = 0,
  focusZ,
  maxLights = 4,
  doors = [],
  endWall = false,
  fill = 0,
}) => {
  const W = CORRIDOR.width;
  const H = CORRIDOR.height;
  const mats = useMemo(
    () => ({
      wall: std(C.concrete, { map: wallTexture([length / 3, 1]) }),
      floor: std(C.floor, { map: floorTexture([W / 2, length / 2]), roughness: 0.55, metalness: 0.4 }),
      ceiling: std(C.concreteDark, { map: wallTexture([length / 3, 1]) }),
      stripe: std(C.hazard, { roughness: 0.6 }),
      pipe: std(C.metal, { roughness: 0.5, metalness: 0.6 }),
      pipeDark: std(C.metalDark, { roughness: 0.5, metalness: 0.6 }),
      fixture: std(C.metalDark),
    }),
    [length, W],
  );
  const zEnd = zStart - length;
  const zMid = (zStart + zEnd) / 2;
  const lampCount = Math.floor(length / CORRIDOR.lampSpacing);
  const lamps = Array.from({ length: lampCount }, (_, i) => ({
    i,
    z: zStart - CORRIDOR.lampSpacing * (i + 0.5),
  }));
  const lit = [...lamps]
    .sort((a, b) => Math.abs(a.z - focusZ) - Math.abs(b.z - focusZ))
    .slice(0, maxLights);
  const emLamps = lamps.filter((l) => l.i % 2 === 1);
  const emLit = [...emLamps]
    .sort((a, b) => Math.abs(a.z - focusZ) - Math.abs(b.z - focusZ))
    .slice(0, 3);

  return (
    <group>
      {/* piso, teto e paredes */}
      <mesh material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zMid]}>
        <planeGeometry args={[W, length]} />
      </mesh>
      <mesh material={mats.ceiling} rotation={[Math.PI / 2, 0, 0]} position={[0, H, zMid]}>
        <planeGeometry args={[W, length]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={mats.wall} rotation={[0, -s * Math.PI / 2, 0]} position={[s * W / 2, H / 2, zMid]}>
            <planeGeometry args={[length, H]} />
          </mesh>
          {/* faixa verde-escura e rodapé */}
          <mesh material={mats.stripe} position={[s * (W / 2 - 0.01), 1.05, zMid]}>
            <boxGeometry args={[0.02, 0.12, length]} />
          </mesh>
          <mesh material={mats.pipeDark} position={[s * (W / 2 - 0.03), 0.08, zMid]}>
            <boxGeometry args={[0.06, 0.16, length]} />
          </mesh>
          {/* tubulações junto ao teto */}
          <mesh material={mats.pipe} position={[s * (W / 2 - 0.22), H - 0.2, zMid]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, length, 7]} />
          </mesh>
          <mesh material={mats.pipeDark} position={[s * (W / 2 - 0.45), H - 0.12, zMid]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, length, 6]} />
          </mesh>
          {/* braçadeiras das tubulações */}
          {lamps.map((l) => (
            <mesh key={l.i} material={mats.pipeDark} position={[s * (W / 2 - 0.22), H - 0.2, l.z + 1.3]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.08, 7]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* nervuras estruturais (dão ritmo à perspectiva) */}
      {lamps.map((l) => (
        <group key={`rib${l.i}`} position={[0, 0, l.z - CORRIDOR.lampSpacing / 2]}>
          {[-1, 1].map((s) => (
            <mesh key={s} material={mats.pipeDark} position={[s * (W / 2 - 0.08), H / 2, 0]}>
              <boxGeometry args={[0.16, H, 0.22]} />
            </mesh>
          ))}
          <mesh material={mats.pipeDark} position={[0, H - 0.06, 0]}>
            <boxGeometry args={[W, 0.12, 0.22]} />
          </mesh>
        </group>
      ))}
      {/* luminárias fluorescentes (emissivas) */}
      {lamps.map((l) => {
        const v = lamp(l.i);
        return (
          <group key={`lamp${l.i}`} position={[0, H - 0.04, l.z]}>
            <mesh material={mats.fixture}>
              <boxGeometry args={[0.5, 0.06, 1.5]} />
            </mesh>
            <mesh position={[0, -0.035, 0]}>
              <boxGeometry args={[0.36, 0.02, 1.36]} />
              <meshStandardMaterial
                color={v > 0.05 ? C.fluorescent : "#15171a"}
                emissive={C.fluorescent}
                emissiveIntensity={v * 2.2}
              />
            </mesh>
          </group>
        );
      })}
      {lit.map((l) => {
        const v = lamp(l.i);
        return v > 0.01 ? (
          <pointLight
            key={`pl${l.i}`}
            position={[0, H - 0.35, l.z]}
            color={C.fluorescentLight}
            intensity={L.fluorescent * v}
            distance={9}
            decay={1.6}
          />
        ) : null;
      })}
      {/* luzes de emergência (gaiolas vermelhas nas paredes) */}
      {emLamps.map((l) => (
        <group key={`em${l.i}`} position={[(l.i % 4 === 1 ? 1 : -1) * (W / 2 - 0.08), H - 0.55, l.z]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.07, 0.14, 6]} />
            <meshStandardMaterial color={emergency > 0.02 ? C.emergency : C.emergencyDim} emissive={C.emergency} emissiveIntensity={emergency * 3} />
          </mesh>
        </group>
      ))}
      {emergency > 0.01
        ? emLit.map((l) => (
            <pointLight
              key={`epl${l.i}`}
              position={[(l.i % 4 === 1 ? 1 : -1) * (W / 2 - 0.4), H - 0.6, l.z]}
              color={C.emergency}
              intensity={L.emergency * emergency}
              distance={10}
              decay={1.5}
            />
          ))
        : null}
      {fill > 0 ? <pointLight position={[0, H - 0.5, focusZ]} color={C.fluorescentLight} intensity={fill} distance={14} decay={1.2} /> : null}
      {doors.map((d) => (
        <CellDoor key={`${d.z}${d.side}`} spec={d} />
      ))}
      {endWall ? (
        <mesh material={mats.wall} position={[0, H / 2, zEnd]}>
          <planeGeometry args={[W, H]} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Porta de cela pesada na parede lateral, com visor e lâmpada de status. */
export const CellDoor: React.FC<{ spec: CellDoorSpec }> = ({ spec }) => {
  const W = CORRIDOR.width;
  const mats = useMemo(
    () => ({
      frame: std(C.metalDark, { metalness: 0.5, roughness: 0.5 }),
      door: std(C.metal, { map: metalTexture([1, 2]), metalness: 0.6, roughness: 0.45 }),
      glass: new THREE.MeshStandardMaterial({ color: "#0a0f12", roughness: 0.1, metalness: 0.8 }),
    }),
    [],
  );
  const x = spec.side * (W / 2 - 0.05);
  const lampColor = spec.lamp === "green" ? C.signalGreen : spec.lamp === "red" ? C.signalRed : "#222";
  const slide = (spec.open ?? 0) * 1.3;
  return (
    <group position={[x, 0, spec.z]} rotation={[0, -spec.side * Math.PI / 2, 0]}>
      {/* moldura */}
      <mesh material={mats.frame} position={[0, 1.2, 0.02]}>
        <boxGeometry args={[1.6, 2.4, 0.08]} />
      </mesh>
      {/* abertura escura atrás */}
      <mesh position={[0, 1.1, -0.02]}>
        <boxGeometry args={[1.3, 2.2, 0.02]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <group position={[slide, 0, 0.08]}>
        <mesh material={mats.door} position={[0, 1.1, 0]}>
          <boxGeometry args={[1.28, 2.18, 0.1]} />
        </mesh>
        <mesh material={mats.glass} position={[0, 1.6, 0.055]}>
          <boxGeometry args={[0.36, 0.28, 0.02]} />
        </mesh>
        {/* travas */}
        {[0.6, 1.6].map((y) => (
          <mesh key={y} material={mats.frame} position={[0.5, y, 0.07]}>
            <boxGeometry args={[0.14, 0.2, 0.06]} />
          </mesh>
        ))}
      </group>
      {/* lâmpada de status */}
      <mesh position={[0.95, 2.1, 0.08]}>
        <boxGeometry args={[0.1, 0.1, 0.05]} />
        <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={spec.lamp === "off" ? 0 : 3} />
      </mesh>
      {spec.lamp !== "off" ? <pointLight position={[0.95, 2.1, 0.35]} color={lampColor} intensity={0.6} distance={2.2} decay={2} /> : null}
    </group>
  );
};

/** Porta blindada atravessando o corredor (duas folhas deslizantes). */
export const BlastDoor: React.FC<{ z: number; open: number; lamp: "green" | "red" }> = ({ z, open, lamp }) => {
  const W = CORRIDOR.width;
  const H = CORRIDOR.height;
  const mats = useMemo(
    () => ({
      door: std(C.metal, { map: metalTexture([2, 2]), metalness: 0.6, roughness: 0.45 }),
      dark: std(C.metalDark, { metalness: 0.5 }),
      stripe: std("#5c4a12", { roughness: 0.7 }),
    }),
    [],
  );
  const lc = lamp === "green" ? C.signalGreen : C.signalRed;
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (W / 4 + open * (W / 2 - 0.1)), 0, 0]}>
          <mesh material={mats.door} position={[0, H / 2, 0]}>
            <boxGeometry args={[W / 2, H, 0.3]} />
          </mesh>
          {[0.5, 1.3, 2.1].map((y) => (
            <mesh key={y} material={mats.stripe} position={[0, y, 0.16]} rotation={[0, 0, s * 0.6]}>
              <boxGeometry args={[0.9, 0.12, 0.02]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh material={mats.dark} position={[0, H - 0.1, 0.1]}>
        <boxGeometry args={[W, 0.2, 0.4]} />
      </mesh>
      <mesh position={[W / 2 - 0.3, H - 0.35, 0.32]}>
        <boxGeometry args={[0.14, 0.14, 0.05]} />
        <meshStandardMaterial color={lc} emissive={lc} emissiveIntensity={3} />
      </mesh>
      <pointLight position={[W / 2 - 0.3, H - 0.35, 0.7]} color={lc} intensity={1.2} distance={3} decay={2} />
    </group>
  );
};

/** Sala simples vista por dentro. `omit` remove paredes ("front" = +Z, "back" = -Z, "left" = -X, "right" = +X). */
export const Room: React.FC<{
  size: Vec3;
  position?: Vec3;
  wallColor?: string;
  floorRepeat?: number;
  omit?: ("front" | "back" | "left" | "right" | "ceiling")[];
}> = ({ size, position = [0, 0, 0], wallColor = C.concrete, floorRepeat = 2, omit = [] }) => {
  const [w, h, d] = size;
  const mats = useMemo(
    () => ({
      wallW: std(wallColor, { map: wallTexture([Math.max(1, w / 3), 1]), roughness: 0.9 }),
      wallD: std(wallColor, { map: wallTexture([Math.max(1, d / 3), 1]), roughness: 0.9 }),
      ceiling: std(C.concreteDark, { map: wallTexture([1, 1]) }),
      floor: std(C.floor, { map: floorTexture([floorRepeat, floorRepeat]), roughness: 0.6, metalness: 0.3 }),
    }),
    [w, d, wallColor, floorRepeat],
  );
  const has = (k: "front" | "back" | "left" | "right" | "ceiling") => !omit.includes(k);
  return (
    <group position={position}>
      <mesh material={mats.floor} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
      </mesh>
      {has("ceiling") ? (
        <mesh material={mats.ceiling} rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]}>
          <planeGeometry args={[w, d]} />
        </mesh>
      ) : null}
      {has("back") ? (
        <mesh material={mats.wallW} position={[0, h / 2, -d / 2]}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ) : null}
      {has("front") ? (
        <mesh material={mats.wallW} position={[0, h / 2, d / 2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ) : null}
      {has("left") ? (
        <mesh material={mats.wallD} position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[d, h]} />
        </mesh>
      ) : null}
      {has("right") ? (
        <mesh material={mats.wallD} position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[d, h]} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Luminária pendurada com luz própria (salas). */
export const HangingLamp: React.FC<{ position: Vec3; intensity: number; color?: string; swing?: number }> = ({
  position,
  intensity,
  color = C.fluorescentLight,
  swing = 0,
}) => (
  <group position={position} rotation={[swing, 0, swing * 0.6]}>
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.8, 4]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    <mesh>
      <coneGeometry args={[0.25, 0.18, 6, 1, true]} />
      <meshStandardMaterial color={C.metalDark} side={THREE.DoubleSide} flatShading />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <sphereGeometry args={[0.07, 6, 4]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity * 0.5} />
    </mesh>
    {intensity > 0.01 ? <pointLight position={[0, -0.2, 0]} color={color} intensity={intensity * 2.5} distance={11} decay={1.2} /> : null}
  </group>
);

/** Monitor CRT de segurança com ruído e imagem fantasma. */
export const SecurityMonitor: React.FC<{ position: Vec3; rotationY?: number; frame: number; glow?: number; seed?: number }> = ({
  position,
  rotationY = 0,
  frame,
  glow = 1,
  seed = 0,
}) => {
  const tex = staticTexture(Math.floor(frame / 2) + seed);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.18]}>
        <boxGeometry args={[0.62, 0.5, 0.42]} />
        <meshStandardMaterial color="#1a1c1f" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[0.52, 0.4]} />
        <meshStandardMaterial color="#000" emissive={C.monitor} emissiveMap={tex} emissiveIntensity={0.55 * glow} />
      </mesh>
    </group>
  );
};

/** Visor da porta de emergência (m, relativo ao chão). */
export const EXIT_WINDOW = { w: 0.46, y0: 1.52, y1: 1.88 } as const;
const WIN = EXIT_WINDOW;

/** Porta de emergência com luz verde e alavanca manual. `open` 0..1 (desliza para cima). */
export const EmergencyExit: React.FC<{ z: number; open: number; lever: number; greenLamp?: number }> = ({
  z,
  open,
  lever,
  greenLamp = 1,
}) => {
  const W = CORRIDOR.width;
  const H = CORRIDOR.height;
  const mats = useMemo(
    () => ({
      door: std("#3b4046", { map: metalTexture([2, 2]), metalness: 0.6, roughness: 0.45 }),
      frame: std(C.metalDark, { metalness: 0.5 }),
      lever: std("#6b1e17", { metalness: 0.4 }),
      wall: std(C.concrete, { map: wallTexture([1, 1]) }),
    }),
    [],
  );
  const doorW = 1.8;
  const doorH = 2.4;
  return (
    <group position={[0, 0, z]}>
      {/* parede com vão */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.wall} position={[s * (doorW / 2 + (W - doorW) / 4), H / 2, 0]}>
          <boxGeometry args={[(W - doorW) / 2, H, 0.3]} />
        </mesh>
      ))}
      <mesh material={mats.wall} position={[0, doorH + (H - doorH) / 2, 0]}>
        <boxGeometry args={[doorW, H - doorH, 0.3]} />
      </mesh>
      <mesh material={mats.frame} position={[0, doorH + 0.06, 0.16]}>
        <boxGeometry args={[doorW + 0.2, 0.12, 0.08]} />
      </mesh>
      {/* folha da porta (sobe) */}
      <group position={[0, open * doorH, 0.05]}>
        {/* folha com visor vazado (vidro aramado) */}
        <mesh material={mats.door} position={[0, WIN.y0 / 2, 0]}>
          <boxGeometry args={[doorW, WIN.y0, 0.18]} />
        </mesh>
        <mesh material={mats.door} position={[0, (WIN.y1 + doorH) / 2, 0]}>
          <boxGeometry args={[doorW, doorH - WIN.y1, 0.18]} />
        </mesh>
        {[-1, 1].map((sd) => (
          <mesh key={sd} material={mats.door} position={[sd * (WIN.w / 2 + (doorW - WIN.w) / 4), (WIN.y0 + WIN.y1) / 2, 0]}>
            <boxGeometry args={[(doorW - WIN.w) / 2, WIN.y1 - WIN.y0, 0.18]} />
          </mesh>
        ))}
        {[0.6, 1.2].map((y) => (
          <mesh key={y} material={mats.frame} position={[0, y, 0.1]}>
            <boxGeometry args={[doorW - 0.1, 0.06, 0.04]} />
          </mesh>
        ))}
        {/* moldura e vidro do visor */}
        {[-1, 1].map((sd) => (
          <group key={`f${sd}`}>
            <mesh material={mats.frame} position={[sd * (WIN.w / 2 + 0.02), (WIN.y0 + WIN.y1) / 2, 0]}>
              <boxGeometry args={[0.04, WIN.y1 - WIN.y0 + 0.08, 0.22]} />
            </mesh>
            <mesh material={mats.frame} position={[0, sd > 0 ? WIN.y1 + 0.02 : WIN.y0 - 0.02, 0]}>
              <boxGeometry args={[WIN.w + 0.08, 0.04, 0.22]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, (WIN.y0 + WIN.y1) / 2, 0]}>
          <planeGeometry args={[WIN.w, WIN.y1 - WIN.y0]} />
          <meshStandardMaterial color="#9fb3c4" transparent opacity={0.1} roughness={0.05} metalness={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      {/* alavanca manual na parede */}
      <group position={[doorW / 2 + 0.35, 1.2, 0.2]}>
        <mesh material={mats.frame}>
          <boxGeometry args={[0.22, 0.5, 0.08]} />
        </mesh>
        <group position={[0, 0.15, 0.06]} rotation={[0, 0, -0.3 + lever * 2.2]}>
          <mesh material={mats.lever} position={[0, -0.22, 0]}>
            <boxGeometry args={[0.05, 0.45, 0.05]} />
          </mesh>
        </group>
      </group>
      {/* luz verde de saída (sem texto) */}
      <mesh position={[0, doorH + 0.32, 0.18]}>
        <boxGeometry args={[0.5, 0.16, 0.06]} />
        <meshStandardMaterial color={C.signalGreen} emissive={C.signalGreen} emissiveIntensity={2.5 * greenLamp} />
      </mesh>
      <pointLight position={[0, doorH + 0.2, 0.8]} color={C.signalGreen} intensity={4 * greenLamp} distance={6} decay={1.4} />
      <pointLight position={[0, doorH + 0.2, -0.8]} color={C.signalGreen} intensity={3 * greenLamp} distance={5} decay={1.4} />
    </group>
  );
};

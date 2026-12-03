import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { STAGE } from "../../config/layout";
import { flicker } from "../core/anim";
import { gratingTexture, grimeTexture, hazardTexture } from "../core/textures";
import { Beacon, Beam, Glow, Smoke, Sparks } from "../fx/Fx";

/**
 * Corredor industrial da Fundação, ao longo de -Z a partir de `z0`.
 * Baias de 4 m com pilares, luminárias fluorescentes, tubulações,
 * portas de contenção laterais e janelas de celas.
 */

const C = CINEMATIC.colors;
const W = STAGE.corridor.width;
const H = STAGE.corridor.height;
const BAY = STAGE.corridor.bay;

export type SideDoor = {
  bay: number;
  side: 1 | -1;
  /** Instante em que a porta é arrombada (s, relógio global). */
  smashAt?: number;
};

export type CellWindow = { bay: number; side: 1 | -1; anomaly: 0 | 1 | 2 };

type Props = {
  time: number;
  z0?: number;
  bays?: number;
  /** 0 = luz normal, 1 = alarme (fluorescentes fracas + giroflex). */
  alarm?: number;
  /** Probabilidade de falha das lâmpadas (0..1). */
  badness?: number;
  /** Baias com luz real (as demais só brilham). */
  litBays?: readonly number[];
  /** Luminárias que estouram (bay, instante). */
  bursts?: readonly { bay: number; at: number }[];
  doors?: readonly SideDoor[];
  cells?: readonly CellWindow[];
  /** Parede no fim do corredor. */
  endWall?: boolean;
  /** Luz geral (multiplicador das fluorescentes). */
  power?: number;
};

const mats = {
  wall: () =>
    new THREE.MeshStandardMaterial({
      color: C.concrete,
      map: grimeTexture(),
      roughness: 0.92,
      flatShading: true,
    }),
  metal: () =>
    new THREE.MeshStandardMaterial({
      color: C.metal,
      roughness: 0.55,
      metalness: 0.55,
      flatShading: true,
    }),
  metalDark: () =>
    new THREE.MeshStandardMaterial({
      color: C.metalDark,
      roughness: 0.6,
      metalness: 0.5,
      flatShading: true,
    }),
  pipe: () =>
    new THREE.MeshStandardMaterial({
      color: C.pipe,
      roughness: 0.45,
      metalness: 0.6,
      flatShading: true,
    }),
  floor: () => {
    const t = gratingTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(W / 1.2, 40);
    return new THREE.MeshStandardMaterial({
      color: C.grating,
      map: t,
      roughness: 0.6,
      metalness: 0.6,
    });
  },
  hazard: () => {
    const t = hazardTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 4);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
  },
  ceiling: () =>
    new THREE.MeshStandardMaterial({ color: C.concreteDark, roughness: 1 }),
};

export const Corridor: React.FC<Props> = ({
  time,
  z0 = 0,
  bays = 10,
  alarm = 0,
  badness = 0.05,
  litBays = [0, 1, 2, 3],
  bursts = [],
  doors = [],
  cells = [],
  endWall = false,
  power = 1,
}) => {
  const M = useMemo(
    () => ({
      wall: mats.wall(),
      metal: mats.metal(),
      metalDark: mats.metalDark(),
      pipe: mats.pipe(),
      floor: mats.floor(),
      hazard: mats.hazard(),
      ceiling: mats.ceiling(),
      lamp: new THREE.MeshBasicMaterial({
        color: C.fluorescent,
        toneMapped: false,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: C.glass,
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      }),
    }),
    [],
  );
  const length = bays * BAY;
  const zEnd = z0 - length;
  const zc = z0 - length / 2;
  M.floor.map?.repeat.set(W / 1.2, length / 1.2);

  return (
    <group>
      {/* piso, teto e paredes contínuas */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, zc]}
        material={M.floor}
        receiveShadow
      >
        <planeGeometry args={[W, length]} />
      </mesh>
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, H, zc]}
        material={M.ceiling}
      >
        <planeGeometry args={[W, length]} />
      </mesh>
      {/* paredes por baia, com vãos para portas e janelas de celas */}
      {[1, -1].map((side) =>
        Array.from({ length: bays }, (_, b) => {
          const zm = z0 - b * BAY - BAY / 2;
          const x = side * (W / 2 + 0.1);
          const cell = cells.some((c) => c.bay === b && c.side === side);
          const door = doors.some((d) => d.bay === b && d.side === side);
          if (!cell && !door) {
            return (
              <mesh
                key={`wall-${side}-${b}`}
                position={[x, H / 2, zm]}
                material={M.wall}
                receiveShadow
              >
                <boxGeometry args={[0.2, H, BAY]} />
              </mesh>
            );
          }
          // vão: janela (1,25–2,55 m) ou porta (0–2,75 m), 2,2 m de largura
          const y0 = cell ? 1.25 : 0;
          const y1 = cell ? 2.55 : 2.75;
          const hw = 1.1;
          const side_ = BAY / 2 - hw;
          return (
            <group key={`wall-${side}-${b}`}>
              <mesh
                position={[x, (H + y1) / 2, zm]}
                material={M.wall}
                receiveShadow
              >
                <boxGeometry args={[0.2, H - y1, BAY]} />
              </mesh>
              {y0 > 0 ? (
                <mesh
                  position={[x, y0 / 2, zm]}
                  material={M.wall}
                  receiveShadow
                >
                  <boxGeometry args={[0.2, y0, BAY]} />
                </mesh>
              ) : null}
              {[1, -1].map((k) => (
                <mesh
                  key={k}
                  position={[x, (y0 + y1) / 2, zm + k * (hw + side_ / 2)]}
                  material={M.wall}
                  receiveShadow
                >
                  <boxGeometry args={[0.2, y1 - y0, side_]} />
                </mesh>
              ))}
            </group>
          );
        }),
      )}
      <hemisphereLight
        args={[
          C.corridorSky,
          C.corridorGround,
          CINEMATIC.light.hemisphere * power * (1 - alarm * 0.5),
        ]}
      />
      {endWall ? (
        <mesh position={[0, H / 2, zEnd]} material={M.wall}>
          <boxGeometry args={[W, H, 0.3]} />
        </mesh>
      ) : null}
      {/* tubulações ao longo do corredor */}
      {[
        [W / 2 - 0.22, H - 0.45, 0.11],
        [W / 2 - 0.22, H - 0.75, 0.08],
        [W / 2 - 0.45, H - 0.3, 0.07],
        [-W / 2 + 0.2, H - 0.4, 0.09],
      ].map(([x, y, r], i) => (
        <mesh
          key={`pipe-${i}`}
          position={[x, y, zc]}
          rotation={[Math.PI / 2, 0, 0]}
          material={M.pipe}
          castShadow
        >
          <cylinderGeometry args={[r, r, length, 7]} />
        </mesh>
      ))}
      {/* calha de cabos */}
      <mesh position={[-W / 2 + 0.25, H - 0.75, zc]} material={M.metalDark}>
        <boxGeometry args={[0.35, 0.08, length]} />
      </mesh>

      {Array.from({ length: bays }, (_, b) => {
        const zb = z0 - b * BAY;
        const zm = zb - BAY / 2;
        const burst = bursts.find((x) => x.bay === b);
        const dead = burst ? time >= burst.at : false;
        const fl = flicker(
          time,
          `fx-${b}`,
          badness,
          CINEMATIC.motion.flickerHz,
        );
        const level = dead ? 0 : fl * power * (1 - alarm * 0.75);
        const lit = litBays.includes(b) && level > 0.02;
        return (
          <group key={`bay-${b}`}>
            {/* pilares e viga */}
            {[1, -1].map((side) => (
              <group key={`rib-${side}`}>
                <mesh
                  position={[side * (W / 2 - 0.12), H / 2, zb]}
                  material={M.metal}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.3, H, 0.4]} />
                </mesh>
                <mesh
                  position={[side * (W / 2 - 0.05), 0.15, zm]}
                  material={M.metalDark}
                >
                  <boxGeometry args={[0.12, 0.3, BAY - 0.4]} />
                </mesh>
                {/* painéis de parede salientes */}
                {cells.some((c) => c.bay === b && c.side === side) ||
                doors.some((d) => d.bay === b && d.side === side) ? null : (
                  <mesh
                    position={[side * (W / 2 - 0.02), 1.6 + (b % 2) * 0.3, zm]}
                    material={M.metalDark}
                    receiveShadow
                  >
                    <boxGeometry args={[0.08, 1.4, BAY * 0.55]} />
                  </mesh>
                )}
              </group>
            ))}
            <mesh position={[0, H - 0.18, zb]} material={M.metal} castShadow>
              <boxGeometry args={[W, 0.36, 0.4]} />
            </mesh>
            {/* luminária */}
            <mesh position={[0, H - 0.08, zm]} material={M.metalDark}>
              <boxGeometry args={[0.45, 0.12, 1.9]} />
            </mesh>
            <mesh position={[0, H - 0.15, zm]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.3, 1.7]} />
              <meshBasicMaterial
                color={new THREE.Color(C.fluorescent).multiplyScalar(
                  0.15 + level * 1.2,
                )}
                toneMapped={false}
              />
            </mesh>
            {level > 0.05 ? (
              <Beam
                position={[0, H - 0.16, zm]}
                length={H - 0.2}
                radius={1.7}
                opacity={0.05 * level}
              />
            ) : null}
            {lit ? (
              <pointLight
                position={[0, H - 0.6, zm]}
                color={C.fluorescent}
                intensity={CINEMATIC.light.fluorescent * level}
                distance={10}
                decay={2}
              />
            ) : null}
            {burst ? (
              <group>
                <Sparks
                  time={time}
                  at={burst.at}
                  origin={[0, H - 0.2, zm]}
                  dir={[0, -1, 0]}
                  count={50}
                  speed={4}
                  seed={`burst-${b}`}
                />
                {time >= burst.at && time < burst.at + 0.12 ? (
                  <pointLight
                    position={[0, H - 0.5, zm]}
                    color={C.spark}
                    intensity={80}
                    distance={12}
                  />
                ) : null}
                {time >= burst.at ? (
                  <Smoke
                    time={time - burst.at}
                    center={[0, H - 0.6, zm]}
                    spread={[1, 0.3, 1.5]}
                    count={4}
                    opacity={0.18}
                    scale={1.6}
                    seed={`bs-${b}`}
                  />
                ) : null}
              </group>
            ) : null}
            {/* giroflex a cada duas baias */}
            {b % 2 === 0 ? (
              <Beacon
                time={time}
                position={[
                  (b % 4 === 0 ? 1 : -1) * (W / 2 - 0.05),
                  H - 0.9,
                  zb - 0.6,
                ]}
                on={alarm}
                wall
                light={litBays.includes(b) && alarm > 0}
                phase={b * 0.13}
              />
            ) : null}
            {/* braçadeiras dos tubos */}
            <mesh position={[W / 2 - 0.25, H - 0.6, zm]} material={M.metalDark}>
              <boxGeometry args={[0.1, 0.7, 0.08]} />
            </mesh>
          </group>
        );
      })}

      {doors.map((d, i) => (
        <SideDoorMesh key={`door-${i}`} door={d} time={time} z0={z0} M={M} />
      ))}
      {cells.map((c, i) => (
        <CellMesh key={`cell-${i}`} cell={c} time={time} z0={z0} M={M} />
      ))}
    </group>
  );
};

type Mats = {
  metal: THREE.Material;
  metalDark: THREE.Material;
  hazard: THREE.Material;
  glass: THREE.Material;
  wall: THREE.Material;
};

/** Porta de contenção lateral; ao ser arrombada, a folha voa pelo corredor. */
const SideDoorMesh: React.FC<{
  door: SideDoor;
  time: number;
  z0: number;
  M: Mats;
}> = ({ door, time, z0, M }) => {
  const z = z0 - door.bay * BAY - BAY / 2;
  const x = door.side * (W / 2 - 0.02);
  const d = door.smashAt !== undefined ? time - door.smashAt : -1;
  const smashed = d >= 0;
  // folha arremessada: sai da parede, gira e cai
  const fly = smashed ? Math.min(d, 1.2) : 0;
  const px = x - door.side * (fly * 3.2);
  const py = 1.3 + fly * 1.2 - 4.9 * fly * fly * 0.55;
  const ry = smashed ? door.side * fly * 1.4 : 0;
  const rz = smashed ? door.side * fly * 0.9 : 0;
  return (
    <group>
      {/* batente com listras de advertência */}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[x, 1.4, z + k * 1.15]} material={M.hazard}>
          <boxGeometry args={[0.18, 2.8, 0.22]} />
        </mesh>
      ))}
      <mesh position={[x, 2.9, z]} material={M.hazard}>
        <boxGeometry args={[0.18, 0.25, 2.5]} />
      </mesh>
      {/* abertura escura atrás */}
      <mesh position={[x + door.side * 0.08, 1.35, z]}>
        <boxGeometry args={[0.05, 2.7, 2.1]} />
        <meshBasicMaterial color={C.doorVoid} />
      </mesh>
      {/* folha */}
      <group
        position={[
          smashed ? px : x - door.side * 0.03,
          smashed ? Math.max(0.12, py) : 1.35,
          z,
        ]}
        rotation={[0, ry, rz]}
      >
        <mesh material={M.metal} castShadow>
          <boxGeometry args={[0.14, 2.6, 2.05]} />
        </mesh>
        {[0.5, -0.4].map((yy) => (
          <mesh
            key={yy}
            position={[-door.side * 0.08, yy, 0]}
            material={M.metalDark}
          >
            <boxGeometry args={[0.04, 0.12, 1.8]} />
          </mesh>
        ))}
        <mesh position={[-door.side * 0.09, 0.9, 0]}>
          <boxGeometry args={[0.02, 0.3, 0.5]} />
          <meshBasicMaterial color={C.panelScreen} />
        </mesh>
      </group>
      {smashed ? (
        <group>
          <Sparks
            time={time}
            at={door.smashAt as number}
            origin={[x, 1.6, z]}
            dir={[-door.side, 0.3, 0.2]}
            count={70}
            speed={7}
            seed={`ds-${door.bay}`}
          />
          <Smoke
            time={d}
            center={[x - door.side * 0.8, 1.2, z]}
            spread={[1.2, 1.5, 2]}
            count={8}
            opacity={0.3}
            scale={2.4}
            seed={`dsm-${door.bay}`}
          />
        </group>
      ) : null}
    </group>
  );
};

/** Janela de cela com uma anomalia diferente dentro (sem texto ou placas). */
const CellMesh: React.FC<{
  cell: CellWindow;
  time: number;
  z0: number;
  M: Mats;
}> = ({ cell, time, z0, M }) => {
  const z = z0 - cell.bay * BAY - BAY / 2;
  const x = cell.side * (W / 2 + 0.1);
  const inner = x + cell.side * 2.2;
  const light =
    cell.anomaly === 0
      ? C.acid
      : cell.anomaly === 1
        ? C.cellLightCold
        : C.cellLightWarm;
  const fl = flicker(
    time,
    `cell-${cell.bay}`,
    cell.anomaly === 1 ? 0.1 : 0.03,
    9,
  );
  return (
    <group>
      {/* moldura (quatro barras) e vidro */}
      {[1.22, 2.58].map((y) => (
        <mesh
          key={`fh-${y}`}
          position={[x - cell.side * 0.12, y, z]}
          material={M.metalDark}
        >
          <boxGeometry args={[0.16, 0.12, 2.4]} />
        </mesh>
      ))}
      {[-1.14, 1.14].map((dz) => (
        <mesh
          key={`fv-${dz}`}
          position={[x - cell.side * 0.12, 1.9, z + dz]}
          material={M.metalDark}
        >
          <boxGeometry args={[0.16, 1.48, 0.12]} />
        </mesh>
      ))}
      <mesh
        position={[x - cell.side * 0.16, 1.9, z]}
        rotation={[0, (cell.side * -Math.PI) / 2, 0]}
        material={M.glass}
      >
        <planeGeometry args={[2.2, 1.25]} />
      </mesh>
      {/* sala da cela */}
      <mesh position={[inner, 2, z]}>
        <boxGeometry args={[4.2, 4, 3.6]} />
        <meshStandardMaterial
          color={C.concreteDark}
          side={THREE.BackSide}
          roughness={1}
        />
      </mesh>
      <pointLight
        position={[inner, 3.4, z]}
        color={light}
        intensity={26 * fl}
        distance={7}
      />
      {cell.anomaly === 0 ? (
        <group position={[inner, 1.9 + Math.sin(time * 1.2) * 0.1, z]}>
          <mesh rotation={[time * 0.3, time * 0.5, 0]}>
            <icosahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial
              color={C.nearBlack}
              roughness={0.2}
              metalness={0.8}
              flatShading
            />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => {
            const a = time * (0.8 + i * 0.1) + i;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(a) * 1,
                  Math.sin(a * 1.3) * 0.4,
                  Math.sin(a) * 1,
                ]}
                rotation={[a, a * 2, 0]}
              >
                <tetrahedronGeometry args={[0.09, 0]} />
                <meshStandardMaterial color={C.anomalyShard} flatShading />
              </mesh>
            );
          })}
          <Glow position={[0, 0, 0]} color={C.acid} size={2.2} opacity={0.35} />
        </group>
      ) : null}
      {cell.anomaly === 1 ? (
        <group position={[inner + cell.side * 1.2, 0, z + 0.6]}>
          {/* figura alta e magra de costas, no canto */}
          <mesh position={[0, 1.6, 0]} scale={[0.22, 1.6, 0.14]}>
            <boxGeometry args={[1, 2, 1]} />
            <meshStandardMaterial color={C.anomalyFigure} roughness={1} />
          </mesh>
          <mesh position={[0, 3.45, 0]} scale={[0.15, 0.22, 0.15]}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={C.anomalyFigure}
              roughness={1}
              flatShading
            />
          </mesh>
          {[1, -1].map((s) => (
            <mesh
              key={s}
              position={[s * 0.28, 1.9, 0]}
              rotation={[0, 0, s * 0.05]}
              scale={[0.06, 1.5, 0.06]}
            >
              <boxGeometry args={[1, 2, 1]} />
              <meshStandardMaterial color={C.anomalyFigure} />
            </mesh>
          ))}
        </group>
      ) : null}
      {cell.anomaly === 2 ? (
        <group position={[inner, 2, z]}>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              rotation={[time * (0.4 + i * 0.3) + i, time * (0.6 - i * 0.2), i]}
            >
              <torusGeometry args={[0.5 + i * 0.22, 0.03, 4, 14]} />
              <meshStandardMaterial
                color={C.anomalyRing}
                emissive={C.anomalyRingGlow}
                metalness={0.7}
                roughness={0.3}
                flatShading
              />
            </mesh>
          ))}
          <Glow
            position={[0, 0, 0]}
            color={C.anomalyHalo}
            size={1}
            opacity={0.5}
          />
        </group>
      ) : null}
      {/* sinalizador da cela: lâmpada verde/vermelha, sem texto */}
      <mesh position={[x - cell.side * 0.13, 2.95, z + 1.15]}>
        <boxGeometry args={[0.06, 0.12, 0.12]} />
        <meshBasicMaterial
          color={random(`cl-${cell.bay}`) > 0.5 ? C.acid : C.emergency}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/** Comporta de emergência que desce do teto (closed 0 → 1) e amassa com impactos. */
export const BlastDoor: React.FC<{
  time: number;
  z: number;
  closed: number;
  /** Amassado no centro (0..1), em direção a +Z. */
  dent?: number;
  /** Lado que recebe o impacto: +1 = amassa para +Z. */
  dentDir?: 1 | -1;
}> = ({ time, z, closed, dent = 0, dentDir = 1 }) => {
  const M = useMemo(
    () => ({
      door: new THREE.MeshStandardMaterial({
        color: C.metal,
        roughness: 0.5,
        metalness: 0.65,
        flatShading: true,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: C.metalDark,
        roughness: 0.6,
        metalness: 0.5,
        flatShading: true,
      }),
      hazard: (() => {
        const t = hazardTexture().clone();
        t.needsUpdate = true;
        t.repeat.set(6, 1);
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
      })(),
      hazardV: (() => {
        const t = hazardTexture().clone();
        t.needsUpdate = true;
        t.repeat.set(1, 5);
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
      })(),
    }),
    [],
  );
  const face = useMemo(
    () => new THREE.PlaneGeometry(W - 0.4, H - 0.1, 12, 10),
    [],
  );
  const base = useMemo(
    () => Float32Array.from(face.attributes.position.array as Float32Array),
    [face],
  );
  useLayoutEffect(() => {
    const a = face.attributes.position.array as Float32Array;
    for (let i = 0; i < a.length / 3; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const r = Math.sqrt((x / 1.6) ** 2 + ((y + 0.2) / 1.4) ** 2);
      const bump = Math.max(0, 1 - r) ** 1.5 * dent * 0.55;
      const crumple = dent * 0.05 * Math.sin(x * 7 + y * 5);
      a[i * 3 + 2] = (bump + crumple * Math.max(0, 1 - r)) * dentDir;
    }
    face.attributes.position.needsUpdate = true;
    face.computeVertexNormals();
  });
  const y = H / 2 + (1 - closed) * (H - 0.35);
  return (
    <group position={[0, 0, z]}>
      {/* batente */}
      {[1, -1].map((s) => (
        <mesh
          key={s}
          position={[s * (W / 2 - 0.15), H / 2, 0]}
          material={M.hazardV}
          castShadow
        >
          <boxGeometry args={[0.35, H, 0.8]} />
        </mesh>
      ))}
      <mesh position={[0, H - 0.15, 0]} material={M.dark}>
        <boxGeometry args={[W, 0.4, 0.9]} />
      </mesh>
      {/* folha */}
      <group position={[0, y, 0]}>
        <mesh material={M.dark} castShadow receiveShadow>
          <boxGeometry args={[W - 0.4, H - 0.1, 0.45]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh
            key={s}
            geometry={face}
            material={M.door}
            position={[0, 0, s * 0.23]}
            rotation={[0, s > 0 ? 0 : Math.PI, 0]}
            receiveShadow
          />
        ))}
        {[-1.2, 0, 1.2].map((yy) =>
          [1, -1].map((s) => (
            <mesh
              key={`${yy}-${s}`}
              position={[
                0,
                yy,
                s *
                  (0.25 +
                    (s === dentDir
                      ? dent * 0.25 * Math.max(0, 1 - Math.abs(yy + 0.2) / 1.4)
                      : 0)),
              ]}
              material={M.dark}
            >
              <boxGeometry args={[W - 0.6, 0.14, 0.06]} />
            </mesh>
          )),
        )}
        {[1, -1].map((s) => (
          <mesh
            key={`hz-${s}`}
            position={[0, -H / 2 + 0.3, s * 0.24]}
            material={M.hazard}
          >
            <boxGeometry args={[W - 0.4, 0.45, 0.02]} />
          </mesh>
        ))}
      </group>
      {/* luzes de aviso nos lados da comporta */}
      {[1, -1].map((s) => (
        <Beacon
          key={s}
          time={time}
          position={[s * (W / 2 - 0.15), H - 0.6, 0.45]}
          on={closed > 0 && closed < 1 ? 1 : 0.6}
          light={false}
          phase={s * 0.25}
        />
      ))}
    </group>
  );
};

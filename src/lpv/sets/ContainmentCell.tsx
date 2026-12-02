/**
 * Cela de contenção do SCP-173 (Site-19) + sala de observação anexa.
 *
 * Planta (m): x −4,5..4,5 · z −5..5 · altura 4.
 * - Porta blindada de correr na parede frontal (z = 5), centrada em x = 2,5.
 * - Janela de observação na parede esquerda (x = −4,5), z −1,6..1,6, y 2,2..3,3.
 * - Sala de observação: x −8..−4,5, piso elevado em y = 1,45.
 * - Luminárias no eixo central (x = 0) em z = CELL.fixtures.
 */
import { useMemo } from "react";
import { BufferGeometry, Color, CylinderGeometry } from "three";
import { LPV } from "../../config/lpvTheme";
import { flicker } from "../lib/anim";
import { merge, place, tint } from "../lib/geometry";
import { MAT } from "../models/materials";
import {
  Dust,
  EmergencyLight,
  FluorescentFixture,
  Halo,
  AimedSpot,
} from "../fx/Lights";
import {
  block,
  ceilingPainter,
  floorPainter,
  hazardPainter,
  metalPainter,
  paintedBox,
  surface,
  wallPainter,
} from "./surfaces";

const PAL = LPV.palette;

export const CELL = {
  x: [-4.5, 4.5] as const,
  z: [-5, 5] as const,
  height: 4,
  door: { x: 2.5, width: 2.2, height: 2.8, z: 5 },
  window: { z0: -1.6, z1: 1.6, y0: 2.2, y1: 3.3 },
  obsFloor: 1.45,
  fixtures: [-3.2, -0.9, 1.6, 3.9],
  /** Posição habitual do 173 (centro da cela). */
  statue: [0, 0, -0.9] as [number, number, number],
  speaker: [-0.4, 3.05, 4.96] as [number, number, number],
  alarm: [2.5, 3.25, 4.93] as [number, number, number],
};

const STAINS: Array<[number, number, number]> = [
  [-3.8, -4.2, 0.9],
  [3.9, -3.6, 0.7],
  [-0.4, -1.5, 0.55],
  [0.8, -0.2, 0.35],
  [-4.0, 2.5, 0.6],
  [3.2, 4.3, 0.45],
];

const buildStatic = (): { concrete: BufferGeometry; metal: BufferGeometry } => {
  const [x0, x1] = CELL.x;
  const [z0, z1] = CELL.z;
  const H = CELL.height;
  const W = x1 - x0;
  const D = z1 - z0;
  const wall = wallPainter({ greenTop: 1.35, seed: 3 });
  const c: BufferGeometry[] = [];
  const m: BufferGeometry[] = [];

  // piso e teto
  c.push(
    surface(
      W,
      D,
      0.25,
      [0, 0, 0],
      [-Math.PI / 2, 0, 0],
      floorPainter({ seed: 2, stains: STAINS, bounds: [x0, x1, z0, z1] }),
      0.004,
    ),
  );
  c.push(
    surface(W, D, 0.5, [0, H, 0], [Math.PI / 2, 0, 0], ceilingPainter(1), 0.01),
  );

  // parede do fundo (z = −5) e direita (x = 4,5)
  c.push(surface(W, H, 0.25, [0, H / 2, z0], [0, 0, 0], wall, 0.014, 1));
  c.push(
    surface(D, H, 0.25, [x1, H / 2, 0], [0, -Math.PI / 2, 0], wall, 0.014, 2),
  );

  // parede frontal (z = 5) com vão da porta
  const d = CELL.door;
  const dl = d.x - d.width / 2;
  const dr = d.x + d.width / 2;
  c.push(
    surface(
      dl - x0,
      H,
      0.25,
      [(x0 + dl) / 2, H / 2, z1],
      [0, Math.PI, 0],
      wall,
      0.014,
      3,
    ),
  );
  c.push(
    surface(
      x1 - dr,
      H,
      0.25,
      [(dr + x1) / 2, H / 2, z1],
      [0, Math.PI, 0],
      wall,
      0.014,
      4,
    ),
  );
  c.push(
    surface(
      d.width,
      H - d.height,
      0.25,
      [d.x, (H + d.height) / 2, z1],
      [0, Math.PI, 0],
      wall,
      0.014,
      5,
    ),
  );

  // parede esquerda (x = −4,5) com janela de observação
  const w = CELL.window;
  c.push(
    surface(
      w.z0 - z0,
      H,
      0.25,
      [x0, H / 2, (z0 + w.z0) / 2],
      [0, Math.PI / 2, 0],
      wall,
      0.014,
      6,
    ),
  );
  c.push(
    surface(
      z1 - w.z1,
      H,
      0.25,
      [x0, H / 2, (w.z1 + z1) / 2],
      [0, Math.PI / 2, 0],
      wall,
      0.014,
      7,
    ),
  );
  c.push(
    surface(
      w.z1 - w.z0,
      w.y0,
      0.25,
      [x0, w.y0 / 2, 0],
      [0, Math.PI / 2, 0],
      wall,
      0.014,
      8,
    ),
  );
  c.push(
    surface(
      w.z1 - w.z0,
      H - w.y1,
      0.25,
      [x0, (H + w.y1) / 2, 0],
      [0, Math.PI / 2, 0],
      wall,
      0.014,
      9,
    ),
  );

  // juntas verticais das placas de concreto
  for (let x = x0 + 1.5; x < x1; x += 1.5) {
    if (x > dl - 0.1 && x < dr + 0.1) continue;
    c.push(
      block([0.04, H, 0.03], [x, H / 2, z0 + 0.01], PAL.concreteDark, 0.05),
    );
    c.push(
      block([0.04, H, 0.03], [x, H / 2, z1 - 0.01], PAL.concreteDark, 0.05),
    );
  }
  for (let z = z0 + 1.65; z < z1; z += 1.65) {
    c.push(
      block([0.03, H, 0.04], [x1 - 0.01, H / 2, z], PAL.concreteDark, 0.05),
    );
    if (z < w.z0 - 0.1 || z > w.z1 + 0.1)
      c.push(
        block([0.03, H, 0.04], [x0 + 0.01, H / 2, z], PAL.concreteDark, 0.05),
      );
  }
  // rodapé metálico e linha de advertência no piso ao redor do centro
  for (const [sx, sz, lx, lz] of [
    [0, -0.9 - 1.6, 3.2, 0.06],
    [0, -0.9 + 1.6, 3.2, 0.06],
    [-1.6, -0.9, 0.06, 3.2],
    [1.6, -0.9, 0.06, 3.2],
  ] as const) {
    c.push(block([lx, 0.004, lz], [sx, 0.003, sz], "#6e6640", 0.12));
  }

  // ralo central
  m.push(
    paintedBox(
      [0.5, 0.01, 0.5],
      [0.6, 0.006, 1.2],
      metalPainter(PAL.metalDark, 3),
    ),
  );
  for (let i = -2; i <= 2; i++)
    m.push(
      block(
        [0.42, 0.012, 0.025],
        [0.6, 0.012, 1.2 + i * 0.08],
        PAL.grime,
        0.05,
      ),
    );

  // batente da porta com faixas de advertência
  const hz = hazardPainter(0.3);
  m.push(
    paintedBox(
      [0.22, d.height + 0.22, 0.3],
      [dl - 0.11, (d.height + 0.22) / 2, z1 - 0.1],
      hz,
      [1, 12, 1],
    ),
  );
  m.push(
    paintedBox(
      [0.22, d.height + 0.22, 0.3],
      [dr + 0.11, (d.height + 0.22) / 2, z1 - 0.1],
      hz,
      [1, 12, 1],
    ),
  );
  m.push(
    paintedBox(
      [d.width + 0.44, 0.22, 0.3],
      [d.x, d.height + 0.11, z1 - 0.1],
      hz,
      [10, 1, 1],
    ),
  );
  // trilho da porta
  m.push(
    block(
      [d.width * 2.3, 0.12, 0.14],
      [d.x + d.width * 0.55, d.height + 0.3, z1 - 0.3],
      PAL.metalDark,
      0.05,
    ),
  );

  // moldura da janela de observação (espessura da parede)
  const fm = metalPainter(PAL.metalDark, 7);
  const wd = w.z1 - w.z0;
  m.push(
    paintedBox(
      [0.36, 0.1, wd + 0.2],
      [x0 - 0.1, w.y0 - 0.05, 0],
      fm,
      [1, 1, 6],
    ),
  );
  m.push(
    paintedBox(
      [0.36, 0.1, wd + 0.2],
      [x0 - 0.1, w.y1 + 0.05, 0],
      fm,
      [1, 1, 6],
    ),
  );
  m.push(
    paintedBox(
      [0.36, w.y1 - w.y0, 0.1],
      [x0 - 0.1, (w.y0 + w.y1) / 2, w.z0 - 0.05],
      fm,
    ),
  );
  m.push(
    paintedBox(
      [0.36, w.y1 - w.y0, 0.1],
      [x0 - 0.1, (w.y0 + w.y1) / 2, w.z1 + 0.05],
      fm,
    ),
  );
  m.push(
    paintedBox([0.36, w.y1 - w.y0, 0.05], [x0 - 0.1, (w.y0 + w.y1) / 2, 0], fm),
  );

  // tubulações no teto, lado direito, com suportes
  for (const [px, py, r] of [
    [3.75, 3.72, 0.09],
    [4.1, 3.6, 0.06],
    [3.45, 3.8, 0.04],
  ] as const) {
    m.push(
      tint(
        place(
          new CylinderGeometry(r, r, D, 8, 1),
          [px, py, 0],
          [Math.PI / 2, 0, 0],
        ),
        PAL.metal,
        0.08,
        px,
      ),
    );
  }
  for (let z = z0 + 1; z < z1; z += 2)
    m.push(block([0.9, 0.04, 0.05], [3.8, 3.86, z], PAL.metalDark, 0.05));
  // eletroduto na parede esquerda
  m.push(
    tint(
      place(
        new CylinderGeometry(0.025, 0.025, D, 6),
        [x0 + 0.05, 3.55, 0],
        [Math.PI / 2, 0, 0],
      ),
      PAL.metalDark,
      0.05,
    ),
  );

  // alto-falante (grade) na parede frontal
  const [spx, spy, spz] = CELL.speaker;
  m.push(
    paintedBox(
      [0.36, 0.36, 0.06],
      [spx, spy, spz - 0.02],
      metalPainter(PAL.metal, 11),
    ),
  );
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      if (i * i + j * j > 11) continue;
      m.push(
        block(
          [0.025, 0.025, 0.01],
          [spx + i * 0.04, spy + j * 0.04, spz - 0.055],
          PAL.black,
          0.0,
        ),
      );
    }
  }
  // câmera de segurança no canto
  m.push(block([0.1, 0.1, 0.2], [-4.32, 3.75, 4.86], PAL.metalDark, 0.05));
  m.push(
    block(
      [0.16, 0.13, 0.32],
      [-4.12, 3.6, 4.65],
      PAL.metalLight,
      0.08,
      [0.35, 0.75, 0],
    ),
  );
  m.push(
    block(
      [0.08, 0.08, 0.06],
      [-4.0, 3.52, 4.52],
      PAL.black,
      0.02,
      [0.35, 0.75, 0],
    ),
  );

  // caixa de comando ao lado da porta
  m.push(
    paintedBox(
      [0.25, 0.35, 0.08],
      [dr + 0.45, 1.35, z1 - 0.05],
      metalPainter(PAL.metalDark, 13),
    ),
  );

  // corredor visível pela porta aberta
  const cw = wallPainter({ greenTop: 1.1, seed: 21, dirt: 0.5 });
  c.push(
    surface(
      4,
      4,
      0.5,
      [d.x, 0, z1 + 2],
      [-Math.PI / 2, 0, 0],
      floorPainter({ seed: 9 }),
      0.003,
    ),
  );
  c.push(
    surface(
      4,
      3.2,
      0.5,
      [d.x - 1.6, 1.6, z1 + 2],
      [0, Math.PI / 2, 0],
      cw,
      0.01,
      22,
    ),
  );
  c.push(
    surface(
      4,
      3.2,
      0.5,
      [d.x + 1.6, 1.6, z1 + 2],
      [0, -Math.PI / 2, 0],
      cw,
      0.01,
      23,
    ),
  );
  c.push(
    surface(
      4,
      4,
      0.5,
      [d.x, 3.2, z1 + 2],
      [Math.PI / 2, 0, 0],
      ceilingPainter(4),
      0.01,
    ),
  );
  c.push(
    surface(3.2, 3.2, 0.5, [d.x, 1.6, z1 + 4], [0, Math.PI, 0], cw, 0.01, 24),
  );

  // sala de observação
  const of = CELL.obsFloor;
  const ow = wallPainter({ greenTop: of + 1.0, seed: 31, dirt: 0.6 });
  c.push(
    surface(
      3.5,
      6,
      0.5,
      [-6.25, of, 0],
      [-Math.PI / 2, 0, 0],
      floorPainter({ seed: 12, base: PAL.concreteDark }),
      0.003,
    ),
  );
  c.push(
    surface(
      3.5,
      6,
      0.5,
      [-6.25, H, 0],
      [Math.PI / 2, 0, 0],
      ceilingPainter(6),
      0.01,
    ),
  );
  c.push(
    surface(
      6,
      H - of,
      0.5,
      [-8, (H + of) / 2, 0],
      [0, Math.PI / 2, 0],
      ow,
      0.01,
      32,
    ),
  );
  c.push(
    surface(
      3.5,
      H - of,
      0.5,
      [-6.25, (H + of) / 2, -3],
      [0, 0, 0],
      ow,
      0.01,
      33,
    ),
  );
  c.push(
    surface(
      3.5,
      H - of,
      0.5,
      [-6.25, (H + of) / 2, 3],
      [0, Math.PI, 0],
      ow,
      0.01,
      34,
    ),
  );
  // face externa da parede da cela, do lado da sala
  c.push(
    surface(
      w.z0 + 3,
      H - of,
      0.5,
      [x0 - 0.2, (H + of) / 2, (w.z0 - 3) / 2],
      [0, -Math.PI / 2, 0],
      ow,
      0.01,
      35,
    ),
  );
  c.push(
    surface(
      3 - w.z1,
      H - of,
      0.5,
      [x0 - 0.2, (H + of) / 2, (w.z1 + 3) / 2],
      [0, -Math.PI / 2, 0],
      ow,
      0.01,
      36,
    ),
  );
  c.push(
    surface(
      wd,
      w.y0 - of,
      0.5,
      [x0 - 0.2, (w.y0 + of) / 2, 0],
      [0, -Math.PI / 2, 0],
      ow,
      0.01,
      37,
    ),
  );
  c.push(
    surface(
      wd,
      H - w.y1,
      0.5,
      [x0 - 0.2, (H + w.y1) / 2, 0],
      [0, -Math.PI / 2, 0],
      ow,
      0.01,
      38,
    ),
  );
  // mesa, monitores e cadeira
  m.push(
    paintedBox(
      [0.75, 0.05, 3.0],
      [-5.0, of + 0.76, 0],
      metalPainter(PAL.metal, 41),
      [2, 1, 6],
    ),
  );
  m.push(
    block([0.7, 0.7, 0.05], [-5.0, of + 0.38, -1.45], PAL.metalDark, 0.05),
  );
  m.push(block([0.7, 0.7, 0.05], [-5.0, of + 0.38, 1.45], PAL.metalDark, 0.05));
  for (const z of [-0.95, 0, 0.95]) {
    m.push(
      block(
        [0.08, 0.42, 0.62],
        [-5.15, of + 1.03, z],
        PAL.metalDark,
        0.04,
        [0, 0, -0.08],
      ),
    );
    m.push(
      block([0.06, 0.18, 0.06], [-5.2, of + 0.86, z], PAL.metalDark, 0.04),
    );
  }
  m.push(
    block([0.5, 0.06, 0.5], [-6.0, of + 0.48, 0.2], LPV.people.radio, 0.05),
  );
  m.push(
    block([0.06, 0.55, 0.45], [-6.25, of + 0.78, 0.2], LPV.people.radio, 0.05),
  );
  m.push(
    block([0.05, 0.45, 0.05], [-6.0, of + 0.23, 0.2], PAL.metalDark, 0.05),
  );
  // armário e arquivo
  m.push(
    paintedBox(
      [0.6, 1.9, 1.0],
      [-7.65, of + 0.95, -2.2],
      metalPainter("#4d5a5c", 43),
      [1, 4, 2],
    ),
  );

  return { concrete: merge(c), metal: merge(m) };
};

let cache: ReturnType<typeof buildStatic> | null = null;
const getStatic = () => {
  if (!cache) cache = buildStatic();
  return cache;
};
export const warmCell = () => getStatic();

/** Porta blindada de correr (geometria própria, deslocada por `open`). */
let doorCache: BufferGeometry | null = null;
const getDoor = () => {
  if (doorCache) return doorCache;
  const d = CELL.door;
  const parts: BufferGeometry[] = [];
  parts.push(
    paintedBox(
      [d.width + 0.1, d.height + 0.05, 0.2],
      [0, (d.height + 0.05) / 2, 0],
      metalPainter("#5d666b", 51),
      [6, 8, 1],
    ),
  );
  for (let i = 0; i < 6; i++) {
    parts.push(
      block(
        [d.width - 0.2, 0.08, 0.05],
        [0, 0.35 + i * 0.42, -0.12],
        PAL.metalDark,
        0.06,
      ),
    );
  }
  parts.push(block([0.5, 0.12, 0.04], [0.2, 1.75, -0.12], PAL.black, 0.02)); // visor
  parts.push(
    paintedBox(
      [d.width + 0.1, 0.18, 0.22],
      [0, 0.09, 0],
      hazardPainter(0.25),
      [8, 1, 1],
    ),
  );
  doorCache = merge(parts);
  return doorCache;
};

export type CellProps = {
  /** Quadro absoluto (piscadas das lâmpadas). */
  frame: number;
  time: number;
  /** Nível base de cada luminária (0..1); flicker é aplicado por cima. */
  lights?: number[];
  /** Probabilidade de falha por quadro, por luminária. */
  flickerRate?: number[];
  /** Índice da luminária que projeta sombras. */
  shadowFixture?: number;
  /** Intensidade do feixe volumétrico das luminárias. */
  beams?: number;
  doorOpen?: number;
  /** Nível do alarme vermelho (0..1). Pulsa automaticamente. */
  alarm?: number;
  /** Luz do corredor entrando pela porta (multiplicador). */
  spill?: number;
  /** Luz da sala de observação (monitores). */
  obsLight?: number;
  speakerLed?: number;
  dust?: boolean;
  /** Luz ambiente mínima (preenchimento frio). */
  ambient?: number;
};

export const ContainmentCell: React.FC<CellProps> = ({
  frame,
  time,
  lights = [1, 1, 1, 1],
  flickerRate = [0.006, 0.004, 0.01, 0.003],
  shadowFixture = 1,
  beams = 0.05,
  doorOpen = 0,
  alarm = 0,
  spill = 1,
  obsLight = 0,
  speakerLed = 0,
  dust = true,
  ambient = 1,
}) => {
  const { concrete, metal } = getStatic();
  const door = getDoor();
  const d = CELL.door;
  const alarmPulse =
    alarm * (0.55 + 0.45 * Math.max(0, Math.sin(time * Math.PI * 2 * 0.9)));
  const monitor = useMemo(
    () => new Color(PAL.screenBright).multiplyScalar(0.2),
    [],
  );
  const spillLevel = spill * Math.min(1, doorOpen * 1.6);

  return (
    <group>
      <color attach="background" args={[PAL.void]} />
      <fogExp2 attach="fog" args={[PAL.fogCell, 0.045]} />
      <hemisphereLight args={["#5f7480", "#141a18", 0.22 * ambient]} />

      <mesh
        geometry={concrete}
        material={MAT.concrete}
        receiveShadow
        castShadow
      />
      <mesh geometry={metal} material={MAT.metal} receiveShadow castShadow />

      {/* porta deslizante */}
      <mesh
        geometry={door}
        material={MAT.metal}
        position={[d.x + doorOpen * (d.width + 0.1), 0, d.z - 0.25]}
        castShadow
        receiveShadow
      />

      {/* vidro da janela de observação */}
      <mesh
        position={[CELL.x[0] - 0.1, (CELL.window.y0 + CELL.window.y1) / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={MAT.glass}
      >
        <planeGeometry
          args={[
            CELL.window.z1 - CELL.window.z0,
            CELL.window.y1 - CELL.window.y0,
          ]}
        />
      </mesh>

      {/* luminárias */}
      {CELL.fixtures.map((z, i) => {
        const level =
          (lights[i] ?? 1) *
          (lights[i] ? flicker(frame, i * 7 + 3, flickerRate[i] ?? 0.004) : 0);
        return (
          <FluorescentFixture
            key={z}
            position={[0, CELL.height - 0.1, z]}
            level={level}
            emit={(lights[i] ?? 0) > 0}
            castShadow={i === shadowFixture}
            intensity={34}
            beam={beams}
          />
        );
      })}

      {/* luz de emergência acima da porta */}
      <group position={CELL.alarm} rotation={[0, Math.PI, 0]}>
        <EmergencyLight
          position={[0, 0, 0]}
          level={alarmPulse}
          intensity={9}
          distance={16}
        />
      </group>

      {/* LED do alto-falante */}
      <mesh
        position={[
          CELL.speaker[0] + 0.14,
          CELL.speaker[1] - 0.14,
          CELL.speaker[2] - 0.06,
        ]}
      >
        <boxGeometry args={[0.02, 0.02, 0.01]} />
        <meshBasicMaterial
          color={speakerLed > 0.5 ? "#ff3424" : "#3a0806"}
          toneMapped={false}
        />
      </mesh>
      <Halo
        position={[
          CELL.speaker[0] + 0.14,
          CELL.speaker[1] - 0.14,
          CELL.speaker[2] - 0.08,
        ]}
        color={PAL.emergencyRed}
        size={0.07}
        opacity={speakerLed * 0.5}
      />
      {/* luminária gradeada sobre o painel da porta (luz prática fraca) */}
      <mesh position={[d.x + d.width / 2 + 0.45, 2.35, d.z - 0.08]}>
        <boxGeometry args={[0.2, 0.1, 0.1]} />
        <meshBasicMaterial
          color={new Color(PAL.fluorescentTube).multiplyScalar(1.6)}
          toneMapped={false}
        />
      </mesh>
      <Halo
        position={[d.x + d.width / 2 + 0.45, 2.33, d.z - 0.15]}
        color={PAL.fluorescent}
        size={0.5}
        opacity={0.35}
      />
      <pointLight
        position={[d.x + d.width / 2 + 0.45, 2.25, d.z - 0.35]}
        color={PAL.fluorescent}
        intensity={3.2}
        distance={5}
        decay={2}
      />
      {/* LED da câmera de segurança */}
      <Halo
        position={[-4.02, 3.55, 4.5]}
        color={PAL.emergencyRed}
        size={0.08}
        opacity={0.6 * (Math.sin(time * 3) > 0 ? 1 : 0.2)}
      />

      {/* corredor iluminado atrás da porta */}
      <mesh position={[d.x, 1.6, d.z + 3.95]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial
          color={new Color(PAL.corridorSpill).multiplyScalar(
            0.25 + spillLevel * 0.9,
          )}
        />
      </mesh>
      {spillLevel > 0.01 ? (
        <pointLight
          position={[d.x, 2.9, d.z + 2]}
          color={PAL.corridorSpill}
          intensity={10 * spillLevel}
          distance={8}
          decay={2}
        />
      ) : null}
      {spillLevel > 0.01 ? (
        <AimedSpot
          position={[d.x, 2.6, d.z + 1.6]}
          target={[d.x - 1.2, 0, d.z - 4]}
          color={PAL.corridorSpill}
          intensity={70 * spillLevel}
          angle={0.62}
          penumbra={0.5}
          castShadow
        />
      ) : null}

      {/* sala de observação: brilho dos monitores */}
      {[-0.95, 0, 0.95].map((z) => (
        <mesh
          key={z}
          position={[-5.215, CELL.obsFloor + 1.04, z]}
          rotation={[0, -Math.PI / 2, -0.08]}
        >
          <planeGeometry args={[0.56, 0.36]} />
          <meshBasicMaterial color={monitor} toneMapped={false} />
        </mesh>
      ))}
      {obsLight > 0 ? (
        <>
          <pointLight
            position={[-5.7, CELL.obsFloor + 1.2, 0]}
            color={PAL.monitorGlow}
            intensity={2.2 * obsLight}
            distance={4}
            decay={2}
          />
          <pointLight
            position={[-6.5, CELL.height - 0.3, 0]}
            color={PAL.fluorescent}
            intensity={1.4 * obsLight}
            distance={4}
            decay={2}
          />
        </>
      ) : null}

      {dust ? (
        <Dust
          min={[-3.5, 0.2, -4]}
          max={[3.5, 3.8, 4]}
          time={time}
          opacity={0.22}
        />
      ) : null}
    </group>
  );
};

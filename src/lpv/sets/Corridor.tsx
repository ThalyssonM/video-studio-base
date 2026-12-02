/**
 * Corredor longo de concreto do Site-19.
 * Planta (m): x −1,6..1,6 · altura 3,1 · de z = 4 até z = CORRIDOR.end (fundo).
 * Portas de contenção laterais, tubulações, luminárias a cada 4,5 m,
 * luzes de emergência e porta pesada de contenção no fim.
 */
import { BufferGeometry, CylinderGeometry } from "three";
import { LPV } from "../../config/lpvTheme";
import { flicker } from "../lib/anim";
import { merge, place, tint } from "../lib/geometry";
import { MAT } from "../models/materials";
import { Dust, EmergencyLight, FluorescentFixture } from "../fx/Lights";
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

export const CORRIDOR = {
  halfWidth: 1.6,
  height: 3.1,
  start: 4,
  end: -34,
  fixtureSpacing: 4.5,
  /** Portas laterais: [z, lado (−1 esquerda / 1 direita)]. */
  doors: [
    [-3, -1],
    [-7.5, 1],
    [-12, -1],
    [-16.5, 1],
    [-21, -1],
    [-25.5, 1],
  ] as Array<[number, number]>,
  emergency: [-1, -10, -19, -28],
};

const buildStatic = () => {
  const { halfWidth: hw, height: H, start, end } = CORRIDOR;
  const L = start - end;
  const mid = (start + end) / 2;
  const wall = wallPainter({ greenTop: 1.2, seed: 41 });
  const c: BufferGeometry[] = [];
  const m: BufferGeometry[] = [];
  c.push(
    surface(
      2 * hw,
      L,
      0.4,
      [0, 0, mid],
      [-Math.PI / 2, 0, 0],
      floorPainter({
        seed: 5,
        bounds: [-hw, hw, end, start],
        stains: [
          [0.8, -6, 0.5],
          [-1.0, -14, 0.6],
          [0.3, -23, 0.4],
        ],
      }),
      0.003,
    ),
  );
  c.push(
    surface(
      2 * hw,
      L,
      0.6,
      [0, H, mid],
      [Math.PI / 2, 0, 0],
      ceilingPainter(5),
      0.01,
    ),
  );
  c.push(
    surface(L, H, 0.3, [-hw, H / 2, mid], [0, Math.PI / 2, 0], wall, 0.014, 42),
  );
  c.push(
    surface(L, H, 0.3, [hw, H / 2, mid], [0, -Math.PI / 2, 0], wall, 0.014, 43),
  );
  c.push(
    surface(
      2 * hw,
      H,
      0.3,
      [0, H / 2, start],
      [0, Math.PI, 0],
      wall,
      0.014,
      44,
    ),
  );

  // linha-guia desbotada no piso
  c.push(block([0.08, 0.004, L - 1], [hw - 0.35, 0.003, mid], "#4f6656", 0.15));
  c.push(
    block([0.08, 0.004, L - 1], [-hw + 0.35, 0.003, mid], "#5c5a44", 0.15),
  );

  // juntas e pilares
  for (let z = start - 2.25; z > end; z -= CORRIDOR.fixtureSpacing) {
    for (const sx of [-1, 1]) {
      c.push(
        block(
          [0.12, H, 0.3],
          [sx * (hw - 0.06), H / 2, z],
          PAL.concreteDark,
          0.08,
        ),
      );
    }
    c.push(
      block([2 * hw, 0.15, 0.3], [0, H - 0.075, z], PAL.concreteDark, 0.08),
    );
  }

  // tubulações e eletrocalha
  for (const [px, py, r] of [
    [-1.3, 2.75, 0.07],
    [-1.12, 2.9, 0.045],
    [-1.42, 2.55, 0.035],
  ] as const) {
    m.push(
      tint(
        place(
          new CylinderGeometry(r, r, L, 8),
          [px, py, mid],
          [Math.PI / 2, 0, 0],
        ),
        PAL.metal,
        0.1,
        px,
      ),
    );
  }
  m.push(block([0.3, 0.06, L], [1.25, 2.85, mid], PAL.metalDark, 0.06));
  for (let z = start - 1; z > end; z -= 3)
    m.push(block([0.05, 0.3, 0.05], [1.25, 2.98, z], PAL.metalDark, 0.05));

  // portas laterais recuadas
  for (const [z, side] of CORRIDOR.doors) {
    const x = side * (hw - 0.02);
    m.push(
      paintedBox(
        [0.08, 2.3, 1.3],
        [x, 1.15, z],
        metalPainter("#56606a", z),
        [1, 4, 3],
      ),
    );
    m.push(
      paintedBox(
        [0.12, 0.12, 1.5],
        [x, 2.36, z],
        hazardPainter(0.22),
        [1, 1, 6],
      ),
    );
    m.push(
      paintedBox(
        [0.12, 2.42, 0.12],
        [x, 1.21, z - 0.72],
        hazardPainter(0.22),
        [1, 8, 1],
      ),
    );
    m.push(
      paintedBox(
        [0.12, 2.42, 0.12],
        [x, 1.21, z + 0.72],
        hazardPainter(0.22),
        [1, 8, 1],
      ),
    );
    m.push(
      block(
        [0.06, 0.22, 0.14],
        [x - side * 0.05, 1.3, z + 1.0],
        PAL.metalDark,
        0.05,
      ),
    );
    m.push(
      block([0.05, 0.25, 0.45], [x - side * 0.05, 1.8, z], PAL.black, 0.02),
    );
  }

  // porta de contenção pesada no fim
  const hz = hazardPainter(0.3);
  m.push(
    paintedBox(
      [2.6, 2.7, 0.3],
      [0, 1.35, end + 0.2],
      metalPainter("#5b646a", 77),
      [6, 6, 1],
    ),
  );
  for (let i = 0; i < 5; i++)
    m.push(
      block(
        [2.3, 0.08, 0.06],
        [0, 0.4 + i * 0.5, end + 0.38],
        PAL.metalDark,
        0.05,
      ),
    );
  m.push(
    paintedBox([0.25, 2.9, 0.4], [-1.42, 1.45, end + 0.25], hz, [1, 10, 1]),
  );
  m.push(
    paintedBox([0.25, 2.9, 0.4], [1.42, 1.45, end + 0.25], hz, [1, 10, 1]),
  );
  m.push(paintedBox([3.1, 0.25, 0.4], [0, 2.9, end + 0.25], hz, [10, 1, 1]));
  m.push(block([0.3, 0.4, 0.08], [1.2, 1.3, end + 0.5], PAL.metalDark, 0.05));

  return { concrete: merge(c), metal: merge(m) };
};

let cache: ReturnType<typeof buildStatic> | null = null;
const getStatic = () => {
  if (!cache) cache = buildStatic();
  return cache;
};
export const warmCorridor = () => getStatic();

export type CorridorProps = {
  frame: number;
  time: number;
  /** Região de interesse: só as luminárias próximas emitem luz real. */
  focusZ: number;
  /** Nível geral das luminárias. */
  level?: number;
  flickerRate?: number;
  alarm?: number;
  beams?: number;
  /** Luminária que falha muito (índice) — para o momento "nunca deveriam existir". */
  badFixture?: number;
  badRate?: number;
};

export const Corridor: React.FC<CorridorProps> = ({
  frame,
  time,
  focusZ,
  level = 1,
  flickerRate = 0.003,
  alarm = 0,
  beams = 0.04,
  badFixture = -1,
  badRate = 0.08,
}) => {
  const { concrete, metal } = getStatic();
  const fixtures: number[] = [];
  for (
    let z = CORRIDOR.start - 0.5;
    z > CORRIDOR.end;
    z -= CORRIDOR.fixtureSpacing
  )
    fixtures.push(z);
  const nearest = [...fixtures]
    .sort((a, b) => Math.abs(a - focusZ) - Math.abs(b - focusZ))
    .slice(0, 4);
  const pulse =
    alarm * (0.5 + 0.5 * Math.max(0, Math.sin(time * Math.PI * 2 * 0.9)));
  return (
    <group>
      <color attach="background" args={[PAL.void]} />
      <fogExp2 attach="fog" args={[PAL.fogCorridor, 0.07]} />
      <hemisphereLight args={["#5d7480", "#121614", 0.18]} />
      <mesh
        geometry={concrete}
        material={MAT.concrete}
        receiveShadow
        castShadow
      />
      <mesh geometry={metal} material={MAT.metal} receiveShadow castShadow />
      {fixtures.map((z, i) => {
        const rate = i === badFixture ? badRate : flickerRate;
        const lv = level * flicker(frame, i * 11 + 5, rate);
        const emit = nearest.includes(z);
        return (
          <FluorescentFixture
            key={z}
            position={[0, CORRIDOR.height - 0.08, z]}
            rotationY={Math.PI / 2}
            level={lv}
            emit={emit}
            castShadow={emit && z === nearest[0]}
            intensity={22}
            beam={beams}
            angle={1.25}
          />
        );
      })}
      {CORRIDOR.emergency.map((z, i) => (
        <group
          key={z}
          position={[
            i % 2 === 0
              ? -CORRIDOR.halfWidth + 0.06
              : CORRIDOR.halfWidth - 0.06,
            2.4,
            z,
          ]}
          rotation={[0, i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <EmergencyLight
            position={[0, 0, 0]}
            level={Math.max(pulse, 0.08)}
            intensity={4}
            distance={8}
          />
        </group>
      ))}
      <Dust
        min={[-1.5, 0.2, focusZ - 6]}
        max={[1.5, 3, focusZ + 3]}
        time={time}
        opacity={0.2}
        count={260}
      />
    </group>
  );
};

/**
 * Quarto escuro de Daniel, anos depois. Luz do luar entrando pela persiana
 * (faixas de sombra reais), abajur quase apagado, canto escuro ao fundo.
 * Planta (m): x −2..2 · z −2..2 · altura 2,6.
 */
import { BufferGeometry, Color } from "three";
import { LPV } from "../../config/lpvTheme";
import { fbm3 } from "../lib/random";
import { merge, mixHex, smoothstep } from "../lib/geometry";
import { MAT } from "../models/materials";
import { AimedSpot, Dust, Halo } from "../fx/Lights";
import { block, floorPainter, surface, type Painter } from "./surfaces";

const PAL = LPV.palette;
const P = LPV.people;

export const BEDROOM = {
  half: 2,
  height: 2.6,
  window: { z: 0.2, width: 1.2, y0: 1.0, y1: 2.0 },
  /** Canto escuro atrás de Daniel (parede esquerda). */
  corner: [-1.72, 0, 0.0] as [number, number, number],
  /** Daniel sentado na beira da cama. */
  seat: [-0.85, 0, 0.5] as [number, number, number],
};

const plaster: Painter = (p) => {
  const n = fbm3(p.x * 1.2 + p.z, p.y * 1.2, 5, 3);
  const c = mixHex("#2d3440", "#4a5260", smoothstep(0.2, 0.8, n));
  c.lerp(new Color("#1a1d22"), smoothstep(0.4, 0, p.y) * 0.5);
  return c;
};

const buildStatic = () => {
  const { half: h, height: H } = BEDROOM;
  const w = BEDROOM.window;
  const c: BufferGeometry[] = [];
  c.push(
    surface(
      2 * h,
      2 * h,
      0.3,
      [0, 0, 0],
      [-Math.PI / 2, 0, 0],
      floorPainter({ seed: 61, base: "#3a3430", bounds: [-h, h, -h, h] }),
      0.002,
    ),
  );
  c.push(
    surface(2 * h, 2 * h, 0.5, [0, H, 0], [Math.PI / 2, 0, 0], plaster, 0.005),
  );
  c.push(surface(2 * h, H, 0.3, [0, H / 2, -h], [0, 0, 0], plaster, 0.006, 62));
  c.push(
    surface(2 * h, H, 0.3, [0, H / 2, h], [0, Math.PI, 0], plaster, 0.006, 63),
  );
  c.push(
    surface(
      2 * h,
      H,
      0.3,
      [-h, H / 2, 0],
      [0, Math.PI / 2, 0],
      plaster,
      0.006,
      64,
    ),
  );
  // parede da janela (x = 2) com vão
  const z0 = w.z - w.width / 2;
  const z1 = w.z + w.width / 2;
  c.push(
    surface(
      z0 + h,
      H,
      0.3,
      [h, H / 2, (z0 - h) / 2],
      [0, -Math.PI / 2, 0],
      plaster,
      0.006,
      65,
    ),
  );
  c.push(
    surface(
      h - z1,
      H,
      0.3,
      [h, H / 2, (z1 + h) / 2],
      [0, -Math.PI / 2, 0],
      plaster,
      0.006,
      66,
    ),
  );
  c.push(
    surface(
      w.width,
      w.y0,
      0.3,
      [h, w.y0 / 2, w.z],
      [0, -Math.PI / 2, 0],
      plaster,
      0.006,
      67,
    ),
  );
  c.push(
    surface(
      w.width,
      H - w.y1,
      0.3,
      [h, (H + w.y1) / 2, w.z],
      [0, -Math.PI / 2, 0],
      plaster,
      0.006,
      68,
    ),
  );

  const m: BufferGeometry[] = [];
  // persiana: lâminas horizontais
  for (let y = w.y0 + 0.04; y < w.y1; y += 0.075) {
    m.push(
      block(
        [0.02, 0.035, w.width],
        [h - 0.06, y, w.z],
        "#5d6066",
        0.05,
        [0, 0, 0.5],
      ),
    );
  }
  // cama
  m.push(
    block(
      [1.3, 0.32, 2.0],
      [-0.9, 0.25, -0.6],
      P.wood,
      0.06,
      [0, 0, 0],
      [2, 1, 3],
    ),
  );
  m.push(
    block(
      [1.25, 0.16, 1.95],
      [-0.9, 0.49, -0.6],
      P.bedSheet,
      0.08,
      [0, 0, 0],
      [3, 1, 4],
    ),
  );
  m.push(block([0.6, 0.12, 0.35], [-0.9, 0.62, -1.4], "#5a6170", 0.06));
  m.push(block([1.3, 0.8, 0.08], [-0.9, 0.6, -1.62], P.wood, 0.05));
  // cobertor amarrotado
  m.push(
    block(
      [1.28, 0.08, 0.9],
      [-0.92, 0.6, -0.15],
      "#2a3140",
      0.1,
      [0.04, 0.02, 0.03],
      [3, 1, 3],
    ),
  );
  // criado-mudo e abajur
  m.push(block([0.45, 0.5, 0.4], [0.05, 0.25, -1.75], P.wood, 0.05));
  m.push(block([0.12, 0.03, 0.12], [0.05, 0.515, -1.75], "#202020", 0.05));
  m.push(block([0.025, 0.3, 0.025], [0.05, 0.68, -1.75], "#202020", 0.05));
  // guarda-roupa no canto
  m.push(
    block(
      [0.9, 2.0, 0.55],
      [1.45, 1.0, -1.7],
      "#262a30",
      0.05,
      [0, 0, 0],
      [2, 3, 1],
    ),
  );
  // porta entreaberta (parede esquerda)
  m.push(block([0.05, 2.05, 0.85], [-1.97, 1.02, 1.2], "#2b2f36", 0.05));
  m.push(
    block([0.04, 2.05, 0.82], [-1.7, 1.02, 0.7], "#30353d", 0.05, [0, -0.7, 0]),
  );
  return { concrete: merge(c), metal: merge(m) };
};

let cache: ReturnType<typeof buildStatic> | null = null;
const getStatic = () => {
  if (!cache) cache = buildStatic();
  return cache;
};
export const warmBedroom = () => getStatic();

export const Bedroom: React.FC<{
  time: number;
  lamp?: number;
  moon?: number;
}> = ({ time, lamp = 0.08, moon = 1 }) => {
  const { concrete, metal } = getStatic();
  return (
    <group>
      <color attach="background" args={[PAL.void]} />
      <fogExp2 attach="fog" args={[PAL.fogNight, 0.08]} />
      <hemisphereLight args={["#3a4a66", "#0a0a0c", 0.3]} />
      <mesh
        geometry={concrete}
        material={MAT.concrete}
        receiveShadow
        castShadow
      />
      <mesh geometry={metal} material={MAT.cloth} receiveShadow castShadow />
      {/* luar atravessando a persiana */}
      <AimedSpot
        position={[4.5, 2.2, 0.6]}
        target={[-0.85, 0.9, 0.4]}
        color={PAL.moonlight}
        intensity={150 * moon}
        angle={0.36}
        penumbra={0.25}
        castShadow
        shadowBias={-0.0002}
      />
      <mesh
        position={[BEDROOM.half + 0.3, 1.5, BEDROOM.window.z]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[1.4, 1.2]} />
        <meshBasicMaterial
          color={new Color(PAL.moonlight).multiplyScalar(0.5)}
        />
      </mesh>
      {/* abajur */}
      <mesh position={[0.05, 0.9, -1.75]}>
        <cylinderGeometry args={[0.09, 0.14, 0.18, 8, 1, true]} />
        <meshStandardMaterial
          color={new Color(PAL.lampWarm).multiplyScalar(0.3 + lamp * 1.2)}
          emissive={PAL.lampWarm}
          emissiveIntensity={lamp * 0.6}
          side={2}
        />
      </mesh>
      <Halo
        position={[0.05, 0.9, -1.72]}
        color={PAL.lampWarm}
        size={0.5}
        opacity={lamp * 0.35}
      />
      <pointLight
        position={[0.05, 0.85, -1.6]}
        color={PAL.lampWarm}
        intensity={3 * lamp}
        distance={3.5}
        decay={2}
      />
      <Dust
        min={[-1.8, 0.3, -1.8]}
        max={[1.8, 2.3, 1.8]}
        time={time}
        opacity={0.18}
        count={200}
      />
    </group>
  );
};

import React, { useMemo } from "react";
import * as THREE from "three";
import { MATERIALS } from "../config";
import { buildHull } from "./hull";
import { Rowboat } from "./Rowboat";

/**
 * Bergantim low-poly (inspirado no tipo de navio do Mary Celeste: dois mastros,
 * velas redondas no traquete e vela latina no mastro grande).
 * Coordenadas locais: proa em +X, convés em y ≈ 2,1. Personagens e objetos podem
 * ser passados como children (ficam presos ao navio e balançam com ele).
 */

export const SHIP = {
  length: 30,
  beam: 7.8,
  foreMastX: 6.5,
  mainMastX: -3,
  deckhouse: { x0: -10.5, x1: -5.2, halfW: 2.0, h: 1.9 },
  door: { x: -5.2, z: 0.85, w: 0.8, h: 1.6 },
  hatch: { x: 1.5, w: 2.2, d: 2.0 },
  wheelX: -13.2,
  pump: { x: -1.2, z: 1.6 },
} as const;

const hullData = buildHull({
  length: SHIP.length,
  beam: SHIP.beam,
  sheer: 2.65,
  sheerBow: 0.9,
  sheerStern: 0.35,
  keel: -2.6,
  transom: 0.62,
  stations: 14,
  colorTop: MATERIALS.hull,
  colorBottom: MATERIALS.hullBottom,
  colorStripe: MATERIALS.hullStripe,
  waterline: 0.15,
});

/** Altura do convés na posição x (coordenada local do navio). */
export const deckY = (x: number) => hullData.deckY(x);
export const halfBeamAt = (x: number) => hullData.halfBeamAt(x);

export type SailState = "set" | "ghost" | "furled";

type Props = {
  time: number; // segundos
  variant?: "celeste" | "deiGratia";
  sails?: SailState;
  /** força do vento nas velas (0..1) */
  wind?: number;
  lifeboat?: boolean;
  doorOpen?: number;
  hatchOpen?: number;
  wheelAngle?: number;
  pumpDismantled?: boolean;
  lanternOn?: boolean;
  /** 0 = velas recolhidas, 1 = abertas (anima a abertura das velas redondas) */
  unfurl?: number;
  children?: React.ReactNode;
};

const M: React.FC<{ c: string; side?: THREE.Side; e?: string; ei?: number }> = ({
  c,
  side,
  e,
  ei,
}) => (
  <meshStandardMaterial
    color={c}
    flatShading
    roughness={0.9}
    side={side ?? THREE.FrontSide}
    emissive={e ?? "#000000"}
    emissiveIntensity={ei ?? 0}
  />
);

/** Vela redonda (retangular/trapézio) com barriga de vento e ondulação. */
const useSquareSail = (
  wTop: number,
  wBottom: number,
  h: number,
  bulge: number,
  time: number,
  flap: number,
  seed: number,
) =>
  useMemo(() => {
    const sx = 4;
    const sy = 3;
    const pos: number[] = [];
    const pt = (i: number, j: number): [number, number, number] => {
      const u = i / sx;
      const v = j / sy;
      const w = wBottom + (wTop - wBottom) * v;
      const z = (u - 0.5) * w;
      const y = -h + v * h;
      const belly = Math.sin(u * Math.PI) * Math.sin(Math.max(0.15, v) * Math.PI * 0.9);
      const ripple =
        flap *
        Math.sin(time * 9 + u * 5 + v * 3 + seed) *
        (1 - v) *
        0.6;
      return [belly * bulge + ripple, y + flap * Math.sin(time * 7 + u * 4) * 0.15 * (1 - v), z];
    };
    for (let i = 0; i < sx; i++) {
      for (let j = 0; j < sy; j++) {
        const a = pt(i, j);
        const b = pt(i + 1, j);
        const c = pt(i + 1, j + 1);
        const d = pt(i, j + 1);
        pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }, [wTop, wBottom, h, bulge, time, flap, seed]);

const SquareSail: React.FC<{
  y: number;
  wTop: number;
  wBottom: number;
  h: number;
  bulge: number;
  time: number;
  flap?: number;
  color: string;
  seed?: number;
  unfurl?: number;
}> = ({ y, wTop, wBottom, h, bulge, time, flap = 0, color, seed = 0, unfurl = 1 }) => {
  const g = useSquareSail(wTop, wBottom, h, bulge, time, flap, seed);
  if (unfurl <= 0.02) return null;
  return (
    <mesh geometry={g} position={[0.25, y, 0]} scale={[1, unfurl, 1]} castShadow receiveShadow>
      <M c={color} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Vela de pano no plano XY definida por pontos (latina / bujarrona). */
const FlatSail: React.FC<{
  pts: [number, number][];
  bulge: number;
  color: string;
  time: number;
  flap?: number;
}> = ({ pts, bulge, color, time, flap = 0 }) => {
  const g = useMemo(() => {
    // triangula em leque, com ponto central deslocado (barriga)
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const pos: number[] = [];
    const cz = bulge + flap * Math.sin(time * 8) * 0.4;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const ma: [number, number, number] = [(a[0] + cx) / 2, (a[1] + cy) / 2, cz * 0.7];
      const mb: [number, number, number] = [(b[0] + cx) / 2, (b[1] + cy) / 2, cz * 0.7];
      pos.push(a[0], a[1], 0, b[0], b[1], 0, mb[0], mb[1], mb[2]);
      pos.push(a[0], a[1], 0, mb[0], mb[1], mb[2], ma[0], ma[1], ma[2]);
      pos.push(ma[0], ma[1], ma[2], mb[0], mb[1], mb[2], cx, cy, cz);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    return geo;
  }, [pts, bulge, time, flap]);
  return (
    <mesh geometry={g} castShadow receiveShadow>
      <M c={color} side={THREE.DoubleSide} />
    </mesh>
  );
};

const Spar: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  r: number;
  color?: string;
}> = ({ from, to, r, color = MATERIALS.mast }) => {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return { pos: a.add(b).multiplyScalar(0.5), quat: q, len: l };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r * 0.8, r, len, 6]} />
      <M c={color} />
    </mesh>
  );
};

const Rigging: React.FC<{ lines: [number, number, number][] }> = ({ lines }) => {
  const g = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(lines.flat(), 3));
    return geo;
  }, [lines]);
  return (
    <lineSegments geometry={g}>
      <lineBasicMaterial color={MATERIALS.rope} />
    </lineSegments>
  );
};

export const Barrel: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.9, 8]} />
      <M c={MATERIALS.barrel} />
    </mesh>
    <mesh castShadow position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.36, 0.36, 0.5, 8]} />
      <M c={MATERIALS.barrel} />
    </mesh>
    {[0.12, 0.78].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.06, 8]} />
        <M c={MATERIALS.barrelHoop} />
      </mesh>
    ))}
  </group>
);

export const Ship: React.FC<Props> = ({
  time,
  variant = "celeste",
  sails = "set",
  wind = 1,
  lifeboat = true,
  doorOpen = 0,
  hatchOpen = 0,
  wheelAngle = 0,
  pumpDismantled = false,
  lanternOn = false,
  unfurl = 1,
  children,
}) => {
  const sailColor = variant === "deiGratia" ? MATERIALS.sailDeiGratia : MATERIALS.sail;
  const ghost = sails === "ghost";
  const furled = sails === "furled" || (sails === "set" && unfurl < 0.5);
  const u = sails === "set" ? unfurl : 1;
  const fx = SHIP.foreMastX;
  const mx = SHIP.mainMastX;
  const d0 = deckY(0);
  const dh = SHIP.deckhouse;
  const bulge = 1.2 * wind;

  const rig = useMemo(() => {
    const L: [number, number, number][] = [];
    const add = (a: [number, number, number], b: [number, number, number]) => {
      L.push(a, b);
    };
    // estais laterais (enxárcias)
    for (const [x, top] of [
      [fx, 21],
      [mx, 23],
    ] as const) {
      for (const s of [1, -1]) {
        for (let k = -1; k <= 1; k++) {
          const bx = x + k * 0.9 - 0.8;
          add([x, top * 0.62, 0], [bx, deckY(bx) + 0.5, s * (halfBeamAt(bx) - 0.05)]);
        }
        add([x, top, 0], [x - 2.5, deckY(x - 2.5) + 0.5, s * (halfBeamAt(x - 2.5) - 0.05)]);
      }
    }
    // estais de proa e entre mastros
    add([fx, 21, 0], [22, 5, 0]);
    add([fx, 17, 0], [20, 4.8, 0]);
    add([mx, 23, 0], [fx, 20.5, 0]);
    add([mx, 14, 0], [fx, 13, 0]);
    // escotas da vela grande
    add([-13, d0 + 1.6, 0], [-12.6, deckY(-12.6) + 0.5, 2.6]);
    return L;
  }, [fx, mx, d0]);

  const flap = ghost ? 1 : 0.05;
  const doorRot = -doorOpen * 1.7;

  return (
    <group>
      {/* casco e convés */}
      <mesh geometry={hullData.hull} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={hullData.deck} receiveShadow>
        <M c={MATERIALS.deck} />
      </mesh>
      {/* tábuas do convés (linhas escuras) */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
        <mesh key={z} position={[0, d0 + 0.012, z]} receiveShadow>
          <boxGeometry args={[24, 0.01, 0.05]} />
          <M c={MATERIALS.deckDark} />
        </mesh>
      ))}
      {/* gurupés */}
      <Spar from={[13.5, 3.2, 0]} to={[22, 5.2, 0]} r={0.22} />
      {/* mastros */}
      <Spar from={[fx, d0, 0]} to={[fx, 22, 0]} r={0.3} />
      <Spar from={[mx, d0, 0]} to={[mx, 24, 0]} r={0.32} />
      {/* vergas do traquete */}
      {[
        [8.6, 13],
        [12.6, 10.6],
        [16.1, 8.4],
        [19.1, 6.4],
      ].map(([y, w]) => (
        <Spar key={y} from={[fx + 0.3, y, -w / 2]} to={[fx + 0.3, y, w / 2]} r={0.14} />
      ))}
      {/* velas do traquete */}
      <group position={[fx, 0, 0]}>
        {sails === "furled" ? (
          [8.6, 12.6, 16.1, 19.1].map((y, i) => (
            <mesh key={y} position={[0.45, y - 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, [12, 10, 8, 6][i], 6]} />
              <M c={sailColor} />
            </mesh>
          ))
        ) : (
          <>
            {!ghost ? (
              <SquareSail y={8.4} wTop={12.6} wBottom={13.4} h={4.6} bulge={bulge} time={time} flap={flap} color={sailColor} seed={1} unfurl={u} />
            ) : (
              <mesh position={[0.45, 8.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.3, 12, 6]} />
                <M c={MATERIALS.sailDirty} />
              </mesh>
            )}
            <SquareSail y={12.4} wTop={10.2} wBottom={12.4} h={3.7} bulge={bulge} time={time} flap={flap} color={ghost ? MATERIALS.sailDirty : sailColor} seed={2} unfurl={u} />
            {!ghost ? (
              <SquareSail y={15.9} wTop={8} wBottom={10.2} h={3.2} bulge={bulge * 0.9} time={time} flap={flap} color={sailColor} seed={3} unfurl={u} />
            ) : (
              // vela rasgada, pendurada só de um lado
              <SquareSail y={15.9} wTop={8} wBottom={3.5} h={2.4} bulge={0.3} time={time} flap={1.6} color={MATERIALS.sailDirty} seed={5} />
            )}
            {!ghost ? (
              <SquareSail y={18.9} wTop={6} wBottom={8} h={2.6} bulge={bulge * 0.8} time={time} flap={flap} color={sailColor} seed={4} unfurl={u} />
            ) : null}
          </>
        )}
      </group>
      {/* mastro grande: retranca, carangueja e vela latina */}
      <Spar from={[mx, d0 + 1.6, 0]} to={[-13.5, d0 + 1.6, 0]} r={0.15} />
      <Spar from={[mx, 14, 0]} to={[-11, 16.6, 0]} r={0.13} />
      {!furled ? (
        <FlatSail
          pts={[
            [mx - 0.3, d0 + 1.8],
            [-13.2, d0 + 1.8],
            [-10.9, 16.3],
            [mx - 0.3, 14],
          ]}
          bulge={ghost ? 0.4 : 1.4 * wind}
          color={sailColor}
          time={time}
          flap={ghost ? 0.8 : 0.03}
        />
      ) : (
        <mesh position={[-8.2, d0 + 1.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 10, 6]} />
          <M c={sailColor} />
        </mesh>
      )}
      {/* bujarronas */}
      {!furled ? (
        <>
          <FlatSail pts={[[fx + 0.5, 17], [20, 4.9], [13.4, 3.4]]} bulge={ghost ? 0.2 : 0.9 * wind} color={sailColor} time={time} flap={ghost ? 0.4 : 0.02} />
          {!ghost ? (
            <FlatSail pts={[[fx + 0.5, 20.5], [21.8, 5.2], [16, 4.2]]} bulge={0.8 * wind} color={sailColor} time={time} flap={0.02} />
          ) : null}
        </>
      ) : null}
      <Rigging lines={rig} />

      {/* casaria (cabine) com porta */}
      <group position={[(dh.x0 + dh.x1) / 2, deckY(-8), 0]}>
        <mesh castShadow receiveShadow position={[0, dh.h / 2, 0]}>
          <boxGeometry args={[dh.x1 - dh.x0, dh.h, dh.halfW * 2]} />
          <M c={MATERIALS.wood} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, dh.h + 0.08, 0]}>
          <boxGeometry args={[dh.x1 - dh.x0 + 0.4, 0.16, dh.halfW * 2 + 0.4]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        {/* claraboia */}
        <mesh castShadow position={[-0.6, dh.h + 0.35, 0]}>
          <boxGeometry args={[1.6, 0.4, 1.2]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        {/* janelas */}
        {[-1.6, 0, 1.6].map((x) =>
          [1, -1].map((s) => (
            <mesh key={`${x}${s}`} position={[x, dh.h * 0.62, s * (dh.halfW + 0.01)]}>
              <boxGeometry args={[0.5, 0.4, 0.04]} />
              <M c={lanternOn ? "#ffcc80" : "#1a1714"} e={lanternOn ? "#ffae55" : undefined} ei={lanternOn ? 1.5 : 0} />
            </mesh>
          )),
        )}
      </group>
      {/* porta: dobradiça no lado +Z */}
      <group position={[SHIP.door.x + 0.01, deckY(-5.2), SHIP.door.z + SHIP.door.w / 2]} rotation={[0, doorRot, 0]}>
        <mesh castShadow position={[0.04, SHIP.door.h / 2, -SHIP.door.w / 2]}>
          <boxGeometry args={[0.08, SHIP.door.h, SHIP.door.w]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        <mesh position={[0.1, SHIP.door.h * 0.5, -SHIP.door.w + 0.12]}>
          <icosahedronGeometry args={[0.04, 0]} />
          <M c={MATERIALS.brass} />
        </mesh>
      </group>
      {/* vão escuro da porta */}
      <mesh position={[SHIP.door.x + 0.005, deckY(-5.2) + SHIP.door.h / 2, SHIP.door.z]}>
        <boxGeometry args={[0.02, SHIP.door.h, SHIP.door.w]} />
        <M c={lanternOn ? "#4a2f17" : "#0b0806"} />
      </mesh>
      {/* lanterna pendurada na casaria (balança) */}
      <group position={[SHIP.door.x + 0.25, deckY(-5.2) + 1.95, -1.2]} rotation={[Math.sin(time * 1.7) * 0.25, 0, Math.sin(time * 1.3) * 0.3]}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.4, 3]} />
          <M c="#222" />
        </mesh>
        <mesh position={[0, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.28, 6]} />
          <M c="#e8c98f" e="#ffb050" ei={lanternOn ? 2 : 0.05} />
        </mesh>
      </group>

      {/* escotilha principal (bote amarrado por cima) */}
      <group position={[SHIP.hatch.x, d0, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[SHIP.hatch.w + 0.3, 0.4, SHIP.hatch.d + 0.3]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        <group position={[-SHIP.hatch.w / 2, 0.42, 0]} rotation={[0, 0, hatchOpen * 1.9]}>
          <mesh castShadow position={[SHIP.hatch.w / 2, 0.03, 0]}>
            <boxGeometry args={[SHIP.hatch.w, 0.08, SHIP.hatch.d]} />
            <M c={MATERIALS.wood} />
          </mesh>
        </group>
        {hatchOpen > 0.05 ? (
          <mesh position={[0, 0.41, 0]}>
            <boxGeometry args={[SHIP.hatch.w - 0.05, 0.01, SHIP.hatch.d - 0.05]} />
            <M c="#050403" />
          </mesh>
        ) : null}
        {/* calços do bote */}
        {[-1.4, 1.4].map((z) => (
          <mesh key={z} castShadow position={[0, 0.65, z]}>
            <boxGeometry args={[1.6, 0.4, 0.25]} />
            <M c={MATERIALS.woodDark} />
          </mesh>
        ))}
        {lifeboat ? (
          <group position={[0, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}>
            <Rowboat color="#e9e1cf" interior="#8a6240" />
          </group>
        ) : (
          // cabos soltos onde o bote estava
          <>
            {[-0.7, 0.7].map((x) => (
              <mesh key={x} position={[x, 0.9, 0.3]} rotation={[0.9, 0.2, 0.3]}>
                <cylinderGeometry args={[0.025, 0.025, 1.2, 4]} />
                <M c={MATERIALS.rope} />
              </mesh>
            ))}
          </>
        )}
      </group>
      {/* escotilha de proa */}
      <mesh castShadow receiveShadow position={[10, deckY(10) + 0.2, 0]}>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
        <M c={MATERIALS.woodDark} />
      </mesh>
      {/* bomba de porão */}
      <group position={[SHIP.pump.x, d0, SHIP.pump.z]}>
        <mesh castShadow position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 1, 6]} />
          <M c={MATERIALS.metal} />
        </mesh>
        {!pumpDismantled ? (
          <mesh castShadow position={[0, 1.05, 0]} rotation={[0, 0, 0.3]}>
            <boxGeometry args={[1.4, 0.07, 0.07]} />
            <M c={MATERIALS.woodDark} />
          </mesh>
        ) : (
          <>
            <mesh castShadow position={[0.7, 0.05, 0.3]} rotation={[0, 0.6, Math.PI / 2]}>
              <cylinderGeometry args={[0.1, 0.1, 0.9, 6]} />
              <M c={MATERIALS.metal} />
            </mesh>
            <mesh castShadow position={[-0.5, 0.04, 0.5]} rotation={[0, 1.2, 0]}>
              <boxGeometry args={[1.4, 0.07, 0.07]} />
              <M c={MATERIALS.woodDark} />
            </mesh>
            <mesh castShadow position={[0.2, 0.06, -0.6]}>
              <torusGeometry args={[0.14, 0.04, 4, 8]} />
              <M c={MATERIALS.metal} />
            </mesh>
          </>
        )}
      </group>
      {/* leme / roda */}
      <group position={[SHIP.wheelX, deckY(SHIP.wheelX), 0]}>
        <mesh castShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[0.35, 1.1, 0.3]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        <group position={[0.25, 1.25, 0]} rotation={[wheelAngle, 0, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.55, 0.05, 4, 10]} />
            <M c={MATERIALS.wood} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} rotation={[(k * Math.PI) / 4, 0, 0]}>
              <boxGeometry args={[0.05, 1.45, 0.05]} />
              <M c={MATERIALS.wood} />
            </mesh>
          ))}
        </group>
      </group>
      {/* âncoras na proa */}
      {[1, -1].map((s) => (
        <mesh key={s} castShadow position={[12.5, 2.6, s * (halfBeamAt(12.5) + 0.05)]} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.15, 1.3, 0.15]} />
          <M c={MATERIALS.metal} />
        </mesh>
      ))}
      {children}
    </group>
  );
};

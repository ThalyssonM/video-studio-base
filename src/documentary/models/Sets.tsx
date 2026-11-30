import React, { useMemo } from "react";
import * as THREE from "three";
import { MATERIALS } from "../config";
import { rng, type Vec3 } from "../lib/anim";
import { Barrel } from "./Ship";

const M: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => (
  <meshStandardMaterial
    color={c}
    flatShading
    roughness={0.9}
    emissive={e ?? "#000"}
    emissiveIntensity={ei ?? 0}
    transparent={o !== undefined}
    opacity={o ?? 1}
    depthWrite={o === undefined}
  />
);

export const Crate: React.FC<{ position: Vec3; size?: number; rot?: number }> = ({
  position,
  size = 0.9,
  rot = 0,
}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <mesh castShadow receiveShadow position={[0, size / 2, 0]}>
      <boxGeometry args={[size, size, size]} />
      <M c={MATERIALS.wood} />
    </mesh>
    <mesh position={[0, size / 2, 0]}>
      <boxGeometry args={[size * 1.02, size * 0.16, size * 1.02]} />
      <M c={MATERIALS.woodDark} />
    </mesh>
  </group>
);

export const Sack: React.FC<{ position: Vec3; rot?: number }> = ({ position, rot = 0 }) => (
  <mesh castShadow receiveShadow position={[position[0], position[1] + 0.25, position[2]]} rotation={[0, rot, 0]} scale={[1, 0.7, 0.75]}>
    <icosahedronGeometry args={[0.38, 0]} />
    <M c="#c4ad84" />
  </mesh>
);

/** Pilha de barris (carga de álcool). */
export const BarrelStack: React.FC<{ position: Vec3; cols: number; rows: number; layers?: number; rot?: number }> = ({
  position,
  cols,
  rows,
  layers = 1,
  rot = 0,
}) => {
  const items: Vec3[] = [];
  for (let l = 0; l < layers; l++)
    for (let c = 0; c < cols - l; c++)
      for (let r = 0; r < rows; r++) items.push([c * 0.78 + l * 0.39, l * 0.92, r * 0.78]);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      {items.map((p, i) => (
        <Barrel key={i} position={p} />
      ))}
    </group>
  );
};

/** Porto de Nova York (1872): cais de madeira, armazéns, guindaste e carga. */
export const Harbor: React.FC<{ time: number }> = ({ time }) => {
  const buildings = useMemo(() => {
    const r = rng(7);
    const out: { p: Vec3; s: Vec3; c: string; roof: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const w = 6 + r() * 6;
      const h = 7 + r() * 12;
      const d = 7 + r() * 5;
      out.push({
        p: [-60 + i * 9 + r() * 2, 0, 24 + r() * 8 + (i % 3) * 6],
        s: [w, h, d],
        c: MATERIALS.building[i % MATERIALS.building.length],
        roof: r(),
      });
    }
    return out;
  }, []);
  return (
    <group>
      {/* cais */}
      <mesh receiveShadow castShadow position={[0, 1.2, 11]}>
        <boxGeometry args={[90, 0.5, 9]} />
        <M c="#8b6b4b" />
      </mesh>
      {/* estacas */}
      {Array.from({ length: 23 }).map((_, i) => (
        <mesh key={i} castShadow position={[-44 + i * 4, 0, 6.7]}>
          <cylinderGeometry args={[0.22, 0.22, 3.4, 6]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
      ))}
      {/* calçada / rua */}
      <mesh receiveShadow position={[0, 1.0, 22]}>
        <boxGeometry args={[140, 0.6, 16]} />
        <M c={MATERIALS.stone} />
      </mesh>
      {buildings.map((b, i) => (
        <group key={i} position={b.p}>
          <mesh castShadow receiveShadow position={[0, b.s[1] / 2 + 1, 0]}>
            <boxGeometry args={b.s} />
            <M c={b.c} />
          </mesh>
          <mesh castShadow position={[0, b.s[1] + 1 + 1.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[b.s[0] / 1.41, 1, b.s[2] / 1.41]}>
            <coneGeometry args={[1, 2.4, 4]} />
            <M c={MATERIALS.roof} />
          </mesh>
          {/* janelas */}
          {Array.from({ length: Math.floor(b.s[1] / 3.2) }).map((_, k) =>
            [-1, 0, 1].map((j) => (
              <mesh key={`${k}${j}`} position={[j * (b.s[0] / 3.4), 3 + k * 3.2, -b.s[2] / 2 - 0.02]}>
                <boxGeometry args={[0.9, 1.4, 0.05]} />
                <M c={(k + j + i) % 4 === 0 ? "#ffd59a" : "#2a2522"} e={(k + j + i) % 4 === 0 ? "#ffb060" : undefined} ei={0.6} />
              </mesh>
            )),
          )}
        </group>
      ))}
      {/* guindaste de carga */}
      <group position={[-27, 1.45, 13]}>
        <mesh castShadow position={[0, 4, 0]}>
          <boxGeometry args={[0.5, 8, 0.5]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        <mesh castShadow position={[0, 7.6, -3]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.35, 0.35, 7]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
      </group>
      {/* carga no cais */}
      <BarrelStack position={[-30, 1.45, 11.5]} cols={6} rows={3} layers={3} />
      <BarrelStack position={[6, 1.45, 13]} cols={5} rows={3} layers={2} rot={0.05} />
      <BarrelStack position={[16, 1.45, 12]} cols={4} rows={4} layers={3} />
      <Crate position={[-3, 1.45, 14.5]} size={1.1} rot={0.3} />
      <Crate position={[-2, 1.45, 15.4]} size={0.9} rot={-0.2} />
      <Crate position={[-2.4, 2.55, 14.8]} size={0.8} rot={0.5} />
      {/* outros navios ao fundo */}
      {[-45, 40].map((x, i) => (
        <group key={x} position={[x, 0, -8 - i * 6]}>
          <mesh castShadow position={[0, 0.8, 0]}>
            <boxGeometry args={[18, 2.6, 5]} />
            <M c="#2b2622" />
          </mesh>
          <mesh castShadow position={[2, 10, 0]}>
            <cylinderGeometry args={[0.2, 0.28, 18, 5]} />
            <M c={MATERIALS.mast} />
          </mesh>
          <mesh castShadow position={[-4, 9, 0]}>
            <cylinderGeometry args={[0.2, 0.28, 16, 5]} />
            <M c={MATERIALS.mast} />
          </mesh>
          <mesh position={[2.4, 12 + Math.sin(time) * 0.05, 0]}>
            <boxGeometry args={[0.2, 5, 9]} />
            <M c={MATERIALS.sail} />
          </mesh>
        </group>
      ))}
      {/* gaivotas */}
      <Gulls time={time} center={[0, 18, 5]} />
    </group>
  );
};

export const Gulls: React.FC<{ time: number; center: Vec3; count?: number }> = ({ time, center, count = 5 }) => (
  <group position={center}>
    {Array.from({ length: count }).map((_, i) => {
      const a = time * (0.25 + i * 0.03) + i * 1.7;
      const r = 8 + i * 2.5;
      const flap = Math.sin(time * 8 + i) * 0.6;
      return (
        <group key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * 1.5 + i, Math.sin(a) * r]} rotation={[0, -a, 0]}>
          <mesh>
            <boxGeometry args={[0.15, 0.12, 0.45]} />
            <M c="#f2f2ee" />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.38, 0, 0]} rotation={[0, 0, s * flap]}>
              <boxGeometry args={[0.7, 0.03, 0.22]} />
              <M c="#e8e8e2" />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

/** Bancos de neblina low-poly que derivam lentamente. */
export const FogBanks: React.FC<{ time: number; count?: number; radius?: number; y?: number; opacity?: number; color?: string; seed?: number; center?: Vec3 }> = ({
  time,
  count = 14,
  radius = 70,
  y = 2,
  opacity = 0.35,
  color = "#d9e0e3",
  seed = 3,
  center = [0, 0, 0],
}) => {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }).map(() => ({
      a: r() * Math.PI * 2,
      d: radius * (0.35 + r() * 0.65),
      s: 6 + r() * 10,
      h: y + r() * 3,
      sp: 0.2 + r() * 0.4,
    }));
  }, [count, radius, y, seed]);
  return (
    <group position={center}>
      {items.map((it, i) => (
        <mesh key={i} position={[Math.cos(it.a) * it.d + time * it.sp, it.h, Math.sin(it.a) * it.d]} scale={[it.s * 1.6, it.s * 0.35, it.s]}>
          <icosahedronGeometry args={[1, 1]} />
          <M c={color} o={opacity} />
        </mesh>
      ))}
    </group>
  );
};

/** Interior da cabine do capitão: beliche, mesa, baús, roupas, mantimentos. */
export const CabinInterior: React.FC<{
  time: number;
  caseOpen?: number;
  lanternSwing?: number;
}> = ({ time, caseOpen = 0, lanternSwing = 1 }) => {
  const W = 6;
  const D = 4.4;
  const H = 2.4;
  const sway = Math.sin(time * 1.4) * 0.05 * lanternSwing;
  return (
    <group>
      {/* piso, paredes e teto */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[W, 0.1, D]} />
        <M c={MATERIALS.deck} />
      </mesh>
      {[0.8, -0.4, -1.6].map((z) => (
        <mesh key={z} position={[0, 0.055, z]} receiveShadow>
          <boxGeometry args={[W, 0.01, 0.04]} />
          <M c={MATERIALS.deckDark} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, H / 2, -D / 2]}>
        <boxGeometry args={[W, H, 0.12]} />
        <M c="#6b4a30" />
      </mesh>
      <mesh receiveShadow position={[-W / 2, H / 2, 0]}>
        <boxGeometry args={[0.12, H, D]} />
        <M c="#5e412a" />
      </mesh>
      <mesh receiveShadow position={[W / 2, H / 2, 0]}>
        <boxGeometry args={[0.12, H, D]} />
        <M c="#5e412a" />
      </mesh>
      <mesh receiveShadow position={[0, H, 0]}>
        <boxGeometry args={[W, 0.12, D]} />
        <M c="#4a3322" />
      </mesh>
      {/* vigias com luz do dia */}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 1.6, -D / 2 + 0.07]}>
          <circleGeometry args={[0.22, 8]} />
          <M c="#cfe0e6" e="#cfe0e6" ei={1.2} />
        </mesh>
      ))}
      {/* beliche */}
      <group position={[-W / 2 + 0.9, 0, -0.6]}>
        <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[1.5, 0.3, 2.4]} />
          <M c={MATERIALS.woodDark} />
        </mesh>
        <mesh castShadow position={[0, 0.72, 0.1]}>
          <boxGeometry args={[1.3, 0.16, 2.1]} />
          <M c="#b9b2a2" />
        </mesh>
        <mesh castShadow position={[0, 0.82, -0.9]}>
          <boxGeometry args={[0.9, 0.16, 0.4]} />
          <M c="#e4ddcc" />
        </mesh>
      </group>
      {/* mesa e escrivaninha do capitão */}
      <group position={[0.8, 0, -1.4]}>
        <mesh castShadow receiveShadow position={[0, 0.78, 0]}>
          <boxGeometry args={[1.8, 0.08, 0.9]} />
          <M c={MATERIALS.wood} />
        </mesh>
        {[-0.8, 0.8].map((x) =>
          [-0.35, 0.35].map((z) => (
            <mesh key={`${x}${z}`} castShadow position={[x, 0.39, z]}>
              <boxGeometry args={[0.08, 0.78, 0.08]} />
              <M c={MATERIALS.woodDark} />
            </mesh>
          )),
        )}
        {/* livros e mapa */}
        <mesh castShadow position={[-0.45, 0.84, 0.1]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.7, 0.01, 0.5]} />
          <M c="#e8dcc0" />
        </mesh>
        <mesh castShadow position={[0.6, 0.88, -0.25]}>
          <boxGeometry args={[0.3, 0.12, 0.22]} />
          <M c="#5b2f2f" />
        </mesh>
        {/* estojo do sextante (vazio), tampa articulada */}
        <group position={[0.15, 0.82, 0.05]}>
          <mesh castShadow position={[0, 0.07, 0]}>
            <boxGeometry args={[0.5, 0.14, 0.4]} />
            <M c="#4a2d1b" />
          </mesh>
          <mesh position={[0, 0.141, 0]}>
            <boxGeometry args={[0.42, 0.005, 0.32]} />
            <M c="#6b1e24" />
          </mesh>
          {/* encaixe vazio em forma de setor */}
          <mesh position={[0, 0.146, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.13, 6, Math.PI * 0.2, Math.PI * 0.6]} />
            <M c="#2a0c0f" />
          </mesh>
          <group position={[0, 0.14, -0.2]} rotation={[-caseOpen * 1.9, 0, 0]}>
            <mesh castShadow position={[0, 0.02, 0.2]}>
              <boxGeometry args={[0.5, 0.04, 0.4]} />
              <M c="#5a3722" />
            </mesh>
          </group>
        </group>
        {/* caixa do cronômetro (vazia) */}
        <group position={[-0.25, 0.82, -0.25]}>
          <mesh castShadow position={[0, 0.09, 0]}>
            <boxGeometry args={[0.26, 0.18, 0.26]} />
            <M c="#3e2616" />
          </mesh>
          <mesh position={[0, 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.08, 8]} />
            <M c="#1a0d08" />
          </mesh>
          <group position={[0, 0.18, -0.13]} rotation={[-caseOpen * 1.6, 0, 0]}>
            <mesh castShadow position={[0, 0.015, 0.13]}>
              <boxGeometry args={[0.26, 0.03, 0.26]} />
              <M c="#4a2d1b" />
            </mesh>
          </group>
        </group>
      </group>
      {/* cadeira */}
      <group position={[0.6, 0, -0.6]} rotation={[0, 0.3, 0]}>
        <mesh castShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[0.5, 0.06, 0.5]} />
          <M c={MATERIALS.wood} />
        </mesh>
        <mesh castShadow position={[0, 0.8, 0.23]}>
          <boxGeometry args={[0.5, 0.7, 0.06]} />
          <M c={MATERIALS.wood} />
        </mesh>
      </group>
      {/* baús de marinheiro */}
      {[
        [2.2, 1.2, 0.2],
        [2.3, 0.2, -0.1],
      ].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[0.9, 0.55, 0.55]} />
            <M c={i ? "#3d4b5a" : "#5a3d28"} />
          </mesh>
          <mesh castShadow position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.9, 6, 1, false, 0, Math.PI]} />
            <M c={i ? "#34404c" : "#4d3422"} />
          </mesh>
        </group>
      ))}
      {/* casacos pendurados (balançam) */}
      {[-0.6, -0.1].map((x, i) => (
        <group key={x} position={[x - 1.2, 2.0, -D / 2 + 0.2]} rotation={[0, 0, sway * (i ? -1 : 1) * 2]}>
          <mesh castShadow position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.18, 0.3, 0.95, 6]} />
            <M c={i ? "#1f2a3a" : "#5b2f3d"} />
          </mesh>
        </group>
      ))}
      {/* mantimentos: barris d'água, sacos e caixas (6 meses) */}
      <Barrel position={[-2.3, 0, 1.5]} scale={0.9} />
      <Barrel position={[-1.6, 0, 1.7]} scale={0.9} />
      <Sack position={[-1.0, 0, 1.75]} rot={0.4} />
      <Sack position={[-0.5, 0, 1.8]} rot={1} />
      <Crate position={[0.2, 0, 1.6]} size={0.6} rot={0.2} />
      <Crate position={[0.25, 0.6, 1.62]} size={0.45} rot={-0.3} />
      {/* botas */}
      {[0, 0.2].map((x) => (
        <mesh key={x} castShadow position={[1.6 + x, 0.18, -1.9]}>
          <boxGeometry args={[0.12, 0.35, 0.28]} />
          <M c="#1d1814" />
        </mesh>
      ))}
      {/* lampião do teto */}
      <group position={[0, H - 0.05, 0]} rotation={[sway, 0, sway * 0.7]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.6, 3]} />
          <M c="#222" />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.3, 6]} />
          <M c="#e8c98f" e="#ffb050" ei={0.3} />
        </mesh>
      </group>
    </group>
  );
};

/** Porão alagado: fileiras de barris, água (~1 m) e luz entrando pela escotilha. */
export const FloodedHold: React.FC<{ time: number; waterColor: string }> = ({ time, waterColor }) => {
  const barrels = useMemo(() => {
    const out: { p: Vec3; r: Vec3 }[] = [];
    for (let row = 0; row < 6; row++)
      for (let c = 0; c < 5; c++) {
        if (row < 2 && c === 2) continue; // corredor sob a escotilha
        out.push({ p: [-5 + row * 1.6, 0, -3.2 + c * 1.6], r: [Math.PI / 2, 0, 0] });
      }
    return out;
  }, []);
  const water = useMemo(() => {
    const g = new THREE.PlaneGeometry(14, 10, 20, 14);
    g.rotateX(-Math.PI / 2);
    const ng = g.toNonIndexed();
    ng.userData.base = Float32Array.from(ng.attributes.position.array as Float32Array);
    return ng;
  }, []);
  useMemo(() => {
    const pos = water.attributes.position.array as Float32Array;
    const base = water.userData.base as Float32Array;
    for (let i = 0; i < pos.length; i += 3) {
      const x = base[i];
      const z = base[i + 2];
      pos[i + 1] = Math.sin(x * 1.3 + time * 1.6) * 0.04 + Math.sin(z * 1.7 - time * 1.2) * 0.03;
    }
    water.attributes.position.needsUpdate = true;
    water.computeVertexNormals();
  }, [water, time]);
  return (
    <group>
      {/* casco interno */}
      <mesh receiveShadow position={[0, -0.3, 0]}>
        <boxGeometry args={[14, 0.2, 10]} />
        <M c="#2e2218" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} receiveShadow position={[0, 1.8, s * 4.6]}>
          <boxGeometry args={[14, 4.4, 0.3]} />
          <M c="#3a2a1c" />
        </mesh>
      ))}
      <mesh receiveShadow position={[-6.5, 1.8, 0]}>
        <boxGeometry args={[0.3, 4.4, 10]} />
        <M c="#3a2a1c" />
      </mesh>
      {/* cavernas (costelas do casco) */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-6 + i * 1.8, 1.8, 4.4]}>
          <boxGeometry args={[0.25, 4.4, 0.2]} />
          <M c="#2a1e14" />
        </mesh>
      ))}
      {/* teto com abertura da escotilha */}
      <mesh position={[-3.5, 4.1, 0]}>
        <boxGeometry args={[7, 0.25, 10]} />
        <M c="#2a1e14" />
      </mesh>
      <mesh position={[5.5, 4.1, 0]}>
        <boxGeometry args={[3, 0.25, 10]} />
        <M c="#2a1e14" />
      </mesh>
      <mesh position={[2, 4.1, 3]}>
        <boxGeometry args={[4, 0.25, 4]} />
        <M c="#2a1e14" />
      </mesh>
      <mesh position={[2, 4.1, -3]}>
        <boxGeometry args={[4, 0.25, 4]} />
        <M c="#2a1e14" />
      </mesh>
      {/* barris (deitados, parcialmente submersos) */}
      {barrels.map((b, i) => (
        <group key={i} position={[b.p[0], 0.15 + Math.sin(time * 1.1 + i) * 0.01, b.p[2]]} rotation={[0, 0, Math.PI / 2]}>
          <Barrel position={[0, -0.45, 0]} />
        </group>
      ))}
      {/* escada */}
      <group position={[2.6, 0, 0]}>
        {[-0.35, 0.35].map((z) => (
          <mesh key={z} castShadow position={[0, 2, z]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.1, 4.6, 0.1]} />
            <M c={MATERIALS.wood} />
          </mesh>
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} castShadow position={[-0.25 * (i * 0.5 - 2) + 0.05, i * 0.5, 0]}>
            <boxGeometry args={[0.08, 0.06, 0.7]} />
            <M c={MATERIALS.wood} />
          </mesh>
        ))}
      </group>
      {/* água a ~1 m */}
      <mesh geometry={water} position={[0, 0.95, 0]} receiveShadow>
        <meshStandardMaterial color={waterColor} flatShading roughness={0.15} metalness={0.3} transparent opacity={0.82} />
      </mesh>
      {/* feixe de luz da escotilha */}
      <mesh position={[2, 2.4, 0]}>
        <cylinderGeometry args={[1.1, 1.9, 3.6, 4, 1, true]} />
        <meshBasicMaterial color="#fff2d6" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* marca d'água na parede */}
      <mesh position={[-6.33, 1.05, 0]}>
        <boxGeometry args={[0.02, 0.06, 9.4]} />
        <M c="#1b140e" />
      </mesh>
    </group>
  );
};

/** Ilha tropical com palmeiras e recife de coral raso. */
export const TropicalReef: React.FC<{ time: number }> = ({ time }) => {
  const rocks = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 26 }).map(() => ({
      p: [r() * 26 - 13, -0.2 + r() * 0.3, r() * 10 - 5] as Vec3,
      s: 0.6 + r() * 1.6,
      rot: r() * 3,
    }));
  }, []);
  const palms = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 9 }).map(() => ({
      p: [r() * 60 - 30, 0, 52 + r() * 16] as Vec3,
      h: 6 + r() * 4,
      lean: (r() - 0.5) * 0.4,
      rot: r() * 6,
    }));
  }, []);
  return (
    <group>
      {/* recife (rochas de coral) */}
      {rocks.map((k, i) => (
        <mesh key={i} castShadow receiveShadow position={k.p} rotation={[k.rot, k.rot * 2, 0]} scale={[k.s * 1.4, k.s * 0.6, k.s]}>
          <dodecahedronGeometry args={[1, 0]} />
          <M c={i % 3 ? MATERIALS.reef : "#9b6b52"} />
        </mesh>
      ))}
      {/* espuma sobre o recife */}
      {rocks.slice(0, 12).map((k, i) => (
        <mesh key={`f${i}`} position={[k.p[0], 0.35 + Math.sin(time * 2 + i) * 0.08, k.p[2]]} rotation={[-Math.PI / 2, 0, i]}>
          <circleGeometry args={[k.s * 1.4, 6]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.35 + Math.sin(time * 2.4 + i) * 0.15} depthWrite={false} />
        </mesh>
      ))}
      {/* ilha */}
      <mesh receiveShadow castShadow position={[0, -3, 62]} scale={[60, 6, 14]}>
        <dodecahedronGeometry args={[1, 1]} />
        <M c={MATERIALS.sand} />
      </mesh>
      <mesh receiveShadow castShadow position={[-6, 0, 72]} scale={[50, 14, 14]}>
        <dodecahedronGeometry args={[1, 1]} />
        <M c={MATERIALS.island} />
      </mesh>
      <mesh castShadow position={[18, 4, 80]} scale={[30, 22, 14]}>
        <dodecahedronGeometry args={[1, 0]} />
        <M c="#4c7a44" />
      </mesh>
      {palms.map((p, i) => (
        <group key={i} position={p.p} rotation={[0, p.rot, p.lean]}>
          <mesh castShadow position={[0, p.h / 2, 0]}>
            <cylinderGeometry args={[0.2, 0.35, p.h, 5]} />
            <M c={MATERIALS.palmTrunk} />
          </mesh>
          {Array.from({ length: 6 }).map((_, k) => (
            <mesh key={k} castShadow position={[0, p.h, 0]} rotation={[0.9 + Math.sin(time * 1.5 + k + i) * 0.06, (k * Math.PI) / 3, 0]}>
              <boxGeometry args={[0.6, 0.06, 4.2]} />
              <M c={MATERIALS.palmLeaf} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Partículas de água/espuma (respingos de impacto, borrifos). */
export const Splash: React.FC<{ t: number; origin: Vec3; count?: number; power?: number; seed?: number; color?: string }> = ({
  t,
  origin,
  count = 40,
  power = 1,
  seed = 1,
  color = "#eef6f7",
}) => {
  const parts = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }).map(() => ({
      v: [(r() - 0.5) * 8, 4 + r() * 7, (r() - 0.5) * 8] as Vec3,
      s: 0.15 + r() * 0.35,
    }));
  }, [count, seed]);
  if (t < 0 || t > 2.2) return null;
  return (
    <group position={origin}>
      {parts.map((p, i) => {
        const x = p.v[0] * t * power;
        const y = p.v[1] * t * power - 4.9 * t * t;
        const z = p.v[2] * t * power;
        if (y < -1) return null;
        const s = p.s * (1 - t / 2.4);
        return (
          <mesh key={i} position={[x, y, z]} scale={s}>
            <icosahedronGeometry args={[1, 0]} />
            <M c={color} />
          </mesh>
        );
      })}
    </group>
  );
};

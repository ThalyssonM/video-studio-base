import { useMemo } from "react";
import * as THREE from "three";
import { boxGeometry, icoGeometry, limbGeometry } from "../lib/geometry";
import { segmentQuat } from "../rig/skeleton";

/** Segmento de corpo entre duas articulações (geometria unitária em +Y). */
export const Seg: React.FC<{
  a: THREE.Vector3;
  b: THREE.Vector3;
  base: THREE.Quaternion;
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  shadow?: boolean;
}> = ({ a, b, base, geo, mat, shadow = true }) => {
  const { quat, len } = useMemo(() => {
    const d = b.clone().sub(a);
    return { quat: segmentQuat(d, base), len: Math.max(1e-4, d.length()) };
  }, [a, b, base]);
  return (
    <mesh
      position={a}
      quaternion={quat}
      scale={[1, len, 1]}
      geometry={geo}
      material={mat}
      castShadow={shadow}
      receiveShadow
    />
  );
};

/** Articulação arredondada (ombro, cotovelo, joelho). */
export const Ball: React.FC<{
  at: THREE.Vector3;
  r: number;
  mat: THREE.Material;
  scale?: [number, number, number];
  quat?: THREE.Quaternion;
}> = ({ at, r, mat, scale, quat }) => (
  <mesh
    position={at}
    quaternion={quat}
    scale={scale}
    geometry={icoGeometry(r, 0)}
    material={mat}
    castShadow
    receiveShadow
  />
);

export type HandDims = {
  palmW: number;
  palmL: number;
  palmT: number;
  f1: number; // falange proximal
  f2: number; // falange distal
  fr: number; // raio do dedo
  thumb: number;
};

/** Mão com quatro dedos em duas falanges e polegar; `curl` fecha os dedos. */
export const Hand: React.FC<{
  wrist: { pos: THREE.Vector3; quat: THREE.Quaternion };
  side: 1 | -1;
  curl: number;
  dims: HandDims;
  mat: THREE.Material;
  spread?: number;
}> = ({ wrist, side, curl, dims, mat, spread = 0.12 }) => {
  const f1 = limbGeometry(dims.fr, dims.fr * 0.9, { segs: 4, rings: 1 });
  const f2 = limbGeometry(dims.fr * 0.9, dims.fr * 0.6, { segs: 4, rings: 1 });
  const fingers = [-1.5, -0.5, 0.5, 1.5];
  const c1 = -curl * 1.2;
  const c2 = -curl * 1.4;
  return (
    <group position={wrist.pos} quaternion={wrist.quat}>
      <mesh
        position={[0, -dims.palmL / 2, 0]}
        geometry={boxGeometry(dims.palmW, dims.palmL, dims.palmT)}
        material={mat}
        castShadow
      />
      {fingers.map((k, i) => {
        const x = (k * dims.palmW) / 4.2;
        const lenScale = i === 0 || i === 3 ? 0.85 : 1;
        return (
          <group
            key={k}
            position={[x, -dims.palmL, 0]}
            rotation={[c1, 0, (k * spread) / 1.5]}
          >
            <mesh
              rotation={[Math.PI, 0, 0]}
              scale={[1, dims.f1 * lenScale, 1]}
              geometry={f1}
              material={mat}
              castShadow
            />
            <group position={[0, -dims.f1 * lenScale, 0]} rotation={[c2, 0, 0]}>
              <mesh
                rotation={[Math.PI, 0, 0]}
                scale={[1, dims.f2 * lenScale, 1]}
                geometry={f2}
                material={mat}
                castShadow
              />
            </group>
          </group>
        );
      })}
      <group
        position={[(side * dims.palmW) / 2, -dims.palmL * 0.25, dims.palmT * 0.3]}
        rotation={[-0.5 - curl * 0.5, 0, side * (0.7 - curl * 0.4)]}
      >
        <mesh
          rotation={[Math.PI, 0, 0]}
          scale={[1.15, dims.thumb, 1.15]}
          geometry={f1}
          material={mat}
          castShadow
        />
      </group>
    </group>
  );
};

/** Pé (ou bota) a partir do tornozelo, apontando para +z. */
export const Foot: React.FC<{
  ankle: { pos: THREE.Vector3; quat: THREE.Quaternion };
  w: number;
  h: number;
  l: number;
  back: number;
  mat: THREE.Material;
}> = ({ ankle, w, h, l, back, mat }) => (
  <group position={ankle.pos} quaternion={ankle.quat}>
    <mesh
      position={[0, -h / 2, l / 2 - back]}
      geometry={boxGeometry(w, h, l)}
      material={mat}
      castShadow
      receiveShadow
    />
  </group>
);

import React, { useMemo } from "react";
import * as THREE from "three";
import { waveHeight, type SeaState } from "./waves";

type Props = {
  time: number;
  sea: SeaState;
  color: string;
  deepColor: string;
  /** Centro do recorte detalhado da água (acompanha a câmera). */
  center?: [number, number];
  size?: number;
  segments?: number;
  opacity?: number;
};

/**
 * Mar low-poly: plano facetado (flat shading) deslocado pela função de ondas
 * a cada quadro, com cor variando pela altura (cristas mais claras).
 * Um plano plano maior, da mesma cor, cobre o horizonte.
 */
export const Ocean: React.FC<Props> = ({
  time,
  sea,
  color,
  deepColor,
  center = [0, 0],
  size = 260,
  segments = 72,
  opacity = 1,
}) => {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, segments, segments);
    g.rotateX(-Math.PI / 2);
    const ng = g.toNonIndexed();
    g.dispose();
    const count = ng.attributes.position.count;
    ng.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    ng.userData.base = Float32Array.from(ng.attributes.position.array as Float32Array);
    return ng;
  }, [size, segments]);

  const c1 = useMemo(() => new THREE.Color(deepColor), [deepColor]);
  const c2 = useMemo(() => new THREE.Color(color), [color]);
  const foam = useMemo(() => new THREE.Color("#dfe9ec"), []);

  useMemo(() => {
    const pos = geom.attributes.position.array as Float32Array;
    const col = geom.attributes.color.array as Float32Array;
    const base = geom.userData.base as Float32Array;
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.length; i += 3) {
      const x = base[i] + center[0];
      const z = base[i + 2] + center[1];
      pos[i] = x;
      pos[i + 2] = z;
      pos[i + 1] = waveHeight(x, z, time, sea);
    }
    // cor por triângulo (altura média) para reforçar o visual facetado
    for (let i = 0; i < pos.length; i += 9) {
      const h = (pos[i + 1] + pos[i + 4] + pos[i + 7]) / 3;
      const k = Math.min(1, Math.max(0, (h / Math.max(0.05, sea.amp) + 1) / 2));
      tmp.copy(c1).lerp(c2, k);
      if (k > 0.86) tmp.lerp(foam, (k - 0.86) * 2.2);
      for (let v = 0; v < 3; v++) {
        col[i + v * 3] = tmp.r;
        col[i + v * 3 + 1] = tmp.g;
        col[i + v * 3 + 2] = tmp.b;
      }
    }
    geom.attributes.position.needsUpdate = true;
    geom.attributes.color.needsUpdate = true;
    geom.computeVertexNormals();
  }, [geom, time, sea, center, c1, c2, foam]);

  return (
    <group>
      <mesh geometry={geom} receiveShadow>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={0.55}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center[0], -sea.amp * 0.3, center[1]]}>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color={deepColor} roughness={0.5} />
      </mesh>
    </group>
  );
};

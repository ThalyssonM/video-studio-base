import React, { useMemo } from "react";
import * as THREE from "three";
import { MATERIALS } from "../config";
import { buildHull } from "./hull";

/** Bote a remo low-poly (proa em +X). Remos opcionais com fase de remada. */
type Props = {
  color?: string;
  interior?: string;
  /** fase da remada (frames) ou undefined para remos recolhidos/sem remos */
  rowPhase?: number;
  rowSpeed?: number;
  oars?: boolean;
  children?: React.ReactNode;
};

export const ROWBOAT = { length: 4.6, beam: 1.7, seatY: 0.42 } as const;

export const Rowboat: React.FC<Props> = ({
  color = "#d9d2bf",
  interior = MATERIALS.wood,
  rowPhase,
  rowSpeed = 0.16,
  oars = false,
  children,
}) => {
  const data = useMemo(
    () =>
      buildHull({
        length: ROWBOAT.length,
        beam: ROWBOAT.beam,
        sheer: 0.65,
        sheerBow: 0.25,
        sheerStern: 0.12,
        keel: -0.35,
        transom: 0.55,
        stations: 8,
        colorTop: color,
        colorBottom: "#5a3a2a",
        colorStripe: MATERIALS.woodDark,
        waterline: -0.05,
      }),
    [color],
  );
  const ph = rowPhase === undefined ? 0 : rowPhase * rowSpeed;
  const sweep = Math.sin(ph) * 0.55;
  const lift = Math.cos(ph) * 0.18;
  return (
    <group>
      <mesh geometry={data.hull} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={data.deck} position={[0, -0.32, 0]} receiveShadow>
        <meshStandardMaterial color={interior} flatShading roughness={0.9} />
      </mesh>
      {[-1.1, 0.1, 1.2].map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, ROWBOAT.seatY, 0]}>
          <boxGeometry args={[0.32, 0.06, data.halfBeamAt(x) * 1.9]} />
          <meshStandardMaterial color={MATERIALS.woodDark} flatShading />
        </mesh>
      ))}
      {oars
        ? [1, -1].map((s) => (
            <group key={s} position={[0.1, 0.62, s * 0.78]} rotation={[s * (0.25 + lift), sweep, 0]}>
              <mesh position={[0, 0, s * 1.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.03, 2.8, 5]} />
                <meshStandardMaterial color={MATERIALS.wood} flatShading />
              </mesh>
              <mesh position={[0, 0, s * 2.45]} castShadow>
                <boxGeometry args={[0.04, 0.22, 0.6]} />
                <meshStandardMaterial color={MATERIALS.wood} flatShading />
              </mesh>
            </group>
          ))
        : null}
      {children}
    </group>
  );
};

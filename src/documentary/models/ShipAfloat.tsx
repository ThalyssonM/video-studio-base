import React from "react";
import type { Vec3 } from "../lib/anim";
import { floatMotion, type SeaState } from "../world/waves";

/** Posiciona um casco na água com arfagem e balanço coerentes com as ondas. */
export const Afloat: React.FC<{
  position: Vec3;
  heading?: number;
  time: number;
  sea: SeaState;
  length?: number;
  beam?: number;
  sink?: number;
  /** rotações extras (encalhe, adernar) */
  extraRoll?: number;
  extraPitch?: number;
  damp?: number;
  children: React.ReactNode;
}> = ({
  position,
  heading = 0,
  time,
  sea,
  length = 28,
  beam = 7.8,
  sink = 0.5,
  extraRoll = 0,
  extraPitch = 0,
  damp = 1,
  children,
}) => {
  const m = floatMotion(position[0], position[2], time, sea, length, beam);
  return (
    <group position={[position[0], position[1] + m.y * damp - sink, position[2]]} rotation={[0, heading, 0]}>
      <group rotation={[m.roll * damp + extraRoll, 0, m.pitch * damp + extraPitch]}>{children}</group>
    </group>
  );
};

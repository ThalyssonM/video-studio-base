import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/theme";
import { roughen, seeded, type Vec3 } from "./util";

const C = HORROR.colors;

/**
 * SCP-939: predador quadrúpede reptiliano, vermelho, cego (sem olhos),
 * cabeça grande com dentes longos, garras e cauda comprida. Original low-poly.
 * O mesmo modelo é usado em todos os planos.
 */
export type CreaturePose = {
  /** Fase da passada em ciclos; avança com a velocidade. */
  gait: number;
  /** Amplitude da passada (0 parado, 1 corrida). */
  stride: number;
  /** Abertura da mandíbula 0..1. */
  jaw: number;
  headYaw: number;
  headPitch: number; // + abaixa
  /** Inclinação lateral da cabeça (escutando). */
  headTilt: number;
  neckRaise: number; // + ergue o pescoço
  /** Agachamento de espreita 0..1. */
  crouch: number;
  /** Ondulação da cauda (tempo em s). */
  t: number;
  /** Respiração (expande o peito). */
  breath: number;
};

export const CREATURE_REST: CreaturePose = {
  gait: 0,
  stride: 0,
  jaw: 0.05,
  headYaw: 0,
  headPitch: 0,
  headTilt: 0,
  neckRaise: 0,
  crouch: 0.3,
  t: 0,
  breath: 0,
};

type Props = {
  pose: CreaturePose;
  position?: Vec3;
  rotationY?: number;
  scale?: number;
  /** Silhueta: escurece o material (planos de suspense). */
  shadowed?: number;
};

const useCreatureAssets = (shadowed: number) =>
  useMemo(() => {
    const dark = 1 - shadowed * 0.85;
    const tone = (hex: string) => new THREE.Color(hex).multiplyScalar(dark);
    const skin = new THREE.MeshStandardMaterial({
      color: tone(C.creatureSkin),
      roughness: 0.55,
      metalness: 0.1,
      flatShading: true,
      emissive: new THREE.Color(C.creatureSkinDark),
      emissiveIntensity: 0.12 * dark,
    });
    const skinDark = new THREE.MeshStandardMaterial({
      color: tone(C.creatureSkinDark),
      roughness: 0.6,
      flatShading: true,
    });
    const mouth = new THREE.MeshStandardMaterial({
      color: C.creatureMouth,
      roughness: 0.4,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const teeth = new THREE.MeshStandardMaterial({
      color: tone(C.teeth),
      roughness: 0.35,
      flatShading: true,
    });
    const claws = new THREE.MeshStandardMaterial({
      color: C.claws,
      roughness: 0.3,
      metalness: 0.3,
      flatShading: true,
    });
    const geo = {
      chest: roughen(new THREE.IcosahedronGeometry(1, 1), 0.18, 1),
      belly: roughen(new THREE.IcosahedronGeometry(1, 1), 0.16, 2),
      hips: roughen(new THREE.IcosahedronGeometry(1, 1), 0.16, 3),
      neck: roughen(new THREE.IcosahedronGeometry(1, 1), 0.12, 4),
      skull: roughen(new THREE.CylinderGeometry(0.06, 0.24, 0.8, 7, 2), 0.04, 5),
      cranium: roughen(new THREE.IcosahedronGeometry(1, 1), 0.12, 6),
      jaw: roughen(new THREE.CylinderGeometry(0.04, 0.17, 0.72, 6, 1), 0.03, 7),
      limb: roughen(new THREE.CylinderGeometry(0.09, 0.06, 1, 6, 2), 0.05, 8),
      thigh: roughen(new THREE.IcosahedronGeometry(1, 1), 0.15, 9),
      spine: new THREE.ConeGeometry(0.05, 0.16, 4),
    };
    return { skin, skinDark, mouth, teeth, claws, geo };
  }, [shadowed]);

type Assets = ReturnType<typeof useCreatureAssets>;

const Teeth: React.FC<{ a: Assets; count: number; length: number; dir: 1 | -1; spread: number; z0: number; z1: number }> = ({
  a,
  count,
  length,
  dir,
  spread,
  z0,
  z1,
}) => {
  const rnd = seeded(count * 7 + (dir > 0 ? 1 : 2));
  const items: React.ReactNode[] = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const z = z0 + (z1 - z0) * t;
      const w = spread * (0.35 + 0.65 * (1 - t));
      const l = length * (0.6 + rnd() * 0.6) * (i % 3 === 0 ? 1.4 : 1);
      items.push(
        <mesh
          key={`${side}-${i}`}
          material={a.teeth}
          position={[side * w, (-dir * l) / 2, z]}
          rotation={[dir > 0 ? Math.PI : 0, 0, side * 0.12 * dir]}
        >
          <coneGeometry args={[0.018, l, 4]} />
        </mesh>,
      );
    }
  }
  return <>{items}</>;
};

const Claws: React.FC<{ a: Assets }> = ({ a }) => (
  <>
    {[-1, 0, 1].map((i) => (
      <mesh
        key={i}
        material={a.claws}
        position={[i * 0.06, -0.03, 0.14]}
        rotation={[Math.PI / 2 + 0.35, i * 0.15, 0]}
      >
        <coneGeometry args={[0.022, 0.22, 4]} />
      </mesh>
    ))}
  </>
);

/** Perna: ombro (z abre para o lado), cotovelo e pé com garras. */
const Leg: React.FC<{
  a: Assets;
  side: 1 | -1;
  front: boolean;
  phase: number;
  stride: number;
  crouch: number;
}> = ({ a, side, front, phase, stride, crouch }) => {
  const p = phase * Math.PI * 2;
  const swing = Math.sin(p) * 0.55 * stride;
  const lift = Math.max(0, Math.cos(p)) * 0.9 * stride;
  const sprawl = side * (0.55 + crouch * 0.25);
  const upperLen = front ? 0.62 : 0.68;
  const lowerLen = front ? 0.62 : 0.66;
  // Joelho/cotovelo dobrado para fora (postura reptiliana)
  const knee = front ? -1.3 - lift - crouch * 0.4 : 1.3 + lift + crouch * 0.4;
  return (
    <group rotation={[swing + (front ? 0.2 : -0.25), 0, sprawl]}>
      <mesh material={a.skin} geometry={a.geo.thigh} scale={[0.17, 0.22, 0.2]} position={[0, -0.05, 0]} />
      <mesh material={a.skin} geometry={a.geo.limb} position={[0, -upperLen / 2, 0]} scale={[1.4, upperLen, 1.4]} />
      <group position={[0, -upperLen, 0]} rotation={[knee * 0.55, 0, -sprawl * 0.95]}>
        <mesh material={a.skinDark} geometry={a.geo.limb} position={[0, -lowerLen / 2, 0]} scale={[1.05, lowerLen, 1.05]} />
        <group position={[0, -lowerLen, 0]} rotation={[-(swing + knee * 0.55) * 0.6, 0, 0]}>
          <mesh material={a.skinDark} position={[0, -0.02, 0.05]} scale={[0.1, 0.05, 0.14]}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
          <Claws a={a} />
        </group>
      </group>
    </group>
  );
};

export const Creature: React.FC<Props> = ({ pose, position = [0, 0, 0], rotationY = 0, scale = 1, shadowed = 0 }) => {
  const a = useCreatureAssets(shadowed);
  const { gait, stride, jaw, headYaw, headPitch, headTilt, neckRaise, crouch, t, breath } = pose;
  const bodyY = 0.95 - crouch * 0.35 + Math.abs(Math.sin(gait * Math.PI * 2)) * 0.06 * stride;
  const spineWave = Math.sin(gait * Math.PI * 2) * 0.12 * stride;
  const chestScale = 1 + breath * 0.05;

  const tail: React.ReactNode = useMemo(() => {
    const segs = 11;
    let node: React.ReactNode = null;
    for (let i = segs - 1; i >= 0; i--) {
      const r = 0.22 * (1 - i / segs) + 0.02;
      const len = 0.32;
      const sway = Math.sin(t * 2.2 - i * 0.55) * (0.1 + 0.06 * stride) + spineWave * 0.5;
      node = (
        <group rotation={[i === 0 ? -0.32 : 0.035 + Math.sin(t * 1.3 - i * 0.4) * 0.03, sway, 0]}>
          <mesh material={a.skin} position={[0, 0, -len / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r * 0.85, r, len + 0.04, 6]} />
          </mesh>
          {i % 2 === 0 ? (
            <mesh material={a.skinDark} geometry={a.geo.spine} position={[0, r * 0.9, -len / 2]} />
          ) : null}
          <group position={[0, 0, -len]}>{node}</group>
        </group>
      );
    }
    return node;
  }, [a, t, stride, spineWave]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, bodyY, 0]} rotation={[0, spineWave * 0.5, 0]}>
        {/* quadris */}
        <group position={[0, 0.05, -0.75]}>
          <mesh material={a.skin} geometry={a.geo.hips} scale={[0.42, 0.36, 0.5]} />
          {/* pernas traseiras */}
          <group position={[0.3, -0.05, 0]}>
            <Leg a={a} side={1} front={false} phase={gait + 0.5} stride={stride} crouch={crouch} />
          </group>
          <group position={[-0.3, -0.05, 0]}>
            <Leg a={a} side={-1} front={false} phase={gait} stride={stride} crouch={crouch} />
          </group>
          {/* cauda */}
          <group position={[0, 0.05, -0.4]}>{tail}</group>
        </group>
        {/* ventre */}
        <mesh material={a.skin} geometry={a.geo.belly} position={[0, 0.02, -0.15]} scale={[0.42, 0.37, 0.6]} />
        {/* espinhos dorsais */}
        {[-0.8, -0.5, -0.2, 0.1, 0.4].map((z, i) => (
          <mesh key={z} material={a.skinDark} geometry={a.geo.spine} position={[0, 0.38 - Math.abs(z) * 0.06, z]} rotation={[-0.4, 0, 0]} scale={1 + (i % 2) * 0.4} />
        ))}
        {/* peito */}
        <group position={[0, 0.06, 0.45]} rotation={[0, -spineWave * 0.6, 0]} scale={[chestScale, chestScale, 1]}>
          <mesh material={a.skin} geometry={a.geo.chest} scale={[0.5, 0.44, 0.55]} />
          {/* costelas aparentes */}
          {[-1, 1].map((s) =>
            [0, 1, 2].map((k) => (
              <mesh key={`${s}${k}`} material={a.skinDark} position={[s * 0.4, -0.05 - k * 0.04, -0.12 + k * 0.16]} rotation={[0, 0, s * 0.3]}>
                <boxGeometry args={[0.03, 0.3, 0.04]} />
              </mesh>
            )),
          )}
          {/* pernas dianteiras */}
          <group position={[0.36, -0.08, 0.12]}>
            <Leg a={a} side={1} front phase={gait} stride={stride} crouch={crouch} />
          </group>
          <group position={[-0.36, -0.08, 0.12]}>
            <Leg a={a} side={-1} front phase={gait + 0.5} stride={stride} crouch={crouch} />
          </group>
          {/* pescoço */}
          <group position={[0, 0.12, 0.42]} rotation={[-0.25 - neckRaise * 0.6 + crouch * 0.25, headYaw * 0.4, 0]}>
            <mesh material={a.skin} geometry={a.geo.neck} position={[0, 0, 0.22]} scale={[0.27, 0.26, 0.38]} />
            <group position={[0, 0.02, 0.5]} rotation={[headPitch + 0.15 + neckRaise * 0.4, headYaw * 0.6, headTilt]}>
              {/* crânio: liso, sem olhos */}
              <mesh material={a.skin} geometry={a.geo.cranium} position={[0, 0.08, 0.05]} scale={[0.26, 0.2, 0.3]} />
              {/* sulcos cegos onde estariam os olhos */}
              {[-1, 1].map((s) => (
                <mesh key={s} material={a.skinDark} position={[s * 0.19, 0.12, 0.2]} rotation={[0, s * 0.5, s * 0.3]} scale={[0.05, 0.03, 0.12]}>
                  <icosahedronGeometry args={[1, 0]} />
                </mesh>
              ))}
              {/* cristas ósseas */}
              {[0, 1, 2].map((k) => (
                <mesh key={k} material={a.skinDark} geometry={a.geo.spine} position={[0, 0.27 - k * 0.02, -0.05 + k * 0.15]} rotation={[-0.6, 0, 0]} scale={0.8} />
              ))}
              {/* maxila (focinho longo) */}
              <group position={[0, 0.02, 0.18]}>
                <mesh material={a.skin} geometry={a.geo.skull} position={[0, 0, 0.36]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 0.62]} />
                <mesh material={a.mouth} position={[0, -0.07, 0.34]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1, 0.2]}>
                  <cylinderGeometry args={[0.05, 0.2, 0.74, 6]} />
                </mesh>
                <group position={[0, -0.08, 0]}>
                  <Teeth a={a} count={8} length={0.1} dir={1} spread={0.15} z0={0.05} z1={0.68} />
                </group>
              </group>
              {/* mandíbula */}
              <group position={[0, -0.06, 0.12]} rotation={[0.08 + jaw * 0.85, 0, 0]}>
                <mesh material={a.skinDark} geometry={a.geo.jaw} position={[0, -0.05, 0.36]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.45]} />
                <mesh material={a.mouth} position={[0, -0.01, 0.34]} rotation={[Math.PI / 2, 0, 0]} scale={[0.85, 1, 0.12]}>
                  <cylinderGeometry args={[0.035, 0.15, 0.7, 6]} />
                </mesh>
                <group position={[0, 0.0, 0.02]}>
                  <Teeth a={a} count={7} length={0.09} dir={-1} spread={0.12} z0={0.06} z1={0.62} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

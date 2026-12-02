import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { cylGeometry, icoGeometry, limbGeometry, sculptedSphere } from "../lib/geometry";
import { ghostMat, stdMat } from "../lib/materials";
import { paleSkinTexture } from "../lib/textures";
import { solve, type Build, type Pose } from "../rig/skeleton";
import { Ball, Foot, Hand, Seg, type HandDims } from "./parts";

/**
 * SCP-096 — "O Cara Tímido".
 * Fiel à descrição clássica: humanoide de ~2,6 m, sem pigmentação e sem pelos,
 * pouquíssima massa muscular (aspecto desnutrido), braços de ~1,5 m
 * grosseiramente desproporcionais, olhos sem pigmentação e mandíbula capaz de
 * abrir a ~4x o normal. O lowpoly muda só a técnica, não a anatomia.
 */

export const BUILD_096: Build = {
  hipHalf: 0.1,
  hipDrop: 0.04,
  spineLen: 0.32,
  chestLen: 0.38,
  shoulderHalf: 0.2,
  shoulderDrop: 0.05,
  neckLen: 0.17,
  upperArm: 0.68,
  foreArm: 0.62,
  thigh: 0.7,
  shin: 0.66,
};

const HAND_096: HandDims = {
  palmW: 0.072,
  palmL: 0.095,
  palmT: 0.024,
  f1: 0.085,
  f2: 0.075,
  fr: 0.0085,
  thumb: 0.075,
};

const C = HORROR.colors;

// Escultura da cabeça (esfera unitária → crânio alongado e esquelético).
const SKULL = { cx: 0, cy: 0.175, cz: 0.0, sx: 0.098, sy: 0.19, sz: 0.112 };
const sculptHead = (v: THREE.Vector3) => {
  // maçãs do rosto fundas, malares salientes e têmporas cavadas
  if (v.z > 0.2 && v.y < 0.0 && v.y > -0.6 && Math.abs(v.x) > 0.3) {
    v.x *= 0.82;
    v.z *= 0.88;
  }
  if (v.z > 0.3 && v.y >= 0.0 && v.y < 0.18 && Math.abs(v.x) > 0.45) v.x *= 1.07;
  if (v.y > 0.25 && v.y < 0.6 && Math.abs(v.x) > 0.6) v.x *= 0.92;
  // arco das sobrancelhas
  if (v.z > 0.55 && v.y > 0.12 && v.y < 0.38) v.z *= 1.05;
  // órbitas profundas
  for (const ex of [-0.42, 0.42]) {
    const d = Math.hypot(v.x - ex, v.y - 0.06, v.z - 0.9);
    if (d < 0.34) v.multiplyScalar(1 - 0.26 * (1 - d / 0.34));
  }
  // nuca alongada para trás e topo levemente achatado
  if (v.z < -0.2 && v.y > 0) v.z *= 1.08;
  if (v.y > 0.8) v.y *= 0.97;
  // queixo longo
  if (v.y < -0.55) v.y *= 1.12;
  v.set(v.x * SKULL.sx + SKULL.cx, v.y * SKULL.sy + SKULL.cy, v.z * SKULL.sz + SKULL.cz);
};

const MOUTH_THETA = 0.64 * Math.PI;
const rimY = SKULL.cy + Math.cos(MOUTH_THETA) * SKULL.sy;
const HINGE: [number, number, number] = [0, rimY + 0.012, -0.045];

/** Fileira de dentes irregulares (tamanhos e inclinações variados). */
const Teeth: React.FC<{ y: number; dir: 1 | -1; mat: THREE.Material; rx: number; rz: number }> = ({ y, dir, mat, rx, rz }) => {
  const g = useMemo(() => new THREE.ConeGeometry(0.0075, 0.024, 4), []);
  const n = 11;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = -1.25 + (2.5 * i) / (n - 1);
        return (
          <mesh
            key={i}
            geometry={g}
            material={mat}
            position={[Math.sin(a) * rx * 0.8, y, Math.cos(a) * rz * 0.8]}
            rotation={[dir === 1 ? 0 : Math.PI, 0, (((i * 29) % 5) - 2) * 0.08]}
            scale={[0.8 + ((i * 53) % 4) * 0.15, 0.55 + ((i * 37) % 7) * 0.14, 1]}
          />
        );
      })}
    </>
  );
};

export const Head096: React.FC<{ jaw: number; skin: THREE.Material; ghost?: boolean }> = ({ jaw, skin, ghost }) => {
  const cranium = sculptedSphere("096-cranium-v2", 1, 12, 10, sculptHead, 0, MOUTH_THETA);
  const jawGeo = useMemo(() => {
    const g = sculptedSphere("096-jaw-v2", 1, 12, 4, sculptHead, MOUTH_THETA, Math.PI - MOUTH_THETA).clone();
    g.translate(-HINGE[0], -HINGE[1], -HINGE[2]);
    return g;
  }, []);
  const rimRx = Math.sin(MOUTH_THETA) * SKULL.sx;
  const rimRz = Math.sin(MOUTH_THETA) * SKULL.sz;
  const mouth = stdMat(C.mouth096, { roughness: 0.6, side: THREE.DoubleSide });
  const gum = stdMat(C.gum096, { roughness: 0.5, side: THREE.DoubleSide });
  const teeth = stdMat(C.teeth096, { roughness: 0.5 });
  const socket = stdMat(C.socket096, { roughness: 0.9 });
  const eye = stdMat(C.eye096, { roughness: 0.25, emissive: C.eye096, emissiveIntensity: 0.06 });
  const open = Math.max(0, jaw);
  const disc = useMemo(() => new THREE.CircleGeometry(1, 12), []);
  return (
    <group>
      <mesh geometry={cranium} material={skin} castShadow receiveShadow />
      {ghost ? null : (
        <>
          {/* palato e garganta (só aparecem com a boca aberta) */}
          {open > 0.02 ? (
            <mesh geometry={disc} material={gum} position={[0, rimY + 0.002, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[rimRx * 0.9, rimRz * 0.9, 1]} />
          ) : null}
          <mesh geometry={icoGeometry(1, 1)} material={mouth} position={[0, rimY - 0.01, -0.01]} scale={[0.07, 0.09, 0.08]} />
          {open > 0.02 ? <Teeth y={rimY - 0.008} dir={-1} mat={teeth} rx={rimRx} rz={rimRz} /> : null}
          {/* órbitas fundas e olhos sem pigmentação (levemente desalinhados) */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh geometry={icoGeometry(1, 1)} material={socket} position={[s * 0.04, 0.188, 0.078]} scale={[0.02, 0.015, 0.008]} />
              <mesh
                geometry={icoGeometry(1, 1)}
                material={eye}
                position={[s * 0.042, s > 0 ? 0.185 : 0.187, 0.083]}
                scale={[0.0095, 0.008, 0.007]}
              />
              {/* orelhas pequenas */}
              <mesh geometry={icoGeometry(1, 0)} material={skin} position={[s * 0.097, 0.17, -0.005]} scale={[0.012, 0.03, 0.022]} />
            </group>
          ))}
          {/* nariz estreito */}
          <mesh geometry={cylGeometry(0, 0.014, 0.05, 3)} material={skin} position={[0, 0.148, 0.112]} rotation={[0.35, 0, 0]} />
        </>
      )}
      {/* mandíbula articulada: abre e se estica muito além do humano */}
      <group position={HINGE} rotation={[open * 1.05, 0, 0]} scale={[1 + open * 0.08, 1 + open * 1.1, 1 + open * 0.25]}>
        <mesh geometry={jawGeo} material={skin} castShadow />
        {ghost || open <= 0.02 ? null : (
          <>
            <mesh
              geometry={disc}
              material={mouth}
              position={[-HINGE[0], rimY - HINGE[1] - 0.004, -HINGE[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[rimRx * 0.95, rimRz * 0.95, 1]}
            />
            <group position={[-HINGE[0], -HINGE[1], -HINGE[2]]}>
              <Teeth y={rimY + 0.006} dir={1} mat={teeth} rx={rimRx} rz={rimRz} />
            </group>
          </>
        )}
      </group>
    </group>
  );
};

/** Caixa torácica com costelas aparentes (geometria facetada). */
const ribcage = () =>
  limbGeometry(0.118, 0.172, { segs: 8, rings: 14, flat: 0.64, bulge: 0.06, bulgeAt: 0.6, ribs: 5, ribDepth: 0.03 });

export const Scp096: React.FC<{
  pose: Pose;
  /** Rastro translúcido (motion blur de objeto). */
  ghostOpacity?: number;
}> = ({ pose, ghostOpacity }) => {
  const sk = useMemo(() => solve(pose, BUILD_096), [pose]);
  const ghost = ghostOpacity !== undefined;
  const skin = ghost
    ? ghostMat(C.skin096, ghostOpacity)
    : stdMat("#ffffff", { map: paleSkinTexture(), roughness: 0.72 });
  const yaw = sk.bodyYaw;
  const g = {
    abdomen: limbGeometry(0.09, 0.098, { segs: 7, rings: 3, flat: 0.58, bulge: -0.12, bulgeAt: 0.5 }),
    chest: ribcage(),
    clav: limbGeometry(0.022, 0.026, { segs: 5, rings: 1 }),
    upper: limbGeometry(0.05, 0.036, { segs: 7, rings: 4, bulge: 0.14, bulgeAt: 0.22, flat: 0.85 }),
    fore: limbGeometry(0.04, 0.026, { segs: 7, rings: 3, bulge: 0.14, bulgeAt: 0.18, flat: 0.8 }),
    neck: limbGeometry(0.05, 0.04, { segs: 7, rings: 2, bulge: -0.08 }),
    thigh: limbGeometry(0.075, 0.046, { segs: 7, rings: 4, bulge: 0.1, bulgeAt: 0.3 }),
    shin: limbGeometry(0.05, 0.03, { segs: 7, rings: 4, bulge: 0.14, bulgeAt: 0.22, bulgeZ: 0.1 }),
    pelvis: sculptedSphere("096-pelvis", 1, 7, 5, (v) => v.set(v.x * 0.125, v.y * 0.09, v.z * 0.08)),
  };
  return (
    <group>
      <mesh position={sk.pelvis.pos} quaternion={sk.pelvis.quat} geometry={g.pelvis} material={skin} castShadow />
      <group position={sk.pelvis.pos} quaternion={sk.pelvis.quat}>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={icoGeometry(0.04, 0)} material={skin} position={[s * 0.1, 0.05, 0.03]} castShadow />
        ))}
      </group>
      <Seg a={sk.pelvis.pos} b={sk.spineTop.pos} base={sk.spineTop.quat} geo={g.abdomen} mat={skin} />
      <Seg a={sk.spineTop.pos} b={sk.chestTop.pos} base={sk.chestTop.quat} geo={g.chest} mat={skin} />
      <Seg a={sk.chestTop.pos} b={sk.head.pos} base={sk.neckQuat} geo={g.neck} mat={skin} />
      <Seg a={sk.chestTop.pos} b={sk.shoulderL} base={sk.chestTop.quat} geo={g.clav} mat={skin} />
      <Seg a={sk.chestTop.pos} b={sk.shoulderR} base={sk.chestTop.quat} geo={g.clav} mat={skin} />
      <group position={sk.head.pos} quaternion={sk.head.quat}>
        <Head096 jaw={sk.jaw} skin={skin} ghost={ghost} />
      </group>
      {([1, -1] as const).map((s) => {
        const L = s === 1;
        const sh = L ? sk.shoulderL : sk.shoulderR;
        const el = L ? sk.elbowL : sk.elbowR;
        const wr = L ? sk.wristL : sk.wristR;
        const hp = L ? sk.hipL : sk.hipR;
        const kn = L ? sk.kneeL : sk.kneeR;
        const an = L ? sk.ankleL : sk.ankleR;
        return (
          <group key={s}>
            <Ball at={sh} r={0.052} mat={skin} />
            <Seg a={sh} b={el} base={yaw} geo={g.upper} mat={skin} />
            <Ball at={el} r={0.04} mat={skin} />
            <Seg a={el} b={wr.pos} base={yaw} geo={g.fore} mat={skin} />
            <Hand wrist={wr} side={s} curl={sk.curl} dims={HAND_096} mat={skin} />
            <Seg a={hp} b={kn} base={yaw} geo={g.thigh} mat={skin} />
            <Ball at={kn} r={0.055} mat={skin} scale={[1, 1.1, 1.2]} />
            <Seg a={kn} b={an.pos} base={yaw} geo={g.shin} mat={skin} />
            <Foot ankle={an} w={0.065} h={0.045} l={0.25} back={0.05} mat={skin} />
          </group>
        );
      })}
    </group>
  );
};

import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { boxGeometry, cylGeometry, icoGeometry, limbGeometry, sculptedSphere } from "../lib/geometry";
import { stdMat } from "../lib/materials";
import { fabricTexture } from "../lib/textures";
import { solve, type Build, type Pose } from "../rig/skeleton";
import { Ball, Foot, Hand, Seg, type HandDims } from "./parts";

/**
 * Humanos lowpoly com proporções naturais: o sobrevivente (técnico da
 * Fundação) e os guardas. O medo é expresso pelo corpo: respiração, tremor,
 * olhar e postura — sem expressões cartunescas.
 */

export const BUILD_HUMAN: Build = {
  hipHalf: 0.095,
  hipDrop: 0.05,
  spineLen: 0.22,
  chestLen: 0.29,
  shoulderHalf: 0.19,
  shoulderDrop: 0.05,
  neckLen: 0.06,
  upperArm: 0.3,
  foreArm: 0.27,
  thigh: 0.45,
  shin: 0.44,
};

const HAND_HUMAN: HandDims = {
  palmW: 0.075,
  palmL: 0.085,
  palmT: 0.03,
  f1: 0.045,
  f2: 0.035,
  fr: 0.009,
  thumb: 0.05,
};

const C = HORROR.colors;

const HEAD = { cy: 0.12, sx: 0.085, sy: 0.115, sz: 0.104 };
const sculptHumanHead = (v: THREE.Vector3) => {
  // mandíbula e queixo
  if (v.y < -0.25) {
    const k = Math.min(1, (-v.y - 0.25) / 0.75);
    v.x *= 1 - 0.32 * k;
    if (v.z > 0) v.z *= 1 + 0.06 * k;
  }
  // órbitas suaves e maçãs
  for (const ex of [-0.38, 0.38]) {
    const d = Math.hypot(v.x - ex, v.y - 0.12, v.z - 0.9);
    if (d < 0.28) v.multiplyScalar(1 - 0.07 * (1 - d / 0.28));
  }
  if (v.z > 0.6 && v.y > 0.18 && v.y < 0.4) v.z *= 1.04;
  // nuca
  if (v.z < -0.3 && v.y > -0.2) v.z *= 1.05;
  v.set(v.x * HEAD.sx, v.y * HEAD.sy + HEAD.cy, v.z * HEAD.sz + 0.008);
};

export type Face = {
  /** Abertura dos olhos (1 normal, 1.4 arregalados). */
  eyes: number;
  /** Direção do olhar (-1..1, -1..1). */
  look: [number, number];
  /** Sobrancelhas: 0 neutro, 1 medo (internas erguidas). */
  brows: number;
  /** Boca entreaberta (respiração ofegante). */
  mouth: number;
};

export const NEUTRAL_FACE: Face = { eyes: 1, look: [0, 0], brows: 0, mouth: 0 };

export const HumanHead: React.FC<{ face: Face; helmet?: boolean; skin: THREE.Material }> = ({ face, helmet, skin }) => {
  const head = sculptedSphere("human-head", 1, 14, 12, sculptHumanHead);
  const hair = sculptedSphere(
    "human-hair",
    1,
    14,
    6,
    (v) => {
      // linha do cabelo mais alta na testa
      if (v.z > 0.2 && v.y < 0.55) v.y = 0.55 - (0.55 - v.y) * 0.25;
      v.set(v.x * HEAD.sx * 1.07, v.y * HEAD.sy * 1.04 + HEAD.cy + 0.006, v.z * HEAD.sz * 1.06 - 0.004);
    },
    0,
    Math.PI * 0.5,
  );
  const helmetGeo = sculptedSphere(
    "helmet",
    1,
    12,
    6,
    (v) => v.set(v.x * 0.105, v.y * 0.13 + HEAD.cy + 0.01, v.z * 0.12 - 0.005),
    0,
    Math.PI * 0.55,
  );
  const hairMat = stdMat(C.hair, { roughness: 0.95 });
  const white = stdMat(C.eyeWhite, { roughness: 0.3 });
  const iris = stdMat(C.iris, { roughness: 0.2 });
  const brow = stdMat(C.hair, { roughness: 0.9 });
  const lip = stdMat(C.skinHumanDark, { roughness: 0.8 });
  const dark = stdMat(C.matteBlack, { roughness: 0.6 });
  const eyeY = HEAD.cy + 0.01;
  const eyeZ = 0.084;
  return (
    <group>
      <mesh geometry={head} material={skin} castShadow receiveShadow />
      {helmet ? (
        <>
          <mesh geometry={helmetGeo} material={stdMat(C.helmet, { roughness: 0.55, metalness: 0.2 })} castShadow />
          <mesh geometry={boxGeometry(0.15, 0.035, 0.03)} material={dark} position={[0, eyeY + 0.002, eyeZ + 0.015]} />
        </>
      ) : (
        <mesh geometry={hair} material={hairMat} castShadow />
      )}
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * 0.031, eyeY, eyeZ]} scale={[1, face.eyes, 1]}>
            <mesh geometry={icoGeometry(0.0115, 1)} material={white} scale={[1, 0.75, 0.6]} />
            <mesh geometry={icoGeometry(0.0068, 1)} material={iris} position={[face.look[0] * 0.004, face.look[1] * 0.003, 0.0055]} />
          </group>
          <mesh
            geometry={boxGeometry(0.03, 0.006, 0.008)}
            material={brow}
            position={[s * 0.032, eyeY + 0.022 + face.brows * 0.006, eyeZ + 0.008]}
            rotation={[0, 0, -s * (0.08 - face.brows * 0.32)]}
          />
          <mesh geometry={icoGeometry(1, 0)} material={skin} position={[s * 0.08, HEAD.cy - 0.005, -0.002]} scale={[0.012, 0.028, 0.018]} />
        </group>
      ))}
      <mesh geometry={cylGeometry(0, 0.016, 0.042, 3)} material={skin} position={[0, HEAD.cy - 0.012, 0.096]} rotation={[0.45, 0, 0]} />
      <mesh geometry={boxGeometry(0.036, 0.006 + face.mouth * 0.012, 0.01)} material={face.mouth > 0.2 ? dark : lip} position={[0, HEAD.cy - 0.052, 0.083]} />
    </group>
  );
};

export type HumanLook = {
  uniform: string;
  uniformDark: string;
  helmet?: boolean;
  vest?: boolean;
  /** Manchas escuras de sangue (no epílogo). */
  blood?: number;
};

export const SURVIVOR_LOOK: HumanLook = { uniform: C.uniform, uniformDark: C.uniformDark };
export const GUARD_LOOK: HumanLook = { uniform: C.guardUniform, uniformDark: C.uniformDark, helmet: true, vest: true };

export const Human: React.FC<{
  pose: Pose;
  face?: Face;
  look?: HumanLook;
  /** Item na mão direita. */
  prop?: "rifle" | "radio" | "flashlight" | null;
}> = ({ pose, face = NEUTRAL_FACE, look = SURVIVOR_LOOK, prop = null }) => {
  const sk = useMemo(() => solve(pose, BUILD_HUMAN), [pose]);
  const skin = stdMat(C.skinHuman, { roughness: 0.75 });
  const cloth = stdMat("#ffffff", { map: fabricTexture(look.uniform, 3), roughness: 0.95 });
  const clothDark = stdMat("#ffffff", { map: fabricTexture(look.uniformDark, 5), roughness: 0.95 });
  const bloodMat = stdMat(C.blood, { roughness: 0.4 });
  const boots = stdMat(C.boots, { roughness: 0.7 });
  const yaw = sk.bodyYaw;
  const g = {
    pelvis: sculptedSphere("h-pelvis", 1, 8, 5, (v) => v.set(v.x * 0.165, v.y * 0.11, v.z * 0.11)),
    abdomen: limbGeometry(0.15, 0.158, { segs: 7, rings: 1, flat: 0.68 }),
    chest: limbGeometry(0.16, 0.195, { segs: 7, rings: 2, flat: 0.6, bulge: 0.05, bulgeAt: 0.6 }),
    neck: limbGeometry(0.062, 0.056, { segs: 7, rings: 1 }),
    upper: limbGeometry(0.058, 0.047, { segs: 6, rings: 2, bulge: 0.08 }),
    fore: limbGeometry(0.047, 0.037, { segs: 6, rings: 2, bulge: 0.06, bulgeAt: 0.25 }),
    thigh: limbGeometry(0.088, 0.066, { segs: 6, rings: 2, bulge: 0.06 }),
    shin: limbGeometry(0.064, 0.052, { segs: 6, rings: 2, bulge: 0.08, bulgeAt: 0.3 }),
    vest: limbGeometry(0.19, 0.215, { segs: 7, rings: 1, flat: 0.66 }),
  };
  const rifleQuat = useMemo(() => {
    const d = sk.wristL.pos.clone().sub(sk.wristR.pos).normalize();
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(), d, new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [sk]);
  return (
    <group>
      <mesh position={sk.pelvis.pos} quaternion={sk.pelvis.quat} geometry={g.pelvis} material={clothDark} castShadow />
      <Seg a={sk.pelvis.pos} b={sk.spineTop.pos} base={sk.spineTop.quat} geo={g.abdomen} mat={look.blood ? bloodMat : cloth} />
      <Seg a={sk.spineTop.pos} b={sk.chestTop.pos} base={sk.chestTop.quat} geo={look.vest ? g.vest : g.chest} mat={look.vest ? stdMat(C.vest, { roughness: 0.9 }) : cloth} />
      <Seg a={sk.chestTop.pos} b={sk.head.pos} base={sk.neckQuat} geo={g.neck} mat={skin} />
      {/* crachá */}
      {look.vest ? null : (
        <group position={sk.chestTop.pos} quaternion={sk.chestTop.quat}>
          <mesh geometry={boxGeometry(0.05, 0.07, 0.01)} material={stdMat(C.paper, { roughness: 0.5 })} position={[0.08, -0.12, 0.12]} />
        </group>
      )}
      <group position={sk.head.pos} quaternion={sk.head.quat}>
        <HumanHead face={face} helmet={look.helmet} skin={skin} />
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
            <Ball at={sh} r={0.068} mat={cloth} />
            <Seg a={sh} b={el} base={yaw} geo={g.upper} mat={cloth} />
            <Ball at={el} r={0.046} mat={cloth} />
            <Seg a={el} b={wr.pos} base={yaw} geo={g.fore} mat={look.blood && !L ? bloodMat : cloth} />
            <Hand wrist={wr} side={s} curl={sk.curl} dims={HAND_HUMAN} mat={skin} spread={0.05} />
            <Seg a={hp} b={kn} base={yaw} geo={g.thigh} mat={clothDark} />
            <Ball at={kn} r={0.06} mat={clothDark} />
            <Seg a={kn} b={an.pos} base={yaw} geo={g.shin} mat={look.blood && L ? bloodMat : clothDark} />
            <Foot ankle={an} w={0.1} h={0.09} l={0.27} back={0.07} mat={boots} />
          </group>
        );
      })}
      {prop === "rifle" ? (
        <group position={sk.wristR.pos} quaternion={rifleQuat}>
          <mesh geometry={boxGeometry(0.05, 0.08, 0.62)} material={stdMat(C.rifle, { roughness: 0.5, metalness: 0.4 })} position={[0, 0.03, 0.2]} castShadow />
          <mesh geometry={boxGeometry(0.035, 0.14, 0.05)} material={stdMat(C.rifle, { roughness: 0.6 })} position={[0, -0.06, 0.16]} rotation={[0.25, 0, 0]} />
          <mesh geometry={boxGeometry(0.045, 0.1, 0.22)} material={stdMat(C.rifle, { roughness: 0.6 })} position={[0, 0.0, -0.15]} />
        </group>
      ) : null}
      {prop === "radio" ? (
        <group position={sk.wristR.pos} quaternion={sk.wristR.quat}>
          <mesh geometry={boxGeometry(0.06, 0.14, 0.035)} material={stdMat(C.plasticDark, { roughness: 0.6 })} position={[0, -0.08, 0.04]} />
          <mesh geometry={cylGeometry(0.006, 0.006, 0.1, 5)} material={stdMat(C.plasticDark)} position={[0.018, 0.0, 0.04]} />
        </group>
      ) : null}
      {prop === "flashlight" ? (
        <group position={sk.wristR.pos} quaternion={sk.wristR.quat}>
          <mesh geometry={cylGeometry(0.02, 0.016, 0.18, 7)} material={stdMat(C.rifle, { roughness: 0.4, metalness: 0.5 })} position={[0, -0.06, 0.04]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      ) : null}
    </group>
  );
};

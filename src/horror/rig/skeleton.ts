import * as THREE from "three";
import { lerp, lerp3, type Vec3 } from "../lib/anim";

/**
 * Rig humanoide procedural com IK de dois ossos (braços e pernas).
 * Espaço do personagem: y para cima, personagem olhando para +z,
 * lado esquerdo do personagem = +x.
 *
 * A pose descreve intenções (alvos de mãos e pés, curvatura da coluna,
 * orientação da cabeça); o solver calcula articulações e orientações.
 */

export type Euler3 = Vec3;

export type Pose = {
  hips: Vec3;
  hipsRot: Euler3;
  spine: Euler3;
  chest: Euler3;
  neck: Euler3;
  head: Euler3;
  jaw: number; // 0..1 abertura da boca
  handL: Vec3; // alvo do punho (espaço do corpo)
  handR: Vec3;
  /** Peso 0..1 que troca o alvo da mão para `handLFace` (espaço da cabeça). */
  faceL: number;
  faceR: number;
  handLFace: Vec3;
  handRFace: Vec3;
  elbowL: Vec3; // direção do polo do cotovelo
  elbowR: Vec3;
  palmL: Vec3; // direção aproximada da palma
  palmR: Vec3;
  footL: Vec3; // alvo do tornozelo
  footR: Vec3;
  kneeL: Vec3; // direção do polo do joelho
  kneeR: Vec3;
  toeL: number; // inclinação do pé (rad)
  toeR: number;
  curl: number; // dedos 0 = abertos, 1 = fechados
};

export type Build = {
  hipHalf: number; // distância do centro da pelve à articulação do quadril
  hipDrop: number;
  spineLen: number;
  chestLen: number;
  shoulderHalf: number;
  shoulderDrop: number;
  neckLen: number;
  upperArm: number;
  foreArm: number;
  thigh: number;
  shin: number;
};

export type Joint = { pos: THREE.Vector3; quat: THREE.Quaternion };

export type Skeleton = {
  pelvis: Joint;
  spineTop: Joint; // fim do abdômen
  chestTop: Joint; // base do pescoço
  head: Joint; // base do crânio (fim do pescoço)
  neckQuat: THREE.Quaternion;
  shoulderL: THREE.Vector3;
  shoulderR: THREE.Vector3;
  elbowL: THREE.Vector3;
  elbowR: THREE.Vector3;
  wristL: Joint;
  wristR: Joint;
  hipL: THREE.Vector3;
  hipR: THREE.Vector3;
  kneeL: THREE.Vector3;
  kneeR: THREE.Vector3;
  ankleL: Joint;
  ankleR: Joint;
  bodyYaw: THREE.Quaternion;
  jaw: number;
  curl: number;
};

const V = (v: Vec3) => new THREE.Vector3(v[0], v[1], v[2]);
const Q = (e: Euler3) => new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0], e[1], e[2], "YXZ"));
const UP = new THREE.Vector3(0, 1, 0);

/** IK analítico de dois ossos: retorna a posição do joelho/cotovelo e do fim. */
export const solveTwoBone = (
  root: THREE.Vector3,
  target: THREE.Vector3,
  a: number,
  b: number,
  pole: THREE.Vector3,
): { mid: THREE.Vector3; end: THREE.Vector3 } => {
  const d = target.clone().sub(root);
  let dist = d.length();
  const dir = dist > 1e-6 ? d.clone().divideScalar(dist) : new THREE.Vector3(0, -1, 0);
  dist = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, dist));
  const end = root.clone().add(dir.clone().multiplyScalar(dist));
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (p.lengthSq() < 1e-8) {
    p.set(0, 0, 1).sub(dir.clone().multiplyScalar(dir.z));
  }
  p.normalize();
  const mid = root
    .clone()
    .add(dir.clone().multiplyScalar(a * cosA))
    .add(p.multiplyScalar(a * sinA));
  return { mid, end };
};

/** Base ortonormal da mão: dedos ao longo de -Y local, palma em +Z local. */
export const handQuat = (fingerDir: THREE.Vector3, palmHint: THREE.Vector3): THREE.Quaternion => {
  const y = fingerDir.clone().normalize().negate();
  const z = palmHint.clone().sub(y.clone().multiplyScalar(palmHint.dot(y)));
  if (z.lengthSq() < 1e-8) z.set(0, 0, 1);
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  return new THREE.Quaternion().setFromRotationMatrix(m);
};

/** Rotação que leva o eixo Y do corpo até `dir`, preservando o giro do corpo. */
export const segmentQuat = (dir: THREE.Vector3, base: THREE.Quaternion): THREE.Quaternion => {
  const baseUp = UP.clone().applyQuaternion(base);
  const q = new THREE.Quaternion().setFromUnitVectors(baseUp, dir.clone().normalize());
  return q.multiply(base);
};

export const solve = (pose: Pose, build: Build): Skeleton => {
  const P = V(pose.hips);
  const Qp = Q(pose.hipsRot);
  const yawOnly = Q([0, pose.hipsRot[1], 0]);

  const Qs = Qp.clone().multiply(Q(pose.spine));
  const A = P.clone().add(new THREE.Vector3(0, build.spineLen, 0).applyQuaternion(Qs));
  const Qc = Qs.clone().multiply(Q(pose.chest));
  const C = A.clone().add(new THREE.Vector3(0, build.chestLen, 0).applyQuaternion(Qc));
  const Qn = Qc.clone().multiply(Q(pose.neck));
  const H = C.clone().add(new THREE.Vector3(0, build.neckLen, 0).applyQuaternion(Qn));
  const Qh = Qn.clone().multiply(Q(pose.head));

  const shoulder = (side: 1 | -1) =>
    C.clone().add(new THREE.Vector3(side * build.shoulderHalf, -build.shoulderDrop, 0).applyQuaternion(Qc));
  const hipJ = (side: 1 | -1) =>
    P.clone().add(new THREE.Vector3(side * build.hipHalf, -build.hipDrop, 0).applyQuaternion(Qp));

  const arm = (side: 1 | -1) => {
    const L = side === 1;
    const sh = shoulder(side);
    const bodyT = V(L ? pose.handL : pose.handR);
    const faceT = V(L ? pose.handLFace : pose.handRFace).applyQuaternion(Qh).add(H);
    const w = L ? pose.faceL : pose.faceR;
    const target = bodyT.lerp(faceT, w);
    const pole = V(L ? pose.elbowL : pose.elbowR).applyQuaternion(yawOnly);
    const { mid, end } = solveTwoBone(sh, target, build.upperArm, build.foreArm, pole);
    const fore = end.clone().sub(mid).normalize();
    const palm = V(L ? pose.palmL : pose.palmR).applyQuaternion(yawOnly);
    return { sh, mid, wrist: { pos: end, quat: handQuat(fore, palm) } };
  };

  const leg = (side: 1 | -1) => {
    const L = side === 1;
    const hj = hipJ(side);
    const target = V(L ? pose.footL : pose.footR);
    const pole = V(L ? pose.kneeL : pose.kneeR).applyQuaternion(yawOnly);
    const { mid, end } = solveTwoBone(hj, target, build.thigh, build.shin, pole);
    const toe = L ? pose.toeL : pose.toeR;
    const q = yawOnly.clone().multiply(Q([toe, side * 0.08, 0]));
    return { hj, mid, ankle: { pos: end, quat: q } };
  };

  const aL = arm(1);
  const aR = arm(-1);
  const lL = leg(1);
  const lR = leg(-1);

  return {
    pelvis: { pos: P, quat: Qp },
    spineTop: { pos: A, quat: Qs },
    chestTop: { pos: C, quat: Qc },
    head: { pos: H, quat: Qh },
    neckQuat: Qn,
    shoulderL: aL.sh,
    shoulderR: aR.sh,
    elbowL: aL.mid,
    elbowR: aR.mid,
    wristL: aL.wrist,
    wristR: aR.wrist,
    hipL: lL.hj,
    hipR: lR.hj,
    kneeL: lL.mid,
    kneeR: lR.mid,
    ankleL: lL.ankle,
    ankleR: lR.ankle,
    bodyYaw: yawOnly,
    jaw: pose.jaw,
    curl: pose.curl,
  };
};

/** Interpola duas poses (k = 0 → a, 1 → b). */
export const blendPose = (a: Pose, b: Pose, k: number): Pose => {
  const out = { ...a } as Record<string, unknown>;
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    const va = a[key];
    const vb = b[key];
    out[key] = Array.isArray(va)
      ? lerp3(va as Vec3, vb as Vec3, k)
      : lerp(va as number, vb as number, k);
  }
  return out as Pose;
};

/** Aplica um deslocamento parcial sobre uma pose (somando vetores/números). */
export const offsetPose = (p: Pose, d: Partial<Pose>): Pose => {
  const out = { ...p } as Record<string, unknown>;
  for (const key of Object.keys(d) as (keyof Pose)[]) {
    const vd = d[key];
    const vp = p[key];
    if (vd === undefined) continue;
    out[key] = Array.isArray(vd)
      ? [(vp as Vec3)[0] + vd[0], (vp as Vec3)[1] + vd[1], (vp as Vec3)[2] + vd[2]]
      : (vp as number) + (vd as number);
  }
  return out as Pose;
};

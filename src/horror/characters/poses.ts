import { HORROR } from "../../config/horrorTheme";
import { fbm1, noise1, type Vec3 } from "../lib/anim";
import { blendPose, offsetPose, type Pose } from "../rig/skeleton";

/**
 * Biblioteca de poses e ciclos procedurais.
 * Valores em metros/radianos no espaço do personagem (olhando para +z).
 */

const M = HORROR.motion;

const base = (p: Partial<Pose>): Pose => ({
  hips: [0, 1, 0],
  hipsRot: [0, 0, 0],
  spine: [0, 0, 0],
  chest: [0, 0, 0],
  neck: [0, 0, 0],
  head: [0, 0, 0],
  jaw: 0,
  handL: [0.3, 0.7, 0],
  handR: [-0.3, 0.7, 0],
  faceL: 0,
  faceR: 0,
  handLFace: [0.05, 0.05, 0.15],
  handRFace: [-0.05, 0.05, 0.15],
  elbowL: [0.4, 0, -1],
  elbowR: [-0.4, 0, -1],
  palmL: [-1, 0, 0.2],
  palmR: [1, 0, 0.2],
  footL: [0.12, 0.08, 0],
  footR: [-0.12, 0.08, 0],
  kneeL: [0, 0, 1],
  kneeR: [0, 0, 1],
  toeL: 0,
  toeR: 0,
  curl: 0.3,
  ...p,
});

// ───────────────────────── SCP-096 ─────────────────────────

/** Em pé, levemente curvado, braços longos pendendo abaixo dos joelhos. */
export const P096_STAND: Pose = base({
  hips: [0, 1.44, 0],
  spine: [0.1, 0, 0],
  chest: [0.14, 0, 0],
  neck: [0.22, 0, 0],
  head: [0.05, 0, 0],
  handL: [0.3, 0.68, 0.12],
  handR: [-0.3, 0.68, 0.12],
  elbowL: [0.5, 0, -1],
  elbowR: [-0.5, 0, -1],
  footL: [0.13, 0.07, 0.04],
  footR: [-0.13, 0.07, -0.04],
  curl: 0.35,
});

/** Sentado no chão, joelhos erguidos, rosto escondido entre as mãos. */
export const P096_SIT_HIDE: Pose = base({
  hips: [0, 0.13, 0],
  hipsRot: [-0.1, 0, 0],
  spine: [0.5, 0, 0],
  chest: [0.45, 0, 0],
  neck: [0.4, 0, 0],
  head: [0.3, 0, 0],
  faceL: 1,
  faceR: 1,
  handLFace: [0.06, 0.02, 0.17],
  handRFace: [-0.06, 0.02, 0.17],
  elbowL: [0.3, -1, 0.55],
  elbowR: [-0.3, -1, 0.55],
  palmL: [-0.4, 0.2, -1],
  palmR: [0.4, 0.2, -1],
  footL: [0.3, 0.06, 0.82],
  footR: [-0.28, 0.06, 0.78],
  kneeL: [0.45, 1, 0.2],
  kneeR: [-0.45, 1, 0.2],
  toeL: 0.15,
  toeR: 0.15,
  curl: 0.15,
});

/** Sentado, cabeça erguida lentamente (rosto ainda coberto). */
export const P096_SIT_LIFT: Pose = offsetPose(P096_SIT_HIDE, {
  spine: [-0.2, 0, 0],
  chest: [-0.2, 0, 0],
  neck: [-0.3, 0, 0],
  head: [-0.25, 0, 0],
});

/** Em pé, encurvado, rosto nas mãos (chorando). */
export const P096_STAND_HIDE: Pose = base({
  hips: [0, 1.32, 0],
  spine: [0.18, 0, 0],
  chest: [0.22, 0, 0],
  neck: [0.32, 0, 0],
  head: [0.28, 0, 0],
  faceL: 1,
  faceR: 1,
  handLFace: [0.07, 0.0, 0.16],
  handRFace: [-0.07, 0.0, 0.16],
  elbowL: [0.35, -1, 0.35],
  elbowR: [-0.35, -1, 0.35],
  palmL: [-0.4, 0.2, -1],
  palmR: [0.4, 0.2, -1],
  footL: [0.15, 0.07, 0.06],
  footR: [-0.15, 0.07, -0.06],
  kneeL: [0.1, 0, 1],
  kneeR: [-0.1, 0, 1],
  curl: 0.2,
});

/** Grito: cabeça jogada para trás, mandíbula escancarada, mãos agarrando o rosto. */
export const P096_SCREAM: Pose = base({
  hips: [0, 1.36, 0],
  spine: [0.05, 0, 0],
  chest: [-0.1, 0, 0],
  neck: [-0.4, 0, 0],
  head: [-0.4, 0, 0],
  jaw: 1,
  handL: [0.42, 0.62, 0.3],
  handR: [-0.42, 0.62, 0.3],
  elbowL: [0.6, 0, -1],
  elbowR: [-0.6, 0, -1],
  palmL: [-0.5, 0, 1],
  palmR: [0.5, 0, 1],
  footL: [0.18, 0.07, 0.08],
  footR: [-0.18, 0.07, -0.1],
  kneeL: [0.2, 0, 1],
  kneeR: [-0.2, 0, 1],
  curl: 0.85,
});

/** Choro: soluços curtos que sacodem ombros e cabeça. */
export const sob = (p: Pose, t: number, amount = 1): Pose => {
  const s = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * M.sobFreq)), 6) * amount;
  const tremor = noise1(t * 14, 3) * 0.01 * amount;
  return offsetPose(p, {
    chest: [-0.06 * s, 0, tremor * 2],
    neck: [0.05 * s, 0, 0],
    head: [0.04 * s + tremor, 0, 0],
    hips: [0, 0.01 * s, 0],
  });
};

/** Respiração lenta e oscilação mínima para poses paradas. */
export const idle = (p: Pose, t: number, rate: number = M.breathRate, amt = 1): Pose => {
  const b = Math.sin(t * Math.PI * 2 * rate) * amt;
  return offsetPose(p, {
    chest: [-0.025 * b, 0, 0],
    head: [0.015 * b + fbm1(t * 0.3, 5) * 0.02 * amt, fbm1(t * 0.25, 8) * 0.03 * amt, 0],
    hips: [0, 0.005 * b, 0],
  });
};

/**
 * Corrida do SCP-096: passadas longas e rápidas, tronco quase horizontal,
 * braços compridos se debatendo. `t` em segundos.
 */
export const run096 = (t: number, intensity = 1): Pose => {
  const ph = t * Math.PI * 2 * M.run096Freq;
  const stride = 0.85 * intensity;
  const lift = 0.42 * intensity;
  const foot = (o: number, side: number): Vec3 => {
    const c = Math.cos(ph + o);
    const s = Math.sin(ph + o);
    return [side * 0.14, 0.08 + Math.max(0, s) * lift, c * stride];
  };
  const bob = Math.abs(Math.sin(ph)) * 0.09;
  const arm = (o: number, side: number): Vec3 => [
    side * (0.42 + 0.12 * Math.sin(ph * 2 + o)),
    0.95 + 0.25 * Math.sin(ph + o),
    -0.1 - 0.55 * Math.cos(ph + o),
  ];
  return base({
    hips: [0, 1.22 - bob, 0],
    hipsRot: [0.35, 0, Math.sin(ph) * 0.06],
    spine: [0.28, Math.sin(ph) * 0.12, 0],
    chest: [0.22, Math.sin(ph) * 0.1, 0],
    neck: [-0.1, 0, 0],
    head: [-0.15, 0, Math.sin(ph * 2) * 0.08],
    jaw: 0.35 + 0.15 * Math.sin(ph * 3),
    handL: arm(Math.PI, 1),
    handR: arm(0, -1),
    elbowL: [0.6, 0.4, -1],
    elbowR: [-0.6, 0.4, -1],
    palmL: [-1, 0, 0],
    palmR: [1, 0, 0],
    footL: foot(0, 1),
    footR: foot(Math.PI, -1),
    kneeL: [0, 0.3, 1],
    kneeR: [0, 0.3, 1],
    toeL: -Math.sin(ph) * 0.4,
    toeR: Math.sin(ph) * 0.4,
    curl: 0.6,
  });
};

// ───────────────────────── Humanos ─────────────────────────

export const PH_STAND: Pose = base({
  hips: [0, 0.99, 0],
  spine: [0.02, 0, 0],
  chest: [0.02, 0, 0],
  neck: [0.05, 0, 0],
  handL: [0.25, 0.8, 0.02],
  handR: [-0.25, 0.8, 0.02],
  elbowL: [0.3, 0, -1],
  elbowR: [-0.3, 0, -1],
  footL: [0.11, 0.09, 0.02],
  footR: [-0.11, 0.09, -0.02],
  curl: 0.45,
});

/** Sentado à mesa, mãos sobre o tampo (y ~0.75). */
export const PH_SIT_DESK: Pose = base({
  hips: [0, 0.55, 0],
  hipsRot: [-0.05, 0, 0],
  spine: [0.12, 0, 0],
  chest: [0.08, 0, 0],
  neck: [0.08, 0, 0],
  head: [0.0, 0, 0],
  handL: [0.17, 0.78, 0.42],
  handR: [-0.17, 0.78, 0.42],
  elbowL: [0.6, -0.4, -0.5],
  elbowR: [-0.6, -0.4, -0.5],
  palmL: [0, -1, 0],
  palmR: [0, -1, 0],
  footL: [0.14, 0.09, 0.5],
  footR: [-0.14, 0.09, 0.46],
  kneeL: [0, 0.5, 1],
  kneeR: [0, 0.5, 1],
  curl: 0.35,
});

/** Recuo involuntário na cadeira: tronco para trás, mãos erguidas. */
export const PH_SIT_RECOIL: Pose = offsetPose(PH_SIT_DESK, {
  hips: [0, 0, -0.08],
  hipsRot: [-0.2, 0, 0],
  spine: [-0.18, 0, 0],
  chest: [-0.05, 0, 0],
  neck: [0.1, 0, 0],
  head: [0.05, 0, 0],
  handL: [0.0, 0.2, -0.12],
  handR: [0.0, 0.2, -0.12],
  curl: -0.2,
});

/** Encolhido debaixo da mesa, abraçando os joelhos. */
export const PH_HIDE: Pose = base({
  hips: [0, 0.14, 0],
  hipsRot: [-0.35, 0, 0],
  spine: [0.4, 0, 0],
  chest: [0.35, 0, 0],
  neck: [0.15, 0, 0],
  head: [-0.05, 0, 0],
  handL: [0.1, 0.42, 0.42],
  handR: [-0.1, 0.42, 0.42],
  elbowL: [1, 0, 0],
  elbowR: [-1, 0, 0],
  palmL: [-1, 0, 0],
  palmR: [1, 0, 0],
  footL: [0.12, 0.08, 0.5],
  footR: [-0.12, 0.08, 0.48],
  kneeL: [0.1, 1, 0.3],
  kneeR: [-0.1, 1, 0.3],
  toeL: 0.2,
  toeR: 0.2,
  curl: 0.7,
});

/** Agachado segurando o rádio perto do rosto. */
export const PH_HIDE_RADIO: Pose = offsetPose(PH_HIDE, {
  handR: [0.0, 0.48, 0.02],
  handL: [0.02, -0.05, -0.05],
  elbowR: [0.6, -1, 0.4],
  palmR: [0.6, 0, -1],
  head: [0.1, 0, 0],
});

/** Mãos trêmulas e respiração ofegante (medo). */
export const fear = (p: Pose, t: number, amt = 1): Pose => {
  const br = Math.sin(t * Math.PI * 2 * M.breathPanicRate) * amt;
  const tr = (s: number) => noise1(t * M.tremorFreq, s) * 0.012 * amt;
  return offsetPose(p, {
    chest: [-0.04 * br, 0, 0],
    neck: [0.02 * br, 0, 0],
    hips: [0, 0.006 * br, 0],
    handL: [tr(1), tr(2), tr(3)],
    handR: [tr(4), tr(5), tr(6)],
  });
};

/** Corrida humana (fuga). */
export const runHuman = (t: number): Pose => {
  const ph = t * Math.PI * 2 * M.runHumanFreq;
  const stride = 0.42;
  const foot = (o: number, side: number): Vec3 => [
    side * 0.11,
    0.09 + Math.max(0, Math.sin(ph + o)) * 0.22,
    Math.cos(ph + o) * stride,
  ];
  const arm = (o: number, side: number): Vec3 => [
    side * 0.24,
    1.0 + 0.12 * Math.max(0, Math.sin(ph + o)),
    0.05 - 0.28 * Math.cos(ph + o),
  ];
  return base({
    hips: [0, 0.94 - Math.abs(Math.sin(ph)) * 0.04, 0],
    hipsRot: [0.15, 0, 0],
    spine: [0.12, Math.sin(ph) * 0.12, 0],
    chest: [0.05, Math.sin(ph) * 0.08, 0],
    neck: [-0.05, 0, 0],
    handL: arm(Math.PI, 1),
    handR: arm(0, -1),
    elbowL: [0.2, -0.3, -1],
    elbowR: [-0.2, -0.3, -1],
    palmL: [-1, 0, 0],
    palmR: [1, 0, 0],
    footL: foot(0, 1),
    footR: foot(Math.PI, -1),
    kneeL: [0, 0, 1],
    kneeR: [0, 0, 1],
    toeL: -Math.sin(ph) * 0.3,
    toeR: Math.sin(ph) * 0.3,
    curl: 0.8,
  });
};

/** Guarda mirando o fuzil. */
export const PH_AIM: Pose = base({
  hips: [0, 0.95, 0],
  hipsRot: [0.05, 0, 0],
  spine: [0.1, 0.1, 0],
  chest: [0.08, 0.15, 0],
  neck: [0.0, -0.2, 0],
  head: [0.05, -0.05, 0],
  handR: [-0.12, 1.3, 0.22],
  handL: [-0.04, 1.32, 0.55],
  elbowL: [0.2, -1, 0],
  elbowR: [-1, -0.5, -0.3],
  palmL: [1, 0, 0],
  palmR: [1, 0, 0],
  footL: [0.16, 0.09, 0.2],
  footR: [-0.16, 0.09, -0.22],
  curl: 0.8,
});

export { blendPose, offsetPose };

/** Caminhada humana cansada (ritmo lento). */
export const walkHuman = (t: number, rate = 0.85): Pose => {
  const ph = t * Math.PI * 2 * rate;
  const foot = (o: number, side: number): Vec3 => [
    side * 0.11,
    0.09 + Math.max(0, Math.sin(ph + o)) * 0.09,
    Math.cos(ph + o) * 0.32,
  ];
  const arm = (o: number, side: number): Vec3 => [side * 0.24, 0.78, 0.04 - 0.16 * Math.cos(ph + o)];
  return base({
    hips: [0, 0.97 - Math.abs(Math.sin(ph)) * 0.025, 0],
    hipsRot: [0.02, Math.sin(ph) * 0.05, 0],
    spine: [0.05, -Math.sin(ph) * 0.05, 0],
    chest: [0.04, -Math.sin(ph) * 0.04, 0],
    neck: [0.1, 0, 0],
    head: [0.05, 0, 0],
    handL: arm(Math.PI, 1),
    handR: arm(0, -1),
    elbowL: [0.3, 0, -1],
    elbowR: [-0.3, 0, -1],
    footL: foot(0, 1),
    footR: foot(Math.PI, -1),
    toeL: -Math.sin(ph) * 0.15,
    toeR: Math.sin(ph) * 0.15,
    curl: 0.45,
  });
};

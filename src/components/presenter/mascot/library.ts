/**
 * Biblioteca de poses e expressões do rig do mascote.
 *
 * Ângulos dos braços em graus, no plano da tela, espelhados por lado:
 * 0 = pendurado para baixo, 90 = esticado para fora, 180 = para cima,
 * negativo = cruza para dentro (na frente do corpo).
 * `s` ombro, `e` cotovelo (relativo ao braço), `w` punho (relativo ao antebraço).
 * `open`, `point` e `fist` misturam as formas da mão (luva arredondada da arte original).
 */
import type {
  MascotFace,
  MascotLook,
  MascotPose,
  MascotReaction,
  MascotSymbol,
} from "../../../types/script";
import { pulse } from "./rigMath";

export type ArmPose = {
  s: number;
  e: number;
  w: number;
  open: number;
  point: number;
  fist: number;
};

export type RigPose = {
  /** Giro (yaw), inclinação (pitch, + = olha para baixo) e rolagem do corpo, em graus. */
  yaw: number;
  pitch: number;
  roll: number;
  /** Deslocamento lateral do corpo e altura (pulo), em unidades. */
  lean: number;
  lift: number;
  /** Agachamento 0..1 (achata o corpo). */
  crouch: number;
  armL: ArmPose;
  armR: ArmPose;
  /** Elevação de cada perna (passo/pisada), em unidades. */
  legL: number;
  legR: number;
  /** Abertura extra das pernas. */
  stance: number;
  /** Peso da mira automática de cada braço (aponta para o alvo do olhar). */
  aimL: number;
  aimR: number;
};

export type FaceState = {
  eyeOpenL: number;
  eyeOpenR: number;
  eyeSize: number;
  /** Pálpebra superior inclinada: + = bravo (canto interno baixo), − = preocupado. */
  lidTilt: number;
  /** Pálpebra inferior (olhar sorridente/desconfiado), 0..1. */
  lowerLid: number;
  /** 0 = olhos normais, 1 = olhos >< da arte original. */
  chevron: number;
  browRaiseL: number;
  browRaiseR: number;
  /** + = canto interno para baixo (bravo), − = para cima (preocupado). */
  browTiltL: number;
  browTiltR: number;
  smile: number;
  mouthWidth: number;
  /** Abertura fixa da boca (surpresa, risada); a fala soma por cima. */
  mouthOpen: number;
  mouthRound: number;
  /** Boca torta (desconfiança). */
  mouthSkew: number;
  cheek: number;
  /** Desvio fixo do olhar (pensando: olha para cima). */
  gazeX: number;
  gazeY: number;
};

const arm = (
  s: number,
  e: number,
  w = 0,
  hand: Partial<Pick<ArmPose, "open" | "point" | "fist">> = {},
): ArmPose => ({ s, e, w, open: 0, point: 0, fist: 0, ...hand });

/** Braços relaxados junto ao corpo (como na arte original). */
const REST = arm(10, 6);

const base: RigPose = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  lean: 0,
  lift: 0,
  crouch: 0,
  armL: REST,
  armR: REST,
  legL: 0,
  legR: 0,
  stance: 0,
  aimL: 0,
  aimR: 0,
};

const pose = (p: Partial<RigPose>): RigPose => ({ ...base, ...p });

/**
 * Poses pensadas para braços curtos presos na lateral: as mãos trabalham
 * ao lado do rosto ou na altura da barriga, nunca sobre olhos e boca
 * (MascotRig ainda garante isso geometricamente).
 */
export const POSES: Record<MascotPose, RigPose> = {
  idle: pose({}),
  talk: pose({
    armL: arm(30, 28, 10, { open: 0.7 }),
    armR: arm(20, -30, 6, { open: 0.5 }),
  }),
  wave: pose({
    roll: -3,
    armL: arm(12, 8),
    armR: arm(140, 22, 0, { open: 1 }),
  }),
  point: pose({
    armL: arm(14, -20, 0, { open: 0.3 }),
    armR: arm(14, -20, 0, { open: 0.3 }),
  }),
  present: pose({
    pitch: -2,
    armL: arm(55, 25, 18, { open: 1 }),
    armR: arm(55, 25, 18, { open: 1 }),
  }),
  count: pose({
    pitch: 2,
    armL: arm(20, -45, 0, { open: 0.5 }),
    armR: arm(42, 82, -6, { point: 1 }),
  }),
  "finger-up": pose({
    pitch: 3,
    lean: -2,
    armL: arm(12, -30, 0, { open: 0.3 }),
    armR: arm(32, 112, 0, { point: 1 }),
  }),
  "hands-hips": pose({
    crouch: 0.04,
    stance: 4,
    pitch: -2,
    armL: arm(42, -105, -20, { fist: 1 }),
    armR: arm(42, -105, -20, { fist: 1 }),
  }),
  "arms-crossed": pose({
    pitch: -3,
    roll: 2,
    armL: arm(-18, -32, 0, { fist: 0.8 }),
    armR: arm(-14, -38, 0, { fist: 0.8 }),
  }),
  facepalm: pose({
    pitch: 6,
    roll: -5,
    crouch: 0.04,
    armL: arm(10, 6),
    // mão na quina da testa (fora da zona do rosto)
    armR: arm(158, 36, 0, { open: 1 }),
  }),
  shrug: pose({
    lift: 2,
    roll: 4,
    armL: arm(32, 66, 28, { open: 1 }),
    armR: arm(32, 66, 28, { open: 1 }),
  }),
  "calm-down": pose({
    pitch: 2,
    armL: arm(34, 46, -38, { open: 1 }),
    armR: arm(34, 46, -38, { open: 1 }),
  }),
  think: pose({
    roll: 5,
    pitch: -4,
    armL: arm(-12, -40, 0, { open: 0.3 }),
    // mão no canto do queixo
    armR: arm(16, -78, 20, { fist: 0.6 }),
  }),
  cheer: pose({
    armL: arm(158, 8, 0, { fist: 1 }),
    armR: arm(158, 8, 0, { fist: 1 }),
  }),
  gasp: pose({
    lift: 2,
    // mãos sobem ao lado das bochechas
    armL: arm(48, -100, 0, { open: 1 }),
    armR: arm(48, -100, 0, { open: 1 }),
  }),
  stomp: pose({
    crouch: 0.03,
    armL: arm(42, -105, -20, { fist: 1 }),
    armR: arm(42, -105, -20, { fist: 1 }),
  }),
  "shake-no": pose({
    armL: arm(16, -24, 0, { open: 0.4 }),
    armR: arm(16, -24, 0, { open: 0.4 }),
  }),
  nod: pose({
    armL: arm(30, 28, 10, { open: 0.7 }),
    armR: arm(20, -30, 6, { open: 0.5 }),
  }),
};

/** Movimento próprio de cada pose (t em segundos desde o início da pose). */
export type PoseDelta = {
  yaw?: number;
  pitch?: number;
  roll?: number;
  lift?: number;
  crouch?: number;
  sE?: number; // cotovelo dos dois braços
  lE?: number; // cotovelo esquerdo
  rE?: number; // cotovelo direito
  lS?: number;
  rS?: number;
  lW?: number;
  rW?: number;
  legL?: number;
  legR?: number;
};

export const poseDynamics = (p: MascotPose, t: number): PoseDelta => {
  const f = t * 30;
  const tau = Math.PI * 2;
  switch (p) {
    case "wave":
      return {
        rE: 18 * Math.sin(t * tau * 2.4),
        rW: 16 * Math.sin(t * tau * 2.4 + 0.8),
        roll: 2 * Math.sin(t * tau * 1.2),
      };
    case "cheer": {
      const b = Math.abs(Math.sin(t * tau * 1.6));
      return {
        lift: 5 * b * Math.exp(-t * 0.5),
        crouch: 0.05 * (1 - b),
        lS: 7 * Math.sin(t * tau * 1.6),
        rS: 7 * Math.sin(t * tau * 1.6 + Math.PI),
      };
    }
    case "count":
      return { rE: 14 * pulse(f, 3, 8), pitch: 3 * pulse(f, 3, 8) };
    case "finger-up":
      return { rE: 10 * pulse(f, 4, 10), lift: 2 * pulse(f, 4, 10) };
    case "shrug":
      return {
        lift: 5 * pulse(f, 5, 14),
        lS: 6 * pulse(f, 5, 14),
        rS: 6 * pulse(f, 5, 14),
      };
    case "calm-down":
      return {
        sE: 8 * Math.sin(t * tau * 1.8),
        pitch: 2 * Math.sin(t * tau * 1.8),
      };
    case "gasp":
      return {
        lift: 6 * pulse(f, 4, 10),
        roll: 1.2 * Math.sin(t * tau * 7) * Math.exp(-t * 2),
      };
    case "stomp": {
      const a = pulse(f, 4, 6);
      const b = pulse(f - 12, 4, 6);
      return {
        legL: 7 * a,
        legR: 7 * b,
        lift: 2 * (a + b),
        roll: 3 * (a - b),
        crouch: 0.06 * (pulse(f - 9, 2, 6) + pulse(f - 21, 2, 6)),
      };
    }
    case "shake-no":
      return { yaw: 10 * Math.sin(t * tau * 2.5) * Math.exp(-t * 1.1) };
    case "nod":
      return {
        pitch: 5 * Math.abs(Math.sin(t * tau * 1.9)) * Math.exp(-t * 0.9),
      };
    case "facepalm":
      return {
        pitch: 3 * Math.sin(t * tau * 0.6),
        roll: -1.5 * Math.sin(t * tau * 0.6),
      };
    case "think":
      return { rW: 6 * Math.sin(t * tau * 0.5) };
    case "point":
      return { lift: 2 * pulse(f, 4, 10) };
    case "hands-hips":
      return { lift: 3 * pulse(f, 3, 9), roll: 2 * Math.sin(t * tau * 0.5) };
    default:
      return {};
  }
};

const face = (f: Partial<FaceState>): FaceState => ({
  eyeOpenL: 1,
  eyeOpenR: 1,
  eyeSize: 1,
  lidTilt: 0,
  lowerLid: 0,
  chevron: 0,
  browRaiseL: 0,
  browRaiseR: 0,
  browTiltL: 0,
  browTiltR: 0,
  smile: 0.25,
  mouthWidth: 1,
  mouthOpen: 0,
  mouthRound: 0,
  mouthSkew: 0,
  cheek: 0.15,
  gazeX: 0,
  gazeY: 0,
  ...f,
});

export const FACES: Record<MascotFace, FaceState> = {
  neutral: face({}),
  happy: face({
    chevron: 1,
    browRaiseL: 2,
    browRaiseR: 2,
    smile: 0.9,
    cheek: 0.6,
  }),
  excited: face({
    eyeSize: 1.18,
    eyeOpenL: 1.12,
    eyeOpenR: 1.12,
    browRaiseL: 5,
    browRaiseR: 5,
    smile: 1,
    mouthOpen: 0.4,
    cheek: 0.7,
  }),
  surprised: face({
    eyeSize: 1.3,
    eyeOpenL: 1.25,
    eyeOpenR: 1.25,
    browRaiseL: 8,
    browRaiseR: 8,
    browTiltL: -3,
    browTiltR: -3,
    smile: 0,
    mouthOpen: 0.75,
    mouthRound: 1,
    cheek: 0,
  }),
  indignant: face({
    eyeOpenL: 0.85,
    eyeOpenR: 0.85,
    lidTilt: 24,
    browRaiseL: -3,
    browRaiseR: -3,
    browTiltL: 20,
    browTiltR: 20,
    smile: -0.75,
    mouthWidth: 0.9,
    cheek: 0,
  }),
  curious: face({
    eyeOpenL: 1.08,
    eyeOpenR: 0.95,
    browRaiseL: 8,
    browRaiseR: -1,
    browTiltL: -6,
    browTiltR: 6,
    smile: 0.1,
    mouthRound: 0.5,
    mouthWidth: 0.75,
    cheek: 0.1,
  }),
  skeptical: face({
    eyeOpenL: 0.62,
    eyeOpenR: 0.75,
    lowerLid: 0.15,
    lidTilt: 4,
    browRaiseL: -3,
    browRaiseR: 6,
    browTiltL: 12,
    browTiltR: -8,
    smile: -0.2,
    mouthSkew: 0.7,
    mouthWidth: 0.85,
    cheek: 0,
  }),
  worried: face({
    lidTilt: -18,
    browRaiseL: 3,
    browRaiseR: 3,
    browTiltL: -20,
    browTiltR: -20,
    smile: -0.5,
    mouthWidth: 0.8,
    cheek: 0,
  }),
  thinking: face({
    eyeOpenL: 0.88,
    eyeOpenR: 0.88,
    browRaiseL: 5,
    browRaiseR: -1,
    browTiltL: -4,
    browTiltR: 8,
    smile: -0.1,
    mouthSkew: 0.45,
    mouthWidth: 0.8,
    gazeX: 3,
    gazeY: -4,
    cheek: 0,
  }),
  laugh: face({
    chevron: 1,
    browRaiseL: 4,
    browRaiseR: 4,
    smile: 1,
    mouthOpen: 0.6,
    cheek: 0.9,
  }),
};

/** Tradução das reações legadas (Fortnite, explainer) para o rig. */
export const REACTIONS: Record<
  MascotReaction,
  {
    pose: MascotPose;
    face: MascotFace;
    look?: MascotLook;
    symbol?: MascotSymbol;
  }
> = {
  idle: { pose: "talk", face: "neutral" },
  wave: { pose: "wave", face: "happy", look: "viewer" },
  surprised: { pose: "gasp", face: "surprised", symbol: "!" },
  shrug: { pose: "shrug", face: "skeptical" },
  sad: { pose: "idle", face: "worried" },
  cheer: { pose: "cheer", face: "excited" },
  nod: { pose: "nod", face: "happy" },
  point: { pose: "point", face: "neutral", look: "window" },
};

/** Mistura linear de duas poses (t pode passar de 1: overshoot da mola). */
export const mixPose = (a: RigPose, b: RigPose, t: number): RigPose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const mixArm = (p: ArmPose, q: ArmPose): ArmPose => ({
    s: m(p.s, q.s),
    e: m(p.e, q.e),
    w: m(p.w, q.w),
    open: m(p.open, q.open),
    point: m(p.point, q.point),
    fist: m(p.fist, q.fist),
  });
  return {
    yaw: m(a.yaw, b.yaw),
    pitch: m(a.pitch, b.pitch),
    roll: m(a.roll, b.roll),
    lean: m(a.lean, b.lean),
    lift: m(a.lift, b.lift),
    crouch: m(a.crouch, b.crouch),
    armL: mixArm(a.armL, b.armL),
    armR: mixArm(a.armR, b.armR),
    legL: m(a.legL, b.legL),
    legR: m(a.legR, b.legR),
    stance: m(a.stance, b.stance),
    aimL: m(a.aimL, b.aimL),
    aimR: m(a.aimR, b.aimR),
  };
};

export const mixFace = (a: FaceState, b: FaceState, t: number): FaceState => {
  const out = { ...a };
  for (const k of Object.keys(a) as (keyof FaceState)[]) {
    out[k] = a[k] + (b[k] - a[k]) * t;
  }
  return out;
};

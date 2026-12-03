/**
 * Biblioteca de poses das pessoas (ângulos em radianos).
 * Convenções: rotação X negativa leva coxa/braço para a frente;
 * joelho positivo dobra para trás; cotovelo negativo dobra para a frente.
 * Abdução: braço esquerdo Z positivo, direito Z negativo.
 */

export type Pose = {
  bob: number;
  pelvisX: number;
  pelvisY: number;
  spineX: number;
  spineY: number;
  spineZ: number;
  neckX: number;
  headX: number;
  headY: number;
  headZ: number;
  lShX: number;
  lShY: number;
  lShZ: number;
  lElX: number;
  rShX: number;
  rShY: number;
  rShZ: number;
  rElX: number;
  lHipX: number;
  lHipZ: number;
  lKneeX: number;
  lAnkleX: number;
  rHipX: number;
  rHipZ: number;
  rKneeX: number;
  rAnkleX: number;
  rifleX: number;
  rifleY: number;
  coatFlutter: number;
};

export const NEUTRAL: Pose = {
  bob: 0,
  pelvisX: 0,
  pelvisY: 0,
  spineX: 0,
  spineY: 0,
  spineZ: 0,
  neckX: 0,
  headX: 0,
  headY: 0,
  headZ: 0,
  lShX: 0.05,
  lShY: 0,
  lShZ: 0.08,
  lElX: -0.15,
  rShX: 0.05,
  rShY: 0,
  rShZ: -0.08,
  rElX: -0.15,
  lHipX: 0,
  lHipZ: 0.02,
  lKneeX: 0.03,
  lAnkleX: 0,
  rHipX: 0,
  rHipZ: -0.02,
  rKneeX: 0.03,
  rAnkleX: 0,
  rifleX: 0,
  rifleY: 0,
  coatFlutter: 0,
};

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const out = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
};

const with_ = (p: Partial<Pose>, base: Pose = NEUTRAL): Pose => ({
  ...base,
  ...p,
});

/** Respiração parada (t em segundos). */
export const idle = (t: number, heavy = 0): Pose => {
  const br = Math.sin(t * (1.6 + heavy * 2.4));
  return with_({
    bob: br * (0.004 + heavy * 0.01),
    spineX: br * (0.01 + heavy * 0.04) + heavy * 0.12,
    neckX: heavy * 0.1,
    headX: br * 0.02,
    lShZ: 0.08 + br * 0.01,
    rShZ: -0.08 - br * 0.01,
  });
};

/** Caminhada: `phase` em ciclos (1 = duas passadas). */
export const walk = (phase: number): Pose => {
  const a = phase * Math.PI * 2;
  const s = Math.sin(a);
  return with_({
    bob: Math.abs(Math.cos(a)) * 0.025 - 0.02,
    pelvisY: s * 0.08,
    spineY: -s * 0.1,
    spineX: 0.04,
    lHipX: -s * 0.42,
    rHipX: s * 0.42,
    lKneeX: Math.max(0, Math.sin(a + 1.2)) * 0.75 + 0.05,
    rKneeX: Math.max(0, Math.sin(a + 1.2 + Math.PI)) * 0.75 + 0.05,
    lAnkleX: s * 0.15,
    rAnkleX: -s * 0.15,
    lShX: s * 0.32,
    rShX: -s * 0.32,
    lElX: -0.25 - Math.max(0, -s) * 0.3,
    rElX: -0.25 - Math.max(0, s) * 0.3,
  });
};

/** Corrida desesperada. */
export const run = (phase: number): Pose => {
  const a = phase * Math.PI * 2;
  const s = Math.sin(a);
  return with_({
    bob: Math.abs(Math.cos(a)) * 0.07 - 0.06,
    pelvisY: s * 0.12,
    pelvisX: 0.12,
    spineX: 0.22,
    spineY: -s * 0.18,
    neckX: -0.15,
    headX: -0.1,
    lHipX: -s * 0.95 - 0.15,
    rHipX: s * 0.95 - 0.15,
    lKneeX: Math.max(0, Math.sin(a + 1.4)) * 1.7 + 0.2,
    rKneeX: Math.max(0, Math.sin(a + 1.4 + Math.PI)) * 1.7 + 0.2,
    lAnkleX: s * 0.3,
    rAnkleX: -s * 0.3,
    lShX: s * 0.95,
    rShX: -s * 0.95,
    lShZ: 0.15,
    rShZ: -0.15,
    lElX: -1.35,
    rElX: -1.35,
    coatFlutter: 0.35 + Math.sin(a * 2) * 0.12,
  });
};

/** Sentado à mesa, digitando. */
/**
 * Braços resolvidos para que as pontas dos dedos fiquem sobre a superfície:
 * "console" = tampo inclinado dos consoles da câmara; "desk" = teclado da sala
 * de segurança.
 */
const TYPING_ARMS = {
  console: {
    spineX: 0.34,
    lShX: -1.465,
    lShY: 0.039,
    lShZ: 0,
    lElX: -0.812,
    rShX: -1.465,
    rShY: -0.039,
    rShZ: 0,
    rElX: -0.812,
  },
  desk: {
    spineX: 0.2,
    lShX: -0.602,
    lShY: -0.199,
    lShZ: 0.1,
    lElX: -1.119,
    rShX: -0.602,
    rShY: 0.199,
    rShZ: -0.1,
    rElX: -1.119,
  },
} as const;

/** Sentado digitando (k = em qual superfície as mãos se apoiam). */
export const seatedTyping = (
  t: number,
  surface: keyof typeof TYPING_ARMS = "console",
): Pose => {
  const A = TYPING_ARMS[surface];
  return with_({
    // quadril apoiado no assento (0,52 m) e pés no chão
    bob: -0.33,
    lHipX: -1.32,
    rHipX: -1.32,
    lKneeX: 1.3,
    rKneeX: 1.3,
    ...A,
    spineX: A.spineX + Math.sin(t * 1.3) * 0.01,
    neckX: 0.05 - (A.spineX - 0.12) * 0.6,
    headX: 0.12,
    // dedos batendo nas teclas
    lShX: A.lShX + Math.sin(t * 13) * 0.02,
    rShX: A.rShX + Math.sin(t * 11 + 1) * 0.02,
  });
};

/** Em pé, segurando prancheta/tablet, examinando. */
export const holdingTablet = (t: number): Pose =>
  with_({
    spineX: 0.06,
    headX: 0.32,
    neckX: 0.1,
    // cotovelos junto ao corpo, mãos segurando as bordas do tablet
    lShX: 0.225,
    lShY: -0.04,
    lShZ: -0.074,
    lElX: -1.897,
    rShX: 0.08 + Math.sin(t * 2.3) * 0.01,
    rShY: 0.355,
    rShZ: -0.045,
    rElX: -1.884,
    bob: Math.sin(t * 1.6) * 0.004,
  });

/** Debruçado sobre o console. */
export const leaningConsole = (t: number): Pose =>
  with_({
    spineX: 0.38,
    pelvisX: 0.05,
    neckX: -0.12,
    headX: -0.12,
    // palmas apoiadas no tampo inclinado do console
    lShX: -0.623,
    lShY: 0.212,
    lShZ: 0.15,
    lElX: -1.171,
    rShX: -0.483,
    rShY: 0.004,
    rShZ: -0.3,
    rElX: -1.308 + Math.sin(t * 9) * 0.03,
    lHipX: -0.08,
    rHipX: -0.04,
  });

/** Gritando para correr: tronco à frente, braço apontando. */
export const shouting = (t: number): Pose =>
  with_({
    spineX: 0.18 + Math.sin(t * 9) * 0.02,
    neckX: -0.1,
    headX: -0.18,
    headY: Math.sin(t * 6) * 0.05,
    rShX: -1.45 + Math.sin(t * 8) * 0.08,
    rShZ: -0.35,
    rElX: -0.25,
    lShX: -0.3,
    lShZ: 0.4,
    lElX: -0.9,
    lHipX: -0.2,
    rHipX: 0.15,
    lKneeX: 0.25,
    rKneeX: 0.2,
  });

/** Fuzil apontado (coice = recuo 0..1). */
export const aiming = (t: number, recoil: number): Pose =>
  with_({
    spineX: 0.08 - recoil * 0.05,
    spineY: -0.15,
    neckX: 0.05,
    headX: 0.05,
    headY: 0.12,
    // coronha no ombro: mão direita na empunhadura, esquerda sob o guarda-mão
    rShX: -0.325 - recoil * 0.12,
    rShY: 0.753,
    rShZ: -0.496,
    rElX: -1.703,
    lShX: -1.427 - recoil * 0.12,
    lShY: -1.453,
    lShZ: -0.065,
    lElX: -1.054,
    lHipX: -0.25,
    rHipX: 0.2,
    lKneeX: 0.25,
    rKneeX: 0.12,
    rifleX: -recoil * 0.12 + Math.sin(t * 3) * 0.01,
    rifleY: -0.05,
    bob: -0.03,
  });

const STRIKE_BODY: Partial<Pose> = {
  spineX: 0.15,
  spineY: 0.2,
  lShX: -0.3,
  lShZ: 0.35,
  lElX: -0.8,
  lHipX: -0.3,
  rHipX: 0.15,
  lKneeX: 0.3,
  rKneeX: 0.15,
};
/** Braço direito: erguendo → recuado → punho no botão do painel. */
const STRIKE_ARM = {
  raise: { rShX: -0.9, rShY: 0.5, rShZ: 0, rElX: -1.7 },
  windup: { rShX: -1.346, rShY: 0.8, rShZ: 0.011, rElX: -2.028 },
  hit: { rShX: -1.274, rShY: 0.307, rShZ: 0.203, rElX: -0.764 },
} as const;
const STRIKE_WINDUP_K = 0.15;

/** Golpeando o botão de emergência (k: 0 recolhido → 1 batida). */
export const strikeButton = (k: number): Pose => {
  const [a, b, x] =
    k < STRIKE_WINDUP_K
      ? [STRIKE_ARM.raise, STRIKE_ARM.windup, k / STRIKE_WINDUP_K]
      : [
          STRIKE_ARM.windup,
          STRIKE_ARM.hit,
          (k - STRIKE_WINDUP_K) / (1 - STRIKE_WINDUP_K),
        ];
  const u = Math.min(1, Math.max(0, x));
  return with_({
    ...STRIKE_BODY,
    rShX: a.rShX + (b.rShX - a.rShX) * u,
    rShY: a.rShY + (b.rShY - a.rShY) * u,
    rShZ: a.rShZ + (b.rShZ - a.rShZ) * u,
    rElX: a.rElX + (b.rElX - a.rElX) * u,
  });
};

/** Mergulho/deslize sob a comporta (k 0 → 1). */
export const slide = (k: number): Pose =>
  with_({
    bob: -0.55 * k,
    pelvisX: -0.4 * k,
    spineX: 0.3 * k,
    lHipX: -1.3 * k,
    rHipX: -0.36 * k,
    lKneeX: 0.3,
    // perna dobrada por baixo, com a canela deitada no chão
    rKneeX: 2.3 * Math.min(1, k * 1.7),
    rAnkleX: 1.0 * Math.min(1, k * 1.7),
    lShX: -1.6 * k,
    rShX: -0.9 * k,
    lElX: -0.3,
    rElX: -0.5,
    headX: -0.3 * k,
  });

/** Sentado no chão, encostado na porta, ofegante. */
export const sitAgainstWall = (t: number, panic: number): Pose => {
  const br = Math.sin(t * (2.5 + panic * 3));
  return with_({
    // sentado no chão com os joelhos dobrados para cima e os pés no piso
    bob: -0.82,
    pelvisX: -0.15,
    spineX: -0.12 + br * 0.03 * (1 + panic),
    lHipX: -2.24,
    rHipX: -2.12,
    lHipZ: 0.18,
    rHipZ: -0.2,
    lKneeX: 1.79,
    rKneeX: 1.52,
    lAnkleX: 0.6,
    rAnkleX: 0.72,
    lShX: -0.7,
    rShX: -0.35,
    lShZ: 0.2,
    rShZ: -0.35,
    lElX: -1.1,
    rElX: -0.6,
    neckX: -0.1,
    headX: -0.12 + br * 0.03,
  });
};

/** Estendendo o braço por baixo da comporta, agachado. */
export const reaching = (t: number): Pose =>
  with_({
    bob: -0.5,
    pelvisX: 0.2,
    spineX: 0.7,
    neckX: -0.5,
    headX: -0.45,
    // ajoelhado: canela direita deitada no chão, pé esquerdo plantado
    lHipX: -1.68,
    rHipX: -0.78,
    lKneeX: 2.24,
    lAnkleX: -0.75,
    rKneeX: 2.3,
    rAnkleX: 0.38,
    rShX: -1.45 + Math.sin(t * 7) * 0.12,
    rShZ: -0.05,
    rElX: -0.1,
    lShX: -0.9,
    lShZ: 0.3,
    lElX: -0.3,
  });

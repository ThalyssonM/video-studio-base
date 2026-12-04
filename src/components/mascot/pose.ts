/**
 * Pose do mascote: só rotações e deslocamentos de corpo rígido
 * (docs/MASCOTE.md: sem squash and stretch). Ângulos em graus,
 * deslocamentos em unidades de L (largura do cubo).
 *
 * "R" e "L" são os lados DO PERSONAGEM: o braço direito (R) aparece à
 * esquerda do espectador quando ele está de frente.
 */
export type ArmPose = {
  /** Abertura lateral para fora do corpo (0 = colado, 90 = horizontal, 180 = para cima). */
  raise: number;
  /** Para a frente (+) ou para trás (-). */
  swing: number;
  /** Giro do braço em torno do próprio comprimento. */
  twist: number;
};

export type LegPose = {
  /** Para a frente (+) ou para trás (-), a partir do quadril. */
  swing: number;
};

export type MascotPose = {
  /** Posição do personagem inteiro. */
  x: number;
  y: number;
  z: number;
  /** Giro do personagem inteiro em torno do eixo vertical. */
  yaw: number;
  /** Inclinação do cubo (cabeça-corpo) sobre as pernas: lateral e frente/trás. */
  bodyRoll: number;
  bodyPitch: number;
  armR: ArmPose;
  armL: ArmPose;
  legR: LegPose;
  legL: LegPose;
  /** Balanço da borla (graus), movimento secundário. */
  tassel: number;
};

/** Olhos: `> <` é o padrão; as demais aguardam aprovação na folha de modelo. */
export type MascotExpression = "default" | "blink" | "surprised" | "attentive";

export const MASCOT_EXPRESSIONS: MascotExpression[] = [
  "default",
  "blink",
  "surprised",
  "attentive",
];

const arm = (raise: number, swing = 0, twist = 0): ArmPose => ({
  raise,
  swing,
  twist,
});

export const NEUTRAL_POSE: MascotPose = {
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  bodyRoll: 0,
  bodyPitch: 0,
  armR: arm(0),
  armL: arm(0),
  legR: { swing: 0 },
  legL: { swing: 0 },
  tassel: 0,
};

/** Pose da imagem de referência: braço direito do personagem acenando. */
export const REFERENCE_POSE: MascotPose = {
  ...NEUTRAL_POSE,
  armR: arm(124, 30, -12),
  armL: arm(14, -8, 0),
};

export type PoseDelta = {
  x?: number;
  y?: number;
  z?: number;
  yaw?: number;
  bodyRoll?: number;
  bodyPitch?: number;
  armR?: Partial<ArmPose>;
  armL?: Partial<ArmPose>;
  legR?: Partial<LegPose>;
  legL?: Partial<LegPose>;
  tassel?: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const mixArm = (a: ArmPose, b: Partial<ArmPose> | undefined, t: number) => ({
  raise: lerp(a.raise, b?.raise ?? a.raise, t),
  swing: lerp(a.swing, b?.swing ?? a.swing, t),
  twist: lerp(a.twist, b?.twist ?? a.twist, t),
});

/**
 * Leva `base` em direção aos valores absolutos de `target`, com peso `t` (0..1).
 * Campos ausentes em `target` permanecem como em `base`.
 */
export const blendPose = (
  base: MascotPose,
  target: PoseDelta,
  t: number,
): MascotPose => ({
  x: lerp(base.x, target.x ?? base.x, t),
  y: lerp(base.y, target.y ?? base.y, t),
  z: lerp(base.z, target.z ?? base.z, t),
  yaw: lerp(base.yaw, target.yaw ?? base.yaw, t),
  bodyRoll: lerp(base.bodyRoll, target.bodyRoll ?? base.bodyRoll, t),
  bodyPitch: lerp(base.bodyPitch, target.bodyPitch ?? base.bodyPitch, t),
  armR: mixArm(base.armR, target.armR, t),
  armL: mixArm(base.armL, target.armL, t),
  legR: {
    swing: lerp(base.legR.swing, target.legR?.swing ?? base.legR.swing, t),
  },
  legL: {
    swing: lerp(base.legL.swing, target.legL?.swing ?? base.legL.swing, t),
  },
  tassel: lerp(base.tassel, target.tassel ?? base.tassel, t),
});

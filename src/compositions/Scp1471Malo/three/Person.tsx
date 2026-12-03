import { HORROR_THEME } from "../../../config/theme";
import { Box, Cyl, Ico, type Mat, type V3 } from "./primitives";

const C = HORROR_THEME.colors;

/**
 * Pessoa low-poly (protagonista e policiais). Olha para +z; esquerda = +x.
 * Ângulos em radianos. Convenções:
 *  - spinePitch/headPitch > 0: inclina/olha para baixo (frente);
 *  - braço/perna: rotação X < 0 levanta para a frente; cotovelo/joelho
 *    dobram com valores positivos;
 *  - yaw > 0 gira para +x.
 */
export type PersonPose = {
  pos?: V3;
  yaw?: number;
  rootPitch?: number;
  rootRoll?: number;
  pelvisY?: number;
  spinePitch?: number;
  spineYaw?: number;
  spineRoll?: number;
  headPitch?: number;
  headYaw?: number;
  headRoll?: number;
  lArm?: V3;
  rArm?: V3;
  lElbow?: number;
  rElbow?: number;
  lHand?: V3;
  rHand?: V3;
  lLeg?: V3;
  rLeg?: V3;
  lKnee?: number;
  rKnee?: number;
  /** 0..1, expansão do peito (respiração). */
  breath?: number;
};

export type PersonVariant = "protagonist" | "officerSeated" | "officerStanding";

const blendNum = (a: number | undefined, b: number | undefined, t: number) =>
  (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t;
const blendV3 = (a: V3 | undefined, b: V3 | undefined, t: number): V3 => {
  const x = a ?? [0, 0, 0];
  const y = b ?? [0, 0, 0];
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
};

/** Interpola duas poses (todas as articulações). */
export const blendPose = (a: PersonPose, b: PersonPose, t: number): PersonPose => ({
  pos: blendV3(a.pos, b.pos, t),
  yaw: blendNum(a.yaw, b.yaw, t),
  rootPitch: blendNum(a.rootPitch, b.rootPitch, t),
  rootRoll: blendNum(a.rootRoll, b.rootRoll, t),
  pelvisY: blendNum(a.pelvisY ?? 0.92, b.pelvisY ?? 0.92, t),
  spinePitch: blendNum(a.spinePitch, b.spinePitch, t),
  spineYaw: blendNum(a.spineYaw, b.spineYaw, t),
  spineRoll: blendNum(a.spineRoll, b.spineRoll, t),
  headPitch: blendNum(a.headPitch, b.headPitch, t),
  headYaw: blendNum(a.headYaw, b.headYaw, t),
  headRoll: blendNum(a.headRoll, b.headRoll, t),
  lArm: blendV3(a.lArm, b.lArm, t),
  rArm: blendV3(a.rArm, b.rArm, t),
  lElbow: blendNum(a.lElbow, b.lElbow, t),
  rElbow: blendNum(a.rElbow, b.rElbow, t),
  lHand: blendV3(a.lHand, b.lHand, t),
  rHand: blendV3(a.rHand, b.rHand, t),
  lLeg: blendV3(a.lLeg, b.lLeg, t),
  rLeg: blendV3(a.rLeg, b.rLeg, t),
  lKnee: blendNum(a.lKnee, b.lKnee, t),
  rKnee: blendNum(a.rKnee, b.rKnee, t),
  breath: blendNum(a.breath, b.breath, t),
});

/** Poses de referência reutilizadas pelas cenas. */
export const POSES = {
  stand: {
    lArm: [0.05, 0, 0.08],
    rArm: [0.05, 0, -0.08],
    lElbow: 0.15,
    rElbow: 0.15,
  },
  /** Segurando o celular na altura do peito, olhando para ele. */
  holdPhone: {
    spinePitch: 0.08,
    headPitch: 0.45,
    lArm: [-0.35, -0.75, -0.12],
    rArm: [-0.35, 0.75, 0.12],
    lElbow: 1.75,
    rElbow: 1.75,
    lHand: [0.3, 0, 0],
    rHand: [0.3, 0, 0],
  },
  /** Sentado (cadeira/sofá de ~0,45 m). */
  sit: {
    pelvisY: 0.5,
    lLeg: [-1.5, 0, 0.06],
    rLeg: [-1.5, 0, -0.06],
    lKnee: 1.5,
    rKnee: 1.5,
    lArm: [-0.3, 0, 0.12],
    rArm: [-0.3, 0, -0.12],
    lElbow: 0.8,
    rElbow: 0.8,
  },
} satisfies Record<string, PersonPose>;

type Look = {
  torso: string;
  torsoDark: string;
  sleeve: string;
  legs: string;
  shoe: string;
  hood: boolean;
  cap: boolean;
  badge: boolean;
};

const LOOKS: Record<PersonVariant, Look> = {
  protagonist: {
    torso: C.hoodie,
    torsoDark: C.hoodieDark,
    sleeve: C.hoodie,
    legs: C.jeans,
    shoe: C.shoe,
    hood: true,
    cap: false,
    badge: false,
  },
  officerSeated: {
    torso: C.uniform,
    torsoDark: C.uniformPants,
    sleeve: C.uniform,
    legs: C.uniformPants,
    shoe: C.shoe,
    hood: false,
    cap: false,
    badge: true,
  },
  officerStanding: {
    torso: C.uniform,
    torsoDark: C.uniformPants,
    sleeve: C.uniform,
    legs: C.uniformPants,
    shoe: C.shoe,
    hood: false,
    cap: true,
    badge: true,
  },
};

const m = (c: string, extra: Partial<Mat> = {}): Mat => ({ c, rough: 0.9, rim: 0.45, ...extra });

const Limb: React.FC<{
  len: number;
  r0: number;
  r1: number;
  color: string;
  children?: React.ReactNode;
}> = ({ len, r0, r1, color, children }) => (
  <>
    <Cyl p={[0, -len / 2, 0]} rt={r0} rb={r1} h={len} seg={6} m={m(color)} />
    <group position={[0, -len, 0]}>{children}</group>
  </>
);

export const Person: React.FC<{
  pose: PersonPose;
  variant?: PersonVariant;
  /** Celular na mão direita (tela acesa ilumina o rosto). */
  phone?: { lit: number } | null;
}> = ({ pose, variant = "protagonist", phone = null }) => {
  const look = LOOKS[variant];
  const p = pose;
  const pelvisY = p.pelvisY ?? 0.92;
  const breath = 1 + (p.breath ?? 0) * 0.03;
  const skin = m(C.skin, { rough: 0.7, rim: 0.15 });

  return (
    <group position={p.pos} rotation={[p.rootPitch ?? 0, p.yaw ?? 0, p.rootRoll ?? 0]}>
      <group position={[0, pelvisY, 0]}>
        {/* Quadril */}
        <Box s={[0.33, 0.18, 0.21]} m={m(look.legs)} />
        {/* Pernas */}
        {([1, -1] as const).map((side) => {
          const leg = side === 1 ? p.lLeg : p.rLeg;
          const knee = side === 1 ? p.lKnee : p.rKnee;
          return (
            <group key={side} position={[0.095 * side, -0.05, 0]} rotation={leg ?? [0, 0, 0]}>
              <Limb len={0.44} r0={0.078} r1={0.06} color={look.legs}>
                <group rotation={[knee ?? 0, 0, 0]}>
                  <Limb len={0.42} r0={0.056} r1={0.045} color={look.legs}>
                    <Box p={[0, -0.02, 0.05]} s={[0.1, 0.07, 0.26]} m={m(look.shoe)} />
                  </Limb>
                </group>
              </Limb>
            </group>
          );
        })}
        {/* Tronco */}
        <group rotation={[p.spinePitch ?? 0, p.spineYaw ?? 0, p.spineRoll ?? 0]}>
          <group scale={[breath, 1, breath]}>
            <Cyl
              p={[0, 0.26, 0]}
              rt={0.235}
              rb={0.19}
              h={0.5}
              seg={6}
              sc={[1, 1, 0.6]}
              m={m(look.torso)}
            />
            <Box p={[0, 0.47, 0]} s={[0.44, 0.1, 0.22]} m={m(look.torso)} />
          </group>
          {look.hood ? (
            <Ico p={[0, 0.5, -0.12]} sc={[0.16, 0.09, 0.09]} detail={0} m={m(look.torsoDark)} />
          ) : null}
          {look.badge ? (
            <>
              <Box p={[0.1, 0.38, 0.14]} s={[0.05, 0.06, 0.01]} m={m(C.badge, { metal: 0.6, rough: 0.4 })} />
              <Box p={[0, 0.03, 0]} s={[0.36, 0.06, 0.24]} m={m("#0d0f13")} />
            </>
          ) : null}
          {/* Pescoço e cabeça */}
          <Cyl p={[0, 0.55, 0]} rt={0.05} rb={0.058} h={0.1} seg={6} m={skin} />
          <group
            position={[0, 0.6, 0.0]}
            rotation={[p.headPitch ?? 0, p.headYaw ?? 0, p.headRoll ?? 0]}
          >
            <Ico p={[0, 0.11, 0.01]} sc={[0.093, 0.115, 0.104]} m={skin} />
            {/* Cabelo */}
            <Ico p={[0, 0.16, -0.012]} sc={[0.1, 0.075, 0.108]} m={m(C.hair)} />
            <Ico p={[0, 0.12, -0.04]} sc={[0.098, 0.085, 0.085]} m={m(C.hair)} />
            {/* Rosto mínimo */}
            <Box p={[0, 0.095, 0.105]} s={[0.026, 0.04, 0.03]} m={skin} />
            <Box p={[0.034, 0.125, 0.094]} s={[0.022, 0.01, 0.01]} m={m("#0b0907")} />
            <Box p={[-0.034, 0.125, 0.094]} s={[0.022, 0.01, 0.01]} m={m("#0b0907")} />
            <Box p={[0.094, 0.11, 0.0]} s={[0.02, 0.045, 0.03]} m={skin} />
            <Box p={[-0.094, 0.11, 0.0]} s={[0.02, 0.045, 0.03]} m={skin} />
            {look.cap ? (
              <>
                <Cyl p={[0, 0.2, -0.005]} rt={0.1} rb={0.108} h={0.07} seg={8} m={m("#141b29")} />
                <Box p={[0, 0.172, 0.11]} s={[0.17, 0.012, 0.08]} m={m("#0f141f")} />
              </>
            ) : null}
          </group>
          {/* Braços */}
          {([1, -1] as const).map((side) => {
            const arm = side === 1 ? p.lArm : p.rArm;
            const elbow = side === 1 ? p.lElbow : p.rElbow;
            const hand = side === 1 ? p.lHand : p.rHand;
            return (
              <group key={side} position={[0.215 * side, 0.45, 0]} rotation={arm ?? [0, 0, 0]}>
                <Limb len={0.29} r0={0.058} r1={0.05} color={look.sleeve}>
                  <group rotation={[-(elbow ?? 0), 0, 0]}>
                    <Limb len={0.26} r0={0.05} r1={0.042} color={look.sleeve}>
                      <group rotation={hand ?? [0, 0, 0]}>
                        <Box p={[0, -0.05, 0]} s={[0.075, 0.1, 0.035]} m={skin} />
                        {side === -1 && phone ? <HeldPhone lit={phone.lit} /> : null}
                      </group>
                    </Limb>
                  </group>
                </Limb>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
};

/** Celular segurado: tela emissiva + luz fria que ilumina o rosto. */
const HeldPhone: React.FC<{ lit: number }> = ({ lit }) => (
  <group position={[0.02, -0.08, 0.03]} rotation={[-0.2, 0, -0.5]}>
    <Box s={[0.075, 0.155, 0.009]} m={m(C.phoneBody, { rough: 0.4 })} cast={false} />
    <mesh position={[0, 0, 0.0052]}>
      <planeGeometry args={[0.068, 0.145]} />
      <meshBasicMaterial color={C.phoneLight} transparent opacity={0.15 + 0.85 * lit} toneMapped={false} />
    </mesh>
    {lit > 0.01 ? (
      <pointLight
        position={[0, 0, 0.12]}
        color={C.phoneLight}
        intensity={0.5 * lit}
        distance={2.2}
        decay={2}
      />
    ) : null}
  </group>
);

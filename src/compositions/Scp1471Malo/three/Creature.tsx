import { useMemo } from "react";
import * as THREE from "three";
import { HORROR_THEME } from "../../../config/theme";
import { Box, Cyl, Ico, jitterGeometry, Std, type Mat, type V3 } from "./primitives";

const C = HORROR_THEME.colors;

/**
 * SCP-1471 (versão original do estúdio): figura humanoide alta (~2,45 m),
 * corpo escuro e irregular, braços longos e crânio canino claro.
 * Mesma malha em todas as cenas; só a pose muda. Olha para +z.
 * Postura sempre observadora: nada de avanço, garras ou ataque.
 */
export type CreaturePose = {
  pos?: V3;
  yaw?: number;
  /** 0 = em pé, 1 = sentada. */
  sit?: number;
  /** Inclinação do tronco para a frente (rad). */
  lean?: number;
  headYaw?: number;
  headPitch?: number;
  /** Inclinação lateral da cabeça (curiosidade). */
  headTilt?: number;
  /** 0..1: levanta a mão direita, palma aberta para a frente. */
  raiseHand?: number;
  /** -1..1: leve aceno da mão levantada. */
  wave?: number;
  /** Quadro atual, para respiração e microajustes de idle. */
  frame?: number;
};

const body: Mat = { c: C.creatureBody, rough: 0.95, rim: 1 };
const fur: Mat = { c: C.creatureFur, rough: 1, rim: 0.8 };
const bone: Mat = { c: C.bone, rough: 0.72 };
const boneDark: Mat = { c: C.boneDark, rough: 0.8 };
const socket: Mat = { c: C.socket, rough: 1 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const JaggedLimb: React.FC<{
  len: number;
  r0: number;
  r1: number;
  seed: number;
  children?: React.ReactNode;
}> = ({ len, r0, r1, seed, children }) => {
  const geo = useMemo(
    () => jitterGeometry(new THREE.CylinderGeometry(r0, r1, len, 6, 3), Math.min(r0, r1) * 0.5, seed),
    [len, r0, r1, seed],
  );
  return (
    <>
      <mesh geometry={geo} position={[0, -len / 2, 0]} castShadow receiveShadow>
        <Std m={body} />
      </mesh>
      <group position={[0, -len, 0]}>{children}</group>
    </>
  );
};

/** Crânio canino: caixa craniana alongada, focinho longo, mandíbula, órbitas vazias. */
export const DogSkull: React.FC = () => {
  const cranium = useMemo(
    () => jitterGeometry(new THREE.IcosahedronGeometry(1, 1), 0.07, 41),
    [],
  );
  const snout = useMemo(
    () => jitterGeometry(new THREE.CylinderGeometry(0.026, 0.06, 0.3, 6, 3), 0.006, 42),
    [],
  );
  return (
    <group>
      {/* caixa craniana (estreita e comprida) */}
      <mesh geometry={cranium} position={[0, 0.01, -0.03]} scale={[0.092, 0.088, 0.13]} castShadow receiveShadow>
        <Std m={bone} />
      </mesh>
      {/* crista sagital */}
      <Box p={[0, 0.088, -0.06]} r={[0.18, 0, 0]} s={[0.014, 0.035, 0.15]} m={bone} />
      {/* testa descendo para o focinho */}
      <Box p={[0, 0.03, 0.085]} r={[0.5, 0, 0]} s={[0.085, 0.03, 0.09]} m={bone} />
      {/* focinho longo apontando para +z */}
      <mesh geometry={snout} position={[0, -0.022, 0.2]} rotation={[Math.PI / 2 + 0.06, 0, 0]} scale={[1, 1, 0.78]} castShadow>
        <Std m={bone} />
      </mesh>
      {/* ponte nasal */}
      <Box p={[0, 0.012, 0.215]} r={[0.1, 0, 0]} s={[0.03, 0.014, 0.2]} m={bone} />
      {/* arcos zigomáticos (abertos para os lados) */}
      <Box p={[0.078, -0.03, 0.045]} r={[0, 0.42, 0]} s={[0.018, 0.028, 0.12]} m={boneDark} />
      <Box p={[-0.078, -0.03, 0.045]} r={[0, -0.42, 0]} s={[0.018, 0.028, 0.12]} m={boneDark} />
      {/* mandíbula longa, levemente aberta */}
      <Cyl
        p={[0, -0.072, 0.15]}
        r={[Math.PI / 2 + 0.2, 0, 0]}
        rt={0.018}
        rb={0.042}
        h={0.27}
        seg={5}
        sc={[1, 1, 0.7]}
        m={boneDark}
      />
      {/* órbitas grandes, na transição crânio-focinho, voltadas para os lados/frente */}
      <Ico p={[0.05, 0.022, 0.07]} sc={[0.03, 0.03, 0.036]} detail={0} m={socket} cast={false} />
      <Ico p={[-0.05, 0.022, 0.07]} sc={[0.03, 0.03, 0.036]} detail={0} m={socket} cast={false} />
      {/* narinas */}
      <Ico p={[0, -0.018, 0.345]} sc={[0.018, 0.013, 0.01]} detail={0} m={socket} cast={false} />
      {/* caninos e dentes */}
      {[-1, 1].map((s) =>
        [0, 1, 2, 3].map((i) => (
          <Cyl
            key={`${s}-${i}`}
            p={[0.026 * s - 0.002 * i * s, -0.05, 0.3 - i * 0.032]}
            r={[Math.PI, 0, 0]}
            rt={i === 0 ? 0.007 : 0.005}
            rb={0.0}
            h={i === 0 ? 0.04 : 0.022}
            seg={4}
            m={bone}
            cast={false}
          />
        )),
      )}
    </group>
  );
};

/** Mão longa: palma + quatro dedos finos + polegar. */
const Hand: React.FC<{ curl: number; spread: number }> = ({ curl, spread }) => (
  <group>
    <Box p={[0, -0.06, 0]} s={[0.085, 0.12, 0.028]} m={body} />
    {[-1.5, -0.5, 0.5, 1.5].map((k, i) => (
      <group
        key={k}
        position={[k * 0.021, -0.115, 0]}
        rotation={[curl * (0.6 + i * 0.08), 0, k * 0.07 * spread]}
      >
        <Cyl p={[0, -0.075, 0]} rt={0.008} rb={0.005} h={0.15 + (i === 1 || i === 2 ? 0.02 : 0)} seg={4} m={body} />
      </group>
    ))}
    <group position={[0.05, -0.05, 0.01]} rotation={[0, 0, 0.7 * spread]}>
      <Cyl p={[0, -0.05, 0]} rt={0.009} rb={0.006} h={0.1} seg={4} m={body} />
    </group>
  </group>
);

export const Creature: React.FC<{ pose?: CreaturePose }> = ({ pose = {} }) => {
  const f = pose.frame ?? 0;
  const sit = pose.sit ?? 0;
  const raise = pose.raiseHand ?? 0;
  const wave = pose.wave ?? 0;
  // Respiração lenta e quase imperceptível.
  const breath = 1 + Math.sin((f / 30) * 1.3) * 0.018;
  const idleTilt = Math.sin((f / 30) * 0.45) * 0.03;

  const torsoGeo = useMemo(
    () => jitterGeometry(new THREE.CylinderGeometry(0.2, 0.13, 0.74, 7, 4), 0.05, 7),
    [],
  );
  const chestGeo = useMemo(
    () => jitterGeometry(new THREE.IcosahedronGeometry(1, 1), 0.12, 9),
    [],
  );
  const tufts = useMemo(() => {
    const out: { p: V3; r: V3; h: number }[] = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      out.push({
        p: [Math.cos(a) * 0.15, 0.66 + Math.sin(i * 2.1) * 0.03, Math.sin(a) * 0.1 - 0.02],
        r: [Math.sin(a) * 0.9 + 0.4, 0, -Math.cos(a) * 0.9],
        h: 0.16 + ((i * 37) % 7) * 0.012,
      });
    }
    return out;
  }, []);

  const pelvisY = lerp(1.25, 0.6, sit);
  const thigh: V3 = [lerp(0.02, -1.45, sit), 0, 0];
  const knee = lerp(0.04, 1.5, sit);
  const lean = (pose.lean ?? 0.12) + lerp(0, -0.12, sit);

  // Braço direito (-x): pendurado → aberto para o lado, antebraço erguido (aceno).
  const rShoulder: V3 = [lerp(0.06, -1.35, raise), lerp(0, -0.25, raise), lerp(-0.05, -1.25, raise)];
  const rElbow = lerp(0.12, 1.6, raise);
  const rHandRot: V3 = [lerp(0.05, -0.1, raise), lerp(0, -0.25, raise), wave * 0.18 * raise];
  const lShoulder: V3 = sit > 0.5 ? [-0.55, 0, 0.12] : [0.08, 0, 0.06];
  const lElbow = sit > 0.5 ? 0.75 : 0.14;

  return (
    <group position={pose.pos} rotation={[0, pose.yaw ?? 0, 0]}>
      <group position={[0, pelvisY, 0]}>
        <Box s={[0.28, 0.16, 0.18]} m={body} />
        {/* Pernas */}
        {[1, -1].map((side) => (
          <group key={side} position={[0.09 * side, -0.04, 0]} rotation={[thigh[0], 0, side * 0.02]}>
            <JaggedLimb len={0.62} r0={0.07} r1={0.045} seed={20 + side}>
              <group rotation={[knee, 0, 0]}>
                <JaggedLimb len={0.6} r0={0.045} r1={0.03} seed={30 + side}>
                  <Box p={[0, -0.01, 0.06]} s={[0.07, 0.04, 0.2]} m={body} />
                </JaggedLimb>
              </group>
            </JaggedLimb>
          </group>
        ))}
        {/* Tronco esguio, levemente curvado */}
        <group rotation={[lean, 0, 0]}>
          <group scale={[breath, 1, breath]}>
            <mesh geometry={torsoGeo} position={[0, 0.4, 0]} scale={[1, 1, 0.62]} castShadow receiveShadow>
              <Std m={body} />
            </mesh>
            <mesh geometry={chestGeo} position={[0, 0.6, 0.015]} scale={[0.22, 0.16, 0.14]} castShadow>
              <Std m={fur} />
            </mesh>
          </group>
          {/* Tufos irregulares nos ombros (silhueta) */}
          {tufts.map((t, i) => (
            <Cyl key={i} p={t.p} r={t.r} rt={0.0} rb={0.035} h={t.h} seg={4} m={fur} />
          ))}
          {/* Pescoço projetado para a frente */}
          <group position={[0, 0.76, 0.02]} rotation={[0.55, 0, 0]}>
            <Cyl p={[0, 0.08, 0]} rt={0.045} rb={0.06} h={0.18} seg={6} m={body} />
            <group
              position={[0, 0.2, 0.02]}
              rotation={[
                -0.45 + (pose.headPitch ?? 0),
                pose.headYaw ?? 0,
                (pose.headTilt ?? 0) + idleTilt,
              ]}
            >
              <DogSkull />
            </group>
          </group>
          {/* Braço esquerdo (+x), pendurado */}
          <group position={[0.2, 0.68, 0]} rotation={lShoulder}>
            <JaggedLimb len={0.56} r0={0.05} r1={0.036} seed={50}>
              <group rotation={[-lElbow, 0, 0]}>
                <JaggedLimb len={0.55} r0={0.036} r1={0.026} seed={51}>
                  <group rotation={[0, 0, 0.1]}>
                    <Hand curl={0.35} spread={0.4} />
                  </group>
                </JaggedLimb>
              </group>
            </JaggedLimb>
          </group>
          {/* Braço direito (-x), o que se levanta */}
          <group position={[-0.2, 0.68, 0]} rotation={rShoulder}>
            <JaggedLimb len={0.56} r0={0.05} r1={0.036} seed={60}>
              <group rotation={[-rElbow, 0, 0]}>
                <JaggedLimb len={0.55} r0={0.036} r1={0.026} seed={61}>
                  <group rotation={rHandRot}>
                    <Hand curl={lerp(0.35, 0.05, raise)} spread={lerp(0.4, 1, raise)} />
                  </group>
                </JaggedLimb>
              </group>
            </JaggedLimb>
          </group>
        </group>
      </group>
    </group>
  );
};

import { useMemo } from "react";
import * as THREE from "three";
import { HORROR } from "../../config/theme";
import type { Vec3 } from "./util";

const C = HORROR.colors;

/** Ângulos das articulações (radianos). Convenção: rotação X negativa = para frente. */
export type Pose = {
  /** Deslocamento vertical do quadril (respiração, passos). */
  bob: number;
  torsoPitch: number; // + inclina para frente
  torsoYaw: number;
  torsoRoll: number;
  headYaw: number;
  headPitch: number; // + olha para baixo
  headRoll: number;
  lShoulder: [number, number]; // [x, z]
  rShoulder: [number, number];
  lElbow: number; // negativo dobra para frente
  rElbow: number;
  lHip: number;
  rHip: number;
  lKnee: number; // positivo dobra para trás
  rKnee: number;
  /** Agachamento (0..1): baixa quadril e dobra joelhos. */
  crouch: number;
};

export const BASE_POSE: Pose = {
  bob: 0,
  torsoPitch: 0,
  torsoYaw: 0,
  torsoRoll: 0,
  headYaw: 0,
  headPitch: 0,
  headRoll: 0,
  lShoulder: [0, 0.08],
  rShoulder: [0, -0.08],
  lElbow: -0.15,
  rElbow: -0.15,
  lHip: 0,
  rHip: 0,
  lKnee: 0,
  rKnee: 0,
  crouch: 0,
};

export type Expression = {
  /** Medo: sobrancelhas erguidas e juntas, olhos arregalados. */
  fear: number;
  /** Abertura da boca (0..1). */
  mouth: number;
  /** Olhar (pupilas) para os lados, -1..1. */
  gazeX: number;
  /** Piscar (0 aberto, 1 fechado). */
  blink: number;
  /** Tristeza/luto: sobrancelhas caídas para fora. */
  grief: number;
};

export const NEUTRAL: Expression = {
  fear: 0,
  mouth: 0,
  gazeX: 0,
  blink: 0,
  grief: 0,
};

export type Variant = "narrator" | "darwalks" | "guard";

type Props = {
  variant: Variant;
  pose: Pose;
  expression?: Expression;
  position?: Vec3;
  rotationY?: number;
  /** Mão direita segurando um rádio. */
  holdRadio?: boolean;
  /** Mão esquerda segurando um tablet com LEDs verdes. */
  holdTablet?: boolean;
  /** Lanterna na mão direita (seguranças). */
  holdFlashlight?: boolean;
  radioLed?: number;
};

const mat = (color: string, rough = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05, flatShading: true, ...extra });

const useMaterials = (variant: Variant) =>
  useMemo(() => {
    const skin = variant === "darwalks" ? C.skinDarwalks : C.skinNarrator;
    const hair = variant === "darwalks" ? C.hairDarwalks : C.hairNarrator;
    const coat = variant === "guard" ? C.guard : C.labCoat;
    return {
      skin: mat(skin, 0.7),
      hair: mat(hair, 0.95),
      coat: mat(coat, 0.85),
      coatShade: mat(variant === "guard" ? C.guard : C.labCoatShade, 0.85),
      shirt: mat(C.uniform, 0.9),
      pants: mat(C.pants, 0.9),
      shoes: mat(C.shoes, 0.6),
      eyeWhite: mat(C.eyeWhite, 0.4),
      eye: mat(C.eyes, 0.3),
      mouth: mat("#2a0f0c", 0.9),
      badge: mat(C.badge, 0.5),
      badgeStripe: mat(C.signalRed, 0.5, { emissive: C.signalRed, emissiveIntensity: 0.2 }),
      glasses: mat("#111214", 0.3),
      device: mat("#16181b", 0.5),
      led: mat(C.signalGreen, 0.3, { emissive: C.signalGreen, emissiveIntensity: 2 }),
      ledRed: mat(C.signalRed, 0.3, { emissive: C.signalRed, emissiveIntensity: 2 }),
      screen: mat("#0d2a18", 0.3, { emissive: C.monitor, emissiveIntensity: 0.9 }),
      helmet: mat("#15181c", 0.5),
    };
  }, [variant]);

type M = ReturnType<typeof useMaterials>;

/** Membro: pivô na articulação, malha pendurada abaixo. */
const Limb: React.FC<{
  length: number;
  rTop: number;
  rBottom: number;
  material: THREE.Material;
  children?: React.ReactNode;
}> = ({ length, rTop, rBottom, material, children }) => (
  <>
    <mesh position={[0, -length / 2, 0]} material={material}>
      <cylinderGeometry args={[rTop, rBottom, length, 6]} />
    </mesh>
    <group position={[0, -length, 0]}>{children}</group>
  </>
);

const Head: React.FC<{ m: M; variant: Variant; e: Expression }> = ({ m, variant, e }) => {
  const eyeOpen = Math.max(0.08, 1 - e.blink) * (1 + e.fear * 0.45);
  const browLift = e.fear * 0.022 + e.grief * 0.006;
  const browTilt = e.fear * 0.35 - e.grief * 0.4;
  const isGuard = variant === "guard";
  return (
    <group>
      {/* crânio */}
      <mesh material={m.skin} scale={[0.105, 0.13, 0.115]}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      {/* queixo / mandíbula */}
      <mesh material={m.skin} position={[0, -0.072, 0.012]} scale={[0.07, 0.045, 0.075]}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      {/* nariz */}
      <mesh material={m.skin} position={[0, -0.01, 0.118]} rotation={[0.3, 0, 0]}>
        <coneGeometry args={[0.018, 0.045, 4]} />
      </mesh>
      {/* orelhas */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={m.skin} position={[s * 0.104, 0, -0.005]} scale={[0.02, 0.035, 0.025]}>
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
      {/* olhos */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.04, 0.018, 0.098]}>
          <mesh material={m.eyeWhite} scale={[0.021, 0.013 * eyeOpen, 0.01]}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
          <mesh
            material={m.eye}
            position={[e.gazeX * 0.008, 0, 0.008]}
            scale={[0.0085 * (1 - e.fear * 0.25), 0.0085 * Math.min(1, eyeOpen), 0.005]}
          >
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
          {/* sobrancelha */}
          <mesh
            material={m.hair}
            position={[0, 0.03 + browLift, 0.006]}
            rotation={[0, 0, s * browTilt]}
          >
            <boxGeometry args={[0.04, 0.009, 0.012]} />
          </mesh>
        </group>
      ))}
      {/* boca */}
      <mesh
        material={m.mouth}
        position={[0, -0.058 - e.mouth * 0.008, 0.103]}
        scale={[1 - e.mouth * 0.25, 0.2 + e.mouth * 1.6, 1]}
      >
        <boxGeometry args={[0.042, 0.012, 0.012]} />
      </mesh>
      {/* cabelo / capacete */}
      {isGuard ? (
        <mesh material={m.helmet} position={[0, 0.045, -0.005]} scale={[0.125, 0.11, 0.135]}>
          <sphereGeometry args={[1, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </mesh>
      ) : (
        <mesh
          material={m.hair}
          position={[0, 0.045, -0.018]}
          scale={variant === "darwalks" ? [0.112, 0.1, 0.122] : [0.11, 0.095, 0.12]}
        >
          <sphereGeometry args={[1, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        </mesh>
      )}
      {variant === "darwalks" ? (
        <>
          {/* barba curta */}
          <mesh material={m.hair} position={[0, -0.078, 0.03]} scale={[0.08, 0.05, 0.08]}>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
          {/* óculos */}
          {[-1, 1].map((s) => (
            <mesh key={s} material={m.glasses} position={[s * 0.04, 0.018, 0.118]}>
              <torusGeometry args={[0.024, 0.004, 4, 6]} />
            </mesh>
          ))}
          <mesh material={m.glasses} position={[0, 0.022, 0.12]}>
            <boxGeometry args={[0.03, 0.004, 0.004]} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

/** Pesquisador (ou segurança) low-poly com articulações animáveis. */
export const Researcher: React.FC<Props> = ({
  variant,
  pose,
  expression = NEUTRAL,
  position = [0, 0, 0],
  rotationY = 0,
  holdRadio,
  holdTablet,
  holdFlashlight,
  radioLed = 0,
}) => {
  const m = useMaterials(variant);
  const p = pose;
  const crouchDrop = p.crouch * 0.32;
  const hipY = 0.93 + p.bob - crouchDrop;
  const kneeExtra = p.crouch * 1.2;
  const hipExtra = -p.crouch * 0.9;
  const coatLong = variant !== "guard";
  const scale = variant === "darwalks" ? 1.03 : 1;

  const leg = (side: 1 | -1, hip: number, knee: number) => (
    <group position={[side * 0.1, 0, 0]} rotation={[hip + hipExtra, 0, side * 0.02]}>
      <Limb length={0.45} rTop={0.075} rBottom={0.06} material={m.pants}>
        <group rotation={[knee + kneeExtra, 0, 0]}>
          <Limb length={0.44} rTop={0.058} rBottom={0.045} material={m.pants}>
            <mesh material={m.shoes} position={[0, 0.02, 0.05]}>
              <boxGeometry args={[0.1, 0.07, 0.24]} />
            </mesh>
          </Limb>
        </group>
      </Limb>
    </group>
  );

  const arm = (side: 1 | -1, sh: [number, number], elbow: number, holding: React.ReactNode) => (
    <group position={[side * 0.235, 0.5, 0]} rotation={[sh[0], 0, sh[1]]}>
      <mesh material={m.coat} position={[0, -0.02, 0]} scale={[0.085, 0.07, 0.085]}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <Limb length={0.3} rTop={0.06} rBottom={0.052} material={m.coat}>
        <group rotation={[elbow, 0, 0]}>
          <Limb length={0.28} rTop={0.05} rBottom={0.045} material={m.coat}>
            <mesh material={m.skin} position={[0, -0.05, 0]} scale={[0.04, 0.06, 0.03]}>
              <icosahedronGeometry args={[1, 0]} />
            </mesh>
            <group position={[0, -0.08, 0.02]}>{holding}</group>
          </Limb>
        </group>
      </Limb>
    </group>
  );

  const radio = holdRadio ? (
    <group rotation={[-1.2, 0, 0]}>
      <mesh material={m.device}>
        <boxGeometry args={[0.06, 0.16, 0.035]} />
      </mesh>
      <mesh material={m.device} position={[0.018, 0.12, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.1, 4]} />
      </mesh>
      <mesh material={m.ledRed} position={[-0.015, 0.07, 0.019]} scale={0.3 + radioLed}>
        <boxGeometry args={[0.012, 0.012, 0.005]} />
      </mesh>
    </group>
  ) : null;

  const tablet = holdTablet ? (
    <group rotation={[-1.25, 0, 0.1]} position={[-0.05, 0, 0.06]}>
      <mesh material={m.device}>
        <boxGeometry args={[0.24, 0.17, 0.015]} />
      </mesh>
      <mesh material={m.screen} position={[0, 0, 0.009]}>
        <boxGeometry args={[0.21, 0.14, 0.002]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={m.led} position={[-0.07 + i * 0.045, -0.04, 0.012]}>
          <boxGeometry args={[0.018, 0.018, 0.003]} />
        </mesh>
      ))}
    </group>
  ) : null;

  const flashlight = holdFlashlight ? (
    <group rotation={[-1.5, 0, 0]}>
      <mesh material={m.device}>
        <cylinderGeometry args={[0.025, 0.02, 0.18, 6]} />
      </mesh>
    </group>
  ) : null;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, hipY, 0]}>
        {leg(1, p.lHip, p.lKnee)}
        {leg(-1, p.rHip, p.rKnee)}
        {/* quadril */}
        <mesh material={m.pants} position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.17, 0.16, 0.14, 6]} />
        </mesh>
        <group rotation={[p.torsoPitch, p.torsoYaw, p.torsoRoll]}>
          {/* barra do jaleco */}
          {coatLong ? (
            <mesh material={m.coatShade} position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.19, 0.235, 0.42, 7, 1, true]} />
            </mesh>
          ) : null}
          {/* tronco */}
          <mesh material={m.shirt} position={[0, 0.3, 0.02]}>
            <cylinderGeometry args={[0.2, 0.17, 0.5, 7]} />
          </mesh>
          {/* jaleco aberto na frente (duas lapelas) */}
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              material={m.coat}
              position={[s * 0.1, 0.3, 0.0]}
              rotation={[0, s * 0.25, 0]}
            >
              <boxGeometry args={[0.24, 0.52, 0.36]} />
            </mesh>
          ))}
          {/* crachá */}
          <mesh material={m.badge} position={[0.11, 0.38, 0.19]}>
            <boxGeometry args={[0.06, 0.08, 0.01]} />
          </mesh>
          <mesh material={m.badgeStripe} position={[0.11, 0.405, 0.196]}>
            <boxGeometry args={[0.06, 0.015, 0.004]} />
          </mesh>
          {/* gola */}
          <mesh material={m.coat} position={[0, 0.54, 0]}>
            <cylinderGeometry args={[0.08, 0.15, 0.08, 6]} />
          </mesh>
          {/* pescoço e cabeça */}
          <mesh material={m.skin} position={[0, 0.59, 0]}>
            <cylinderGeometry args={[0.05, 0.055, 0.09, 6]} />
          </mesh>
          <group position={[0, 0.74, 0.01]} rotation={[p.headPitch, p.headYaw, p.headRoll]}>
            <Head m={m} variant={variant} e={expression} />
          </group>
          {arm(1, p.lShoulder, p.lElbow, tablet)}
          {arm(-1, p.rShoulder, p.rElbow, radio ?? flashlight)}
        </group>
      </group>
    </group>
  );
};

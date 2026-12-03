import { useMemo } from "react";
import * as THREE from "three";
import { CINEMATIC } from "../../config/theme";
import { STAGE } from "../../config/layout";
import type { Pose } from "./poses";
import { Spot } from "../fx/Fx";

/**
 * Pessoa low-poly com proporções realistas (≈1,78 m), articulada por pose.
 * Figurinos fixos por personagem garantem aparência consistente:
 * - narrator: técnico de segurança da Fundação (macacão grafite, colete, faixas refletivas)
 * - daruoxx: pesquisador (jaleco claro, óculos de proteção, luvas, crachá)
 * - guard: equipe de segurança (tático preto, capacete, fuzil)
 */

export type Outfit = "narrator" | "daruoxx" | "guard";

export type Expression = {
  /** 0 = neutro, 1 = pavor (sobrancelhas internas erguidas, olhos arregalados). */
  fear?: number;
  /** Abertura da boca (0..1): grito/fala ofegante. */
  mouth?: number;
  /** Olhos fechados (0..1). */
  blink?: number;
};

type Props = {
  outfit: Outfit;
  pose: Pose;
  expression?: Expression;
  position?: readonly [number, number, number];
  rotationY?: number;
  /** Lanterna no capacete (equipe de resposta). */
  headlamp?: boolean;
  /** Clarão do disparo do fuzil (0..1). */
  muzzle?: number;
};

const C = CINEMATIC.colors;
const S = STAGE.personHeight / 1.78;

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, roughness = 0.85, metalness = 0.05) => {
  const key = `${color}-${roughness}-${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      flatShading: true,
    });
    matCache.set(key, m);
  }
  return m;
};

type Look = {
  top: string;
  sleeve: string;
  pants: string;
  boots: string;
  skin: string;
  hair: string;
  hands: string;
  coat: boolean;
  vest: boolean;
  helmet: boolean;
  glasses: boolean;
  stripes: boolean;
  rifle: boolean;
};

const LOOKS: Record<Outfit, Look> = {
  narrator: {
    top: C.uniform,
    sleeve: C.uniform,
    pants: C.uniformDark,
    boots: C.boots,
    skin: C.skinA,
    hair: C.hairDark,
    hands: C.skinA,
    coat: false,
    vest: true,
    helmet: false,
    glasses: false,
    stripes: true,
    rifle: false,
  },
  daruoxx: {
    top: C.shirt,
    sleeve: C.labCoat,
    pants: C.trousers,
    boots: C.boots,
    skin: C.skinB,
    hair: C.hairBrown,
    hands: C.glove,
    coat: true,
    vest: false,
    helmet: false,
    glasses: true,
    stripes: false,
    rifle: false,
  },
  guard: {
    top: C.guard,
    sleeve: C.guard,
    pants: C.guard,
    boots: C.boots,
    skin: C.skinA,
    hair: C.hairDark,
    hands: C.guard,
    coat: false,
    vest: true,
    helmet: true,
    glasses: false,
    stripes: false,
    rifle: true,
  },
};

const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  limb: new THREE.CylinderGeometry(0.85, 1, 1, 6, 1),
  head: new THREE.IcosahedronGeometry(1, 2),
  ico: new THREE.IcosahedronGeometry(1, 0),
  sphere: new THREE.IcosahedronGeometry(1, 1),
  cone: new THREE.ConeGeometry(1, 1, 4),
};

const B: React.FC<{
  m: THREE.Material;
  p?: readonly [number, number, number];
  s: readonly [number, number, number];
  r?: readonly [number, number, number];
  g?: THREE.BufferGeometry;
  shadow?: boolean;
}> = ({ m, p = [0, 0, 0], s, r = [0, 0, 0], g = geo.box, shadow = true }) => (
  <mesh
    geometry={g}
    material={m}
    position={p as [number, number, number]}
    scale={s as [number, number, number]}
    rotation={r as [number, number, number]}
    castShadow={shadow}
    receiveShadow={shadow}
  />
);

// ---------------------------------------------------------------- cinemática direta

const node = (
  parent: THREE.Object3D,
  p: readonly [number, number, number],
  r: readonly [number, number, number] = [0, 0, 0],
) => {
  const o = new THREE.Object3D();
  o.position.set(p[0], p[1], p[2]);
  o.rotation.set(r[0], r[1], r[2]);
  parent.add(o);
  return o;
};
const at = (o: THREE.Object3D, p: readonly [number, number, number]) =>
  o.localToWorld(new THREE.Vector3(p[0], p[1], p[2]));

/** Fuzil preso ao tronco; pontos onde as mãos o seguram (no espaço do fuzil). */
// coronha encostada no ombro direito, cano na altura do queixo
const RIFLE_MOUNT: [number, number, number] = [-0.07, 0.42, 0.3];
const RIFLE_GRIP: [number, number, number] = [0, -0.1, 0.05];
const RIFLE_FORE: [number, number, number] = [0, -0.05, 0.13];
const RIFLE_MUZZLE: [number, number, number] = [0, 0.015, 0.6];

/**
 * Juntas do corpo em coordenadas do mundo, com a mesma hierarquia do modelo
 * (pelve → coxa → canela → pé; tronco → braço → antebraço → mão). Usado para
 * apoiar o corpo no chão e para conferir contatos e colisões nas cenas.
 */
export const humanLandmarks = (
  P: Pose,
  position: readonly [number, number, number] = [0, 0, 0],
  rotationY = 0,
) => {
  const root = new THREE.Object3D();
  root.position.set(position[0], position[1], position[2]);
  root.rotation.set(0, rotationY, 0);
  root.scale.setScalar(S);
  const pelvis = node(root, [0, 0.97 + P.bob, 0], [P.pelvisX, P.pelvisY, 0]);
  const legs = ([1, -1] as const).map((side) => {
    const hip = node(
      pelvis,
      [side * 0.095, -0.04, 0],
      [side > 0 ? P.lHipX : P.rHipX, 0, side > 0 ? P.lHipZ : P.rHipZ],
    );
    const knee = node(
      hip,
      [0, -0.44, 0],
      [side > 0 ? P.lKneeX : P.rKneeX, 0, 0],
    );
    const ankle = node(
      knee,
      [0, -0.43, 0],
      [side > 0 ? P.lAnkleX : P.rAnkleX, 0, 0],
    );
    return { hip, knee, ankle };
  });
  const torso = node(pelvis, [0, 0.05, 0], [P.spineX, P.spineY, P.spineZ]);
  const arms = ([1, -1] as const).map((side) => {
    const sh = node(
      torso,
      [side * 0.19, 0.43, 0],
      side > 0 ? [P.lShX, P.lShY, P.lShZ] : [P.rShX, P.rShY, P.rShZ],
    );
    const el = node(sh, [0, -0.29, 0], [side > 0 ? P.lElX : P.rElX, 0, 0]);
    return { sh, el };
  });
  const neck = node(torso, [0, 0.46, 0], [P.neckX, 0, 0]);
  const rifle = node(torso, RIFLE_MOUNT, [P.rifleX, P.rifleY, 0]);
  root.updateMatrixWorld(true);
  return {
    pelvis: at(pelvis, [0, -0.1, 0]),
    knees: legs.map((l) => at(l.knee, [0, 0, 0])),
    heels: legs.map((l) => at(l.ankle, [0, -0.07, -0.085])),
    toes: legs.map((l) => at(l.ankle, [0, -0.07, 0.175])),
    elbows: arms.map((a) => at(a.el, [0, 0, 0])),
    hands: arms.map((a) => at(a.el, [0, -0.35, 0.005])),
    /** Centro da palma (onde a mão segura algo). */
    palms: arms.map((a) => at(a.el, [0, -0.3, 0.005])),
    head: at(neck, [0, 0.2, 0.02]),
    /** Empunhadura (mão direita) e guarda-mão (mão esquerda) do fuzil. */
    rifleGrip: at(rifle, RIFLE_GRIP),
    rifleFore: at(rifle, RIFLE_FORE),
    rifleMuzzle: at(rifle, RIFLE_MUZZLE),
  };
};

/** Penetração tolerada da ponta da bota (flexão do pé ao caminhar). */
const GROUND_TOLERANCE = 0.04;

/**
 * Apoio no chão: se a pose levaria pé, joelho, mão ou quadril para baixo do
 * piso (y da posição), ergue o corpo o suficiente.
 */
export const groundPose = (P: Pose): Pose => {
  const L = humanLandmarks(P, [0, 0, 0], 0);
  const low = Math.min(
    ...L.heels.map((v) => v.y),
    ...L.toes.map((v) => v.y),
    ...L.knees.map((v) => v.y - 0.05),
    ...L.hands.map((v) => v.y),
    L.pelvis.y - 0.06,
  );
  const lift = Math.max(0, -low - GROUND_TOLERANCE);
  return lift > 0 ? { ...P, bob: P.bob + lift } : P;
};

export const Human: React.FC<Props> = ({
  outfit,
  pose,
  expression = {},
  position = [0, 0, 0],
  rotationY = 0,
  headlamp = false,
  muzzle = 0,
}) => {
  const L = LOOKS[outfit];
  const m = useMemo(
    () => ({
      top: mat(L.top),
      sleeve: mat(L.sleeve, 0.8),
      pants: mat(L.pants),
      boots: mat(L.boots, 0.6),
      skin: mat(L.skin, 0.7),
      hair: mat(L.hair, 0.9),
      hands: mat(L.hands, 0.6),
      vest: mat(C.vest, 0.7),
      coat: mat(C.labCoat, 0.75),
      stripe: mat(C.stripe, 0.3, 0.4),
      white: mat(C.sclera, 0.4),
      dark: mat(C.humanDark, 0.6),
      badge: mat(C.badge, 0.4),
      metal: mat(C.metalDark, 0.4, 0.6),
      helmet: mat(C.guardLight, 0.5, 0.2),
      visor: new THREE.MeshStandardMaterial({
        color: C.visor,
        roughness: 0.1,
        metalness: 0.9,
      }),
      lens: new THREE.MeshStandardMaterial({
        color: C.lens,
        roughness: 0.05,
        metalness: 0.9,
        transparent: true,
        opacity: 0.35,
      }),
      flash: new THREE.MeshBasicMaterial({
        color: C.muzzle,
        toneMapped: false,
        transparent: true,
      }),
    }),
    [L],
  );

  const fear = expression.fear ?? 0;
  const mouth = expression.mouth ?? 0;
  const blink = expression.blink ?? 0;
  const P = groundPose(pose);
  // abas do jaleco (0,52 m) nunca entram no chão: abrem quando o quadril desce
  const flapClear = Math.acos(Math.min(1, Math.max(0, 0.97 + P.bob) / 0.53));

  // ---- membros
  const arm = (side: 1 | -1) => {
    const shX = side > 0 ? P.lShX : P.rShX;
    const shY = side > 0 ? P.lShY : P.rShY;
    const shZ = side > 0 ? P.lShZ : P.rShZ;
    const elX = side > 0 ? P.lElX : P.rElX;
    return (
      <group position={[side * 0.19, 0.43, 0]} rotation={[shX, shY, shZ]}>
        <B
          m={m.sleeve}
          g={geo.limb}
          p={[0, -0.145, 0]}
          s={[0.05, 0.3, 0.055]}
        />
        {L.stripes ? (
          <B m={m.stripe} p={[0, -0.09, 0]} s={[0.105, 0.022, 0.11]} />
        ) : null}
        {L.coat ? (
          <B m={m.coat} p={[0, -0.03, 0]} s={[0.075, 0.07, 0.08]} g={geo.ico} />
        ) : null}
        <group position={[0, -0.29, 0]} rotation={[elX, 0, 0]}>
          <B
            m={m.sleeve}
            g={geo.limb}
            p={[0, -0.13, 0]}
            s={[0.042, 0.27, 0.046]}
          />
          <B m={m.hands} p={[0, -0.3, 0.005]} s={[0.05, 0.095, 0.03]} />
          <B
            m={m.hands}
            p={[side * -0.03, -0.27, 0.02]}
            s={[0.018, 0.05, 0.018]}
            r={[0, 0, side * 0.4]}
          />
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const hipX = side > 0 ? P.lHipX : P.rHipX;
    const hipZ = side > 0 ? P.lHipZ : P.rHipZ;
    const kneeX = side > 0 ? P.lKneeX : P.rKneeX;
    const ankle = side > 0 ? P.lAnkleX : P.rAnkleX;
    return (
      <group position={[side * 0.095, -0.04, 0]} rotation={[hipX, 0, hipZ]}>
        <B m={m.pants} g={geo.limb} p={[0, -0.22, 0]} s={[0.075, 0.45, 0.08]} />
        <group position={[0, -0.44, 0]} rotation={[kneeX, 0, 0]}>
          <B
            m={m.pants}
            g={geo.limb}
            p={[0, -0.21, 0]}
            s={[0.058, 0.44, 0.062]}
          />
          <group position={[0, -0.43, 0]} rotation={[ankle, 0, 0]}>
            <B m={m.boots} p={[0, -0.03, 0.045]} s={[0.1, 0.075, 0.26]} />
          </group>
        </group>
      </group>
    );
  };

  // ---- cabeça e rosto
  const browRaise = 0.004 + fear * 0.009;
  const browTilt = fear * 0.38;
  const eyeOpen = Math.max(0.05, (1 - blink) * (1 + fear * 0.35));
  const face = (
    <group>
      <B m={m.skin} g={geo.head} p={[0, 0.115, 0]} s={[0.094, 0.118, 0.104]} />
      {/* queixo / mandíbula */}
      <B
        m={m.skin}
        g={geo.ico}
        p={[0, 0.048 - mouth * 0.012, 0.032]}
        s={[0.06, 0.04, 0.062]}
      />
      {/* nariz */}
      <B
        m={m.skin}
        g={geo.ico}
        p={[0, 0.1, 0.098]}
        s={[0.013, 0.032, 0.018]}
        r={[0.2, 0, 0]}
      />
      {/* maçãs do rosto */}
      {[1, -1].map((sd) => (
        <B
          key={`cheek-${sd}`}
          m={m.skin}
          g={geo.ico}
          p={[sd * 0.05, 0.092, 0.066]}
          s={[0.026, 0.02, 0.024]}
        />
      ))}
      {/* olhos */}
      {[1, -1].map((sd) => (
        <group key={`eye-${sd}`} position={[sd * 0.034, 0.121, 0.094]}>
          <B
            m={mat(C.eyeSocket, 1)}
            g={geo.sphere}
            p={[0, 0.002, -0.004]}
            s={[0.021, 0.014, 0.008]}
            shadow={false}
          />
          <B
            m={m.white}
            g={geo.sphere}
            s={[0.0155, 0.0092 * eyeOpen, 0.007]}
            shadow={false}
          />
          <B
            m={m.dark}
            g={geo.sphere}
            p={[0, 0, 0.005]}
            s={[0.0068, 0.0068 * Math.min(1, eyeOpen), 0.004]}
            shadow={false}
          />
          {/* pálpebra superior */}
          <B
            m={m.skin}
            p={[0, 0.011 + fear * 0.003 - blink * 0.008, 0.002]}
            s={[0.032, 0.008 + blink * 0.01, 0.014]}
          />
        </group>
      ))}
      {/* sobrancelhas: internas sobem com o medo */}
      {[1, -1].map((sd) => (
        <B
          key={`brow-${sd}`}
          m={m.hair}
          p={[sd * 0.035, 0.141 + browRaise, 0.092]}
          s={[0.034, 0.006, 0.01]}
          r={[0, 0, sd * -browTilt]}
        />
      ))}
      {/* boca */}
      <B
        m={mat(C.mouth, 0.9)}
        g={geo.sphere}
        p={[0, 0.064 - mouth * 0.012, 0.09]}
        s={[0.019 + mouth * 0.005, 0.003 + mouth * 0.018, 0.008]}
        shadow={false}
      />
      {mouth > 0.3 ? (
        <B
          m={m.white}
          p={[0, 0.07, 0.091]}
          s={[0.022, 0.0035, 0.006]}
          shadow={false}
        />
      ) : null}
      {/* orelhas */}
      {[1, -1].map((sd) => (
        <B
          key={`ear-${sd}`}
          m={m.skin}
          g={geo.ico}
          p={[sd * 0.095, 0.115, -0.005]}
          s={[0.014, 0.03, 0.022]}
        />
      ))}
      {/* cabelo / capacete */}
      {L.helmet ? (
        <group>
          <B
            m={m.helmet}
            g={geo.head}
            p={[0, 0.16, -0.01]}
            s={[0.118, 0.1, 0.13]}
          />
          <B
            m={m.visor}
            p={[0, 0.125, 0.1]}
            s={[0.17, 0.05, 0.03]}
            r={[-0.15, 0, 0]}
          />
          {headlamp ? (
            <group position={[0, 0.2, 0.11]}>
              <B
                m={m.white}
                p={[0, 0, 0]}
                s={[0.04, 0.03, 0.03]}
                shadow={false}
              />
              <Spot
                position={[0, 0, 0.02]}
                target={[0, -0.4, 4]}
                angle={0.35}
                penumbra={0.6}
                intensity={CINEMATIC.light.flashlight}
                distance={18}
                color={C.flashlight}
              />
            </group>
          ) : null}
        </group>
      ) : (
        <group>
          <B
            m={m.hair}
            g={geo.head}
            p={[0, 0.165, -0.012]}
            s={[0.1, 0.07, 0.11]}
          />
          <B
            m={m.hair}
            g={geo.head}
            p={[0, 0.12, -0.045]}
            s={[0.096, 0.08, 0.075]}
          />
        </group>
      )}
      {L.glasses ? (
        <group position={[0, 0.124, 0.1]}>
          <B
            m={m.dark}
            p={[0, 0.013, -0.004]}
            s={[0.115, 0.006, 0.008]}
            shadow={false}
          />
          {[1, -1].map((sd) => (
            <B
              key={`lens-${sd}`}
              m={m.lens}
              p={[sd * 0.034, -0.002, -0.002]}
              s={[0.042, 0.028, 0.003]}
              shadow={false}
            />
          ))}
          {[1, -1].map((sd) => (
            <B
              key={`arm-${sd}`}
              m={m.dark}
              p={[sd * 0.06, 0.008, -0.05]}
              s={[0.006, 0.008, 0.1]}
              shadow={false}
            />
          ))}
        </group>
      ) : null}
    </group>
  );

  return (
    <group
      position={position as [number, number, number]}
      rotation={[0, rotationY, 0]}
      scale={S}
    >
      <group
        position={[0, 0.97 + P.bob, 0]}
        rotation={[P.pelvisX, P.pelvisY, 0]}
      >
        {/* quadril */}
        <B m={m.pants} p={[0, -0.02, 0]} s={[0.3, 0.17, 0.19]} />
        <B m={m.dark} p={[0, 0.06, 0]} s={[0.31, 0.04, 0.2]} />
        {leg(1)}
        {leg(-1)}
        {/* tronco */}
        <group
          position={[0, 0.05, 0]}
          rotation={[P.spineX, P.spineY, P.spineZ]}
        >
          <B
            m={m.top}
            g={geo.limb}
            p={[0, 0.2, 0]}
            s={[0.17, 0.42, 0.11]}
            r={[0, Math.PI / 6, 0]}
          />
          <B m={m.top} p={[0, 0.36, 0]} s={[0.38, 0.14, 0.2]} />
          {L.vest ? (
            <group>
              <B m={m.vest} p={[0, 0.25, 0.012]} s={[0.33, 0.3, 0.215]} />
              <B m={m.vest} p={[0.08, 0.2, 0.115]} s={[0.07, 0.08, 0.04]} />
              <B m={m.vest} p={[-0.08, 0.2, 0.115]} s={[0.07, 0.08, 0.04]} />
              {outfit === "narrator" ? (
                <group>
                  {/* rádio no peito e crachá */}
                  <B
                    m={m.metal}
                    p={[-0.1, 0.33, 0.12]}
                    s={[0.045, 0.08, 0.03]}
                  />
                  <B
                    m={m.dark}
                    p={[-0.11, 0.41, 0.12]}
                    s={[0.008, 0.08, 0.008]}
                  />
                  <B
                    m={m.badge}
                    p={[0.09, 0.33, 0.124]}
                    s={[0.05, 0.07, 0.006]}
                  />
                  <B m={m.stripe} p={[0, 0.14, 0.12]} s={[0.33, 0.02, 0.006]} />
                </group>
              ) : null}
            </group>
          ) : null}
          {L.coat ? (
            <group>
              {/* jaleco aberto sobre a camisa */}
              {[1, -1].map((sd) => (
                <group key={`coat-${sd}`}>
                  <B
                    m={m.coat}
                    p={[sd * 0.115, 0.23, 0.005]}
                    s={[0.15, 0.48, 0.225]}
                  />
                  <B
                    m={m.coat}
                    p={[sd * 0.06, 0.4, 0.108]}
                    s={[0.06, 0.12, 0.02]}
                    r={[0, 0, sd * 0.35]}
                  />
                </group>
              ))}
              <B m={m.badge} p={[0.12, 0.3, 0.12]} s={[0.05, 0.07, 0.006]} />
              <B m={m.dark} p={[-0.12, 0.33, 0.118]} s={[0.008, 0.05, 0.008]} />
            </group>
          ) : null}
          {arm(1)}
          {arm(-1)}
          {/* pescoço e cabeça */}
          <group position={[0, 0.46, 0]} rotation={[P.neckX, 0, 0]}>
            <B
              m={m.skin}
              g={geo.limb}
              p={[0, 0.04, 0]}
              s={[0.05, 0.09, 0.05]}
            />
            {L.coat ? (
              <B m={m.coat} p={[0, 0.0, -0.01]} s={[0.17, 0.05, 0.14]} />
            ) : null}
            <group
              position={[0, 0.07, 0]}
              rotation={[P.headX, P.headY, P.headZ]}
            >
              {face}
            </group>
          </group>
          {L.rifle ? (
            <group position={RIFLE_MOUNT} rotation={[P.rifleX, P.rifleY, 0]}>
              <B m={m.metal} p={[0, 0, 0.12]} s={[0.05, 0.08, 0.42]} />
              <B m={m.metal} p={[0, 0.015, 0.42]} s={[0.022, 0.022, 0.28]} />
              <B
                m={m.metal}
                p={[0, -0.08, RIFLE_GRIP[2]]}
                s={[0.035, 0.12, 0.05]}
                r={[0.25, 0, 0]}
              />
              <B m={m.metal} p={[0, -0.02, -0.16]} s={[0.045, 0.09, 0.16]} />
              {muzzle > 0.02 ? (
                <group position={RIFLE_MUZZLE}>
                  <mesh
                    geometry={geo.cone}
                    material={m.flash}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={[0.07 * muzzle, 0.3 * muzzle, 0.07 * muzzle]}
                  />
                  <pointLight
                    color={C.muzzle}
                    intensity={CINEMATIC.light.muzzle * muzzle}
                    distance={9}
                    decay={2}
                  />
                </group>
              ) : null}
            </group>
          ) : null}
        </group>
        {L.coat ? (
          <group>
            {/* abas do jaleco: acompanham as coxas */}
            {[1, -1].map((sd) => (
              <group
                key={`flap-${sd}`}
                position={[sd * 0.1, 0.02, 0.06]}
                rotation={[
                  Math.min(
                    Math.min(0, sd > 0 ? P.lHipX : P.rHipX) * 0.7 +
                      P.coatFlutter,
                    -flapClear - P.pelvisX,
                  ),
                  0,
                  sd * 0.08,
                ]}
              >
                <B m={m.coat} p={[0, -0.25, 0.04]} s={[0.15, 0.52, 0.02]} />
              </group>
            ))}
            <group
              position={[0, 0.02, -0.1]}
              rotation={[
                Math.max(
                  Math.max(0, Math.max(P.lHipX, P.rHipX)) * 0.6 +
                    P.coatFlutter * 1.4,
                  flapClear - P.pelvisX,
                ),
                0,
                0,
              ]}
            >
              <B m={m.coat} p={[0, -0.25, -0.01]} s={[0.32, 0.52, 0.02]} />
            </group>
          </group>
        ) : null}
      </group>
    </group>
  );
};

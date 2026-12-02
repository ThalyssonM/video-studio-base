/**
 * Personagem humano lowpoly com proporções naturais (≈1,78 m).
 * Hierarquia articulada (quadril → coluna → pescoço/ombros/cotovelos, quadris/joelhos)
 * para poses e animação; rosto com pálpebras, sobrancelhas e boca para expressões.
 * Origem nos pés, frente para +Z.
 */
import { useMemo } from "react";
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  SphereGeometry,
  Vector2,
} from "three";
import { LPV } from "../../config/lpvTheme";
import { fbm3 } from "../lib/random";
import {
  gauss,
  merge,
  mixHex,
  paint,
  place,
  shape,
  smoothstep,
  tint,
} from "../lib/geometry";
import { MAT } from "./materials";

const P = LPV.people;

export type Outfit = "daniel" | "miller" | "harris" | "guard" | "silhouette";

type Look = {
  skin: string;
  hair: string;
  hairStyle: "short" | "receding" | "none";
  top: string;
  topDark: string;
  bottom: string;
  shoes: string;
  iris: string;
  coat?: boolean;
  vest?: boolean;
  helmet?: boolean;
  badge?: boolean;
  glasses?: boolean;
};

const LOOKS: Record<Outfit, Look> = {
  daniel: {
    skin: P.skinDaniel,
    hair: P.hairDark,
    hairStyle: "short",
    top: P.jumpsuit,
    topDark: P.jumpsuitDark,
    bottom: P.jumpsuit,
    shoes: P.boots,
    iris: P.irisBrown,
    badge: true,
  },
  miller: {
    skin: P.skinMiller,
    hair: P.hairGrey,
    hairStyle: "receding",
    top: P.labcoat,
    topDark: P.labcoatShadow,
    bottom: P.trousers,
    shoes: P.boots,
    iris: P.irisBlue,
    coat: true,
    badge: true,
    glasses: true,
  },
  harris: {
    skin: P.skinHarris,
    hair: P.hairDark,
    hairStyle: "none",
    top: P.guardUniform,
    topDark: P.guardVest,
    bottom: P.guardUniform,
    shoes: P.boots,
    iris: P.irisBrown,
    vest: true,
    helmet: true,
  },
  guard: {
    skin: P.skinGuard,
    hair: P.hairBrown,
    hairStyle: "none",
    top: P.guardUniform,
    topDark: P.guardVest,
    bottom: P.guardUniform,
    shoes: P.boots,
    iris: P.irisGreen,
    vest: true,
    helmet: true,
  },
  silhouette: {
    skin: P.silhouette,
    hair: P.silhouette,
    hairStyle: "short",
    top: P.silhouette,
    topDark: P.silhouette,
    bottom: P.silhouette,
    shoes: P.silhouette,
    iris: P.silhouette,
  },
};

/** Medidas (m). */
export const BODY = {
  hip: 0.93,
  hipWidth: 0.095,
  spine: 1.0,
  shoulderY: 0.42, // relativo à coluna
  shoulderX: 0.19,
  neckY: 0.47,
  headY: 0.135, // centro da cabeça acima do pescoço
  upperArm: 0.3,
  forearm: 0.26,
  thigh: 0.45,
  shin: 0.43,
  eyeHeight: 1.69,
};

const limb = (
  r0: number,
  r1: number,
  len: number,
  seed: number,
  hex: string,
  segs = 7,
) =>
  tint(
    place(
      shape(new CylinderGeometry(r0, r1, len, segs, 3), {
        jitter: 0.003,
        seed,
      }),
      [0, -len / 2, 0],
    ),
    hex,
    0.07,
    seed,
  );

const buildHead = (look: Look, seed: number): BufferGeometry => {
  const g = shape(new IcosahedronGeometry(1, 5), {
    jitter: 0.004,
    seed,
    deform: (p) => {
      const u = p.clone().normalize();
      const front = smoothstep(0.2, 0.8, u.z);
      let r = 1;
      for (const sx of [-1, 1]) {
        r -=
          0.03 *
          gauss(Math.hypot((u.x - sx * 0.33) / 0.15, (u.y - 0.08) / 0.1)) *
          front;
        r +=
          0.05 *
          gauss(Math.hypot((u.x - sx * 0.3) / 0.2, (u.y - 0.25) / 0.07)) *
          front;
      }
      r += 0.17 * gauss(Math.hypot(u.x / 0.09, (u.y + 0.08) / 0.18)) * front; // nariz
      r += 0.05 * gauss(Math.hypot(u.x / 0.22, (u.y + 0.62) / 0.12)) * front; // queixo
      p.copy(u).multiplyScalar(r);
      p.x *= 0.09 * (1 - 0.12 * smoothstep(-0.1, -0.9, u.y));
      p.y *= 0.12;
      p.z *= 0.104 * (1 - 0.1 * smoothstep(-0.2, -0.9, u.y));
    },
  });
  return paint(g, ({ source }) => {
    const s = source.clone().normalize();
    const v = (fbm3(s.x * 8 + seed, s.y * 8, s.z * 8, 2) - 0.5) * 0.12;
    const c = new Color(look.skin).multiplyScalar(1 + v);
    // rubor/olheiras sutis
    for (const sx of [-1, 1]) {
      const under = Math.hypot((s.x - sx * 0.33) / 0.16, (s.y + 0.05) / 0.06);
      if (under < 1 && s.z > 0.5) c.multiplyScalar(0.86);
    }
    // lábios
    const lip = Math.hypot(s.x / 0.2, (s.y + 0.4) / 0.06);
    if (lip < 1 && s.z > 0.5) c.lerp(new Color(P.lips), 0.6);
    // sobrancelhas pintadas (reforço das peças 3D)
    for (const sx of [-1, 1]) {
      const b = Math.hypot((s.x - sx * 0.32) / 0.17, (s.y - 0.27) / 0.04);
      if (b < 1 && s.z > 0.5 && look.hairStyle !== "none")
        c.lerp(new Color(look.hair), 0.5);
    }
    // cabelo
    if (look.hairStyle !== "none") {
      const line = look.hairStyle === "receding" ? 0.52 : 0.38;
      const isHair =
        s.y > line - 0.25 * Math.max(0, -s.z) ||
        (s.z < -0.25 && s.y > -0.45) ||
        (Math.abs(s.x) > 0.8 && s.y > 0.05 && s.z < 0.2);
      if (isHair)
        c.copy(
          mixHex(
            look.hair,
            "#000000",
            (fbm3(s.x * 20, s.y * 20, s.z * 20) - 0.4) * 0.6,
          ),
        );
    } else if (s.y > 0.3 || s.z < -0.3) {
      // cabelo raspado
      c.lerp(new Color(look.hair), 0.35);
    }
    return c;
  });
};

type Parts = {
  pelvis: BufferGeometry;
  torso: BufferGeometry;
  head: BufferGeometry;
  upperArm: BufferGeometry;
  forearm: BufferGeometry;
  hand: BufferGeometry;
  thigh: BufferGeometry;
  shin: BufferGeometry;
  foot: BufferGeometry;
  ear: BufferGeometry;
  shoulder: BufferGeometry;
  coatSkirt?: BufferGeometry;
};

const cache = new Map<Outfit, Parts>();

const buildParts = (outfit: Outfit): Parts => {
  const look = LOOKS[outfit];
  const seed = outfit.length * 3.1;

  const torsoProfile = [
    [0.0, 0.0],
    [0.15, 0.0],
    [0.155, 0.08],
    [0.148, 0.18],
    [0.165, 0.3],
    [0.178, 0.37],
    [0.165, 0.43],
    [0.12, 0.475],
    [0.06, 0.5],
    [0.0, 0.5],
  ].map(([r, y]) => new Vector2(r, y));
  const torsoParts: BufferGeometry[] = [];
  const torsoShape = shape(new LatheGeometry(torsoProfile, 10), {
    jitter: 0.003,
    seed,
    deform: (p) => {
      p.x *= 1.12;
      p.z *= 0.62;
    },
  });
  torsoParts.push(
    paint(torsoShape, ({ center }) => {
      const c = new Color(look.top).multiplyScalar(
        1 + (fbm3(center.x * 30, center.y * 30, center.z * 30) - 0.5) * 0.14,
      );
      // dobras/sombras na cintura
      if (center.y < 0.1) c.lerp(new Color(look.topDark), 0.5);
      return c;
    }),
  );
  // gola
  torsoParts.push(
    tint(
      place(
        shape(new CylinderGeometry(0.065, 0.085, 0.05, 9, 1, true), {
          jitter: 0.002,
          seed: seed + 30,
        }),
        [0, 0.495, 0.0],
        [0.1, 0, 0],
        [1, 1, 0.85],
      ),
      look.coat ? look.top : look.topDark,
      0.05,
    ),
  );
  if (look.vest) {
    const vest = shape(new BoxGeometry(0.36, 0.3, 0.25, 3, 3, 2), {
      jitter: 0.004,
      seed: seed + 1,
    });
    torsoParts.push(
      tint(place(vest, [0, 0.31, 0.005]), look.topDark, 0.08, seed),
    );
    for (const px of [-0.1, 0, 0.1]) {
      const pouch = new BoxGeometry(0.075, 0.09, 0.05);
      torsoParts.push(
        tint(place(pouch, [px, 0.22, 0.135]), P.guardVest, 0.1, seed + px),
      );
    }
    const radio = new BoxGeometry(0.05, 0.1, 0.035);
    torsoParts.push(tint(place(radio, [-0.12, 0.38, 0.135]), P.radio, 0.05));
  }
  if (look.coat) {
    // camisa escura e gravata aparecendo pela abertura do jaleco
    torsoParts.push(
      tint(
        place(new BoxGeometry(0.07, 0.2, 0.02), [0, 0.36, 0.1], [-0.12, 0, 0]),
        "#3a4048",
        0.04,
      ),
    );
    torsoParts.push(
      tint(
        place(
          new BoxGeometry(0.022, 0.16, 0.012),
          [0, 0.35, 0.112],
          [-0.12, 0, 0],
        ),
        "#1f2a33",
        0.04,
      ),
    );
    for (const sx of [-1, 1]) {
      torsoParts.push(
        tint(
          place(
            new BoxGeometry(0.05, 0.2, 0.012),
            [sx * 0.055, 0.35, 0.106],
            [-0.12, 0, sx * 0.28],
          ),
          look.topDark,
          0.05,
        ),
      );
    }
  }
  if (look.badge) {
    torsoParts.push(
      tint(
        place(new BoxGeometry(0.06, 0.085, 0.01), [
          0.09,
          0.36,
          look.coat ? 0.118 : 0.112,
        ]),
        P.badge,
        0.05,
      ),
    );
  }
  if (outfit === "daniel") {
    // rádio preso no peito + alça
    torsoParts.push(
      tint(
        place(new BoxGeometry(0.055, 0.1, 0.035), [-0.1, 0.37, 0.115]),
        P.radio,
        0.05,
      ),
    );
    torsoParts.push(
      tint(
        place(new BoxGeometry(0.01, 0.012, 0.17), [-0.1, 0.44, 0.03]),
        P.radio,
        0.05,
      ),
    );
  }
  const torso = merge(torsoParts);

  const pelvis = merge([
    tint(
      place(
        shape(new CylinderGeometry(0.16, 0.15, 0.2, 10, 2), {
          jitter: 0.003,
          seed: seed + 2,
          deform: (p) => {
            p.z *= 0.68;
          },
        }),
        [0, -0.02, 0],
      ),
      look.bottom,
      0.06,
      seed,
    ),
    tint(
      place(new BoxGeometry(0.33, 0.03, 0.22), [0, 0.07, 0]),
      outfit === "harris" || outfit === "guard" ? P.guardVest : P.radio,
      0.05,
    ),
  ]);

  const headParts: BufferGeometry[] = [buildHead(look, seed)];
  if (look.helmet) {
    const helmet = shape(
      new SphereGeometry(0.128, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.52),
      {
        jitter: 0.003,
        seed: seed + 5,
        deform: (p) => {
          p.x *= 0.96;
          p.z *= 1.08;
        },
      },
    );
    headParts.push(
      tint(
        place(helmet, [0, 0.012, -0.008], [-0.12, 0, 0]),
        P.guardHelmet,
        0.08,
        seed,
      ),
    );
    headParts.push(
      tint(
        place(new BoxGeometry(0.03, 0.02, 0.05), [0, 0.11, 0.08]),
        P.weapon,
        0.05,
      ),
    );
  }
  if (look.glasses) {
    for (const sx of [-1, 1]) {
      headParts.push(
        tint(
          place(new BoxGeometry(0.04, 0.0025, 0.003), [sx * 0.031, 0.027, 0.1]),
          "#2a2826",
          0.02,
        ),
      );
      headParts.push(
        tint(
          place(new BoxGeometry(0.036, 0.002, 0.003), [
            sx * 0.031,
            -0.002,
            0.1,
          ]),
          "#2a2826",
          0.02,
        ),
      );
      headParts.push(
        tint(
          place(new BoxGeometry(0.0025, 0.0025, 0.095), [
            sx * 0.083,
            0.025,
            0.052,
          ]),
          "#2a2826",
          0.02,
        ),
      );
    }
    headParts.push(
      tint(
        place(new BoxGeometry(0.014, 0.0025, 0.003), [0, 0.024, 0.103]),
        "#2a2826",
        0.02,
      ),
    );
  }
  const head = merge(headParts);

  const ear = tint(
    shape(new IcosahedronGeometry(1, 1), {
      jitter: 0.002,
      seed: seed + 9,
      deform: (p) => p.set(p.x * 0.012, p.y * 0.03, p.z * 0.02),
    }),
    look.skin,
    0.05,
  );

  const sleeve = look.top;
  const upperArm = limb(0.052, 0.044, BODY.upperArm, seed + 10, sleeve);
  const forearm = merge([
    limb(0.043, 0.034, BODY.forearm, seed + 11, sleeve),
    ...(look.coat
      ? []
      : [
          tint(
            place(new CylinderGeometry(0.036, 0.036, 0.03, 7), [
              0,
              -BODY.forearm + 0.015,
              0,
            ]),
            look.topDark,
            0.04,
          ),
        ]),
  ]);
  const hand = merge([
    tint(
      place(
        shape(new BoxGeometry(0.066, 0.09, 0.028, 2, 2, 1), {
          jitter: 0.003,
          seed: seed + 12,
        }),
        [0, -0.045, 0],
      ),
      look.helmet ? P.weapon : look.skin,
      0.06,
    ),
    tint(
      place(
        shape(new BoxGeometry(0.062, 0.065, 0.022, 2, 2, 1), {
          jitter: 0.003,
          seed: seed + 13,
        }),
        [0, -0.115, 0.008],
        [0.25, 0, 0],
      ),
      look.helmet ? P.weapon : look.skin,
      0.06,
    ),
    tint(
      place(
        new BoxGeometry(0.022, 0.06, 0.022),
        [0.04, -0.06, 0.02],
        [0, 0, -0.5],
      ),
      look.helmet ? P.weapon : look.skin,
      0.06,
    ),
  ]);
  const shoulder = tint(
    shape(new IcosahedronGeometry(1, 1), {
      jitter: 0.002,
      seed: seed + 17,
      deform: (p) => p.set(p.x * 0.05, p.y * 0.045, p.z * 0.052),
    }),
    look.top,
    0.06,
    seed,
  );
  const thigh = limb(0.078, 0.062, BODY.thigh, seed + 14, look.bottom, 8);
  const shin = limb(0.058, 0.045, BODY.shin, seed + 15, look.bottom, 8);
  const foot = tint(
    place(
      shape(new BoxGeometry(0.1, 0.08, 0.27, 2, 1, 3), {
        jitter: 0.004,
        seed: seed + 16,
        deform: (p) => {
          if (p.z > 0.08) p.y *= 0.7;
        },
      }),
      [0, -0.035, 0.05],
    ),
    look.shoes,
    0.05,
  );

  let coatSkirt: BufferGeometry | undefined;
  if (look.coat) {
    const skirt = shape(
      new CylinderGeometry(
        0.19,
        0.23,
        0.48,
        12,
        3,
        true,
        0.25,
        Math.PI * 2 - 0.5,
      ),
      {
        jitter: 0.004,
        seed: seed + 20,
        deform: (p) => {
          p.z *= 0.75;
        },
      },
    );
    coatSkirt = tint(
      place(skirt, [0, -0.2, 0], [0, 0, 0]),
      look.top,
      0.07,
      seed,
    );
  }

  return {
    pelvis,
    torso,
    head,
    upperArm,
    forearm,
    hand,
    thigh,
    shin,
    foot,
    ear,
    shoulder,
    coatSkirt,
  };
};

const parts = (outfit: Outfit) => {
  let p = cache.get(outfit);
  if (!p) {
    p = buildParts(outfit);
    cache.set(outfit, p);
  }
  return p;
};

/** Ângulos em radianos. Braços: x < 0 levanta para frente; z abre para o lado. */
export type Pose = {
  lean?: number;
  twist?: number;
  side?: number;
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  lArm?: [number, number, number];
  rArm?: [number, number, number];
  lElbow?: number;
  rElbow?: number;
  lHip?: number;
  rHip?: number;
  lHipSide?: number;
  rHipSide?: number;
  lKnee?: number;
  rKnee?: number;
  /** Agachamento: abaixa o quadril (m). */
  drop?: number;
};

export type Face = {
  /** 0 aberto, 1 fechado. */
  blink?: number;
  /** Olhos arregalados 0..1. */
  wide?: number;
  /** Sobrancelhas de medo 0..1. */
  brow?: number;
  /** Boca aberta 0..1. */
  mouth?: number;
  /** Olhar (rad). */
  eyeYaw?: number;
  eyePitch?: number;
};

export type HumanProps = {
  outfit: Outfit;
  position?: [number, number, number];
  yaw?: number;
  pose?: Pose;
  face?: Face;
  /** Tempo (s) para a respiração; omitir para personagem sem respiração. */
  breathe?: number;
  /** Objetos na mão direita/esquerda (no espaço da mão, apontando para -Y). */
  rightHand?: React.ReactNode;
  leftHand?: React.ReactNode;
  /** Rotação extra do corpo inteiro em torno dos pés (queda). */
  fall?: [number, number, number];
  castShadow?: boolean;
};

const Eye: React.FC<{ x: number; look: Look; face: Required<Face> }> = ({
  x,
  look,
  face,
}) => {
  const open = -0.2 - face.wide * 0.32;
  const closed = 1.45;
  const lid = open + (closed - open) * face.blink;
  const skin = useMemo(
    () => new Color(look.skin).multiplyScalar(0.92),
    [look.skin],
  );
  return (
    <group position={[x, 0.012, 0.086]}>
      <group rotation={[face.eyePitch, face.eyeYaw, 0]}>
        <mesh>
          <sphereGeometry args={[0.0128, 10, 8]} />
          <meshStandardMaterial
            color={P.eyeWhite}
            roughness={0.25}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0, 0.0127]}>
          <circleGeometry args={[0.0062, 9]} />
          <meshStandardMaterial color={look.iris} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.0129]}>
          <circleGeometry args={[0.0031, 7]} />
          <meshBasicMaterial color={P.pupil} />
        </mesh>
        <mesh position={[0.0025, 0.0028, 0.0131]}>
          <circleGeometry args={[0.0012, 5]} />
          <meshBasicMaterial color="#e8f4ff" />
        </mesh>
      </group>
      <mesh rotation={[lid, 0, 0]}>
        <sphereGeometry
          args={[0.0142, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial color={skin} roughness={0.6} flatShading />
      </mesh>
      <mesh rotation={[-(Math.PI - 0.42), 0, 0]}>
        <sphereGeometry
          args={[0.0138, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial color={skin} roughness={0.6} flatShading />
      </mesh>
    </group>
  );
};

export const Human: React.FC<HumanProps> = ({
  outfit,
  position = [0, 0, 0],
  yaw = 0,
  pose = {},
  face = {},
  breathe,
  rightHand,
  leftHand,
  fall = [0, 0, 0],
  castShadow = true,
}) => {
  const g = parts(outfit);
  const look = LOOKS[outfit];
  const f: Required<Face> = {
    blink: face.blink ?? 0,
    wide: face.wide ?? 0,
    brow: face.brow ?? 0,
    mouth: face.mouth ?? 0,
    eyeYaw: face.eyeYaw ?? 0,
    eyePitch: face.eyePitch ?? 0,
  };
  const breath =
    breathe === undefined ? 0 : Math.sin((breathe * Math.PI * 2) / 3.6);
  const chest = 1 + breath * 0.012;
  const drop = pose.drop ?? 0;
  const lArm = pose.lArm ?? [0, 0, 0.08];
  const rArm = pose.rArm ?? [0, 0, -0.08];
  const cs = castShadow;
  const neckColor = new Color(look.skin).multiplyScalar(0.72);
  const browColor =
    look.hairStyle === "none"
      ? new Color(look.skin).multiplyScalar(0.55)
      : new Color(look.hair);

  const leg = (side: 1 | -1) => {
    const hip = side === 1 ? (pose.lHip ?? 0) : (pose.rHip ?? 0);
    const hipSide = side === 1 ? (pose.lHipSide ?? 0) : (pose.rHipSide ?? 0);
    const knee = side === 1 ? (pose.lKnee ?? 0) : (pose.rKnee ?? 0);
    return (
      <group
        position={[side * BODY.hipWidth, 0, 0]}
        rotation={[-hip, 0, side * 0.02 + hipSide * side]}
      >
        <mesh
          geometry={g.thigh}
          material={MAT.cloth}
          castShadow={cs}
          receiveShadow
        />
        <group position={[0, -BODY.thigh, 0]} rotation={[knee, 0, 0]}>
          <mesh
            geometry={g.shin}
            material={MAT.cloth}
            castShadow={cs}
            receiveShadow
          />
          <group
            position={[0, -BODY.shin, 0]}
            rotation={[-knee * 0.4 + hip * 0.3, 0, 0]}
          >
            <mesh
              geometry={g.foot}
              material={MAT.plastic}
              castShadow={cs}
              receiveShadow
            />
          </group>
        </group>
      </group>
    );
  };

  const arm = (side: 1 | -1) => {
    const a = side === 1 ? lArm : rArm;
    const elbow = side === 1 ? (pose.lElbow ?? 0.12) : (pose.rElbow ?? 0.12);
    const held = side === 1 ? leftHand : rightHand;
    return (
      <group
        position={[side * BODY.shoulderX, BODY.shoulderY, 0]}
        rotation={[a[0], a[1], a[2]]}
      >
        <mesh
          geometry={g.upperArm}
          material={MAT.cloth}
          castShadow={cs}
          receiveShadow
        />
        <mesh geometry={g.shoulder} material={MAT.cloth} castShadow={cs} />
        <group position={[0, -BODY.upperArm, 0]} rotation={[-elbow, 0, 0]}>
          <mesh
            geometry={g.forearm}
            material={MAT.cloth}
            castShadow={cs}
            receiveShadow
          />
          <group position={[0, -BODY.forearm, 0]}>
            <mesh
              geometry={g.hand}
              material={MAT.skin}
              castShadow={cs}
              receiveShadow
              scale={[side, 1, 1]}
            />
            {held ? <group position={[0, -0.07, 0.01]}>{held}</group> : null}
          </group>
        </group>
      </group>
    );
  };

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <group rotation={fall}>
        <group position={[0, BODY.hip - drop, 0]}>
          <mesh
            geometry={g.pelvis}
            material={MAT.cloth}
            castShadow={cs}
            receiveShadow
          />
          {g.coatSkirt ? (
            <mesh
              geometry={g.coatSkirt}
              material={MAT.cloth}
              castShadow={cs}
              receiveShadow
            />
          ) : null}
          {leg(1)}
          {leg(-1)}
          <group
            position={[0, BODY.spine - BODY.hip, 0]}
            rotation={[pose.lean ?? 0, pose.twist ?? 0, pose.side ?? 0]}
          >
            <mesh
              geometry={g.torso}
              material={MAT.cloth}
              castShadow={cs}
              receiveShadow
              scale={[chest, 1, chest * 1.01]}
              position={[0, -0.07, 0]}
            />
            {arm(1)}
            {arm(-1)}
            <group
              position={[0, BODY.neckY, 0.0]}
              rotation={[
                pose.headPitch ?? 0,
                pose.headYaw ?? 0,
                pose.headRoll ?? 0,
              ]}
            >
              <mesh position={[0, 0.0, 0]} castShadow={cs}>
                <cylinderGeometry args={[0.046, 0.056, 0.1, 8]} />
                <meshStandardMaterial
                  color={neckColor}
                  roughness={0.7}
                  flatShading
                />
              </mesh>
              <group position={[0, BODY.headY, 0.01]}>
                <mesh
                  geometry={g.head}
                  material={MAT.skin}
                  castShadow={cs}
                  receiveShadow
                />
                <mesh
                  geometry={g.ear}
                  material={MAT.skin}
                  position={[0.088, 0.0, -0.005]}
                />
                <mesh
                  geometry={g.ear}
                  material={MAT.skin}
                  position={[-0.088, 0.0, -0.005]}
                />
                {outfit === "silhouette" ? null : (
                  <>
                    <Eye x={0.031} look={look} face={f} />
                    <Eye x={-0.031} look={look} face={f} />
                    {[1, -1].map((sx) => (
                      <mesh
                        key={sx}
                        position={[
                          sx * 0.031,
                          0.031 + f.brow * 0.006 + f.wide * 0.003,
                          0.091,
                        ]}
                        rotation={[
                          0.25,
                          sx * 0.25,
                          sx * (-0.08 - f.brow * 0.3),
                        ]}
                      >
                        <boxGeometry args={[0.03, 0.0045, 0.006]} />
                        <meshStandardMaterial
                          color={browColor}
                          roughness={0.9}
                        />
                      </mesh>
                    ))}
                    <mesh
                      position={[0, -0.05 - f.mouth * 0.006, 0.093]}
                      scale={[1, 1 + f.mouth * 3.2, 1]}
                    >
                      <boxGeometry
                        args={[0.03 - f.mouth * 0.008, 0.0035, 0.006]}
                      />
                      <meshBasicMaterial color={P.mouthInside} />
                    </mesh>
                  </>
                )}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

export const warmHumans = () => {
  (Object.keys(LOOKS) as Outfit[]).forEach(parts);
};

/**
 * SCP-173 — estátua humanoide de concreto e vergalhão com traços de tinta spray.
 * Design clássico reconhecível: cabeça muito grande e alongada sobre um corpo
 * compacto e rígido, braços finos junto ao corpo, olhos com manchas vermelhas,
 * íris escuras, boca escura de expressão perturbadora, traços de spray verde,
 * concreto sujo e rachado.
 *
 * A estátua NUNCA se anima: só muda de posição entre quadros (cortes / teletransporte).
 * Origem nos pés, frente para +Z. Altura ≈ 1,95 m.
 */
import { useMemo } from "react";
import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Vector2,
  Vector3,
} from "three";
import { LPV } from "../../config/lpvTheme";
import { fbm3, hash3, noise3 } from "../lib/random";
import {
  gauss,
  merge,
  mixHex,
  paint,
  place,
  shape,
  smoothstep,
} from "../lib/geometry";
import { MAT } from "./materials";

const C = LPV.scp173;

/** Dimensões da figura (m). */
export const SCP173_DIMENSIONS = {
  height: 1.95,
  headCenter: 1.62,
  headRadius: [0.25, 0.33, 0.24] as const,
  eyeHeight: 1.64,
};

const col = (hex: string) => new Color(hex);

/** Cor-base do concreto, com variação física, sujeira e rachaduras. */
const concreteAt = (p: Vector3, scale: number, dirtBelow: number): Color => {
  const n = fbm3(p.x * scale, p.y * scale, p.z * scale, 4);
  const c = mixHex(C.concreteDark, C.concreteLight, smoothstep(0.25, 0.8, n));
  // sujeira acumulada (escorrida de cima para baixo)
  const streak = noise3(p.x * 18, p.y * 1.6, p.z * 18);
  const dirt =
    smoothstep(0.5, 0.8, streak) * 0.45 +
    dirtBelow * 0.5 +
    smoothstep(0.62, 0.8, fbm3(p.x * 2.1 + 9, p.y * 2.1, p.z * 2.1, 3)) * 0.35;
  c.lerp(col(C.concreteDark), Math.min(0.8, dirt));
  // rachaduras finas (ruído "ridged")
  const ridge = Math.abs(noise3(p.x * 4.3 + 7, p.y * 4.3, p.z * 4.3) - 0.5);
  if (ridge < 0.012) c.lerp(col(C.crack), 0.7);
  // lascas que expõem agregado mais claro
  const chip = hash3(
    Math.floor(p.x * 40),
    Math.floor(p.y * 40),
    Math.floor(p.z * 40),
  );
  if (chip > 0.985) c.lerp(col(C.concreteLight), 0.6);
  if (chip < 0.006) c.lerp(col(C.rust), 0.7);
  return c;
};

/** Escorridos de tinta abaixo de cada olho: deslocamento x e comprimento. */
const DRIPS: Array<[number, number]> = [
  [-0.07, 0.2],
  [0.0, 0.12],
  [0.06, 0.28],
  [0.11, 0.09],
];

const buildHead = (): BufferGeometry => {
  const eyeX = 0.35;
  const eyeY = 0.06;
  const g = shape(new IcosahedronGeometry(1, 24), {
    jitter: 0.0016,
    seed: 17,
    deform: (p) => {
      const u = p.clone().normalize();
      const front = smoothstep(0.15, 0.75, u.z);
      let r = 1;
      // órbitas dos olhos levemente afundadas
      for (const sx of [-1, 1]) {
        const d = Math.hypot((u.x - sx * eyeX) / 0.17, (u.y - eyeY) / 0.12);
        r -= 0.055 * gauss(d) * front;
        // arcada acima dos olhos
        const b = Math.hypot((u.x - sx * 0.33) / 0.2, (u.y - 0.25) / 0.07);
        r += 0.03 * gauss(b) * front;
        // maçãs do rosto
        const ch = Math.hypot((u.x - sx * 0.45) / 0.16, (u.y + 0.2) / 0.14);
        r += 0.025 * gauss(ch) * front;
      }
      // nariz curto e largo
      const nose = Math.hypot(u.x / 0.09, (u.y + 0.2) / 0.16);
      r += 0.1 * gauss(nose) * front;
      // boca: sulco horizontal, levemente torto
      const mouthY = -0.47 + u.x * 0.07 - u.x * u.x * 0.25;
      const m = Math.hypot(u.x / 0.24, (u.y - mouthY) / 0.04);
      r -= 0.045 * gauss(m) * front;
      // queixo
      const chin = Math.hypot(u.x / 0.18, (u.y + 0.72) / 0.12);
      r += 0.03 * gauss(chin) * front;
      // superfície irregular de concreto moldado à mão
      r += (fbm3(u.x * 6, u.y * 6, u.z * 6, 3) - 0.5) * 0.05;
      p.copy(u).multiplyScalar(r);
      p.z *= 1 - 0.16 * smoothstep(0.2, 0.95, u.z);
      p.x *= 1 - 0.18 * smoothstep(-0.2, -0.95, u.y);
      p.z *= 1 - 0.08 * smoothstep(-0.3, -0.95, u.y);
      // leve assimetria (escultura feita à mão)
      p.y += 0.03 * u.x * u.y;
      p.x += 0.02 * u.y;
      const [rx, ry, rz] = SCP173_DIMENSIONS.headRadius;
      p.set(p.x * rx, p.y * ry, p.z * rz);
    },
  });

  return paint(g, ({ source }) => {
    const s = source.clone().normalize();
    const front = smoothstep(0.25, 0.6, s.z);
    const below = smoothstep(-0.55, -1, s.y);
    const c = concreteAt(s, 3.2, below * 0.6);

    // traços de spray verde (testa, topo e laterais)
    const spray = noise3(s.x * 3.5 + s.y * 1.2, s.y * 9, s.z * 3.5);
    if (s.y > 0.28 && spray > 0.58) {
      c.lerp(
        mixHex(
          C.sprayGreenDark,
          C.sprayGreen,
          noise3(s.x * 20, s.y * 20, s.z * 20),
        ),
        0.55 * smoothstep(0.58, 0.7, spray),
      );
    }
    if (s.z < -0.2 && spray > 0.62) c.lerp(col(C.sprayGreenDark), 0.5);

    if (front > 0.05) {
      const edge = (fbm3(s.x * 11, s.y * 11, s.z * 11, 3) - 0.5) * 0.55;
      // bochechas rosadas
      for (const sx of [-1, 1]) {
        const ch = Math.hypot((s.x - sx * 0.46) / 0.14, (s.y + 0.24) / 0.12);
        if (ch < 0.9 + edge) c.lerp(col(C.blush), 0.22 * front);
      }
      // boca escura, torta, com contorno avermelhado
      const mouthY = -0.47 + s.x * 0.07 - s.x * s.x * 0.25;
      const mx = s.x / 0.25;
      const my = (s.y - mouthY) / 0.042;
      const md = Math.hypot(mx, my);
      if (md < 1.3 + edge * 0.5) c.lerp(col(C.paintRedDark), 0.5 * front);
      if (md < 1) c.copy(Math.abs(my) < 0.55 ? col(C.mouthDark) : col(C.mouth));

      // olhos: íris escuras grandes, anel vermelho irregular e escorridos
      for (const sx of [-1, 1]) {
        const ex = s.x - sx * 0.35;
        const ey = s.y - 0.06;
        const d = Math.hypot(ex / 0.19, ey / 0.13);
        if (d < 1.12 + edge) {
          const red = mixHex(
            C.paintRed,
            C.paintRedDark,
            fbm3(s.x * 25, s.y * 25, s.z * 25, 2) * 1.2,
          );
          c.lerp(red, 0.92 * front);
        }
        if (d < 0.56) c.copy(col(d < 0.42 ? C.iris : C.irisRim));
        // escorridos de tinta
        for (const [dx, len] of DRIPS) {
          const x0 = sx * 0.35 + sx * dx;
          if (Math.abs(s.x - x0) < 0.028 && ey < -0.08 && ey > -0.1 - len) {
            const fade = smoothstep(-0.1 - len, -0.08, ey);
            c.lerp(col(C.paintRedDark), 0.85 * front * (0.4 + 0.6 * fade));
          }
        }
      }
    }
    return c;
  });
};

const buildBody = (): BufferGeometry => {
  const parts: BufferGeometry[] = [];
  const bodyPaint = (g: BufferGeometry, scale: number) =>
    paint(g, ({ center }) => {
      const below = smoothstep(0.45, 0.0, center.y);
      const c = concreteAt(center, scale, below).multiplyScalar(0.72);
      c.lerp(col(C.sprayGreenDark), 0.18);
      // spray verde em faixas verticais no tronco
      const band = noise3(
        Math.atan2(center.x, center.z) * 2.2,
        center.y * 2.5,
        3.1,
      );
      if (center.y > 0.65 && center.y < 1.3 && band > 0.6) {
        c.lerp(col(C.sprayGreen), 0.45 * smoothstep(0.6, 0.7, band));
      }
      // substância marrom-avermelhada nos pés e nas mãos
      const sub = noise3(center.x * 9, center.y * 6, center.z * 9);
      if (
        (center.y < 0.22 && sub > 0.45) ||
        (center.y < 0.68 &&
          center.y > 0.5 &&
          Math.abs(center.x) > 0.17 &&
          sub > 0.6)
      ) {
        c.lerp(col(C.substance), 0.6);
      }
      return c;
    });

  // tronco: perfil torneado, achatado na frente
  const profile = [
    [0.0, 0.55],
    [0.1, 0.57],
    [0.122, 0.63],
    [0.125, 0.7],
    [0.118, 0.78],
    [0.106, 0.86],
    [0.11, 0.93],
    [0.12, 1.0],
    [0.128, 1.07],
    [0.132, 1.13],
    [0.124, 1.19],
    [0.095, 1.24],
    [0.06, 1.275],
    [0.0, 1.285],
  ].map(([r, y]) => new Vector2(r, y));
  const torso = shape(new LatheGeometry(profile, 12), {
    jitter: 0.002,
    seed: 4,
    deform: (p) => {
      const n = fbm3(p.x * 9, p.y * 9, p.z * 9, 3) - 0.5;
      p.x *= 1.12 + n * 0.12;
      p.z *= 0.78 + n * 0.12;
      // leve curvatura para frente nos ombros
      p.z += smoothstep(1.0, 1.25, p.y) * 0.02;
    },
  });
  parts.push(bodyPaint(torso, 5));

  // pescoço
  const neck = shape(new CylinderGeometry(0.058, 0.07, 0.18, 8, 2), {
    jitter: 0.002,
    seed: 5,
  });
  parts.push(bodyPaint(place(neck, [0, 1.32, 0.01]), 6));

  // pernas curtas e grossas, quase juntas
  for (const sx of [-1, 1]) {
    const leg = shape(new CylinderGeometry(0.062, 0.05, 0.56, 8, 4), {
      jitter: 0.002,
      seed: 6 + sx,
    });
    parts.push(
      bodyPaint(place(leg, [sx * 0.06, 0.33, 0], [0, 0, sx * -0.015]), 6),
    );
    const foot = shape(new IcosahedronGeometry(1, 1), {
      jitter: 0.004,
      seed: 9 + sx,
      deform: (p) => {
        p.set(p.x * 0.055, Math.max(p.y, -0.6) * 0.05, p.z * 0.11);
      },
    });
    parts.push(bodyPaint(place(foot, [sx * 0.07, 0.035, 0.035]), 7));
  }

  // braços finos pendendo junto ao corpo
  for (const sx of [-1, 1]) {
    const arm = shape(new CylinderGeometry(0.036, 0.028, 0.54, 7, 4), {
      jitter: 0.0015,
      seed: 12 + sx,
    });
    parts.push(
      bodyPaint(place(arm, [sx * 0.158, 0.9, 0.012], [0.04, 0, sx * 0.055]), 6),
    );
    const shoulder = shape(new IcosahedronGeometry(1, 1), {
      jitter: 0.002,
      seed: 20 + sx,
      deform: (p) => p.set(p.x * 0.05, p.y * 0.045, p.z * 0.05),
    });
    parts.push(bodyPaint(place(shoulder, [sx * 0.145, 1.15, 0.01]), 6));
    const hand = shape(new IcosahedronGeometry(1, 1), {
      jitter: 0.004,
      seed: 14 + sx,
      deform: (p) => p.set(p.x * 0.032, p.y * 0.068, p.z * 0.03),
    });
    parts.push(bodyPaint(place(hand, [sx * 0.173, 0.61, 0.025]), 8));
  }
  return merge(parts);
};

let cache: { head: BufferGeometry; body: BufferGeometry } | null = null;
const geometry = () => {
  if (!cache) cache = { head: buildHead(), body: buildBody() };
  return cache;
};

export type Scp173Props = {
  position?: [number, number, number];
  /** Rotação em Y (rad). */
  yaw?: number;
  /** Rastro de movimento: deslocamentos (m, espaço do mundo) dos "fantasmas". */
  smear?: Array<[number, number, number]>;
  /** Visibilidade (a estátua pode ser escondida em cortes). */
  visible?: boolean;
  castShadow?: boolean;
};

/** Inclinação fixa da cabeça (assimetria característica). */
const HEAD_ROTATION: [number, number, number] = [-0.05, 0.06, 0.06];

const Statue: React.FC<{ ghost?: boolean; castShadow?: boolean }> = ({
  ghost,
  castShadow,
}) => {
  const { head, body } = geometry();
  const material = ghost ? MAT.ghost : MAT.concrete;
  return (
    <group>
      <mesh
        geometry={body}
        material={material}
        castShadow={castShadow && !ghost}
        receiveShadow={!ghost}
      />
      <mesh
        geometry={head}
        material={material}
        position={[0, SCP173_DIMENSIONS.headCenter, 0.02]}
        rotation={HEAD_ROTATION}
        castShadow={castShadow && !ghost}
        receiveShadow={!ghost}
      />
    </group>
  );
};

export const Scp173: React.FC<Scp173Props> = ({
  position = [0, 0, 0],
  yaw = 0,
  smear,
  visible = true,
  castShadow = true,
}) => {
  const ghosts = useMemo(() => smear ?? [], [smear]);
  if (!visible) return null;
  return (
    <group position={position}>
      <group rotation={[0, yaw, 0]}>
        <Statue castShadow={castShadow} />
      </group>
      {ghosts.map((o, i) => (
        <group
          key={i}
          position={o}
          rotation={[0, yaw, 0]}
          scale={[1 + (i + 1) * 0.04, 1, 1 + (i + 1) * 0.04]}
        >
          <Statue ghost />
        </group>
      ))}
    </group>
  );
};

/** Pré-constrói as geometrias (evita custo no primeiro quadro do plano). */
export const warmScp173 = () => geometry();

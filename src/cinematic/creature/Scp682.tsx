import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { STAGE } from "../../config/layout";
import { clamp01 } from "../core/anim";
import {
  FlatTube,
  placeBetween,
  solveTwoBone,
  surfaceNormal,
  surfacePoint,
  tubeFrames,
  type Ring,
  type TubeFrame,
} from "../core/geometry";
import { glowTexture } from "../core/textures";

/**
 * SCP-682: réptil quadrúpede gigantesco, esquelético e deteriorado.
 * Modelo único, montado de forma procedural, usado em TODAS as cenas para
 * manter proporções e identidade. Coordenadas locais: +Z = focinho,
 * Y = cima, origem no chão sob o centro do corpo.
 */

export type CreatureHit = {
  /** Instante (s, relógio global) do impacto. */
  at: number;
  /** "head" usa coordenadas da cabeça; "body" usa posição na espinha. */
  part: "head" | "body";
  /** Corpo: posição na espinha (0 = cauda, 1 = pescoço) e ângulo (rad). */
  s?: number;
  angle?: number;
  /** Cabeça: ponto em coordenadas locais da cabeça. */
  p?: readonly [number, number, number];
  /** Bala ricocheteando em placa óssea: faíscas em vez de ferida. */
  armored?: boolean;
};

export type CreatureProps = {
  /** Relógio global (s): respiração, cauda e gotejamento. */
  time: number;
  /** Distância percorrida (m): fase da passada. */
  travel?: number;
  /** Amplitude da passada (0 = parado). */
  walk?: number;
  /** 0 = em pé, 1 = deitado/afundado. */
  crouch?: number;
  headLift?: number;
  headYaw?: number;
  headPitch?: number;
  jaw?: number;
  smile?: number;
  /** Placas ósseas adaptativas (0..1). */
  plates?: number;
  /** Queimaduras de ácido em carne viva (0..1); diminuem ao regenerar. */
  wounds?: number;
  eyeGlow?: number;
  tailSwing?: number;
  /** Garras dianteiras se contraindo (0..1). */
  twitch?: number;
  /** Ácido escorrendo pelo corpo (0..1). */
  dripping?: number;
  /** Pele molhada (mais brilho especular). */
  wet?: boolean;
  /** Luz vermelha próxima aos olhos (planos fechados). */
  eyeLight?: boolean;
  hits?: readonly CreatureHit[];
  position?: readonly [number, number, number];
  rotationY?: number;
};

const C = CINEMATIC.colors;
const RINGS = 40;
const SIDES = 10;
const UNIT = STAGE.creature.shoulderHeight / 1.7;

const col = (hex: string) => new THREE.Color(hex);
const HIDE = col(C.hide);
const HIDE_DARK = col(C.hideDark);
const HIDE_SCAR = col(C.hideScar);
const HIDE_GREEN = col(C.hideGreen);
const FLESH = col(C.flesh);
const FLESH_HOT = col(C.fleshHot);
const BONE = col(C.bone);
const BONE_DARK = col(C.boneDark);

/** Perfil de raio (lateral, dorsal) ao longo da espinha, s ∈ [0, 1]. */
const PROFILE: readonly [number, number, number][] = [
  [0.0, 0.05, 0.05],
  [0.15, 0.15, 0.16],
  [0.3, 0.3, 0.32],
  [0.4, 0.5, 0.48],
  [0.48, 0.74, 0.6],
  [0.56, 0.56, 0.52], // cintura magra (aspecto esquelético)
  [0.64, 0.7, 0.66], // caixa torácica
  [0.73, 0.84, 0.7],
  [0.8, 0.78, 0.64], // ombros
  [0.88, 0.5, 0.48],
  [1.0, 0.42, 0.42],
];

const profileAt = (s: number): [number, number] => {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [s0, x0, y0] = PROFILE[i];
    const [s1, x1, y1] = PROFILE[i + 1];
    if (s <= s1) {
      const k = (s - s0) / (s1 - s0);
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    }
  }
  return [PROFILE[PROFILE.length - 1][1], PROFILE[PROFILE.length - 1][2]];
};

/** Cor de cada face do couro: base escura, cicatrizes, manchas e queimaduras. */
const hideColor =
  (wounds: number, prefix: string) =>
  (ring: number, side: number, idx: number): THREE.Color => {
    const r = random(`${prefix}-h-${idx}`);
    const burn = random(`${prefix}-b-${idx}`);
    const belly = side >= 6 && side <= 9 ? 0.35 : 0;
    let c = HIDE.clone().lerp(HIDE_DARK, r * 0.7);
    if (Math.sin(ring * 0.7 + side * 1.9) > 0.55) c.lerp(HIDE_GREEN, 0.7);
    if (r > 0.86) c = HIDE_SCAR.clone().multiplyScalar(0.8 + r * 0.3);
    if (belly) c.lerp(HIDE_SCAR, belly);
    // Dano permanente do ácido (identidade visual)
    if (burn < 0.06) c = FLESH.clone().multiplyScalar(0.55);
    // Queimaduras em carne viva, que somem conforme regenera
    if (burn > 1 - wounds * 0.6) c = FLESH_HOT.clone().lerp(FLESH, r * 0.6);
    return c;
  };

/** Anéis da espinha (cauda → pescoço) a partir da pose. */
const spineRings = (
  p: Required<
    Pick<
      CreatureProps,
      | "time"
      | "travel"
      | "walk"
      | "crouch"
      | "headLift"
      | "headYaw"
      | "tailSwing"
    >
  >,
): Ring[] => {
  const c = p.crouch;
  const hip = 1.42 - c * 0.72;
  const sh = 1.58 - c * 0.78;
  const lift = p.headLift;
  const gait = (p.travel / 2.6) * Math.PI * 2;
  const sway = Math.sin(gait) * 0.07 * p.walk;
  const tailT = p.time * 1.25;
  const ctrl: THREE.Vector3[] = [];
  const tail: [number, number][] = [
    [-6.3, 0.3 + (1 - c) * 0.05],
    [-5.3, 0.45],
    [-4.3, 0.7],
    [-3.3, hip * 0.86],
    [-2.5, hip * 0.97],
  ];
  tail.forEach(([z, y], i) => {
    const u = 1 - i / (tail.length - 1);
    const swing =
      Math.sin(tailT - u * 2.6) * 0.55 * p.tailSwing * Math.pow(u, 1.4) +
      Math.sin(gait + u) * 0.25 * p.walk * u;
    ctrl.push(new THREE.Vector3(swing, y, z));
  });
  ctrl.push(new THREE.Vector3(sway * 0.5, hip, -1.5));
  ctrl.push(new THREE.Vector3(sway, (hip + sh) / 2 + 0.06, 0));
  ctrl.push(new THREE.Vector3(sway * 0.5, sh, 1.5));
  const yawX = Math.sin(p.headYaw);
  ctrl.push(
    new THREE.Vector3(yawX * 0.25, sh + 0.12 + lift * 0.55, 2.4 - lift * 0.1),
  );
  ctrl.push(
    new THREE.Vector3(yawX * 0.7, sh + 0.18 + lift * 1.25, 3.05 - lift * 0.45),
  );
  const curve = new THREE.CatmullRomCurve3(ctrl, false, "catmullrom", 0.5);
  const pts = curve.getSpacedPoints(RINGS - 1);
  const breath = Math.sin(
    (p.time / CINEMATIC.motion.breathSeconds) * Math.PI * 2,
  );
  return pts.map((center, i) => {
    const s = i / (RINGS - 1);
    const [rx, ry] = profileAt(s);
    const chest = s > 0.55 && s < 0.82 ? 1 + breath * 0.035 : 1;
    const sag =
      s > 0.5 && s < 0.8 ? Math.sin(((s - 0.5) / 0.3) * Math.PI) * 0.08 : 0;
    return {
      center: center.clone().add(new THREE.Vector3(0, -sag, 0)),
      rx: rx * chest,
      ry: ry * chest,
    };
  });
};

const frameAt = (frames: TubeFrame[], s: number) =>
  frames[Math.round(clamp01(s) * (frames.length - 1))];

// ---------------------------------------------------------------- cabeça

const HEAD_RINGS: readonly [number, number, number, number][] = [
  // z, y, rx, ry (crânio + maxilar superior)
  [-0.06, 0.08, 0.28, 0.28],
  [0.15, 0.12, 0.5, 0.4],
  [0.4, 0.14, 0.58, 0.38],
  [0.7, 0.06, 0.44, 0.27],
  [1.05, 0.0, 0.34, 0.2],
  [1.4, -0.02, 0.3, 0.17],
  [1.62, -0.03, 0.27, 0.15],
  [1.8, -0.05, 0.13, 0.09],
];
const JAW_RINGS: readonly [number, number, number, number][] = [
  [-0.08, -0.06, 0.4, 0.13],
  [0.3, -0.11, 0.45, 0.16],
  [0.7, -0.11, 0.37, 0.13],
  [1.1, -0.1, 0.3, 0.11],
  [1.45, -0.09, 0.25, 0.1],
  [1.64, -0.09, 0.14, 0.07],
];
const JAW_HINGE = new THREE.Vector3(0, -0.19, 0.08);

const ringsFrom = (rs: readonly [number, number, number, number][]): Ring[] =>
  rs.map(([z, y, rx, ry]) => ({ center: new THREE.Vector3(0, y, z), rx, ry }));

const lerpTable = (
  rs: readonly [number, number, number, number][],
  z: number,
): [number, number, number] => {
  for (let i = 0; i < rs.length - 1; i++) {
    if (z <= rs[i + 1][0]) {
      const k = (z - rs[i][0]) / (rs[i + 1][0] - rs[i][0]);
      return [
        rs[i][1] + (rs[i + 1][1] - rs[i][1]) * k,
        rs[i][2] + (rs[i + 1][2] - rs[i][2]) * k,
        rs[i][3] + (rs[i + 1][3] - rs[i][3]) * k,
      ];
    }
  }
  const l = rs[rs.length - 1];
  return [l[1], l[2], l[3]];
};

type ToothSpec = { pos: THREE.Vector3; len: number; tilt: number };

const upperTeeth: ToothSpec[] = [];
const lowerTeeth: ToothSpec[] = [];
for (const side of [-1, 1]) {
  for (let i = 0; i < 12; i++) {
    const z = 0.32 + i * 0.115;
    const [y, rx, ry] = lerpTable(HEAD_RINGS, z);
    upperTeeth.push({
      pos: new THREE.Vector3(side * rx * 0.86, y - ry * 0.92, z),
      len: (i % 3 === 1 ? 0.2 : 0.11) + random(`ut-${side}-${i}`) * 0.05,
      tilt: side * 0.25,
    });
    const zl = z + 0.06;
    if (zl < 1.6) {
      const [yl, rxl, ryl] = lerpTable(JAW_RINGS, zl - JAW_HINGE.z);
      lowerTeeth.push({
        pos: new THREE.Vector3(
          side * rxl * 0.86,
          yl + ryl * 0.9,
          zl - JAW_HINGE.z,
        ),
        len: (i % 4 === 2 ? 0.19 : 0.1) + random(`lt-${side}-${i}`) * 0.05,
        tilt: side * 0.3,
      });
    }
  }
}

/** Placas ósseas fixas do crânio (identidade) e adaptativas (crescem). */
const skullPlates: {
  pos: THREE.Vector3;
  scale: THREE.Vector3;
  rot: THREE.Euler;
  grow: number;
}[] = [];
[0.12, 0.36, 0.62, 0.88, 1.12, 1.38].forEach((z, i) => {
  const [y, , ry] = lerpTable(HEAD_RINGS, z);
  skullPlates.push({
    pos: new THREE.Vector3(0, y + ry * 0.92, z),
    scale: new THREE.Vector3(0.14 - i * 0.012, 0.07, 0.12),
    rot: new THREE.Euler(0.1, i * 0.4, 0),
    grow: 0,
  });
});
for (const side of [-1, 1]) {
  [0.25, 0.6, 0.95, 1.25].forEach((z, i) => {
    const [y, rx, ry] = lerpTable(HEAD_RINGS, z);
    skullPlates.push({
      pos: new THREE.Vector3(side * rx * 0.85, y + ry * 0.35, z),
      scale: new THREE.Vector3(0.1, 0.06, 0.12),
      rot: new THREE.Euler(0, 0, side * -1.1),
      grow: 0.25 + i * 0.12,
    });
  });
}

// ---------------------------------------------------------------- placas do corpo

type PlateSpec = {
  s: number;
  angle: number;
  size: number;
  delay: number;
  base: boolean;
};
const bodyPlates: PlateSpec[] = [];
{
  const angles = [90, 58, 122, 24, 156, -8, 188];
  let n = 0;
  for (let s = 0.36; s <= 0.96; s += 0.042) {
    angles.forEach((deg, j) => {
      const base = j === 0 && s > 0.42 && s < 0.9 && n % 2 === 0;
      const size = (0.72 + random(`bp-s-${n}`) * 0.4) * (s > 0.86 ? 0.75 : 1);
      const fromShoulders = Math.abs(s - 0.78) / 0.42;
      bodyPlates.push({
        s: s + (j % 2) * 0.021,
        angle: (deg * Math.PI) / 180,
        size,
        delay:
          fromShoulders * 0.45 +
          (j / angles.length) * 0.35 +
          random(`bp-d-${n}`) * 0.12,
        base,
      });
      n++;
    });
  }
}

const easeOutBack = (x: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// ---------------------------------------------------------------- pernas

type LegSpec = { s: number; side: 1 | -1; front: boolean; phase: number };
const LEGS: LegSpec[] = [
  { s: 0.775, side: -1, front: true, phase: 0 },
  { s: 0.775, side: 1, front: true, phase: 0.5 },
  { s: 0.485, side: -1, front: false, phase: 0.5 },
  { s: 0.485, side: 1, front: false, phase: 0 },
];

const tmpObj = new THREE.Object3D();
const tmpV = new THREE.Vector3();
const tmpN = new THREE.Vector3();

export const Scp682: React.FC<CreatureProps> = ({
  time,
  travel = 0,
  walk = 0,
  crouch = 0,
  headLift = 0,
  headYaw = 0,
  headPitch = 0,
  jaw = 0,
  smile = 0,
  plates = 0,
  wounds = 0,
  eyeGlow = 1,
  tailSwing = 0.4,
  twitch = 0,
  dripping = 0,
  wet = false,
  eyeLight = false,
  hits = [],
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const body = useMemo(() => new FlatTube(RINGS, SIDES, "682-body", 0.09), []);
  const head = useMemo(
    () => new FlatTube(HEAD_RINGS.length, 6, "682-head", 0.06),
    [],
  );
  const jawTube = useMemo(
    () => new FlatTube(JAW_RINGS.length, 6, "682-jaw", 0.06),
    [],
  );

  const mats = useMemo(
    () => ({
      hide: new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.82,
        metalness: 0.05,
      }),
      bone: new THREE.MeshStandardMaterial({
        color: BONE,
        flatShading: true,
        roughness: 0.62,
        metalness: 0.02,
      }),
      ribs: new THREE.MeshStandardMaterial({
        color: C.boneDark,
        flatShading: true,
        roughness: 0.7,
      }),
      plate: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        flatShading: true,
        roughness: 0.55,
        metalness: 0.04,
      }),
      teeth: new THREE.MeshStandardMaterial({
        color: C.teeth,
        flatShading: true,
        roughness: 0.4,
      }),
      gum: new THREE.MeshStandardMaterial({
        color: C.gum,
        emissive: C.flesh,
        emissiveIntensity: 0.35,
        flatShading: true,
        roughness: 0.4,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: C.creatureCavity,
        roughness: 1,
      }),
      eye: new THREE.MeshBasicMaterial({ color: C.eye, toneMapped: false }),
      pupil: new THREE.MeshBasicMaterial({ color: C.black }),
      claw: new THREE.MeshStandardMaterial({
        color: C.boneDark,
        flatShading: true,
        roughness: 0.5,
      }),
      wound: new THREE.MeshStandardMaterial({
        color: C.blood,
        emissive: C.fleshHot,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        side: THREE.DoubleSide,
      }),
    }),
    [],
  );
  mats.hide.roughness = wet ? 0.38 : 0.82;
  mats.eye.color.set(C.eye).multiplyScalar(Math.max(0.15, eyeGlow));

  const geos = useMemo(
    () => ({
      limbUpper: new THREE.CylinderGeometry(0.18, 0.34, 1, 6, 1),
      limbLower: new THREE.CylinderGeometry(0.12, 0.2, 1, 6, 1),
      knob: new THREE.IcosahedronGeometry(1, 0),
      foot: new THREE.BoxGeometry(0.42, 0.16, 0.56),
      claw: new THREE.ConeGeometry(0.045, 0.26, 4),
      tooth: new THREE.ConeGeometry(0.028, 1, 4),
      spike: new THREE.ConeGeometry(1, 1, 5),
      plate: new THREE.DodecahedronGeometry(1, 0),
      scute: new THREE.ConeGeometry(1, 1, 6, 1),
      rib: new THREE.BoxGeometry(0.05, 0.36, 0.07),
      hole: new THREE.CircleGeometry(0.085, 7),
    }),
    [],
  );

  // ------------------------------------------------ pose do corpo
  const rings = spineRings({
    time,
    travel,
    walk,
    crouch,
    headLift,
    headYaw,
    tailSwing,
  });
  const frames = tubeFrames(rings);

  const vertebraeRef = useRef<THREE.InstancedMesh>(null);
  const ribsRef = useRef<THREE.InstancedMesh>(null);
  const platesRef = useRef<THREE.InstancedMesh>(null);
  const headPlatesRef = useRef<THREE.InstancedMesh>(null);
  const upperTeethRef = useRef<THREE.InstancedMesh>(null);
  const lowerTeethRef = useRef<THREE.InstancedMesh>(null);

  const vertebraCount = 30;
  const ribCount = 5 * 2 * 3;

  useLayoutEffect(() => {
    body.update(frames, hideColor(wounds, "b"), Math.PI / 2);
    // Vértebras expostas ao longo do dorso
    const vm = vertebraeRef.current;
    if (vm) {
      for (let i = 0; i < vertebraCount; i++) {
        const s = 0.22 + (i / (vertebraCount - 1)) * 0.76;
        const f = frameAt(frames, s);
        const big =
          Math.exp(-Math.pow((s - 0.78) / 0.12, 2)) +
          Math.exp(-Math.pow((s - 0.48) / 0.1, 2)) * 0.7;
        const h = (0.1 + big * 0.22) * (s < 0.4 ? 0.7 : 1);
        surfacePoint(f, Math.PI / 2, tmpV);
        tmpObj.position.copy(tmpV).addScaledVector(f.normal, h * 0.35);
        tmpObj.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          f.normal.clone().addScaledVector(f.tangent, -0.45).normalize(),
        );
        tmpObj.scale.set(0.075 + big * 0.04, h, 0.075 + big * 0.04);
        tmpObj.updateMatrix();
        vm.setMatrixAt(i, tmpObj.matrix);
      }
      vm.instanceMatrix.needsUpdate = true;
    }
    // Costelas aparentes nos flancos (arcos segmentados)
    const rm = ribsRef.current;
    if (rm) {
      let n = 0;
      for (let r = 0; r < 5; r++) {
        const f = frameAt(frames, 0.59 + r * 0.034);
        for (const side of [1, -1]) {
          [0.85, 0.32, -0.22].forEach((a0) => {
            const a = side > 0 ? a0 : Math.PI - a0;
            surfacePoint(f, a, tmpV);
            surfaceNormal(f, a, tmpN);
            tmpObj.position.copy(tmpV).addScaledVector(tmpN, -0.012);
            const tangentDir = new THREE.Vector3()
              .addScaledVector(f.binormal, -Math.sin(a))
              .addScaledVector(f.normal, Math.cos(a))
              .normalize();
            tmpObj.quaternion.setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              tangentDir,
            );
            tmpObj.scale.set(1, 1 - r * 0.05, 1);
            tmpObj.updateMatrix();
            rm.setMatrixAt(n++, tmpObj.matrix);
          });
        }
      }
      rm.instanceMatrix.needsUpdate = true;
    }
    // Placas ósseas (fixas + adaptativas)
    const pm = platesRef.current;
    if (pm) {
      bodyPlates.forEach((pl, i) => {
        const f = frameAt(frames, pl.s);
        const g = pl.base
          ? 0.62 + 0.38 * easeOutBack(clamp01((plates - pl.delay) / 0.22))
          : easeOutBack(clamp01((plates - pl.delay) / 0.22));
        surfacePoint(f, pl.angle, tmpV);
        surfaceNormal(f, pl.angle, tmpN);
        tmpObj.position.copy(tmpV).addScaledVector(tmpN, -0.04 + g * 0.06);
        const m = new THREE.Matrix4().makeBasis(
          new THREE.Vector3().crossVectors(tmpN, f.tangent).normalize(),
          tmpN,
          f.tangent,
        );
        tmpObj.quaternion.setFromRotationMatrix(m);
        tmpObj.rotateX(-0.22);
        const sz = pl.size * Math.max(0.001, g);
        tmpObj.scale.set(0.24 * sz, 0.13 * sz, 0.3 * sz);
        tmpObj.updateMatrix();
        pm.setMatrixAt(i, tmpObj.matrix);
        const shade = 0.75 + random(`bpc-${i}`) * 0.35;
        pm.setColorAt(
          i,
          BONE.clone()
            .lerp(BONE_DARK, random(`bpd-${i}`) * 0.6)
            .multiplyScalar(shade),
        );
      });
      pm.instanceMatrix.needsUpdate = true;
      if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
    }
    // Cabeça
    head.update(
      tubeFrames(ringsFrom(HEAD_RINGS)),
      hideColor(wounds * 0.8, "hd"),
      0,
    );
    jawTube.update(
      tubeFrames(ringsFrom(JAW_RINGS)),
      hideColor(wounds * 0.8, "jw"),
      0,
    );
    const hp = headPlatesRef.current;
    if (hp) {
      skullPlates.forEach((pl, i) => {
        const g =
          pl.grow === 0 ? 1 : easeOutBack(clamp01((plates - pl.grow) / 0.25));
        tmpObj.position.copy(pl.pos);
        tmpObj.rotation.copy(pl.rot);
        tmpObj.scale.copy(pl.scale).multiplyScalar(Math.max(0.001, g));
        tmpObj.updateMatrix();
        hp.setMatrixAt(i, tmpObj.matrix);
      });
      hp.instanceMatrix.needsUpdate = true;
    }
    const setTeeth = (
      ref: THREE.InstancedMesh | null,
      list: ToothSpec[],
      down: boolean,
    ) => {
      if (!ref) return;
      list.forEach((tt, i) => {
        tmpObj.position
          .copy(tt.pos)
          .add(new THREE.Vector3(0, (down ? -1 : 1) * tt.len * 0.45, 0));
        tmpObj.rotation.set(down ? Math.PI : 0, 0, (down ? -1 : 1) * tt.tilt);
        tmpObj.scale.set(1 + tt.len * 2, tt.len, 1 + tt.len * 2);
        tmpObj.updateMatrix();
        ref.setMatrixAt(i, tmpObj.matrix);
      });
      ref.instanceMatrix.needsUpdate = true;
    };
    setTeeth(upperTeethRef.current, upperTeeth, true);
    setTeeth(lowerTeethRef.current, lowerTeeth, false);
  });

  // ------------------------------------------------ cabeça: posição e orientação
  const neckEnd = frames[frames.length - 1];
  // A cabeça fica quase nivelada, independente da curvatura do pescoço.
  const fwd = neckEnd.tangent.clone().setY(0).normalize();
  const right = new THREE.Vector3()
    .crossVectors(new THREE.Vector3(0, 1, 0), fwd)
    .normalize();
  const headMatrix = new THREE.Matrix4().makeBasis(
    right,
    new THREE.Vector3().crossVectors(fwd, right).normalize(),
    fwd,
  );
  const headQuat = new THREE.Quaternion().setFromRotationMatrix(headMatrix);
  headQuat.multiply(
    new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0.1 + headPitch, headYaw * 0.6, 0, "YXZ"),
    ),
  );
  const headPos = neckEnd.center
    .clone()
    .addScaledVector(neckEnd.tangent, -0.12);

  // ------------------------------------------------ pernas (IK)
  const gaitPhase = travel / 2.6;
  const legs = LEGS.map((leg, li) => {
    const f = frameAt(frames, leg.s);
    const a = leg.side > 0 ? -0.45 : Math.PI + 0.45;
    const root = surfacePoint(f, a, new THREE.Vector3());
    const p = (((gaitPhase + leg.phase) % 1) + 1) % 1;
    const stride = 1.5 * walk;
    let dz: number;
    let lift = 0;
    if (p < 0.62) {
      dz = stride / 2 - (p / 0.62) * stride;
    } else {
      const q = (p - 0.62) / 0.38;
      dz = -stride / 2 + (0.5 - 0.5 * Math.cos(q * Math.PI)) * stride;
      lift = Math.sin(q * Math.PI) * 0.38 * walk;
    }
    const spread = (leg.front ? 1.05 : 1.0) + crouch * 0.35;
    const idle = Math.sin(time * 0.7 + li) * 0.03;
    const isTwitch = leg.front && leg.side > 0 ? twitch : 0;
    const foot = new THREE.Vector3(
      leg.side * spread + root.x * 0.4,
      0.07 + lift + isTwitch * 0.12,
      root.z + (leg.front ? 0.35 : -0.1) + dz + idle,
    );
    const l1 = leg.front ? 1.0 : 1.08;
    const l2 = leg.front ? 0.95 : 1.02;
    const pole = new THREE.Vector3(leg.side * 1, 0.1, leg.front ? -1 : 1);
    const knee = solveTwoBone(root, foot, l1, l2, pole);
    return { root, knee, foot, side: leg.side, twitch: isTwitch, li };
  });

  // ------------------------------------------------ ferimentos de bala
  const activeHits = hits.filter((h) => time >= h.at && time < h.at + 2.2);

  // ------------------------------------------------ gotas de ácido
  const drops = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(90 * 3), 3),
    );
    return g;
  }, []);
  useLayoutEffect(() => {
    const arr = drops.attributes.position.array as Float32Array;
    for (let i = 0; i < 90; i++) {
      const s = 0.4 + random(`dr-s-${i}`) * 0.58;
      const f = frameAt(frames, s);
      const a = -Math.PI / 2 + (random(`dr-a-${i}`) - 0.5) * 2.4;
      surfacePoint(f, a, tmpV);
      const period = 0.7 + random(`dr-p-${i}`) * 0.6;
      const ph = ((time + random(`dr-o-${i}`) * period) % period) / period;
      const fall = ph * ph * 4.5 * period;
      const on = dripping > random(`dr-on-${i}`);
      arr[i * 3] = tmpV.x;
      arr[i * 3 + 1] = on ? tmpV.y - fall : -50;
      arr[i * 3 + 2] = tmpV.z;
    }
    drops.attributes.position.needsUpdate = true;
  });

  const glow = glowTexture();
  const eyeScale = 0.55 * Math.max(0.2, eyeGlow);
  const lipLift = smile * 0.1;

  return (
    <group
      position={position as unknown as THREE.Vector3Tuple}
      rotation={[0, rotationY, 0]}
      scale={UNIT}
    >
      <mesh
        geometry={body.geometry}
        material={mats.hide}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={vertebraeRef}
        args={[geos.spike, mats.bone, vertebraCount]}
        castShadow
      />
      <instancedMesh
        ref={ribsRef}
        args={[geos.rib, mats.ribs, ribCount]}
        castShadow
      />
      <instancedMesh
        ref={platesRef}
        args={[geos.scute, mats.plate, bodyPlates.length]}
        castShadow
        receiveShadow
      />

      {/* Ossos da bacia e escápulas aparentes */}
      {[0.485, 0.775].map((s) =>
        [1, -1].map((side) => {
          const f = frameAt(frames, s);
          const p = surfacePoint(
            f,
            side > 0 ? 0.55 : Math.PI - 0.55,
            new THREE.Vector3(),
          );
          return (
            <mesh
              key={`pelvis-${s}-${side}`}
              geometry={geos.knob}
              material={mats.bone}
              position={p}
              scale={[0.2, 0.12, 0.34]}
              rotation={[0.2, side * 0.3, side * 0.6]}
              castShadow
            />
          );
        }),
      )}

      {/* Pernas */}
      {legs.map((lg) => {
        const upper = new THREE.Object3D();
        const lower = new THREE.Object3D();
        placeBetween(upper, lg.root, lg.knee);
        placeBetween(lower, lg.knee, lg.foot);
        const footYaw = lg.side * 0.25;
        return (
          <group key={`leg-${lg.li}`}>
            <mesh
              geometry={geos.limbUpper}
              material={mats.hide}
              position={upper.position}
              quaternion={upper.quaternion}
              scale={upper.scale}
              castShadow
            />
            <mesh
              geometry={geos.limbLower}
              material={mats.hide}
              position={lower.position}
              quaternion={lower.quaternion}
              scale={lower.scale}
              castShadow
            />
            <mesh
              geometry={geos.knob}
              material={mats.bone}
              position={lg.knee}
              scale={0.15}
              castShadow
            />
            <group position={lg.foot} rotation={[0, footYaw, 0]}>
              <mesh
                geometry={geos.foot}
                material={mats.hide}
                position={[0, -0.02, 0.1]}
                castShadow
              />
              {[-0.13, -0.045, 0.045, 0.13].map((x, ci) => (
                <mesh
                  key={ci}
                  geometry={geos.claw}
                  material={mats.claw}
                  position={[x, -0.03, 0.38 - Math.abs(x) * 0.5]}
                  rotation={[
                    Math.PI / 2 +
                      0.35 +
                      lg.twitch * (0.9 + ci * 0.1) * Math.sin(time * 9 + ci),
                    0,
                    x * 1.2,
                  ]}
                  castShadow
                />
              ))}
            </group>
          </group>
        );
      })}

      {/* Cabeça */}
      <group position={headPos} quaternion={headQuat} scale={1.22}>
        <mesh
          geometry={head.geometry}
          material={mats.hide}
          castShadow
          receiveShadow
        />
        <instancedMesh
          ref={headPlatesRef}
          args={[geos.scute, mats.bone, skullPlates.length]}
          castShadow
        />
        <instancedMesh
          ref={upperTeethRef}
          args={[geos.tooth, mats.teeth, upperTeeth.length]}
        />
        {/* Céu da boca e garganta */}
        <mesh
          position={[0, -0.18, 0.62]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.gum}
        >
          <planeGeometry args={[0.44, 1.1]} />
        </mesh>
        {/* Gengivas e lábios (o "sorriso" puxa os lábios e expõe as gengivas) */}
        {[1, -1].map((side) => (
          <group key={`lip-${side}`}>
            <mesh
              material={mats.gum}
              position={[side * 0.4, -0.15, 0.7]}
              rotation={[0, 0, 0]}
            >
              <boxGeometry args={[0.04, 0.11, 1.05]} />
            </mesh>
            <mesh
              material={mats.hide}
              geometry={geos.knob}
              position={[
                side * (0.43 + smile * 0.03),
                -0.13 + lipLift,
                0.62 - smile * 0.06,
              ]}
              rotation={[0.05 - smile * 0.25, 0, side * (0.1 + smile * 0.5)]}
              scale={[0.05, 0.075 * (1 - smile * 0.5), 0.6]}
            />
          </group>
        ))}
        {/* Arcadas, sobrancelhas ósseas e olhos */}
        {[1, -1].map((side) => (
          <group key={`eye-${side}`} position={[side * 0.47, 0.27, 0.42]}>
            <mesh
              geometry={geos.knob}
              material={mats.dark}
              scale={[0.1, 0.085, 0.12]}
            />
            <mesh material={mats.eye} position={[side * 0.025, 0.0, 0.01]}>
              <icosahedronGeometry args={[0.062, 1]} />
            </mesh>
            <mesh
              material={mats.pupil}
              position={[side * 0.083, 0, 0.012]}
              rotation={[0, side * 1.2, 0]}
            >
              <boxGeometry args={[0.012, 0.085 - smile * 0.03, 0.03]} />
            </mesh>
            {/* pálpebra: semicerra no sorriso/ódio */}
            <mesh
              geometry={geos.knob}
              material={mats.hide}
              position={[side * 0.03, 0.075 - smile * 0.035, 0.0]}
              scale={[0.085, 0.045 + smile * 0.02, 0.1]}
              rotation={[0, 0, side * -0.35]}
            />
            {/* sobrancelha óssea inclinada para dentro: expressão de ódio */}
            <mesh
              geometry={geos.knob}
              material={mats.bone}
              position={[side * -0.02, 0.105, 0.03]}
              rotation={[0.2, 0, side * 0.55]}
              scale={[0.16, 0.045, 0.1]}
              castShadow
            />
            <sprite position={[side * 0.07, 0, 0.02]} scale={eyeScale}>
              <spriteMaterial
                map={glow}
                color={C.eye}
                transparent
                opacity={Math.min(1, eyeGlow * 0.9)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </sprite>
          </group>
        ))}
        {eyeLight ? (
          <pointLight
            position={[0, 0.25, 2.3]}
            color={C.eye}
            intensity={CINEMATIC.light.eyes * eyeGlow}
            distance={3.5}
            decay={2}
          />
        ) : null}
        {/* Chifres ósseos na nuca */}
        {[1, -1].map((side) => (
          <mesh
            key={`horn-${side}`}
            geometry={geos.spike}
            material={mats.bone}
            position={[side * 0.3, 0.32, -0.08]}
            rotation={[-1.9, 0, side * -0.35]}
            scale={[0.08, 0.45, 0.08]}
            castShadow
          />
        ))}
        {/* Narinas */}
        {[1, -1].map((side) => (
          <mesh
            key={`nostril-${side}`}
            geometry={geos.knob}
            material={mats.dark}
            position={[side * 0.08, 0.08, 1.66]}
            scale={[0.035, 0.02, 0.04]}
          />
        ))}
        {/* Mandíbula articulada */}
        <group
          position={JAW_HINGE}
          rotation={[jaw * 0.85 + smile * 0.07, 0, 0]}
        >
          <mesh
            geometry={jawTube.geometry}
            material={mats.hide}
            castShadow
            receiveShadow
          />
          <instancedMesh
            ref={lowerTeethRef}
            args={[geos.tooth, mats.teeth, lowerTeeth.length]}
          />
          <mesh
            position={[0, -0.03, 0.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.gum}
          >
            <planeGeometry args={[0.4, 0.95]} />
          </mesh>
          {/* língua */}
          <mesh
            geometry={geos.knob}
            material={mats.gum}
            position={[0, -0.02, 0.55]}
            scale={[0.2, 0.05, 0.55]}
          />
        </group>
        {activeHits
          .filter((h) => h.part === "head" && h.p)
          .map((h, i) => (
            <HitMark
              key={`hh-${i}`}
              hit={h}
              time={time}
              position={new THREE.Vector3(...(h.p as [number, number, number]))}
              normal={new THREE.Vector3(...(h.p as [number, number, number]))
                .setZ(0)
                .normalize()}
              geos={geos}
              mats={mats}
              glow={glow}
            />
          ))}
      </group>

      {/* Ferimentos no corpo */}
      {activeHits
        .filter((h) => h.part === "body")
        .map((h, i) => {
          const f = frameAt(frames, h.s ?? 0.7);
          const a = h.angle ?? 0.6;
          return (
            <HitMark
              key={`bh-${i}`}
              hit={h}
              time={time}
              position={surfacePoint(f, a, new THREE.Vector3())}
              normal={surfaceNormal(f, a, new THREE.Vector3())}
              geos={geos}
              mats={mats}
              glow={glow}
            />
          );
        })}

      {dripping > 0 ? (
        <points geometry={drops}>
          <pointsMaterial
            color={C.acid}
            size={0.07}
            map={glow}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </points>
      ) : null}
    </group>
  );
};

/** Ferida de bala que fecha sozinha, ou faísca de ricochete em placa óssea. */
const HitMark: React.FC<{
  hit: CreatureHit;
  time: number;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  geos: { hole: THREE.BufferGeometry };
  mats: { wound: THREE.Material };
  glow: THREE.Texture;
}> = ({ hit, time, position, normal, geos, mats, glow }) => {
  const d = time - hit.at;
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    normal,
  );
  const flash = Math.exp(-d / 0.05);
  if (hit.armored) {
    return (
      <sprite
        position={position.clone().addScaledVector(normal, 0.08)}
        scale={0.9 * flash + 0.05}
      >
        <spriteMaterial
          map={glow}
          color={C.spark}
          transparent
          opacity={Math.min(1, flash * 1.5)}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    );
  }
  // abre, sangra e regenera em ~1,8 s
  const heal = d < 0.5 ? 1 : Math.max(0, 1 - (d - 0.5) / 1.3);
  return (
    <group
      position={position.clone().addScaledVector(normal, 0.015)}
      quaternion={q}
    >
      <mesh
        geometry={geos.hole}
        material={mats.wound}
        scale={Math.max(0.001, heal)}
      />
      <sprite position={[0, 0, 0.05]} scale={0.6 * flash + 0.001}>
        <spriteMaterial
          map={glow}
          color={CINEMATIC.colors.muzzle}
          transparent
          opacity={flash}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
};

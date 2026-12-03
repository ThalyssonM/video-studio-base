import * as THREE from "three";
import { random } from "remotion";

/**
 * Geometria procedural low-poly (faces planas). Os modelos são montados a
 * partir de "tubos" facetados: anéis de vértices ao longo de uma espinha,
 * com raio irregular para dar aspecto orgânico/esculpido.
 */

export type Ring = {
  center: THREE.Vector3;
  /** Raios lateral (x local) e dorsal (y local). */
  rx: number;
  ry: number;
};

export type TubeFrame = {
  center: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3; // dorsal
  binormal: THREE.Vector3; // lateral
  rx: number;
  ry: number;
};

const UP = new THREE.Vector3(0, 1, 0);

/** Calcula referenciais (tangente, dorsal, lateral) para cada anel. */
export const tubeFrames = (rings: Ring[]): TubeFrame[] => {
  return rings.map((r, i) => {
    const prev = rings[Math.max(0, i - 1)].center;
    const next = rings[Math.min(rings.length - 1, i + 1)].center;
    const tangent = next.clone().sub(prev).normalize();
    let binormal = new THREE.Vector3().crossVectors(UP, tangent);
    if (binormal.lengthSq() < 1e-6) binormal = new THREE.Vector3(1, 0, 0);
    binormal.normalize();
    const normal = new THREE.Vector3()
      .crossVectors(tangent, binormal)
      .normalize();
    return { center: r.center, tangent, normal, binormal, rx: r.rx, ry: r.ry };
  });
};

/** Ponto na superfície do tubo (anel i, ângulo a; a=π/2 = dorso). */
export const surfacePoint = (
  f: TubeFrame,
  angle: number,
  out = new THREE.Vector3(),
): THREE.Vector3 =>
  out
    .copy(f.center)
    .addScaledVector(f.binormal, Math.cos(angle) * f.rx)
    .addScaledVector(f.normal, Math.sin(angle) * f.ry);

/** Normal aproximada da superfície no mesmo ponto. */
export const surfaceNormal = (
  f: TubeFrame,
  angle: number,
  out = new THREE.Vector3(),
): THREE.Vector3 =>
  out
    .set(0, 0, 0)
    .addScaledVector(f.binormal, Math.cos(angle) / Math.max(0.01, f.rx))
    .addScaledVector(f.normal, Math.sin(angle) / Math.max(0.01, f.ry))
    .normalize();

export type FaceColor = (
  ring: number,
  side: number,
  seed: number,
) => THREE.Color;

/**
 * Tubo facetado com geometria não indexada (normais planas por face) e cor por
 * face. A geometria é reaproveitada: `update` reescreve posições e cores.
 */
export class FlatTube {
  geometry = new THREE.BufferGeometry();
  private positions: Float32Array;
  private colors: Float32Array;
  private jitter: Float32Array;

  constructor(
    private ringCount: number,
    private sides: number,
    seed: string,
    private roughness = 0.1,
  ) {
    const triangles = (ringCount - 1) * sides * 2 + sides * 2;
    this.positions = new Float32Array(triangles * 9);
    this.colors = new Float32Array(triangles * 9);
    this.jitter = new Float32Array(ringCount * sides);
    for (let i = 0; i < this.jitter.length; i++) {
      this.jitter[i] = (random(`${seed}-j-${i}`) - 0.5) * 2;
    }
    this.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3),
    );
    this.geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(this.colors, 3),
    );
  }

  /**
   * Ponto exato da malha (com o relevo) sobre o anel `ring`, no ângulo dado.
   * Entre dois vértices do anel o ponto fica sobre a aresta compartilhada
   * pelas faces vizinhas, então o que for preso aqui encosta na pele.
   */
  ringPoint(
    f: TubeFrame,
    ring: number,
    angle: number,
    angleOffset = 0,
    out = new THREE.Vector3(),
  ) {
    const { sides } = this;
    const u =
      ((((angle - angleOffset) / (Math.PI * 2)) * sides) % sides + sides) %
      sides;
    const k0 = Math.floor(u);
    const vertex = (k: number, v: THREE.Vector3) => {
      const a = (k / sides) * Math.PI * 2 + angleOffset;
      const j = 1 + this.jitter[ring * sides + (k % sides)] * this.roughness;
      return v
        .copy(f.center)
        .addScaledVector(f.binormal, Math.cos(a) * f.rx * j)
        .addScaledVector(f.normal, Math.sin(a) * f.ry * j);
    };
    const next = vertex(k0 + 1, new THREE.Vector3());
    return vertex(k0, out).lerp(next, u - k0);
  }

  update(frames: TubeFrame[], color: FaceColor, angleOffset = 0) {
    const { sides, ringCount, positions, colors } = this;
    const verts: THREE.Vector3[] = [];
    for (let i = 0; i < ringCount; i++) {
      const f = frames[i];
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2 + angleOffset;
        const j = 1 + this.jitter[i * sides + k] * this.roughness;
        verts.push(
          f.center
            .clone()
            .addScaledVector(f.binormal, Math.cos(a) * f.rx * j)
            .addScaledVector(f.normal, Math.sin(a) * f.ry * j),
        );
      }
    }
    let p = 0;
    const put = (v: THREE.Vector3, c: THREE.Color) => {
      positions[p] = v.x;
      positions[p + 1] = v.y;
      positions[p + 2] = v.z;
      colors[p] = c.r;
      colors[p + 1] = c.g;
      colors[p + 2] = c.b;
      p += 3;
    };
    for (let i = 0; i < ringCount - 1; i++) {
      for (let k = 0; k < sides; k++) {
        const k2 = (k + 1) % sides;
        const a = verts[i * sides + k];
        const b = verts[i * sides + k2];
        const c = verts[(i + 1) * sides + k];
        const d = verts[(i + 1) * sides + k2];
        const col = color(i, k, i * sides + k);
        // sentido anti-horário visto de fora: normais para fora do tubo
        put(a, col);
        put(b, col);
        put(c, col);
        put(b, col);
        put(d, col);
        put(c, col);
      }
    }
    // Tampas nas extremidades (a do anel 0 olha para trás, a última para a frente)
    for (const [ring, flip] of [
      [0, false],
      [ringCount - 1, true],
    ] as const) {
      const center = frames[ring].center;
      for (let k = 0; k < sides; k++) {
        const k2 = (k + 1) % sides;
        const a = verts[ring * sides + k];
        const b = verts[ring * sides + k2];
        const col = color(ring, k, ring * sides + k);
        if (flip) {
          put(center, col);
          put(a, col);
          put(b, col);
        } else {
          put(center, col);
          put(b, col);
          put(a, col);
        }
      }
    }
    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate =
      true;
    (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate =
      true;
    this.geometry.computeVertexNormals();
    this.geometry.computeBoundingSphere();
  }
}

const Y = new THREE.Vector3(0, 1, 0);

/** Posiciona um objeto de altura 1 (eixo Y) entre os pontos `a` e `b`. */
export const placeBetween = (
  obj: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  thickness = 1,
) => {
  const dir = b.clone().sub(a);
  const len = dir.length();
  obj.position.copy(a).add(b).multiplyScalar(0.5);
  obj.quaternion.setFromUnitVectors(Y, dir.normalize());
  obj.scale.set(thickness, len, thickness);
};

/**
 * IK de dois ossos: dada a raiz, o alvo e o vetor de dobra (polo),
 * devolve a posição da articulação intermediária (joelho/cotovelo).
 */
export const solveTwoBone = (
  root: THREE.Vector3,
  target: THREE.Vector3,
  l1: number,
  l2: number,
  pole: THREE.Vector3,
): THREE.Vector3 => {
  const dir = target.clone().sub(root);
  const d = Math.min(dir.length(), (l1 + l2) * 0.999);
  dir.normalize();
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const a = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (bend.lengthSq() < 1e-6) bend.set(0, 1, 0);
  bend.normalize();
  return root
    .clone()
    .addScaledVector(dir, Math.cos(a) * l1)
    .addScaledVector(bend, Math.sin(a) * l1);
};

/** Cor com variação determinística de luminosidade. */
export const jitterColor = (
  base: THREE.Color,
  seed: string | number,
  amount: number,
): THREE.Color => {
  const k = 1 + (random(`c-${seed}`) - 0.5) * 2 * amount;
  return base.clone().multiplyScalar(k);
};

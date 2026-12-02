import * as THREE from "three";

/**
 * Geometrias lowpoly procedurais. Todas são geradas uma vez e reaproveitadas
 * (cache por chave) para manter o custo de render baixo.
 */

const cache = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const g = make();
  cache.set(key, g);
  return g;
};

type LimbOpts = {
  segs?: number;
  rings?: number;
  /** Achatamento da seção (z/x). */
  flat?: number;
  /** Volume extra no meio do osso (músculo / tecido). */
  bulge?: number;
  /** Posição do volume extra (0 = início, 1 = fim). */
  bulgeAt?: number;
  /** Deslocamento do volume para frente (+z) — panturrilha, peito. */
  bulgeZ?: number;
  /** Costelas aparentes: quantidade de sulcos e profundidade. */
  ribs?: number;
  ribDepth?: number;
};

/**
 * Membro de comprimento unitário ao longo de +Y (0 → 1), com raio `r0` no
 * início e `r1` no fim. Escale em Y pelo comprimento real.
 */
export const limbGeometry = (r0: number, r1: number, o: LimbOpts = {}) =>
  cached(`limb|${r0}|${r1}|${JSON.stringify(o)}`, () => {
    const segs = o.segs ?? 6;
    const rings = o.rings ?? 3;
    const g = new THREE.CylinderGeometry(r1, r0, 1, segs, rings, false);
    g.translate(0, 0.5, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const at = o.bulgeAt ?? 0.4;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      let x = pos.getX(i);
      let z = pos.getZ(i);
      const b = 1 + (o.bulge ?? 0) * Math.exp(-Math.pow((y - at) / 0.28, 2));
      x *= b;
      z *= b * (o.flat ?? 1);
      if (o.bulgeZ && z > 0) z *= 1 + o.bulgeZ * Math.exp(-Math.pow((y - at) / 0.3, 2));
      if (o.ribs && y > 0.12 && y < 0.92) {
        const ridge = 1 + (o.ribDepth ?? 0.06) * Math.cos(y * Math.PI * 2 * o.ribs);
        x *= ridge;
        z *= z > 0 ? ridge : 1;
      }
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  });

/** Esfera facetada deformada por uma função (escultura procedural). */
export const sculptedSphere = (
  key: string,
  radius: number,
  wSeg: number,
  hSeg: number,
  fn: (v: THREE.Vector3) => void,
  thetaStart = 0,
  thetaLength = Math.PI,
) =>
  cached(`sculpt|${key}`, () => {
    const g = new THREE.SphereGeometry(radius, wSeg, hSeg, 0, Math.PI * 2, thetaStart, thetaLength);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      fn(v);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  });

/** Caixa simples (cache). */
export const boxGeometry = (w: number, h: number, d: number, ws = 1, hs = 1, ds = 1) =>
  cached(`box|${w}|${h}|${d}|${ws}|${hs}|${ds}`, () => new THREE.BoxGeometry(w, h, d, ws, hs, ds));

/** Icosaedro (articulações, pedras, detritos). */
export const icoGeometry = (r: number, detail = 0) =>
  cached(`ico|${r}|${detail}`, () => new THREE.IcosahedronGeometry(r, detail));

/** Cilindro simples (cache). */
export const cylGeometry = (rt: number, rb: number, h: number, segs = 8, open = false) =>
  cached(`cyl|${rt}|${rb}|${h}|${segs}|${open}`, () => new THREE.CylinderGeometry(rt, rb, h, segs, 1, open));

/** Cone aberto para feixes de luz volumétrica (topo em y=0, abrindo para -y). */
export const beamGeometry = (rTop: number, rBottom: number, length: number) =>
  cached(`beam|${rTop}|${rBottom}|${length}`, () => {
    const g = new THREE.CylinderGeometry(rTop, rBottom, length, 18, 1, true);
    g.translate(0, -length / 2, 0);
    return g;
  });

/** Plano com segmentos (portas deformáveis, telas). */
export const planeGeometry = (w: number, h: number, ws = 1, hs = 1) =>
  cached(`plane|${w}|${h}|${ws}|${hs}`, () => new THREE.PlaneGeometry(w, h, ws, hs));

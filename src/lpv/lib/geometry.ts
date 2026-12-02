/**
 * Ferramentas de modelagem lowpoly procedural.
 * Fluxo: geometria base → deformação (opcional) → facetas com jitter → cor por face → fusão.
 * Cada face recebe uma única cor (vertex colors iguais nos 3 vértices),
 * o que dá o visual lowpoly facetado com flatShading.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash3 } from "./random";

export type FaceInfo = {
  /** Centro da face (espaço da geometria, já deformada). */
  center: Vector3;
  /** Centro da face na geometria original (antes da deformação). */
  source: Vector3;
  normal: Vector3;
  index: number;
};

/** Garante geometria não indexada (cada face com vértices próprios). */
export const unindex = (g: BufferGeometry): BufferGeometry =>
  g.index ? g.toNonIndexed() : g;

/**
 * Aplica deformação e jitter determinístico por posição: vértices que coincidem
 * recebem o mesmo deslocamento, então a malha não abre frestas.
 * Guarda a posição original no atributo `source` para pintura posterior.
 */
export const shape = (
  geometry: BufferGeometry,
  opts: {
    jitter?: number;
    seed?: number;
    deform?: (p: Vector3) => void;
  } = {},
): BufferGeometry => {
  const g = unindex(geometry);
  const pos = g.getAttribute("position") as BufferAttribute;
  const src = new Float32Array(pos.array.length);
  src.set(pos.array as Float32Array);
  const p = new Vector3();
  const jitter = opts.jitter ?? 0;
  const seed = opts.seed ?? 0;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const kx = Math.round(p.x * 1000) / 1000;
    const ky = Math.round(p.y * 1000) / 1000;
    const kz = Math.round(p.z * 1000) / 1000;
    opts.deform?.(p);
    if (jitter > 0) {
      p.x += (hash3(kx + seed, ky, kz) - 0.5) * 2 * jitter;
      p.y += (hash3(ky, kz + seed, kx) - 0.5) * 2 * jitter;
      p.z += (hash3(kz, kx, ky + seed) - 0.5) * 2 * jitter;
    }
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  g.setAttribute("source", new BufferAttribute(src, 3));
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
};

/** Pinta cada face com a cor retornada por `fn`. */
export const paint = (
  geometry: BufferGeometry,
  fn: (face: FaceInfo) => Color,
): BufferGeometry => {
  const g = unindex(geometry);
  if (!g.getAttribute("source")) {
    const pos = g.getAttribute("position") as BufferAttribute;
    g.setAttribute(
      "source",
      new BufferAttribute(new Float32Array(pos.array as Float32Array), 3),
    );
  }
  const pos = g.getAttribute("position") as BufferAttribute;
  const src = g.getAttribute("source") as BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const sa = new Vector3();
  const sb = new Vector3();
  const sc = new Vector3();
  const info: FaceInfo = {
    center: new Vector3(),
    source: new Vector3(),
    normal: new Vector3(),
    index: 0,
  };
  for (let f = 0; f < pos.count / 3; f++) {
    a.fromBufferAttribute(pos, f * 3);
    b.fromBufferAttribute(pos, f * 3 + 1);
    c.fromBufferAttribute(pos, f * 3 + 2);
    sa.fromBufferAttribute(src, f * 3);
    sb.fromBufferAttribute(src, f * 3 + 1);
    sc.fromBufferAttribute(src, f * 3 + 2);
    info.center
      .copy(a)
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3);
    info.source
      .copy(sa)
      .add(sb)
      .add(sc)
      .multiplyScalar(1 / 3);
    info.normal.copy(c).sub(b).cross(new Vector3().copy(a).sub(b)).normalize();
    info.index = f;
    const col = fn(info);
    for (let k = 0; k < 3; k++) {
      colors[(f * 3 + k) * 3] = col.r;
      colors[(f * 3 + k) * 3 + 1] = col.g;
      colors[(f * 3 + k) * 3 + 2] = col.b;
    }
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  return g;
};

/** Pinta tudo com uma cor, com leve variação por face (aparência física). */
export const tint = (
  geometry: BufferGeometry,
  hex: string,
  variation = 0.06,
  seed = 0,
) => {
  const base = new Color(hex);
  return paint(geometry, ({ center, index }) => {
    const v =
      1 +
      (hash3(
        center.x * 7.1 + seed,
        center.y * 5.3,
        center.z * 3.7 + index * 0.01,
      ) -
        0.5) *
        2 *
        variation;
    return base.clone().multiplyScalar(v);
  });
};

/** Transformação para posicionar uma peça antes de fundir. */
export const place = (
  geometry: BufferGeometry,
  position: [number, number, number] = [0, 0, 0],
  rotation: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] | number = 1,
): BufferGeometry => {
  const s = typeof scale === "number" ? [scale, scale, scale] : scale;
  const m = new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromEuler(new Euler(...rotation)),
    new Vector3(s[0], s[1], s[2]),
  );
  const g = unindex(geometry).clone();
  g.applyMatrix4(m);
  const src = g.getAttribute("source") as BufferAttribute | undefined;
  if (src) {
    // a origem para pintura acompanha a peça
    const v = new Vector3();
    for (let i = 0; i < src.count; i++) {
      v.fromBufferAttribute(src, i).applyMatrix4(m);
      src.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
};

/** Funde várias peças (todas com `color`) em uma única geometria. */
export const merge = (parts: BufferGeometry[]): BufferGeometry => {
  const prepared = parts.map((p) => {
    const g = unindex(p);
    // mantém apenas os atributos comuns
    for (const name of Object.keys(g.attributes)) {
      if (!["position", "normal", "color"].includes(name))
        g.deleteAttribute(name);
    }
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    if (!g.getAttribute("color")) {
      const pos = g.getAttribute("position") as BufferAttribute;
      g.setAttribute(
        "color",
        new BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3),
      );
    }
    return g;
  });
  const merged = mergeGeometries(prepared, false);
  if (!merged) throw new Error("Falha ao fundir geometrias lowpoly");
  return merged;
};

/** Utilitário de cor: mistura linear de duas cores hex. */
export const mixHex = (a: string, b: string, t: number): Color =>
  new Color(a).lerp(new Color(b), Math.min(1, Math.max(0, t)));

export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const gauss = (d: number) => Math.exp(-d * d);

import * as THREE from "three";

/**
 * Materiais compartilhados (um por combinação de parâmetros), sempre com
 * sombreamento facetado: a técnica lowpoly fica na geometria e na luz,
 * enquanto as texturas dão o desgaste realista.
 */

const cache = new Map<string, THREE.Material>();

type StdOpts = {
  map?: THREE.Texture;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  flat?: boolean;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
};

export const stdMat = (color: string, o: StdOpts = {}): THREE.MeshStandardMaterial => {
  const key = `std|${color}|${o.map?.uuid ?? ""}|${o.roughness ?? 0.85}|${o.metalness ?? 0}|${o.emissive ?? ""}|${o.emissiveIntensity ?? 0}|${o.flat ?? true}|${o.side ?? 0}|${o.transparent ?? false}|${o.opacity ?? 1}`;
  const hit = cache.get(key);
  if (hit) return hit as THREE.MeshStandardMaterial;
  const m = new THREE.MeshStandardMaterial({
    color,
    map: o.map ?? null,
    roughness: o.roughness ?? 0.85,
    metalness: o.metalness ?? 0,
    emissive: o.emissive ?? "#000000",
    emissiveIntensity: o.emissiveIntensity ?? 0,
    flatShading: o.flat ?? true,
    side: o.side ?? THREE.FrontSide,
    transparent: o.transparent ?? false,
    opacity: o.opacity ?? 1,
  });
  cache.set(key, m);
  return m;
};

/** Material sem iluminação (telas, lâmpadas). */
export const glowMat = (color: string, intensity = 1, opts: { transparent?: boolean; opacity?: number; additive?: boolean; map?: THREE.Texture } = {}) => {
  const key = `glow|${color}|${intensity}|${opts.transparent ?? false}|${opts.opacity ?? 1}|${opts.additive ?? false}|${opts.map?.uuid ?? ""}`;
  const hit = cache.get(key);
  if (hit) return hit as THREE.MeshBasicMaterial;
  const c = new THREE.Color(color).multiplyScalar(intensity);
  const m = new THREE.MeshBasicMaterial({
    color: c,
    map: opts.map ?? null,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: !(opts.additive ?? false),
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  cache.set(key, m);
  return m;
};

/** Material translúcido usado nos rastros de movimento (motion blur de objeto). */
export const ghostMat = (color: string, opacity: number) => {
  const key = `ghost|${color}|${opacity.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit) return hit as THREE.MeshStandardMaterial;
  const m = new THREE.MeshStandardMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    roughness: 0.9,
    flatShading: true,
  });
  cache.set(key, m);
  return m;
};

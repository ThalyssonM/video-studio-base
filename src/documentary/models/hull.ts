import * as THREE from "three";

/**
 * Gera um casco low-poly por seções transversais (loft).
 * Eixo X = comprimento (proa em +X), Y = altura, Z = boca (largura).
 */
export type HullSpec = {
  length: number;
  beam: number;
  /** altura da borda (topo da amurada) no meio do navio */
  sheer: number;
  /** quanto a borda sobe na proa / popa */
  sheerBow: number;
  sheerStern: number;
  /** profundidade da quilha (negativo) */
  keel: number;
  /** largura relativa do espelho de popa (0 = popa pontuda) */
  transom: number;
  stations?: number;
  colorTop: string;
  colorBottom: string;
  colorStripe?: string;
  /** altura (y) da linha d'água para pintar o fundo */
  waterline: number;
};

const halfBeam = (u: number, spec: HullSpec) => {
  // u: 0 = popa, 1 = proa
  const bow = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.55) / 0.45), 1.6)), 0.75);
  const stern = spec.transom + (1 - spec.transom) * Math.pow(Math.min(1, u / 0.3), 0.6);
  return (spec.beam / 2) * Math.min(bow, stern);
};

const topAt = (u: number, spec: HullSpec) =>
  spec.sheer +
  spec.sheerBow * Math.pow(Math.max(0, (u - 0.6) / 0.4), 2) +
  spec.sheerStern * Math.pow(Math.max(0, (0.25 - u) / 0.25), 2);

const keelAt = (u: number, spec: HullSpec) =>
  spec.keel * (1 - 0.55 * Math.pow(Math.max(0, (u - 0.75) / 0.25), 1.5)) *
  (1 - 0.25 * Math.pow(Math.max(0, (0.12 - u) / 0.12), 1));

export const buildHull = (spec: HullSpec) => {
  const n = spec.stations ?? 12;
  // perfil da seção: frações [largura, altura] do topo até a quilha
  const profile: [number, number][] = [
    [1.0, 1.0],
    [1.0, 0.86],
    [1.0, 0.55],
    [0.93, 0.1],
    [0.68, -0.55],
    [0.12, -1.0],
  ];
  const rings: THREE.Vector3[][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = (u - 0.5) * spec.length;
    const w = Math.max(0.02, halfBeam(u, spec));
    const top = topAt(u, spec);
    const bottom = keelAt(u, spec);
    const ring: THREE.Vector3[] = [];
    for (const [fw, fh] of profile) {
      const y = fh >= 0 ? fh * top : -fh * bottom;
      ring.push(new THREE.Vector3(x, y, w * fw));
    }
    rings.push(ring);
  }

  const positions: number[] = [];
  const colors: number[] = [];
  const cTop = new THREE.Color(spec.colorTop);
  const cBottom = new THREE.Color(spec.colorBottom);
  const cStripe = new THREE.Color(spec.colorStripe ?? spec.colorTop);
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, stripe = false) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    const cy = (a.y + b.y + c.y) / 3;
    const col = stripe ? cStripe : cy < spec.waterline ? cBottom : cTop;
    for (let k = 0; k < 3; k++) colors.push(col.r, col.g, col.b);
  };
  const mirror = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.y, -v.z);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < profile.length - 1; j++) {
      const a = rings[i][j];
      const b = rings[i + 1][j];
      const c = rings[i + 1][j + 1];
      const d = rings[i][j + 1];
      const stripe = j === 0;
      // lado +Z
      tri(a, c, b, stripe);
      tri(a, d, c, stripe);
      // lado -Z (espelhado)
      tri(mirror(a), mirror(b), mirror(c), stripe);
      tri(mirror(a), mirror(c), mirror(d), stripe);
    }
    // fundo (quilha) fecha os dois lados
    const k0 = rings[i][profile.length - 1];
    const k1 = rings[i + 1][profile.length - 1];
    tri(k0, mirror(k1), k1);
    tri(k0, mirror(k0), mirror(k1));
  }
  // espelho de popa
  const s = rings[0];
  for (let j = 0; j < profile.length - 1; j++) {
    tri(s[j], mirror(s[j + 1]), s[j + 1]);
    tri(s[j], mirror(s[j]), mirror(s[j + 1]));
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();

  // convés: polígono das bordas internas, um pouco abaixo do topo
  const deckDrop = Math.min(0.55, spec.sheer * 0.2);
  const deckPts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = (u - 0.5) * spec.length;
    deckPts.push(new THREE.Vector3(x, topAt(u, spec) - deckDrop, halfBeam(u, spec) * 0.97));
  }
  const dp: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = deckPts[i];
    const b = deckPts[i + 1];
    dp.push(a.x, a.y, a.z, b.x, b.y, b.z, b.x, b.y, -b.z);
    dp.push(a.x, a.y, a.z, b.x, b.y, -b.z, a.x, a.y, -a.z);
  }
  const deck = new THREE.BufferGeometry();
  deck.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
  deck.computeVertexNormals();

  return {
    hull: g,
    deck,
    deckY: (x: number) => topAt(x / spec.length + 0.5, spec) - deckDrop,
    halfBeamAt: (x: number) => halfBeam(x / spec.length + 0.5, spec),
    topAt: (x: number) => topAt(x / spec.length + 0.5, spec),
  };
};

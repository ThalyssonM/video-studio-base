/**
 * Proporções e enquadramentos do mascote professor (docs/MASCOTE.md).
 * Medidas em unidades de L = largura frontal do cubo, tiradas da referência
 * oficial (references/mascote/professor.png). Cores: THEME.colors.mascot*.
 *
 * Sistema de coordenadas do modelo: y para cima, o mascote olha para +z,
 * origem no chão, entre os pés. O lado direito DO PERSONAGEM fica em -x.
 */
export const MASCOT = {
  cube: {
    width: 1,
    height: 1,
    depth: 0.95,
    /** Raio das arestas arredondadas. */
    bevel: 0.05,
    /** Altura da base do cubo em relação ao chão (pernas visíveis). */
    bottom: 0.44,
  },
  eyes: {
    /** Centro dos olhos, medido do topo do cubo para baixo. */
    fromTop: 0.37,
    /** Distância entre os centros dos olhos. */
    spacing: 0.37,
    /** Deslocamento horizontal do par de olhos (na referência, levemente à esquerda). */
    offsetX: -0.04,
    /** Largura e altura de cada olho `>` / `<`. */
    width: 0.13,
    height: 0.165,
    /** Espessura do traço. */
    stroke: 0.046,
    /** Raio dos olhos de surpresa `o` e dos pontos `•`. */
    ringRadius: 0.065,
    dotRadius: 0.042,
  },
  cap: {
    /** Calota: tronco de pirâmide sobre o cubo (largura em cima / em baixo). */
    skullTop: 0.8,
    skullBottom: 0.66,
    skullHeight: 0.26,
    /** Afundamento da calota no topo do cubo. */
    skullInset: 0.02,
    /** Placa quadrada. */
    board: 1.28,
    boardThickness: 0.045,
    /** Rotação da placa em relação ao cubo (graus): giro e inclinação. */
    boardYaw: -10,
    boardPitch: 3,
    boardRoll: -5,
  },
  tassel: {
    /** Posição do cordão sobre a placa: borda direita (do espectador), à frente. */
    anchorX: 0.6,
    anchorZ: 0.2,
    cordRadius: 0.008,
    cordLength: 0.2,
    ringHeight: 0.035,
    ringRadius: 0.032,
    length: 0.26,
    topRadius: 0.03,
    bottomRadius: 0.075,
  },
  arm: {
    /** Bloco achatado: largura (face larga, voltada para a frente), espessura, comprimento. */
    width: 0.19,
    thickness: 0.09,
    length: 0.6,
    /** Ombro: medido do topo do cubo para baixo. */
    shoulderFromTop: 0.47,
    /** Afastamento do ombro em relação à lateral do cubo (negativo = encaixado). */
    gap: -0.04,
    /** Ângulo de repouso para fora (graus). */
    restRaise: 14,
  },
  leg: {
    width: 0.25,
    depth: 0.27,
    /** Distância entre os centros das pernas. */
    spacing: 0.33,
    /** Avanço das pernas para trás em relação ao centro do cubo. */
    offsetZ: -0.04,
  },
  foot: {
    height: 0.13,
    /** Quanto o pé avança à frente da perna. */
    forward: 0.13,
  },
  /** Altura total aproximada (chão ao topo do capelo), usada para enquadrar. */
  totalHeight: 1.8,

  /** Enquadramentos da câmera (graus). yaw > 0 mostra a lateral esquerda do personagem. */
  views: {
    front: { yaw: 0, elevation: 12 },
    /** Ângulo da imagem de referência. */
    reference: { yaw: 16, elevation: 6 },
    threeQuarter: { yaw: 45, elevation: 12 },
    profile: { yaw: 90, elevation: 10 },
    back: { yaw: 180, elevation: 12 },
  },
  camera: {
    /** Lente longa, pouca distorção de perspectiva (como na referência). */
    fov: 14,
  },
  light: {
    /** Luz principal: frente, à esquerda do espectador, acima (como na referência). */
    keyPosition: [-3, 4.5, 6] as const,
    keyIntensity: 2.6,
    fillIntensity: 1.6,
    rimIntensity: 0.6,
    /** Preenchimento hemisférico: céu e chão (rebatimento quente). */
    fillSky: "#FFFFFF",
    fillGround: "#B0604A",
  },
  material: {
    roughness: 0.82,
    capRoughness: 0.7,
    tasselRoughness: 0.55,
    tasselMetalness: 0.25,
  },
} as const;

export type MascotViewName = keyof typeof MASCOT.views;

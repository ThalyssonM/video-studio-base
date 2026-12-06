/**
 * Identidade do canal LPV (ver STYLE_GUIDE.md).
 * O mascote oficial é o personagem cúbico laranja com capelo preto;
 * o robô grafite antigo não é mais usado como apresentador.
 */
export const BRAND = {
  channel: "LPV",
  /** Mascote com fundo removido (relativo a public/). */
  mascot: {
    src: "mascote/lpv-mascote.png",
    /** Proporção largura/altura do PNG recortado. */
    aspect: 662 / 728,
  },
  /**
   * Rig animado do mascote (src/components/presenter/mascot).
   * Medidas em "unidades" do modelo: a face frontal do cubo tem 100 de largura.
   * Proporções tiradas da arte de referência (public/mascote/lpv-mascote.png).
   */
  rig: {
    body: { width: 100, height: 108, depth: 96, radius: 10 },
    leg: { width: 25, height: 24, gap: 16, footWidth: 29, footHeight: 12 },
    arm: {
      upper: 27,
      fore: 25,
      thickness: 21,
      hand: 12.5,
      /** Altura do ombro a partir da base do cubo. */
      shoulderY: 66,
    },
    cap: {
      board: 132,
      boardThickness: 6,
      crownWidth: 72,
      crownDepth: 64,
      crownHeight: 22,
      /** Quanto a copa afunda no topo do cubo. */
      sink: 8,
    },
    tassel: { cord: 22, length: 24, width: 12 },
    face: { eyeX: 19, eyeY: 42, mouthY: 66 },
    /** Câmera: inclinação (vê um pouco do topo), giro base e perspectiva. */
    camera: { pitch: -10, baseYaw: -9, focal: 620 },
    /** Altura total aproximada (pés ao topo do capelo), em unidades. */
    totalHeight: 172,
  },
} as const;

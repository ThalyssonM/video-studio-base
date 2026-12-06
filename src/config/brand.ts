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
    body: { width: 100, height: 106, depth: 96, radius: 16 },
    leg: { width: 26, height: 22, gap: 14, footWidth: 30, footHeight: 12 },
    /** Braços curtos e grossos, presos na lateral do cubo (como na arte original). */
    arm: {
      upper: 21,
      fore: 16,
      thickness: 25,
      hand: 15,
      /** Altura do ombro (pivô) a partir da base do cubo: abaixo dos olhos. */
      shoulderY: 56,
      /** Recuo do pivô a partir da aresta frontal (fica na face lateral). */
      shoulderInset: 14,
    },
    cap: {
      board: 128,
      boardThickness: 6,
      crownWidth: 70,
      crownDepth: 62,
      crownHeight: 20,
      /** Quanto a copa afunda no topo do cubo. */
      sink: 3,
      /** Inclinação da tábua para trás, em graus (mostra o topo). */
      boardTilt: 12,
    },
    tassel: { cord: 20, length: 22, width: 11 },
    face: { eyeX: 19, eyeY: 42, mouthY: 66 },
    /**
     * Zona do rosto (olhos, sobrancelhas, bochechas e boca) em coordenadas da
     * face frontal (x a partir do centro, v a partir do topo): nenhum braço entra.
     */
    faceZone: { halfWidth: 34, top: 8, bottom: 80 },
    /**
     * Câmera um pouco acima (vê o topo do capelo, como na arte original).
     * `pitchRange` limita a inclinação da cabeça para a aba nunca descer
     * sobre o rosto; `yawRange` evita giros que deformam o cubo.
     */
    camera: {
      pitch: 9,
      baseYaw: -9,
      focal: 620,
      pitchRange: [-7, 8] as const,
      yawRange: [-14, 14] as const,
      rollRange: [-6, 6] as const,
    },
    /** Altura total aproximada (pés ao topo do capelo), em unidades. */
    totalHeight: 172,
  },
} as const;

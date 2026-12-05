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
} as const;

import { SAFE_ZONE, VIDEO } from "./video";

/**
 * Composição padrão do estúdio (1080x1920), em faixas verticais.
 * Ver docs/DIRECAO_VISUAL.md. Valores em px; `top`/`bottom` são
 * posições absolutas a partir do topo do quadro.
 *
 *   220  ── limite superior seguro (interface dos apps)
 *   300  ┐ frase falada
 *   400  ┘
 *   460  ┐ selo de etapa
 *   530  ┘
 *   580  ┐ janela de demonstração
 *  1150  ┘
 *  1150  ┐ respiro / elementos flutuantes
 *  1360  ┘
 *  1360  ┐ apresentador (pode ficar sob a interface dos apps:
 *  1920  ┘ não carrega informação)
 */

/** Largura útil entre as margens seguras laterais. */
const contentWidth = VIDEO.width - SAFE_ZONE.left - SAFE_ZONE.right; // 860
/** Centro horizontal da área segura (desviado para a esquerda por causa dos botões). */
const contentCenterX = SAFE_ZONE.left + contentWidth / 2; // 490

export const LAYOUT = {
  contentWidth,
  contentCenterX,
  /** Centro do quadro, usado pelo apresentador. */
  frameCenterX: VIDEO.width / 2,

  headline: { top: 300, bottom: 400, maxWidth: contentWidth },
  badge: { top: 460, bottom: 530 },
  window: {
    top: 580,
    bottom: 1150,
    width: 840,
    left: contentCenterX - 840 / 2, // 70
    headerHeight: 64,
    padding: 40,
  },
  floating: { top: 1150, bottom: 1360 },
  presenter: { top: 1360, bottom: VIDEO.height, width: 620 },

  /**
   * Template LPV (capturas reais): frase curta, selo de categoria,
   * janela de mídia 16:9, faixa de cartões e mascote na base.
   *
   *   250 ┐ frase curta (até 2 linhas)
   *   450 ┘
   *   480 ┐ selo de categoria + progresso do vídeo
   *   536 ┘
   *   566 ┐ janela de mídia (cabeçalho + imagem 16:9)
   *  1090 ┘
   *  1116 ┐ cartões (listas, medidor, opções)
   *  1360 ┘
   *  1390 ┐ mascote (fora da informação principal)
   *  1820 ┘
   */
  lpv: {
    headline: { top: 250, bottom: 450, maxWidth: contentWidth },
    badge: { top: 480, height: 56 },
    media: {
      top: 566,
      width: 840,
      left: contentCenterX - 840 / 2,
      headerHeight: 52,
      /** Altura da imagem: 16:9 da largura. */
      imageHeight: Math.round((840 * 9) / 16), // 473
    },
    cards: { top: 1116, bottom: 1360, width: contentWidth },
    mascot: { bottom: 1820, height: 420 },
    question: { top: 560, bottom: 1340 },
  },

  /**
   * Mascote apresentador contínuo (camada global sobre as cenas LPV).
   * `groundY`: linha do chão (base dos pés); `scale`: px por unidade do rig.
   * `moveOffset`: quanto ele anda para a esquerda/direita na pergunta final.
   * `targets`: pontos do quadro para onde ele olha e aponta.
   */
  mascotStage: {
    groundY: 1812,
    centerX: VIDEO.width / 2,
    /**
     * Topo da faixa do remendo do mascote (scripts/patch-mascot.mjs): acima do
     * ponto mais alto do mascote (capelo, braços erguidos e símbolos).
     */
    patchTop: 1250,
    scale: 2.25,
    moveOffset: 235,
    /** Símbolos (!, ?, raiva) aparecem acima do capelo, nunca sobre o rosto. */
    symbolOffset: { x: 120, y: -365 },
    targets: {
      window: { x: contentCenterX, y: 828 },
      cards: { x: contentCenterX, y: 1238 },
      left: { x: contentCenterX - 215, y: 960 },
      right: { x: contentCenterX + 215, y: 960 },
      up: { x: VIDEO.width / 2, y: 300 },
    },
  },
} as const;

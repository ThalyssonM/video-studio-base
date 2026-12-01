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
} as const;

/**
 * Composição do template "documentário histórico": imagem em tela cheia,
 * rótulo de capítulo no topo seguro e legendas na faixa inferior segura.
 */
export const DOC_LAYOUT = {
  label: { top: 270, left: SAFE_ZONE.left + 10 },
  title: { centerY: 760, maxWidth: contentWidth },
  caption: {
    /** Centro vertical do bloco de legenda. */
    centerY: 1330,
    maxWidth: contentWidth - 40,
    centerX: contentCenterX,
  },
  hypothesis: { top: 330, left: SAFE_ZONE.left + 10, maxWidth: contentWidth },
  /** Câmera virtual: horizonte padrão e distância focal (px). */
  camera: { horizonY: 980, focal: 1150 },
} as const;

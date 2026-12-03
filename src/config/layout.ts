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
 * Composição da linha narrativa cinematográfica (HORROR_THEME).
 * Sem faixas de texto: o quadro inteiro é imagem; só a interface
 * diegética do celular respeita as zonas seguras.
 */
export const HORROR_LAYOUT = {
  phone: {
    width: 640,
    height: 1320,
    centerX: VIDEO.width / 2,
    centerY: 990,
    radius: 84,
    bezel: 16,
    /** Altura da barra de status dentro da tela. */
    statusBar: 74,
  },
  /** Tela do celular ocupa o quadro inteiro ao "entrar" na foto. */
  photoChrome: {
    top: SAFE_ZONE.top + 30,
    left: SAFE_ZONE.left + 10,
    bottom: SAFE_ZONE.bottom + 40,
    iconSize: 44,
  },
  peephole: { radius: 500, centerY: 940 },
  /** Resolução dos fundos desfocados atrás do celular (render barato). */
  blurredBackground: { width: 270, height: 480, blurPx: 16 },
} as const;

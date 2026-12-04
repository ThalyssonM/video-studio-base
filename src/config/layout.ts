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
 * Layout vertical dos TUTORIAIS (docs/DIRECAO_TUTORIAIS.md), 1080x1920.
 *
 *   220  ── limite superior seguro
 *   240  ┐ cabeçalho: selo de etapa + texto curto
 *   420  ┘
 *   440  ┐ palco da tela: gravação reenquadrada (x 60–920)
 *  1340  ┘
 *  1360  ┐ legenda
 *  1490  ┘
 *  1500  ┐ base do mascote (sob a interface dos apps: não carrega informação)
 *  1920  ┘
 */
export const TUTORIAL_LAYOUT = {
  header: {
    top: 240,
    bottom: 420,
    /** Linha do selo de etapa. */
    badgeTop: 252,
    badgeHeight: 64,
    /** Linha do texto curto. */
    textTop: 334,
  },
  stage: {
    top: 440,
    bottom: 1340,
    left: SAFE_ZONE.left,
    width: contentWidth, // 860
    height: 900,
    radius: 32,
  },
  caption: { top: 1360, bottom: 1490 },
  mascot: {
    /** Vaga principal: base do quadro. */
    base: {
      top: VIDEO.height - SAFE_ZONE.bottom, // 1500
      bottom: VIDEO.height,
      centerX: contentCenterX,
    },
    /** Área do canvas 3D do mascote (px). */
    canvas: { width: 520, height: 420 },
    /** Altura do personagem (pés ao topo do capelo), em px. */
    height: { base: 340, secondary: 240 },
    /** Vagas secundárias: cantos inferiores do palco (centro x, base y). */
    secondary: {
      stageLeft: { centerX: SAFE_ZONE.left + 140, groundY: 1340 },
      stageRight: {
        centerX: SAFE_ZONE.left + contentWidth - 140,
        groundY: 1340,
      },
    },
    /** Margem mínima entre o mascote e o elemento em foco, em px. */
    focusMargin: 40,
  },
} as const;

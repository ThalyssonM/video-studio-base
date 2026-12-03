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
 * Dimensões dos cenários 3D da linha cinematográfica (metros, eixo Y para cima).
 * Ver docs/DIRECAO_CINEMATICA.md. Os modelos usam estas escalas para que
 * pessoas, criatura e ambientes mantenham as mesmas proporções em todas as cenas.
 */
export const STAGE = {
  /** Altura de referência de uma pessoa adulta. */
  personHeight: 1.78,
  /** SCP-682: comprimento total (focinho → cauda) e altura dos ombros. */
  creature: { length: 9.5, shoulderHeight: 1.7 },
  corridor: { width: 5.2, height: 4.4, bay: 4 },
  chamber: {
    width: 26,
    depth: 26,
    height: 14,
    /** Tanque de ácido com frente de vidro: x ∈ ±width/2, z ∈ ±depth/2, chão em y = 0. */
    tank: { width: 14, depth: 8, height: 5.6 },
    /** Nível do ácido (y) cheio e após o esvaziamento. */
    acidFull: 5.0,
    acidLow: 0.75,
    /** Linha dos consoles de observação, em frente ao vidro (z). */
    consoleZ: 7.2,
  },
  securityOffice: { width: 6, depth: 5, height: 3 },
  /** Câmera padrão: campo de visão vertical (graus) para o quadro 9:16. */
  lens: { wide: 62, normal: 46, tele: 30, macro: 24 },
} as const;

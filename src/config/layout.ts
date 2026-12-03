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
    /**
     * Rombo aberto pelo SCP-682 ao sair do tanque: faixa x sem vidro, montante e
     * base; os consoles do meio e uma cadeira são arremessados para fora do
     * caminho (posição final relativa à linha de consoles, giro em y).
     */
    breach: {
      x: [-1.9, 2.9] as const,
      knocked: {
        "console-1": { pos: [-2.3, 0, 2.0] as const, yaw: 1.25 },
        "console-2": { pos: [3.5, 0, 2.0] as const, yaw: -1.1 },
        "chair-1.4": { pos: [2.85, 0, -0.95] as const, yaw: 2.2 },
      },
      /** Pedaço do montante central caído no chão (x, z, giro em y). */
      fallenMullion: { x: -2.7, z: 5.9, yaw: 0.25 },
      /** Duração do arremesso (s), a partir do vidro estourado. */
      knockSeconds: 0.45,
    },
    /**
     * Entulho da câmara destruída: peças apoiadas no chão, sem invadir o
     * caminho aberto pela criatura/equipe, os consoles nem umas às outras.
     */
    debris: {
      count: 22,
      area: { x: [-8, 8] as const, z: [4.6, 10.8] as const },
      /** Retângulos livres (x, z) no mundo. */
      clearRects: [
        // rombo no vidro + corredor da equipe de resposta
        { x: [-3.0, 3.3] as const, z: [3.9, 12.6] as const },
        // consoles que ficaram no lugar (com monitores) e cadeira
        { x: [-5.6, -2.8] as const, z: [6.5, 7.9] as const },
        { x: [2.8, 5.6] as const, z: [6.5, 7.9] as const },
        { x: [-4.75, -3.65] as const, z: [7.65, 8.75] as const },
        // montante caído
        { x: [-3.3, -2.1] as const, z: [4.6, 7.2] as const },
      ],
      /** Círculos livres (x, z, raio) em volta dos objetos arremessados. */
      clearCircles: [
        [3.5, 9.2, 1.45],
        [2.85, 6.25, 0.5],
      ] as const,
      /** Inclinação máxima das peças (rad) e quanto afundam no piso (m). */
      tilt: 0.3,
      sink: 0.015,
    },
  },
  securityOffice: {
    width: 6,
    depth: 5,
    height: 3,
    /** Onde fica a cadeira quando a sala está vazia (z). */
    chairZ: -0.5,
    /** Operador sentado diante do teclado (z do quadril; cadeira logo atrás). */
    operatorZ: -0.82,
  },
  /** Câmera padrão: campo de visão vertical (graus) para o quadro 9:16. */
  lens: { wide: 62, normal: 46, tele: 30, macro: 24 },
} as const;

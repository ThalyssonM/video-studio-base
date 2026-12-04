import { SAFE_ZONE, VIDEO } from "../../config/video";

/**
 * TESTE VISUAL — composição do mini-documentário (1080×1920).
 * Usa as mesmas zonas seguras do estúdio (src/config/video.ts),
 * mas organiza o quadro de outro jeito:
 *
 *   220  ── limite superior seguro
 *   240  ┐ marca + segmentos de progresso
 *   300  ┘
 *   340  ┐ rótulo (kicker) + manchete
 *   760  ┘
 *   780  ┐ evidência: captura de tela real, com zoom e marca-texto
 *  1400  ┘
 *  1420  ┐ crédito da fonte (sempre visível quando há evidência)
 *  1480  ┘
 *  1500  ── limite inferior seguro (interface dos apps)
 */

const left = SAFE_ZONE.left;
const right = VIDEO.width - SAFE_ZONE.right; // 920
const contentWidth = right - left; // 860

export const TEASER_LAYOUT = {
  width: VIDEO.width,
  height: VIDEO.height,
  left,
  right,
  contentWidth,

  topBar: { top: 240, height: 56 },
  kicker: { top: 360 },
  headline: { top: 420, bottom: 760 },
  hero: { top: 430 },
  evidence: { top: 790, height: 600, width: contentWidth },
  source: { top: 1424 },

  /** Plano 3 (reação): cartões em leque e contador. */
  reaction: { cardsTop: 700, cardWidth: 600, cardHeight: 380, counterTop: 1200 },

  /** Plano 4 (pergunta). */
  question: { top: 520, chipsTop: 1190 },
} as const;

import { TEASER_LAYOUT } from "../../visual-tests/gta6-port-teaser/layout";
import { TEASER_THEME } from "../../visual-tests/gta6-port-teaser/theme";

/**
 * LPV · mini-documentário: tokens desta produção.
 * Base: o teaser aprovado (visual-tests/gta6-port-teaser). Acrescenta as cores
 * de confiabilidade das informações e as posições do vídeo completo.
 */
export const DOC_THEME = {
  ...TEASER_THEME,
  colors: {
    ...TEASER_THEME.colors,
    /** Selos de confiabilidade. */
    proven: "#3DDC97", // COMPROVADO (fonte primária)
    reported: "#7CC4FF", // SEGUNDO REPORTAGEM / RELATO
    claim: "#FFB020", // ALEGAÇÃO
    unconfirmed: TEASER_THEME.colors.alert, // NÃO CONFIRMADO
    panel: "rgba(14, 16, 21, 0.92)",
  },
  sizes: {
    headline: 118,
    headlineSmall: 96,
    bigNumber: 230,
    cardTitle: 46,
    cardBody: 38,
    label: 28,
    quote: 50,
    badge: 24,
    tiny: 24,
  },
  /** Transições entre cenas (frames). */
  cut: { flashFrames: 8, flashOpacity: 0.22 },
} as const;

export const DOC_LAYOUT = {
  ...TEASER_LAYOUT,
  headline: { top: 420 },
  /** Área principal de conteúdo (cartões, documentos, diagramas). */
  content: { top: 720, bottom: 1395 },
} as const;

export type Reliability = "proven" | "reported" | "claim" | "unconfirmed" | "community";

export const RELIABILITY_LABEL: Record<Reliability, string> = {
  proven: "COMPROVADO",
  reported: "SEGUNDO REPORTAGENS",
  claim: "ALEGAÇÃO",
  unconfirmed: "NÃO CONFIRMADO",
  community: "RELATOS DA COMUNIDADE",
};

export const RELIABILITY_COLOR: Record<Reliability, string> = {
  proven: DOC_THEME.colors.proven,
  reported: DOC_THEME.colors.reported,
  claim: DOC_THEME.colors.claim,
  unconfirmed: DOC_THEME.colors.unconfirmed,
  community: DOC_THEME.colors.reported,
};

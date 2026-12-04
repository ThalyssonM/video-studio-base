/**
 * Configuração central do formato de vídeo.
 * Todas as composições verticais (Shorts / TikTok) devem ler daqui,
 * para que o formato seja alterado em um único lugar.
 */
export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/**
 * Formatos da LPV (docs/DIRECAO_TUTORIAIS.md).
 * - vertical: formato principal (Shorts, TikTok, Reels). Igual a `VIDEO`.
 * - landscape: formato adicional para tutoriais longos no YouTube (planejado:
 *   ainda sem layout próprio).
 */
export const FORMATS = {
  vertical: VIDEO,
  landscape: { width: 1920, height: 1080, fps: 30 },
} as const;

export type VideoFormat = keyof typeof FORMATS;

/**
 * Zonas seguras aproximadas para 1080x1920.
 * As interfaces do YouTube Shorts e do TikTok sobrepõem o topo
 * (busca/abas), a base (título, descrição, música) e a lateral direita
 * (botões de curtir/comentar/compartilhar). Conteúdo importante
 * (títulos, legendas) deve ficar dentro destas margens.
 * Valores em pixels; são estimativas conservadoras, não especificações oficiais.
 */
export const SAFE_ZONE = {
  top: 220,
  bottom: 420,
  left: 60,
  right: 160,
} as const;

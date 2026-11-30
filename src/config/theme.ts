/**
 * Identidade visual padrão do canal. Cenas e componentes recebem
 * cores e fontes daqui em vez de valores fixos espalhados no código.
 */
export const THEME = {
  colors: {
    background: "#0B0F1A",
    backgroundAlt: "#131A2B",
    primary: "#7C5CFF",
    accent: "#22D3EE",
    text: "#FFFFFF",
    textMuted: "#A8B3CF",
    captionHighlight: "#FACC15",
  },
  fonts: {
    // Fontes do sistema: nenhuma dependência externa ou download necessário.
    heading:
      "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif",
    body: "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif",
  },
  fontSizes: {
    title: 104,
    subtitle: 52,
    body: 56,
    caption: 68,
  },
  radius: 32,
} as const;

export type Theme = typeof THEME;

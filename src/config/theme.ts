/**
 * Identidade visual do estúdio: tema escuro (único tema nesta versão).
 * Documentação e justificativas: docs/DIRECAO_VISUAL.md.
 * Componentes devem ler cores, fontes, tamanhos e movimentos daqui,
 * nunca usar valores fixos.
 */

/** Paleta base. Nomes descrevem a função, não a cor. */
const palette = {
  // Fundo
  background: "#0A0907", // quase preto, levemente quente
  backgroundRaised: "#14110E", // camadas e painéis sobre o fundo
  glow: "rgba(242, 106, 46, 0.14)", // brilho quente atrás do apresentador

  // Superfícies (janelas de demonstração)
  surface: "#F4F2EC", // corpo da janela (creme)
  surfaceHeader: "#E9E6DE", // barra de título da janela
  surfaceBorder: "rgba(22, 19, 15, 0.08)",
  surfaceText: "#16130F",
  surfaceTextMuted: "#77726A",
  terminal: "#110D0A", // terminal/código dentro da janela
  terminalText: "#EDE9E2",

  // Destaques
  orange: "#F26A2E", // destaque principal da marca
  orangeSoft: "rgba(242, 106, 46, 0.18)",
  green: "#2BAA5E", // sucesso, checks, números positivos

  // Texto sobre o fundo escuro
  text: "#F5F5F0", // palavra atual / texto principal
  textSpoken: "#6B6B66", // palavras já faladas na frase
  textMuted: "#A3A19B", // apoio

  // Apresentador (robô)
  robotBody: "#2B2D33", // grafite
  robotBodyLight: "#3D4048", // realce das formas arredondadas
  robotVisor: "#07090C", // tela do rosto
  robotGlow: "#FF8A4C", // olhos e antena (luz laranja)

  // Mascote professor (docs/MASCOTE.md). Cores do PERSONAGEM, amostradas em
  // references/mascote/professor.png: não usar em textos, contornos ou gráficos.
  mascotBody: "#CC7C54", // terracota (face iluminada)
  mascotBodyShade: "#7B3421", // terracota na sombra (referência de iluminação)
  mascotCap: "#3D3D40", // capelo
  mascotCapShade: "#1C1718", // capelo na sombra (referência de iluminação)
  mascotTassel: "#8E8D92", // cordão e borla, cinza-prateado
  mascotTasselRing: "#A28D74", // anel dourado da borla
  mascotEyes: "#26170F", // traços dos olhos (quase preto)
  /** Fundo da imagem de referência (comparação na folha de modelo). */
  referenceBackground: "#FFFFFF",

  // Tutoriais: recursos sobre a gravação de tela
  spotlightDim: "rgba(10, 9, 7, 0.62)", // escurecimento ao redor do foco
  stageBorder: "rgba(245, 245, 240, 0.10)", // contorno do palco da tela
  guide: "rgba(80, 200, 255, 0.85)", // guias de revisão do layout (não vai ao ar)
  guideFill: "rgba(80, 200, 255, 0.10)",
  unsafeZone: "rgba(255, 0, 80, 0.16)", // zonas cobertas pelos apps (revisão)

  // Gráficos: sequência para séries/cartões; laranja sempre primeiro
  chart: [
    "#F26A2E",
    "#3B82F6",
    "#2BAA5E",
    "#8B5CF6",
    "#EAB308",
    "#EF4444",
    "#06B6D4",
  ],
} as const;

export const THEME = {
  colors: {
    ...palette,
    // Aliases usados pelos componentes existentes (manter compatibilidade).
    backgroundAlt: palette.backgroundRaised,
    primary: palette.orange,
    accent: palette.orange,
    captionHighlight: palette.orange,
  },

  fonts: {
    // Preferência: Inter e JetBrains Mono (licença livre). Enquanto não forem
    // incluídas como arquivos locais, valem as alternativas do sistema.
    heading:
      "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif",
    body: "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif",
    mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
  },

  /** Tamanhos em px para 1080x1920. */
  fontSizes: {
    headline: 92, // frase falada
    title: 104, // títulos de abertura
    subtitle: 52,
    badge: 40, // selo de etapa
    body: 48,
    windowTitle: 28, // título da barra da janela
    windowBody: 40, // texto dentro da janela
    mono: 34, // código, listas de tarefas
    caption: 68,
  },

  fontWeights: {
    regular: 400,
    medium: 600,
    bold: 700,
    heavy: 800,
  },

  lineHeights: {
    tight: 1.05,
    normal: 1.25,
    relaxed: 1.4,
  },

  /** Escala de espaçamento (múltiplos de 8). */
  spacing: {
    xs: 8,
    sm: 16,
    md: 24,
    lg: 40,
    xl: 64,
    xxl: 96,
  },

  radii: {
    sm: 12,
    md: 20,
    lg: 32, // janelas
    pill: 999,
  },
  /** Alias usado pelos componentes existentes. */
  radius: 32,

  shadows: {
    window: "0 30px 80px rgba(0, 0, 0, 0.55)",
    soft: "0 12px 32px rgba(0, 0, 0, 0.35)",
  },

  /** Parâmetros de movimento compartilhados. */
  motion: {
    /** Entrada padrão de elementos (spring do Remotion). */
    springEnter: { damping: 200 },
    /** Entrada com leve "pop" (selos, palavras-chave). */
    springPop: { damping: 14, mass: 0.6 },
    /** Respiração da janela: escala mínima → máxima. */
    windowBreath: [1, 1.01] as const,
    /** Amplitude de flutuação de elementos e do apresentador, em px. */
    floatAmplitude: 10,
    /** Ciclo de flutuação/respiração, em segundos. */
    floatPeriodSeconds: 3,
    /** Atraso entre itens em sequência, em frames. */
    staggerFrames: 6,
    /** Transição do enquadramento da gravação (zoom/pan), em segundos. */
    cameraMoveSeconds: 0.7,
    /** Destaque: tempo para o contorno se desenhar, em frames. */
    highlightDrawFrames: 10,
  },

  /** Recursos sobre a gravação de tela (tutoriais). */
  tutorial: {
    highlightStroke: 6,
    highlightRadius: 16,
    /** Folga do destaque ao redor do elemento, em px do quadro. */
    highlightPadding: 10,
    clickPulseRadius: 70,
    calloutFontSize: 40,
    shortTextFontSize: 64,
    captionFontSize: 60,
  },
} as const;

export type Theme = typeof THEME;

/**
 * Paleta da GRAVAÇÃO DE EXEMPLO usada só nas prévias de layout (src/previews).
 * Representa um app de chat genérico; vídeos reais usam gravações reais.
 */
export const MOCK_APP = {
  background: "#FAF9F6",
  sidebar: "#EFEDE7",
  border: "#DEDAD2",
  text: "#24211C",
  textMuted: "#8A857C",
  bubble: "#ECE9E2",
  accent: "#3F6FD8",
  check: "#2BAA5E",
  fonts: THEME.fonts,
  fontSize: { title: 30, body: 26, small: 20 },
} as const;

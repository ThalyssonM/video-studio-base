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
  },
} as const;

/**
 * Variante "documentário histórico" (produções de mistérios reais / história).
 * Mantém o fundo escuro e o laranja da marca como destaque, mas troca a
 * linguagem de interface por reconstruções cinematográficas: paleta fria,
 * cinza, marrom e amarelo envelhecido, com névoa, poeira e luz volumétrica.
 */
export const DOC_THEME = {
  colors: {
    // Céu: noite fria → dia nublado (interpolados pelas cenas)
    skyNightTop: "#07090C",
    skyNightBottom: "#1C2127",
    skyDayTop: "#3A3D3E",
    skyDayBottom: "#8C8573",
    skyDuskBottom: "#6B4A2E",
    // Construções
    plasterNight: "#4A4137",
    plasterDay: "#8A7E69",
    timber: "#0F0A07",
    roof: "#0E0B09",
    stone: "#1B1916",
    stoneDay: "#4A453C",
    cobbleLine: "rgba(0, 0, 0, 0.45)",
    // Luz
    lantern: "#FFB45C",
    lanternCore: "#FFE3A8",
    window: "#E89B45",
    rim: "#F2B36B",
    rimCold: "#9FB4C4",
    fog: "#9A9C98",
    fogWarm: "#B49A74",
    dust: "#E8D3A6",
    // Silhuetas e objetos
    silhouette: "#0B0907",
    silhouetteSoft: "#1A1512",
    cloth: "#2B2219",
    wood: "#3A2A1C",
    woodDark: "#1E150E",
    parchment: "#C9B48A",
    parchmentDark: "#8E7752",
    ink: "#2A1C10",
    wax: "#7A1E14",
    rye: "#B89B5E",
    ryeDark: "#5E4A2A",
    ergot: "#120A10",
    // Tipografia sobre a imagem
    text: "#F5F1E8",
    textMuted: "#C9C1B0",
    highlight: "#F26A2E", // laranja da marca: palavras principais
    highlightSecondary: "#F2B544", // amarelo envelhecido: palavras de apoio
    // Acabamento
    vignette: "rgba(0, 0, 0, 0.85)",
    grade: "rgba(120, 92, 52, 0.22)",
    shadowText: "rgba(0, 0, 0, 0.9)",
  },
  fonts: {
    caption: THEME.fonts.heading,
    title: THEME.fonts.heading,
    label: THEME.fonts.heading,
  },
  fontSizes: {
    caption: 84,
    title: 150,
    titleKicker: 54,
    label: 34,
    hypothesis: 46,
  },
  /** Parâmetros de movimento e acabamento das reconstruções. */
  motion: {
    crossfadeSeconds: 0.45,
    captionPop: { damping: 18, mass: 0.5 },
    grainOpacity: 0.09,
    flickerAmount: 0.06,
  },
} as const;

export type Theme = typeof THEME;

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
 * Paleta e parâmetros das produções de terror em 3D low-poly (ex.: SCP-939).
 * Fica separada da identidade principal: não usa laranja nem o robô apresentador.
 * Componentes de `src/components/horror3d/` leem daqui.
 */
export const HORROR = {
  colors: {
    void: "#020203", // preto do fundo e da névoa
    fog: "#05060a",
    concrete: "#565a61", // paredes (multiplicado pela textura)
    concreteDark: "#33363b",
    floor: "#2a2c30",
    metal: "#4b5057", // portas, tubos
    metalDark: "#2a2d32",
    hazard: "#2f4a3a", // faixa verde-escura nas paredes (detalhe verde)
    fluorescent: "#dfe9f2", // lâmpadas acesas
    fluorescentLight: "#b9d0e6", // cor da luz fria
    emergency: "#ff1a12", // luz vermelha de emergência
    emergencyDim: "#5a0705",
    signalGreen: "#38ff7a", // LEDs de sensor e saída de emergência
    signalRed: "#ff2a1a",
    monitor: "#7fe0a6",
    // SCP-939
    creatureSkin: "#7a1410",
    creatureSkinDark: "#3d0806",
    creatureMouth: "#1a0202",
    teeth: "#d8cfb0",
    claws: "#1c1512",
    // Pesquisadores (uniformes da Fundação)
    labCoat: "#c9ccd0",
    labCoatShade: "#a4a9b0",
    uniform: "#2d3137",
    pants: "#22252a",
    shoes: "#0e0f11",
    badge: "#e8e8e8",
    skinNarrator: "#c99a7a",
    skinDarwalks: "#b98a6c",
    hairNarrator: "#1f1915",
    hairDarwalks: "#6b4a2e",
    eyes: "#0b0b0c",
    eyeWhite: "#e8e4dc",
    guard: "#1d2228",
  },
  /** Intensidades de luz (unidades físicas do three.js). */
  light: {
    ambient: 0.05,
    fluorescent: 9,
    emergency: 18,
    rim: 14,
  },
  /** Pós-processamento 2D sobre o 3D. */
  grade: {
    grainOpacity: 0.09,
    vignette: 0.85,
    coldTint: "rgba(40, 70, 110, 0.10)",
  },
  /** Fade curto entre planos, em frames. */
  cutFadeFrames: 5,
} as const;

export type Theme = typeof THEME;

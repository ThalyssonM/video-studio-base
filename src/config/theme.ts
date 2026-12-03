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

export type Theme = typeof THEME;

/**
 * Linha narrativa cinematográfica (terror psicológico, 3D low-poly).
 * Direção própria aprovada para produções narrativas como "SCP-1471 · MalO":
 * tons frios, sombras profundas e luz discreta de celular. Não substitui o
 * tema do canal (THEME); vale apenas para as produções que o importam.
 */
export const HORROR_THEME = {
  colors: {
    black: "#000000",
    night: "#04060A", // fundo e névoa dos interiores
    nightExterior: "#060A12", // névoa da rua
    moon: "#7E95C2", // luar pela janela
    moonDim: "#2E3A52", // céu/ambiente noturno
    dawn: "#9AA8BC", // amanhecer frio
    daylight: "#B9C4D2", // dia nublado
    sunPatch: "#D8D2C2", // mancha de sol no time-lapse
    phoneLight: "#BFD4FF", // luz da tela do celular
    lampWarm: "#B98A58", // abajur/arandela (pouco usado)
    streetLamp: "#A9BFD8", // postes (LED frio)
    tvGlow: "#6F93CC", // brilho da TV
    fluorescent: "#CFE2D8", // delegacia
    glass: "#0E141E", // vidro de janela à noite

    // Personagens
    creatureBody: "#0A0A0D",
    creatureFur: "#111116",
    bone: "#D3C9B3",
    boneDark: "#9C927D",
    socket: "#010102",
    skin: "#A9846C",
    hair: "#17120F",
    hoodie: "#283141",
    hoodieDark: "#1D2430",
    jeans: "#1C2433",
    shoe: "#121316",
    uniform: "#1B2638",
    uniformPants: "#141A26",
    badge: "#B9A46A",

    // Cenários
    wallBedroom: "#323A49",
    wallHall: "#38352F",
    wallKitchen: "#3E4344",
    wallLiving: "#343944",
    wallPolice: "#58615E",
    wallExterior: "#3A3F47",
    floorWood: "#3A2D24",
    floorTile: "#3F4447",
    ceiling: "#2A2D33",
    wood: "#4A3A2E",
    woodDark: "#2B221C",
    fabric: "#2E3644",
    fabricDark: "#232A35",
    fabricWarm: "#4A4038",
    metal: "#7B828B",
    asphalt: "#1A1C20",
    concrete: "#3C3F44",
    grass: "#1C2620",
    foliage: "#17211C",
    roof: "#24262B",
    windowLit: "#C9A877",
    screenOff: "#05070A",

    // Interface do celular (diegética)
    phoneBody: "#121418",
    phoneEdge: "#2A2E35",
    screenBg: "#07090D",
    uiText: "#F1F3F7",
    uiTextMuted: "#8A92A0",
    uiCard: "rgba(34, 38, 47, 0.88)",
    uiBar: "rgba(255, 255, 255, 0.14)",
    uiDanger: "#C4473B",
    uiProgress: "#E8E3D6",
    iconPalette: [
      "#3B4A63",
      "#4F5D52",
      "#5A4A55",
      "#4A5560",
      "#625747",
      "#3F5359",
      "#544B66",
      "#4B4F57",
    ],
    maloIconBg: "#0D0E11",
    maloLens: "#D8D1C2",
    maloPupil: "#9E2A22",
  },

  fonts: {
    ui: "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif",
    mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
  },

  /** Tamanhos em px (1080x1920). Apenas interface diegética: sem legendas. */
  fontSizes: {
    statusBar: 30,
    lockClock: 150,
    notificationTitle: 30,
    storeTitle: 64,
    photoStamp: 30,
  },

  /** Correção de cor aplicada sobre os quadros 3D. */
  grading: {
    contrast: 1.08,
    saturate: 0.8,
    brightness: 1,
    exposure: 2.0,
  },

  /** Contorno de Fresnel da criatura (silhueta escura sempre legível). */
  rim: {
    color: "#6F86B8",
    strength: 0.32,
    power: 2.6,
  },
  grain: { opacity: 0.11, baseFrequency: 0.85 },
  vignette: { inner: 0.42, strength: 0.88 },

  motion: {
    /** Fusão padrão entre planos, em frames. */
    crossfadeFrames: 9,
    /** Troca de foto na galeria (deslize), em frames. */
    swipeFrames: 10,
    /** Balanço de câmera na mão (px e graus). */
    handheldPx: 7,
    handheldDeg: 0.5,
    /** Ciclo do balanço/respiração, em segundos. */
    handheldPeriodSeconds: 4.2,
    /** Vibração do celular ao receber notificação (px). */
    buzzPx: 5,
  },
} as const;

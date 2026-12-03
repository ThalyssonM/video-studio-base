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
 * Linha cinematográfica (terror low-poly), usada por produções narradas em 3D
 * como `SCP682`. Ver docs/DIRECAO_CINEMATICA.md.
 * Paleta fria e escura: cinzas industriais, verde ácido, preto e vermelho
 * de emergência. Sem texto na tela.
 */
export const CINEMATIC = {
  colors: {
    // Ambiente
    void: "#020304",
    fog: "#06090a",
    fogAcid: "#071a08",
    fogAlarm: "#1a0304",
    fogUnderwater: "#0a2a10",
    fogChamber: "#050d0a",
    fogChamberAlarm: "#120405",
    fogOffice: "#030504",
    underwater: "#02100a",
    smoke: "#55605a",
    smokeGlass: "#5f6a63",
    smokeBlood: "#4b2a28",
    smokeBloodDark: "#3a2222",
    acidMist: "#7da36a",
    acidSmoke: "#86a86f",
    acidSteam: "#9db58c",
    panel: "#5a0b08",
    panelLit: "#ff6040",
    shard: "#d7ebe2",
    strobe: "#ffffff",
    sheetSky: "#9fb7b0",
    sheetGround: "#1a1410",
    // Detalhes de cenário, telas, personagens e texturas
    black: "#000000",
    flashWarm: "#fff4dc",
    creatureCavity: "#050403",
    dust: "#c9d6cf",
    smokeLight: "#8a9a92",
    corridorSky: "#3a4a48",
    corridorGround: "#0a0808",
    doorVoid: "#020202",
    panelScreen: "#0b100e",
    cellLightCold: "#9aa7b8",
    cellLightWarm: "#d8c9a0",
    nearBlack: "#050505",
    anomalyShard: "#202820",
    anomalyFigure: "#0a0a0c",
    anomalyRing: "#b9ab84",
    anomalyRingGlow: "#4a3c1c",
    anomalyHalo: "#f0d890",
    screenBg: "#04110a",
    screenAlertBg: "#2a0503",
    screenOff: "#020302",
    screenAlertDim: "#550806",
    bezel: "#0c0e0f",
    chamberFloor: "#2b2f31",
    levelMark: "#8fa196",
    levelMarkDim: "#4c5a52",
    glassSpark: "#cfe6dc",
    glassSparkDim: "#a8c8bc",
    acidVapor: "#6f9a5c",
    chamberSky: "#2b3a36",
    buttonOff: "#1e2a24",
    officeFloor: "#1c1f21",
    officeSky: "#1f2a26",
    texGrime: "#8a8a8a",
    texGratingLight: "#6e6e6e",
    texGratingDark: "#1c1c1c",
    sclera: "#d9d6cc",
    humanDark: "#0a0a0a",
    lens: "#9fb4bf",
    eyeSocket: "#1a0d0a",
    mouth: "#2a0f0c",
    concrete: "#3b4044",
    concreteDark: "#202427",
    metal: "#4d545a",
    metalDark: "#272b30",
    metalLight: "#7a838a",
    grating: "#2f3439",
    rust: "#4b362a",
    pipe: "#39413f",
    hazard: "#b39424",
    hazardDark: "#151515",
    glass: "#6f8f86",
    // Luzes
    fluorescent: "#d6efe6",
    fluorescentWarm: "#e8e4c8",
    emergency: "#ff1d16",
    emergencyDim: "#4a0503",
    acid: "#86ff3c",
    acidDeep: "#1d5e10",
    acidSurface: "#4fd12a",
    monitor: "#47ff8f",
    monitorDim: "#0b3a1e",
    flashlight: "#f2f0dc",
    spark: "#ffd27a",
    muzzle: "#ffcf86",
    // SCP-682
    hide: "#2a2722", // couro escuro
    hideDark: "#16130f",
    hideScar: "#4a4136", // cicatrizes
    hideGreen: "#252b20", // manchas esverdeadas
    bone: "#b9ae92",
    boneDark: "#7a705c",
    teeth: "#d3c9ad",
    flesh: "#6e130e", // tecido queimado / em regeneração
    fleshHot: "#d8261a",
    gum: "#3a0d0b",
    eye: "#ff3a12",
    blood: "#2c0604",
    // Pessoas
    skinA: "#b88a6e",
    skinB: "#8d6248",
    hairDark: "#1d1714",
    hairBrown: "#3a291e",
    uniform: "#2b333a", // narrador: técnico de segurança
    uniformDark: "#1b2025",
    vest: "#15181b",
    labCoat: "#c7ccc8", // Daruoxx: pesquisador
    shirt: "#5f6d78",
    trousers: "#23272c",
    boots: "#101214",
    glove: "#7d9a8a",
    guard: "#1a1d1c", // equipe de segurança
    guardLight: "#2c302e",
    visor: "#0c1410",
    badge: "#d8d8d0",
    stripe: "#9fa8a3", // faixa refletiva
  },
  /** Intensidades de luz (unidades físicas do three.js). */
  light: {
    ambient: 0.12,
    hemisphere: 0.45,
    fluorescent: 22,
    emergency: 40,
    acid: 30,
    eyes: 3,
    muzzle: 60,
    flashlight: 60,
  },
  /** Distâncias de neblina (m). */
  fog: { near: 3, far: 34 },
  /** Acabamento de imagem (camadas HTML sobre o canvas). */
  grade: {
    grainOpacity: 0.11,
    vignette: 0.82,
    contrast: 1.08,
    saturation: 0.92,
    cctvTint: "rgba(120, 190, 150, 0.16)",
    scanlineOpacity: 0.16,
  },
  motion: {
    /** Amplitude do tremor de câmera "na mão" (m). */
    handheld: 0.012,
    /** Tremor máximo em impactos (m). */
    impactShake: 0.14,
    /** Frequência de cintilação das fluorescentes (Hz). */
    flickerHz: 11,
    /** Ciclo de respiração do SCP-682 (s). */
    breathSeconds: 3.4,
    /** Rotação do giroflex (voltas/s). */
    beaconTurnsPerSecond: 0.9,
  },
} as const;

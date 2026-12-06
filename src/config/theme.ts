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

  // Mídia (capturas reais) sobre o fundo escuro
  scrim: "rgba(10, 9, 7, 0.72)", // véu escuro sobre o fundo desfocado
  scrimStrong: "rgba(10, 9, 7, 0.9)",
  flash: "rgba(255, 244, 236, 0.85)", // clarão curto nos cortes
  tagText: "#16130F", // texto sobre selos claros

  // Mascote oficial (cores amostradas da arte original do personagem)
  mascot: {
    body: "#CB8055", // face frontal do cubo
    bodyLight: "#DC9B74", // luz no canto superior esquerdo
    bodyShade: "#AE6440", // base da face frontal
    side: "#8E4F3D", // lateral visível
    sideDark: "#6A3425", // silhueta / arestas
    occlusion: "rgba(74, 19, 8, 0.55)", // sombra de contato na base do cubo
    rim: "rgba(255, 214, 186, 0.45)", // brilho da aresta arredondada
    limb: "#C8754F", // braços e pernas
    limbShade: "#A4583A",
    limbLight: "#DD9469",
    feature: "#2A2321", // olhos, sobrancelhas e boca
    mouthInside: "#5A1E16",
    tongue: "#C9604C",
    cheek: "rgba(242, 96, 70, 0.4)",
    eyeShine: "rgba(255, 255, 255, 0.85)",
    shadow: "rgba(0, 0, 0, 0.55)",
    symbol: "#F5F5F0",
    anger: "#E5482F",
    sweat: "#9AD2F5",
  },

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
    lpvHeadline: 84, // frase curta das cenas LPV (até 2 linhas)
    lpvStamp: 120, // carimbo de revelação sobre a mídia
    lpvCard: 40, // itens dos cartões
    lpvTag: 22, // selo de origem da imagem (captura, teaser, ilustração)
    lpvQuestion: 82, // pergunta final
    lpvComment: 60, // texto digitado na caixa de comentário (chamado final)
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
    /** Cortes entre imagens: duração do deslize e do clarão, em frames. */
    cutFrames: 7,
    flashFrames: 4,
    /** Intensidade do zoom/pan lento nas imagens (0.07 = 7%). */
    kenBurns: 0.07,
    /** Virada de revelação: número de raios, giro (graus/frame) e clarão (frames). */
    burst: { rays: 14, spin: 0.9, flashFrames: 10 },
    /** Desfoque do fundo atrás da janela de mídia, em px. */
    backdropBlur: 38,
    /** Rig do mascote: transições e ritmos (frames / segundos). */
    mascot: {
      /** Mola das mudanças de pose (leve overshoot natural). */
      poseSpring: { damping: 13, mass: 0.7, stiffness: 120 },
      /** Mola das mudanças de expressão. */
      faceSpring: { damping: 18, mass: 0.5, stiffness: 160 },
      /** Duração de uma piscada, em frames. */
      blinkFrames: 5,
      /** Intervalo entre piscadas, em segundos (mín.–máx.). */
      blinkEvery: [2.2, 4.6] as const,
      /** Intervalo entre micro-olhares (sacadas), em segundos. */
      saccadeEvery: [0.7, 1.9] as const,
      /** Tempo para andar até outro ponto da base, em segundos. */
      walkSeconds: 0.75,
      /** Duração de um símbolo acima da cabeça, em segundos. */
      symbolSeconds: 1.7,
      /** Ciclo de respiração, em segundos. */
      breathSeconds: 3.2,
    },
  },
} as const;

export type Theme = typeof THEME;

/** Duração padrão da virada de revelação (cartão `burst`), em segundos. */
export const BURST_SECONDS = 1.2;

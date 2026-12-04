/**
 * TESTE VISUAL — nova direção "mini-documentário" do LPV.
 * Tokens próprios deste teste: não reutiliza a identidade antiga
 * (src/config/theme.ts: laranja, janelas creme, robô).
 * Os componentes deste teste leem cores, fontes e movimento daqui.
 */

const palette = {
  /** Fundo: tinta quase preta, levemente fria. */
  ink: "#06070A",
  inkRaised: "#0E1015",
  /** Texto principal e secundário. */
  text: "#FFFFFF",
  textMuted: "#9AA0AA",
  textDim: "#5C626C",
  /** Marca-texto: destaque de evidência (trechos de documentos, palavra-chave). */
  marker: "#FFD400",
  markerSoft: "rgba(255, 212, 0, 0.42)",
  markerInk: "#0B0B0B",
  /** Alerta: remoções, DMCA, "não oficial". */
  alert: "#FF3355",
  alertSoft: "rgba(255, 51, 85, 0.16)",
  /** Moldura das capturas de tela. */
  frame: "rgba(255, 255, 255, 0.14)",
  hairline: "rgba(255, 255, 255, 0.22)",
  /** Escurecimento de fundos com imagem. */
  scrim: "rgba(6, 7, 10, 0.78)",
  vignette: "rgba(0, 0, 0, 0.85)",
} as const;

export const TEASER_THEME = {
  colors: palette,

  /** Arquivos em public/visual-tests/gta6-port-teaser/fonts (SIL OFL 1.1). */
  fonts: {
    display: "'Anton', 'Impact', 'Arial Narrow', sans-serif",
    ui: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    mono: "'JetBrains Mono', 'Liberation Mono', monospace",
  },

  fontSizes: {
    hero: 300, // "GTA 6"
    headline: 150, // manchete principal (Anton, caixa alta)
    question: 118, // pergunta final
    counter: 210, // número em destaque
    kicker: 34, // rótulo acima da manchete (mono)
    callout: 44, // tradução/explicação sobre a captura
    chip: 34,
    source: 26, // crédito da fonte
    brand: 30,
  },

  fontWeights: { medium: 500, bold: 700, heavy: 800, black: 900 },

  letterSpacing: { display: "0.005em", mono: "0.08em" },

  radii: { sm: 6, md: 14, pill: 999 },

  shadows: {
    card: "0 40px 90px rgba(0, 0, 0, 0.65)",
    text: "0 6px 30px rgba(0, 0, 0, 0.6)",
  },

  motion: {
    /** Entrada de palavras/elementos com impacto. */
    punch: { damping: 13, mass: 0.55, stiffness: 180 },
    /** Entrada suave (cartões, rótulos). */
    smooth: { damping: 200 },
    /** Escala inicial das palavras que "batem" na tela. */
    punchFromScale: 1.35,
    /** Frames para o marca-texto se desenhar sobre uma linha. */
    markerFrames: 14,
    /** Duração padrão de entradas, em frames. */
    enterFrames: 10,
    /** Intensidade do grão de filme (0–1). */
    grainOpacity: 0.07,
  },
} as const;

/**
 * Identidade visual da linha LPV · Terror (lowpoly cinematográfico).
 * Documentação: docs/DIRECAO_VISUAL_LPV_TERROR.md.
 *
 * Esta linha NÃO usa a identidade do canal educativo (tema laranja, robô):
 * paleta fria (cinza, verde hospitalar, azul escuro) com pequenas luzes vermelhas
 * de emergência. Componentes 3D leem cores, gradação e ritmo daqui.
 */

/** Cores-base dos materiais (sRGB). A variação por face é aplicada nos modelos. */
const palette = {
  // Concreto e paredes
  concrete: "#76756f",
  concreteDark: "#45453f",
  concreteWarm: "#7b756a",
  grime: "#2b2a25",
  stain: "#3a2a20", // manchas marrom-avermelhadas (cela do 173)
  hospitalGreen: "#3f5d52",
  hospitalGreenDark: "#2a4038",
  floor: "#55554f",
  ceiling: "#3c3e3c",

  // Metal
  metal: "#5b6168",
  metalDark: "#2f343a",
  metalLight: "#8a9097",
  hazardYellow: "#86763a",
  hazardBlack: "#1b1b1a",
  rust: "#5a3b27",

  // Luzes
  fluorescent: "#dcefff",
  fluorescentTube: "#f2fbff",
  emergencyRed: "#ff2b1c",
  monitorGlow: "#8fd3c4",
  corridorSpill: "#cfe4ff",
  moonlight: "#7088b8",
  lampWarm: "#ffb070",
  flashlight: "#fff2dc",

  // Ambiente
  fogCell: "#0a0f11",
  fogCorridor: "#091012",
  fogMemory: "#120808",
  fogNight: "#06080d",
  black: "#000000",
  void: "#020304",

  // Vidro e telas
  glass: "#9fb9bd",
  screen: "#16302c",
  screenBright: "#3d7a6c",
} as const;

/**
 * SCP-173: concreto envelhecido + tinta spray (vermelho nos olhos, boca escura,
 * traços verdes). Prioridade: fidelidade ao design clássico reconhecível.
 */
const scp173 = {
  concrete: "#76736a",
  concreteLight: "#8f8a7e",
  concreteDark: "#4a4842",
  crack: "#2a2925",
  paintRed: "#a0241b",
  paintRedDark: "#6b1510",
  iris: "#141210",
  irisRim: "#2b1d18",
  mouth: "#3b120e",
  mouthDark: "#0d0605",
  blush: "#9b4a3e",
  sprayGreen: "#5e7a62",
  sprayGreenDark: "#3f5a47",
  rust: "#6a4128",
  substance: "#3b2116", // manchas na base
} as const;

/** Pele, roupas e cabelo dos personagens. */
const people = {
  skinDaniel: "#c79a7c",
  skinMiller: "#d9b29a",
  skinHarris: "#8a5f45",
  skinGuard: "#b98a6c",
  hairDark: "#1d1814",
  hairGrey: "#7d7a76",
  hairBrown: "#3a2a1e",
  jumpsuit: "#2f3c48", // Daniel: uniforme da Fundação, azul-acinzentado
  jumpsuitDark: "#222c35",
  labcoat: "#b8bcb6",
  labcoatShadow: "#8f948e",
  trousers: "#2a2d31",
  guardUniform: "#20262c",
  guardVest: "#2c3128",
  guardHelmet: "#23282d",
  boots: "#151515",
  badge: "#d8ddd8",
  radio: "#141618",
  weapon: "#121314",
  silhouette: "#050505",
  eyeWhite: "#d9d2c6",
  irisBrown: "#4a2f1d",
  irisGreen: "#3e5a3e",
  irisBlue: "#3b5468",
  pupil: "#050403",
  lips: "#8c5a4e",
  mouthInside: "#2a0f0c",
  tear: "#cfe6f2",
  blood: "#7a1d18",
  bedSheet: "#3a4250",
  wood: "#3b2e24",
} as const;

/** Predefinições de gradação de cor aplicadas no pós-processamento. */
export type GradePreset = {
  /** Multiplicador de exposição antes do tone mapping. */
  exposure: number;
  /** Saturação (1 = original). */
  saturation: number;
  contrast: number;
  /** Elevação de sombras (RGB 0–1), puxa as sombras para a cor. */
  lift: [number, number, number];
  /** Ganho por canal (multiplica as altas luzes). */
  gain: [number, number, number];
  grain: number;
  vignette: number;
  chroma: number;
};

const grades = {
  /** Instalação: frio, verde-azulado, contraste alto. */
  cold: {
    exposure: 1.12,
    saturation: 0.72,
    contrast: 1.12,
    lift: [0.012, 0.022, 0.026],
    gain: [0.93, 1.0, 1.04],
    grain: 0.055,
    vignette: 0.75,
    chroma: 0.35,
  },
  /** Lembrança (homem que morreu): dessaturado e granulado, tom avermelhado escuro. */
  memory: {
    exposure: 1.25,
    saturation: 0.38,
    contrast: 1.2,
    lift: [0.03, 0.012, 0.01],
    gain: [1.04, 0.95, 0.9],
    grain: 0.11,
    vignette: 0.95,
    chroma: 0.7,
  },
  /** Alarme: vermelho de emergência domina, sombras profundas. */
  alarm: {
    exposure: 1.1,
    saturation: 0.85,
    contrast: 1.18,
    lift: [0.02, 0.008, 0.01],
    gain: [1.04, 0.95, 0.95],
    grain: 0.07,
    vignette: 0.9,
    chroma: 0.55,
  },
  /** Quarto à noite: azul profundo, quase sem cor. */
  night: {
    exposure: 1.0,
    saturation: 0.55,
    contrast: 1.15,
    lift: [0.006, 0.012, 0.03],
    gain: [0.9, 0.96, 1.08],
    grain: 0.08,
    vignette: 1.0,
    chroma: 0.4,
  },
} as const satisfies Record<string, GradePreset>;

export type GradeName = keyof typeof grades;

export const LPV = {
  palette,
  scp173,
  people,
  grades,

  /** Renderização. */
  render: {
    toneMappingExposure: 1.0,
    msaaSamples: 4,
    shadowMapSize: 1024,
    /** Escala de amplitude de detalhes lowpoly (deslocamento dos vértices, m). */
    facetJitter: 0.012,
  },

  /** Movimento de câmera e ritmo. */
  motion: {
    /** Câmera na mão: amplitude padrão (m e rad) para exploração. */
    handheldPosition: 0.012,
    handheldRotation: 0.0045,
    /** Câmera na mão em pânico. */
    panicPosition: 0.05,
    panicRotation: 0.02,
    /** Piscada: quadros para fechar, fechado e abrir. */
    blinkClose: 3,
    blinkHold: 2,
    blinkOpen: 4,
    /** Teletransporte do 173: quadros de rastro (motion blur estilizado). */
    smearFrames: 2,
    /** Partículas de poeira por cena. */
    dustCount: 420,
  },
} as const;

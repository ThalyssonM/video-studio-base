/**
 * Direção visual dos documentários 3D low-poly (canal LPV).
 * Documentação: docs/DIRECAO_VISUAL.md. Cenas e modelos leem cores, tipografia,
 * legendas, transições e parâmetros de câmera/luz daqui.
 */

/** Paletas por ambiente/época. Cada cena escolhe uma "atmosfera". */
export const MOODS = {
  /** Mar em neblina ao amanhecer (gancho, encontro). */
  fogDawn: {
    sky: "#8b9aa3",
    fog: "#8e9ca4",
    fogNear: 30,
    fogFar: 230,
    water: "#2f5560",
    waterDeep: "#1f3d47",
    sun: "#ffe3c2",
    sunIntensity: 2.1,
    hemiSky: "#c8d6dd",
    hemiGround: "#2c3a3f",
    hemiIntensity: 1.25,
  },
  /** Porto de Nova York em 1872: luz quente de fim de tarde. */
  harbor: {
    sky: "#e3b07e",
    fog: "#d9a77a",
    fogNear: 60,
    fogFar: 320,
    water: "#3d5b63",
    waterDeep: "#2a434b",
    sun: "#ffc98a",
    sunIntensity: 2.6,
    hemiSky: "#ffe0b8",
    hemiGround: "#4a3a2c",
    hemiIntensity: 1.1,
  },
  /** Alto-mar de dia, céu encoberto. */
  openSea: {
    sky: "#9fb4c0",
    fog: "#a5b8c2",
    fogNear: 70,
    fogFar: 360,
    water: "#2e5d6c",
    waterDeep: "#1d4250",
    sun: "#fff1dc",
    sunIntensity: 2.4,
    hemiSky: "#dbe7ee",
    hemiGround: "#2f4048",
    hemiIntensity: 1.2,
  },
  /** Interior iluminado por lanterna. */
  interior: {
    sky: "#120d09",
    fog: "#120d09",
    fogNear: 6,
    fogFar: 26,
    water: "#2a3a35",
    waterDeep: "#17231f",
    sun: "#ffb46b",
    sunIntensity: 0.5,
    hemiSky: "#6b5440",
    hemiGround: "#1a120c",
    hemiIntensity: 0.55,
  },
  /** Flashback da hipótese: mar cinzento e agitado. */
  stormDusk: {
    sky: "#4b5560",
    fog: "#4d5862",
    fogNear: 20,
    fogFar: 170,
    water: "#3d5865",
    waterDeep: "#273f4a",
    sun: "#d5dde5",
    sunIntensity: 2.2,
    hemiSky: "#a3b0bc",
    hemiGround: "#33424a",
    hemiIntensity: 1.45,
  },
  /** Caribe, 1885: sol forte e água turquesa. */
  tropical: {
    sky: "#f0b98a",
    fog: "#f2c49a",
    fogNear: 80,
    fogFar: 380,
    water: "#1f8c94",
    waterDeep: "#156a77",
    sun: "#ffd7a0",
    sunIntensity: 2.8,
    hemiSky: "#ffe6c8",
    hemiGround: "#3b5a4a",
    hemiIntensity: 1.15,
  },
} as const;

export type MoodName = keyof typeof MOODS;
/** Atmosfera de uma cena (pode ser ajustada por plano, ex.: neblina mais densa). */
export type Mood = {
  sky: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  water: string;
  waterDeep: string;
  sun: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
};

/** Materiais/cores dos modelos (madeira, tecidos, pele...). */
export const MATERIALS = {
  hull: "#22201f",
  hullBottom: "#6e2b22",
  hullStripe: "#d9cfb8",
  deck: "#a37a4f",
  deckDark: "#7a5636",
  wood: "#8a6240",
  woodDark: "#5b3e27",
  mast: "#6f4b2f",
  sail: "#e8dcc2",
  sailDirty: "#cbbd9e",
  sailDeiGratia: "#d8c7a3",
  rope: "#3a2e22",
  metal: "#4b4f52",
  brass: "#b8893a",
  barrel: "#8c5a32",
  barrelHoop: "#3b3632",
  lanternGlow: "#ffbf6b",
  skin: ["#e2b38d", "#c98f68", "#a8714f", "#8a5a3c"],
  hair: ["#2b1d14", "#5a3b22", "#7b6a58", "#1a1a1a"],
  clothes: {
    captainCoat: "#1f2a3a",
    captainPants: "#2a2a2e",
    wifeDress: "#5b2f3d",
    childDress: "#c9a46a",
    sailorShirts: ["#b8b2a4", "#7b8a96", "#9c4f3c", "#d7d0be", "#5d6b4f", "#46566b"],
    sailorPants: ["#3c3a36", "#4b5563", "#2f3a46", "#5a4a3a"],
    cap: "#2a2724",
  },
  stone: "#8a8378",
  building: ["#8d5a44", "#a26b4f", "#6e6a62", "#b9a58a", "#7a4c3a"],
  roof: "#3d3631",
  sand: "#e3cc98",
  reef: "#b6865f",
  palmLeaf: "#3f7a3a",
  palmTrunk: "#7a5a3a",
  island: "#5e8b4a",
} as const;

/** Tipografia e legendas (formato vertical 1080×1920). */
export const DOC_TYPE = {
  fontFamily: "Inter, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  serifFamily: "'DejaVu Serif', Georgia, 'Times New Roman', serif",
  caption: {
    /** Centro vertical das legendas (px do topo), acima da área de UI dos apps. */
    centerY: 1310,
    maxWidth: 860,
    fontSize: 66,
    fontWeight: 900,
    lineHeight: 1.12,
    color: "#ffffff",
    highlight: "#ffb347",
    stroke: "rgba(0,0,0,0.9)",
    strokeWidth: 10,
    maxWordsPerChunk: 4,
    popFrames: 5,
  },
  label: {
    /** Etiqueta de local/data (canto superior, abaixo da busca dos apps). */
    top: 250,
    left: 70,
    fontSize: 44,
    letterSpacing: 6,
    color: "#f4ead8",
    accent: "#ffb347",
  },
  title: {
    centerY: 760,
    fontSize: 128,
    kickerSize: 38,
    color: "#f7efe0",
    accent: "#ffb347",
  },
} as const;

/** Tratamento de imagem e transições. */
export const DOC_LOOK = {
  vignette: 0.55,
  grain: 0.06,
  letterboxTint: "rgba(8,10,12,0.0)",
  crossfadeFrames: 14,
  dipFrames: 10,
  /** Rendering 3D. */
  shadowMapSize: 2048,
  dpr: 1,
  cameraFov: 42,
} as const;

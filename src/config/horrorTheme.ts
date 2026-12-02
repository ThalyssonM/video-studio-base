/**
 * Identidade da linha "LPV — Terror lowpoly cinematográfico".
 * Documentação: docs/DIRECAO_LPV_TERROR.md.
 *
 * Esta linha é separada do tema educativo (theme.ts): paleta fria, luz dura,
 * sombras profundas e vermelho de emergência apenas nos momentos de perigo.
 * Componentes 3D e efeitos leem cores, luzes, neblina e intensidades daqui.
 */

const palette = {
  // Ar e fundo
  void: "#020304",
  fog: "#070b0d",
  fogCold: "#0b1216",
  fogRed: "#1a0403",

  // Materiais da instalação
  concrete: "#6a6f70",
  concreteDark: "#3c4143",
  concreteStain: "#262a2a",
  metal: "#5b6468",
  metalDark: "#2a3034",
  steelCell: "#6f777a",
  rust: "#4f3426",
  hospitalGreen: "#4d6a5f",
  hospitalTile: "#7c8a83",
  hazardYellow: "#8f7a2a",
  hazardBlack: "#141414",
  rubber: "#18191a",
  plasticDark: "#1c1f22",
  paper: "#b9b4a6",
  wood: "#3b3028",

  // Luzes
  fluorescent: "#d8ecff",
  fluorescentWarm: "#e9f2e4",
  monitor: "#8fd6c4",
  monitorBlue: "#7fb3e0",
  cctvTint: "#a8d2bf",
  emergency: "#ff2a12",
  emergencyDim: "#5c0804",
  flashlight: "#fff3dc",
  standbyLed: "#3bff7a",

  // SCP-096 (sem pigmentação)
  skin096: "#d6d2ca",
  skin096Shadow: "#9f9a91",
  eye096: "#ecebe4",
  socket096: "#3a3633",
  mouth096: "#1d0303",
  gum096: "#4a1212",
  teeth096: "#cfc5ae",

  // Humanos
  skinHuman: "#8e6650",
  skinHumanDark: "#5e4233",
  hair: "#1f1a17",
  eyeWhite: "#d9d6cf",
  iris: "#1a1410",
  uniform: "#36414b",
  uniformDark: "#232a31",
  vest: "#1b2025",
  boots: "#111315",
  guardUniform: "#2c3530",
  helmet: "#1a1e21",
  rifle: "#0f1112",
  blood: "#3a0505",

  // Luzes de apoio e objetos de cena
  underVoid: "#020303",
  puddle: "#0d1517",
  folder: "#6a6249",
  photoLight: "#dfe6e8",
  photoLightBright: "#e4ecee",
  coldFill: "#9fb0bc",
  screenFlicker: "#cfe2dc",
  dustImpact: "#d9c9c4",
  muzzleLight: "#ffcf8a",
  muzzleFlash: "#ffd79a",
  darkFill: "#7f97a8",
  coldFillSoft: "#b8c6cf",
  deskLamp: "#e7c99a",
  photoWall: "#4f5452",
  photoFill: "#5f7a8a",
  photoAmbient: "#8a9aa0",
  photoRim: "#9fb4c0",
  photoKey: "#f1eee6",
  photoBackground: "#3d4240",
  matteBlack: "#050505",
  screenOff: "#050708",
  dust: "#c9d6dc",
  black: "#000000",
  glass: "#05090b",
  drain: "#0a0c0d",
  speaker: "#2a2e30",
  monitorRoomFloor: "#2c3130",
  console: "#3a4044",
  locker: "#3d4a46",
  securityDesk: "#454b4f",
  mug: "#6b6f6c",
  paperOld: "#8f8a7c",
  cameraHousing: "#c7c9c4",
  grille: "#111",
} as const;

export const HORROR = {
  colors: palette,

  /** Neblina (near/far em metros) por clima de cena. */
  fog: {
    cold: { color: palette.fog, near: 3, far: 26 },
    deep: { color: palette.void, near: 2, far: 16 },
    cell: { color: palette.fogCold, near: 4, far: 22 },
    alarm: { color: palette.fogRed, near: 3, far: 32 },
    dark: { color: palette.void, near: 1, far: 9 },
  },

  /** Intensidades de luz (unidades físicas do three.js). */
  light: {
    ambient: 0.14,
    ambientCold: "#5d7280",
    hemiSky: "#8aa2b2",
    hemiGround: "#141210",
    hemi: 0.3,
    fluorescent: 34,
    fluorescentRange: 9,
    cellTop: 90,
    monitorGlow: 6,
    emergency: 55,
    emergencyRange: 14,
    flashlight: 160,
    shadowMapSize: 1024,
  },

  /** Pós-processamento leve (camadas CSS sobre o canvas). */
  fx: {
    grainOpacity: 0.11,
    grainSize: 256,
    vignette: 0.82,
    gradeContrast: 1.12,
    gradeSaturate: 0.78,
    gradeBrightness: 1.06,
    cctvScanlineOpacity: 0.22,
    motionBlurPx: 9,
  },

  /** Movimento de câmera e animação. */
  motion: {
    handheldAmp: 0.012, // metros
    handheldRot: 0.004, // radianos
    handheldFreq: 0.55, // Hz
    impactShake: 0.08,
    impactDecay: 7, // 1/s
    flickerRate: 9, // Hz das falhas de fluorescente
    breathRate: 0.28, // Hz respiração calma
    breathPanicRate: 0.9, // Hz respiração acelerada
    tremorFreq: 11, // Hz tremor de mãos
    sobFreq: 1.6, // Hz soluços do SCP-096
    run096Freq: 2.4, // passos/s de cada perna
    run096Speed: 16, // m/s
    runHumanFreq: 1.6,
    runHumanSpeed: 6,
  },
} as const;

export type FogPreset = keyof typeof HORROR.fog;

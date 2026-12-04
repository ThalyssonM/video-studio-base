import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Carrega as fontes locais do teste (SIL OFL 1.1, via pacotes @fontsource
 * do npm) antes do primeiro quadro ser capturado.
 */
const DIR = "visual-tests/gta6-port-teaser/fonts/";

const FACES: { family: string; file: string; weight: string }[] = [
  { family: "Anton", file: "anton-latin-400-normal.woff2", weight: "400" },
  { family: "Inter", file: "inter-latin-500-normal.woff2", weight: "500" },
  { family: "Inter", file: "inter-latin-700-normal.woff2", weight: "700" },
  { family: "Inter", file: "inter-latin-800-normal.woff2", weight: "800" },
  { family: "Inter", file: "inter-latin-900-normal.woff2", weight: "900" },
  {
    family: "JetBrains Mono",
    file: "jetbrains-mono-latin-500-normal.woff2",
    weight: "500",
  },
  {
    family: "JetBrains Mono",
    file: "jetbrains-mono-latin-700-normal.woff2",
    weight: "700",
  },
];

let started = false;

export const loadTeaserFonts = (): void => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Carregando fontes do teste visual");
  Promise.all(
    FACES.map((face) => {
      const font = new FontFace(
        face.family,
        `url(${staticFile(DIR + face.file)}) format('woff2')`,
        { weight: face.weight },
      );
      return font.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

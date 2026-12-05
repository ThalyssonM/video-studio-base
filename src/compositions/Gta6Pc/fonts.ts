import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Fontes locais (SIL OFL 1.1, pacotes @fontsource): Inter e JetBrains Mono,
 * as fontes previstas em docs/DIRECAO_VISUAL.md. Carregadas antes do
 * primeiro quadro para que o render nunca use uma fonte substituta.
 */
const FACES: { family: string; file: string; weight: string }[] = [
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

export const loadFonts = (): void => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Carregando fontes Inter e JetBrains Mono");
  Promise.all(
    FACES.map((face) =>
      new FontFace(
        face.family,
        `url(${staticFile(`fonts/${face.file}`)}) format('woff2')`,
        { weight: face.weight },
      )
        .load()
        .then((loaded) => document.fonts.add(loaded)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

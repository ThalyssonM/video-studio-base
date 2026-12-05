// Quadros de teste de uma composição (um bundle, vários stills em JPEG, escala 0,5).
// Uso: COMP=LPV-GTA6-PortWatch node scripts/lpv-quadros.mjs PASTA_SAIDA 0 60 150 ...
// Opcional: CHROME=/caminho/do/chrome (padrão: Chromium pré-instalado do ambiente de nuvem).
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition } = require("@remotion/renderer");

const out = process.argv[2];
const frames = process.argv.slice(3).map(Number);
if (!out || !frames.length || !process.env.COMP) {
  console.error("Uso: COMP=<id> node scripts/lpv-quadros.mjs PASTA_SAIDA quadro1 quadro2 ...");
  process.exit(1);
}
const browserExecutable =
  process.env.CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), rspack: true, publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, browserExecutable });
for (const frame of frames) {
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: path.join(out, `f${String(frame).padStart(5, "0")}.jpg`),
    imageFormat: "jpeg",
    jpegQuality: 80,
    scale: 0.5,
    browserExecutable,
  });
  console.log("ok", frame);
}

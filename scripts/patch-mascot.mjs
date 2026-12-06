// Troca só a camada do mascote de um vídeo já renderizado, sem refazê-lo:
//   npm run patch-mascot -- <slug> <video-original.mp4> [opções extras do remotion render]
// 1. Renderiza a composição patch-<slug> (faixa inferior do mesmo vídeo, com o
//    mascote atual do código) sem áudio.
// 2. Sobrepõe essa faixa ao vídeo original com ffmpeg, a partir de
//    LAYOUT.mascotStage.patchTop. O áudio original é copiado sem recodificar.
// Saída: out/<slug>/<slug>_mascote_<AAAAMMDD-HHMMSS>.mp4 (o original é preservado).
// Só funciona se nada além do mascote mudou desde o render original.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const [slug, original, ...extra] = process.argv.slice(2);
if (!slug || !original || !existsSync(original)) {
  console.error(
    "Uso: npm run patch-mascot -- <slug> <video-original.mp4> [opções do remotion render]",
  );
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`Slug inválido "${slug}".`);
  process.exit(1);
}

// patchTop vem de src/config/layout.ts (fonte única).
const layout = readFileSync("src/config/layout.ts", "utf8");
const match = layout.match(/patchTop:\s*(\d+)/);
if (!match) {
  console.error("patchTop não encontrado em src/config/layout.ts.");
  process.exit(1);
}
const patchTop = Number(match[1]);

const pad = (n) => String(n).padStart(2, "0");
const d = new Date();
const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const dir = join("out", slug);
mkdirSync(dir, { recursive: true });
const layer = join(dir, `${slug}_faixa-mascote_${stamp}.mp4`);
const output = join(dir, `${slug}_mascote_${stamp}.mp4`);

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const require = createRequire(import.meta.url);
const cli = join(
  dirname(require.resolve("@remotion/cli/package.json")),
  "remotion-cli.js",
);
run(process.execPath, [
  cli,
  "render",
  `patch-${slug}`,
  layer,
  "--muted",
  "--crf=10",
  ...extra,
]);

run("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  original,
  "-i",
  layer,
  "-filter_complex",
  // Mesma faixa de cores (full/pc) nas duas entradas e composição em RGB:
  // sem isso o overlay converte só a faixa e ela fica mais clara (emenda visível).
  `[0:v]scale=in_range=full:out_range=full,format=gbrp[a];` +
    `[1:v]scale=in_range=full:out_range=full,format=gbrp[b];` +
    `[a][b]overlay=x=0:y=${patchTop}:eof_action=pass:format=gbrp,` +
    `scale=in_range=full:out_range=full,format=yuvj420p[v]`,
  "-map",
  "[v]",
  "-map",
  "0:a?",
  "-c:v",
  "libx264",
  "-crf",
  "16",
  "-preset",
  "slow",
  "-pix_fmt",
  "yuvj420p",
  "-c:a",
  "copy",
  "-movflags",
  "+faststart",
  output,
]);
console.log(`\nVídeo com o mascote atualizado: ${output}`);

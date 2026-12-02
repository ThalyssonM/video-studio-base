// Renderiza "LPV — SCP-096" e anexa a narração original SEM recodificar.
// Uso: npm run render:scp096 [-- opções extras do remotion render]
// Ex.: npm run render:scp096 -- --browser-executable=/caminho/chrome --gl=angle
// Saída: out/scp-096/lpv-scp096_<AAAAMMDD-HHMMSS>.mp4 (nunca sobrescreve).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const extra = process.argv.slice(2);
const pad = (n) => String(n).padStart(2, "0");
const d = new Date();
const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const dir = join("out", "scp-096");
mkdirSync(dir, { recursive: true });
const muted = join(dir, `.video-mudo_${stamp}.mp4`);
let output = join(dir, `lpv-scp096_${stamp}.mp4`);
for (let i = 2; existsSync(output); i++) output = join(dir, `lpv-scp096_${stamp}-${i}.mp4`);

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve("@remotion/cli/package.json")), "remotion-cli.js");
const run = (args) => spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" }).status ?? 1;

// 1) vídeo (sem áudio); 2) narração original copiada byte a byte para o MP4.
const s1 = run(["render", "LPV-SCP096", muted, "--muted", "--jpeg-quality=92", "--crf=17", ...extra]);
if (s1 !== 0) process.exit(s1);
const s2 = run([
  "ffmpeg",
  "-y",
  "-i",
  muted,
  "-i",
  join("public", "productions", "scp-096", "narracao.mp3"),
  "-map",
  "0:v:0",
  "-map",
  "1:a:0",
  "-c",
  "copy",
  "-movflags",
  "+faststart",
  output,
]);
rmSync(muted, { force: true });
if (s2 === 0) console.log(`\nVídeo salvo em: ${output}`);
process.exit(s2);

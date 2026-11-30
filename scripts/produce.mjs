// Renderiza uma produção: npm run produce -- <slug> [opções extras do remotion render]
// Saída: out/<slug>/<slug>_<AAAAMMDD-HHMMSS>.mp4 (nunca sobrescreve).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const [slug, ...extra] = process.argv.slice(2);
const available = existsSync("productions")
  ? readdirSync("productions").filter((d) =>
      existsSync(join("productions", d, "production.json")),
    )
  : [];

if (!slug || !available.includes(slug)) {
  console.error(
    slug ? `Produção "${slug}" não encontrada.` : "Informe o slug da produção.",
  );
  console.error(
    `Uso: npm run produce -- <slug>\nDisponíveis: ${available.join(", ") || "(nenhuma)"}`,
  );
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`Slug inválido "${slug}": use apenas a-z, 0-9 e hífen.`);
  process.exit(1);
}

const pad = (n) => String(n).padStart(2, "0");
const d = new Date();
const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const dir = join("out", slug);
mkdirSync(dir, { recursive: true });
let output = join(dir, `${slug}_${stamp}.mp4`);
for (let i = 2; existsSync(output); i++)
  output = join(dir, `${slug}_${stamp}-${i}.mp4`);

const require = createRequire(import.meta.url);
const cli = join(
  dirname(require.resolve("@remotion/cli/package.json")),
  "remotion-cli.js",
);
const result = spawnSync(
  process.execPath,
  [cli, "render", `prod-${slug}`, output, ...extra],
  {
    stdio: "inherit",
  },
);
if (result.status === 0) console.log(`\nVídeo salvo em: ${output}`);
process.exit(result.status ?? 1);

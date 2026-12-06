// Envelope da narração para o lip-sync do mascote.
// Uso: node scripts/narration-envelope.mjs public/<caminho>/narracao.mp3 [saida.json]
// Saída padrão: mesmo caminho com extensão .envelope.json, contendo por frame (30 fps):
//   level: volume percebido 0–100 (RMS em dB normalizado)
//   bright: "brilho" da fala 0–100 (taxa de cruzamento por zero: sons de "s", "i", "e")
// Requer ffmpeg no PATH. Determinístico: o mesmo áudio gera sempre o mesmo arquivo.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const FPS = 30;
const RATE = 16000;
/** Faixa de dBFS mapeada para 0–100. Abaixo do piso = boca fechada. */
const FLOOR_DB = -42;
const CEIL_DB = -12;

const [input, outputArg] = process.argv.slice(2);
if (!input) {
  console.error(
    "Uso: node scripts/narration-envelope.mjs <narracao.mp3> [saida.json]",
  );
  process.exit(1);
}
const output = outputArg ?? input.replace(/\.[a-z0-9]+$/i, ".envelope.json");

const ff = spawnSync(
  "ffmpeg",
  ["-v", "error", "-i", input, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"],
  { maxBuffer: 1024 * 1024 * 512 },
);
if (ff.status !== 0) {
  console.error(ff.stderr.toString());
  process.exit(1);
}
const buf = ff.stdout;
const samples = new Float32Array(
  buf.buffer,
  buf.byteOffset,
  Math.floor(buf.byteLength / 4),
);
const perFrame = RATE / FPS;
const frames = Math.ceil(samples.length / perFrame);
const level = [];
const bright = [];
for (let f = 0; f < frames; f++) {
  const a = Math.floor(f * perFrame);
  const b = Math.min(samples.length, Math.floor((f + 1) * perFrame));
  let sum = 0;
  let crossings = 0;
  for (let i = a; i < b; i++) {
    sum += samples[i] * samples[i];
    if (i > a && samples[i] >= 0 !== samples[i - 1] >= 0) crossings++;
  }
  const n = Math.max(1, b - a);
  const db = 10 * Math.log10(sum / n + 1e-12);
  const l = Math.min(1, Math.max(0, (db - FLOOR_DB) / (CEIL_DB - FLOOR_DB)));
  level.push(Math.round(l * 100));
  // ~0.02 (vogais graves) a ~0.35 (fricativas) cruzamentos por amostra.
  const z = Math.min(1, Math.max(0, (crossings / n - 0.02) / 0.3));
  bright.push(l > 0.05 ? Math.round(z * 100) : 0);
}
writeFileSync(output, JSON.stringify({ fps: FPS, level, bright }));
console.log(
  `Envelope salvo em ${output} (${frames} frames, ${(frames / FPS).toFixed(2)}s)`,
);

import * as THREE from "three";
import { HORROR } from "../../config/horrorTheme";
import { rng } from "./anim";

/**
 * Texturas procedurais (canvas 2D) para dar aspecto realista e desgastado
 * aos modelos lowpoly, sem depender de arquivos externos.
 * Cada textura é gerada uma vez por aba do navegador e reaproveitada.
 */

const cache = new Map<string, THREE.Texture>();
const C = HORROR.colors;

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível");
  return { canvas, ctx };
};

const toTexture = (canvas: HTMLCanvasElement, repeat: [number, number] = [1, 1], color = true) => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

const cached = (key: string, make: () => THREE.Texture): THREE.Texture => {
  const hit = cache.get(key);
  if (hit) return hit;
  const t = make();
  cache.set(key, t);
  return t;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Ruído fino por pixel (granulado do material). */
const pixelNoise = (ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) => {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
};

const blotches = (ctx: CanvasRenderingContext2D, w: number, h: number, count: number, seed: number, dark: string, light: string, alpha: number) => {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = 10 + r() * w * 0.18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const col = r() < 0.6 ? dark : light;
    const [cr, cg, cb] = hexToRgb(col);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha * (0.4 + r() * 0.6)})`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};

const drips = (ctx: CanvasRenderingContext2D, w: number, h: number, count: number, seed: number, alpha: number) => {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const len = h * (0.15 + r() * 0.6);
    const width = 2 + r() * 10;
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(20,18,16,${alpha})`);
    g.addColorStop(1, "rgba(20,18,16,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, width, len);
  }
};

const cracks = (ctx: CanvasRenderingContext2D, w: number, h: number, count: number, seed: number) => {
  const r = rng(seed);
  ctx.strokeStyle = "rgba(10,10,10,0.55)";
  for (let i = 0; i < count; i++) {
    let x = r() * w;
    let y = r() * h;
    let a = r() * Math.PI * 2;
    ctx.lineWidth = 0.8 + r() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 8 + Math.floor(r() * 20);
    for (let s = 0; s < steps; s++) {
      a += (r() - 0.5) * 1.1;
      x += Math.cos(a) * (4 + r() * 10);
      y += Math.sin(a) * (4 + r() * 10);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

/** Concreto manchado, com escorridos e rachaduras. */
export const concreteTexture = (seed = 1, tone: string = C.concrete, repeat: [number, number] = [1, 1]) =>
  cached(`concrete-${seed}-${tone}-${repeat.join("x")}`, () => {
    const S = 512;
    const { canvas, ctx } = makeCanvas(S, S);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, S, S);
    blotches(ctx, S, S, 70, seed, C.concreteStain, "#9aa0a0", 0.25);
    drips(ctx, S, S, 26, seed + 3, 0.35);
    cracks(ctx, S, S, 5, seed + 7);
    // juntas de forma (painéis de concreto)
    ctx.strokeStyle = "rgba(15,15,15,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, S * 0.5);
    ctx.lineTo(S, S * 0.5);
    ctx.stroke();
    pixelNoise(ctx, S, S, 34, seed + 11);
    return toTexture(canvas, repeat);
  });

/** Chapa de aço escovado com rebites, arranhões e ferrugem. */
export const metalTexture = (seed = 1, tone: string = C.metal, repeat: [number, number] = [1, 1], rivets = true) =>
  cached(`metal-${seed}-${tone}-${repeat.join("x")}-${rivets}`, () => {
    const S = 512;
    const { canvas, ctx } = makeCanvas(S, S);
    const r = rng(seed);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) {
      const y = r() * S;
      ctx.strokeStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.03 + r() * 0.05})`;
      ctx.lineWidth = 0.5 + r();
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y + (r() - 0.5) * 4);
      ctx.stroke();
    }
    blotches(ctx, S, S, 30, seed + 5, C.rust, C.concreteStain, 0.28);
    // arranhões
    for (let i = 0; i < 40; i++) {
      const x = r() * S;
      const y = r() * S;
      const a = r() * Math.PI;
      const l = 10 + r() * 60;
      ctx.strokeStyle = `rgba(200,205,205,${0.08 + r() * 0.12})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    // costura das chapas
    ctx.strokeStyle = "rgba(8,8,8,0.7)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, S - 4, S - 4);
    if (rivets) {
      for (let k = 0; k < 8; k++) {
        for (const [x, y] of [
          [14, 14 + k * 69],
          [S - 14, 14 + k * 69],
          [14 + k * 69, 14],
          [14 + k * 69, S - 14],
        ]) {
          const g = ctx.createRadialGradient(x - 2, y - 2, 0, x, y, 6);
          g.addColorStop(0, "rgba(220,225,225,0.7)");
          g.addColorStop(1, "rgba(20,20,20,0.8)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    pixelNoise(ctx, S, S, 22, seed + 2);
    return toTexture(canvas, repeat);
  });

/** Piso de concreto com placas e sujeira acumulada. */
export const floorTexture = (seed = 1, tone: string = C.concreteDark, repeat: [number, number] = [1, 1]) =>
  cached(`floor-${seed}-${tone}-${repeat.join("x")}`, () => {
    const S = 512;
    const { canvas, ctx } = makeCanvas(S, S);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, S, S);
    blotches(ctx, S, S, 90, seed, "#121212", "#6c706e", 0.3);
    ctx.strokeStyle = "rgba(5,5,5,0.6)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * S) / 2);
      ctx.lineTo(S, (i * S) / 2);
      ctx.moveTo((i * S) / 2, 0);
      ctx.lineTo((i * S) / 2, S);
      ctx.stroke();
    }
    cracks(ctx, S, S, 4, seed + 9);
    pixelNoise(ctx, S, S, 30, seed + 4);
    return toTexture(canvas, repeat);
  });

/** Faixas de advertência gastas. */
export const hazardTexture = (repeat: [number, number] = [1, 1]) =>
  cached(`hazard-${repeat.join("x")}`, () => {
    const W = 512;
    const H = 64;
    const { canvas, ctx } = makeCanvas(W, H);
    ctx.fillStyle = C.hazardBlack;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.hazardYellow;
    for (let x = -H; x < W + H; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.lineTo(x + 32, H);
      ctx.lineTo(x + 32 + H, 0);
      ctx.lineTo(x + H, 0);
      ctx.fill();
    }
    blotches(ctx, W, H, 40, 3, "#0a0a0a", "#0a0a0a", 0.5);
    pixelNoise(ctx, W, H, 40, 8);
    return toTexture(canvas, repeat);
  });

/** Placa estampada em metal (ex.: "SCP-096"). */
export const plaqueTexture = (text: string, sub = "") =>
  cached(`plaque-${text}-${sub}`, () => {
    const W = 512;
    const H = 256;
    const { canvas, ctx } = makeCanvas(W, H);
    ctx.fillStyle = "#8a8f8c";
    ctx.fillRect(0, 0, W, H);
    blotches(ctx, W, H, 30, 4, C.rust, "#2b2b2b", 0.35);
    ctx.fillStyle = "#151515";
    ctx.font = "bold 120px 'DejaVu Sans Mono', 'Liberation Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, sub ? H * 0.42 : H / 2);
    if (sub) {
      ctx.font = "bold 34px 'DejaVu Sans', sans-serif";
      ctx.fillText(sub, W / 2, H * 0.8);
    }
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    pixelNoise(ctx, W, H, 40, 5);
    return toTexture(canvas);
  });

/** Pele sem pigmentação, com manchas e veias discretas. */
export const paleSkinTexture = () =>
  cached("skin096", () => {
    const S = 256;
    const { canvas, ctx } = makeCanvas(S, S);
    const r = rng(96);
    ctx.fillStyle = C.skin096;
    ctx.fillRect(0, 0, S, S);
    blotches(ctx, S, S, 50, 96, C.skin096Shadow, "#efece6", 0.35);
    ctx.strokeStyle = "rgba(90,105,125,0.18)";
    for (let i = 0; i < 18; i++) {
      let x = r() * S;
      let y = r() * S;
      ctx.lineWidth = 0.6 + r();
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 10; s++) {
        x += (r() - 0.5) * 14;
        y += 6 + r() * 8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    pixelNoise(ctx, S, S, 18, 97);
    return toTexture(canvas);
  });

/** Tecido de uniforme (trama e sujeira). */
export const fabricTexture = (tone: string, seed = 1) =>
  cached(`fabric-${tone}-${seed}`, () => {
    const S = 256;
    const { canvas, ctx } = makeCanvas(S, S);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 3) {
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, y, S, 1);
    }
    blotches(ctx, S, S, 20, seed, "#0b0b0b", "#5a5f63", 0.18);
    pixelNoise(ctx, S, S, 20, seed + 1);
    return toTexture(canvas);
  });

/** Gradiente vertical para cones de luz volumétrica (alfa). */
export const beamTexture = () =>
  cached("beam", () => {
    const { canvas, ctx } = makeCanvas(8, 256);
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.0)");
    g.addColorStop(0.08, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
    return toTexture(canvas, [1, 1], false);
  });

/** Sprite circular suave (poeira no ar). */
export const dustSprite = () =>
  cached("dust", () => {
    const { canvas, ctx } = makeCanvas(64, 64);
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return toTexture(canvas, [1, 1], false);
  });

/** Telas secundárias: imagem de câmera de corredor vazio ou dados. */
export const auxScreenTexture = (kind: "corridor" | "data" | "static", seed = 1) =>
  cached(`aux-${kind}-${seed}`, () => {
    const W = 256;
    const H = 192;
    const { canvas, ctx } = makeCanvas(W, H);
    const r = rng(seed);
    ctx.fillStyle = "#0b1512";
    ctx.fillRect(0, 0, W, H);
    if (kind === "corridor") {
      const vx = W * (0.4 + r() * 0.2);
      const vy = H * 0.45;
      ctx.strokeStyle = "rgba(150,200,180,0.5)";
      ctx.lineWidth = 2;
      for (const [x, y] of [
        [0, 0],
        [W, 0],
        [0, H],
        [W, H],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(vx, vy);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(150,200,180,0.25)";
      ctx.fillRect(vx - 14, vy - 18, 28, 36);
      for (let i = 1; i < 5; i++) {
        const k = i / 5;
        ctx.strokeStyle = `rgba(150,200,180,${0.15 + k * 0.2})`;
        ctx.strokeRect(vx - (vx * (1 - k)), vy - vy * (1 - k), W * (1 - k), H * (1 - k));
      }
    } else if (kind === "data") {
      ctx.fillStyle = "rgba(140,210,180,0.55)";
      for (let y = 10; y < H - 6; y += 9) {
        const len = 20 + r() * (W - 60);
        ctx.fillRect(10, y, len, 3);
      }
    }
    pixelNoise(ctx, W, H, kind === "static" ? 160 : 40, seed + 3);
    for (let y = 0; y < H; y += 2) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(0, y, W, 1);
    }
    return toTexture(canvas);
  });

/** Ladrilho de granulação de filme (canvas reaproveitado a cada quadro). */
let grainCanvas: HTMLCanvasElement | null = null;
export const grainTile = (): HTMLCanvasElement => {
  if (grainCanvas) return grainCanvas;
  const S = HORROR.fx.grainSize;
  const { canvas, ctx } = makeCanvas(S, S);
  const img = ctx.createImageData(S, S);
  const r = rng(4242);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(r() * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  grainCanvas = canvas;
  return canvas;
};

/** Foto de arquivo com o rosto coberto por fita preta (censura). */
export const censoredPhotoTexture = () =>
  cached("photo-censored", () => {
    const W = 384;
    const H = 512;
    const { canvas, ctx } = makeCanvas(W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#5b5f5c");
    g.addColorStop(1, "#2b2e2d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // figura pálida, alta e magra
    ctx.fillStyle = "#cfcac0";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.2, 34, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(W * 0.5 - 8, H * 0.28, 16, 30);
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 60, H * 0.34);
    ctx.lineTo(W * 0.5 + 60, H * 0.34);
    ctx.lineTo(W * 0.5 + 40, H * 0.62);
    ctx.lineTo(W * 0.5 - 40, H * 0.62);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#cfcac0";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + s * 58, H * 0.35);
      ctx.lineTo(W * 0.5 + s * 82, H * 0.66);
      ctx.lineTo(W * 0.5 + s * 92, H * 0.92);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + s * 24, H * 0.62);
      ctx.lineTo(W * 0.5 + s * 30, H);
      ctx.stroke();
    }
    // fita preta sobre o rosto
    ctx.save();
    ctx.translate(W * 0.5, H * 0.2);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#050505";
    ctx.fillRect(-90, -40, 180, 80);
    ctx.restore();
    pixelNoise(ctx, W, H, 50, 31);
    ctx.strokeStyle = "#e8e4da";
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, W, H);
    return toTexture(canvas);
  });

/** Fotografia comum de um grupo de pessoas (epílogo). */
export const groupPhotoTexture = () =>
  cached("photo-group", () => {
    const W = 512;
    const H = 384;
    const { canvas, ctx } = makeCanvas(W, H);
    const r = rng(77);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#7c8a8e");
    g.addColorStop(1, "#3f4644");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      const x = 70 + i * 95 + (r() - 0.5) * 20;
      const y = 150 + (r() - 0.5) * 20;
      ctx.fillStyle = ["#2e3a44", "#4a3b33", "#3c4a3e", "#55463c", "#2b2f3a"][i];
      ctx.beginPath();
      ctx.moveTo(x - 42, H);
      ctx.lineTo(x - 36, y + 50);
      ctx.lineTo(x + 36, y + 50);
      ctx.lineTo(x + 42, H);
      ctx.fill();
      ctx.fillStyle = ["#b98f75", "#8e6650", "#c49a7c", "#7a5642", "#a87c63"][i];
      ctx.beginPath();
      ctx.ellipse(x, y, 24, 31, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1a17";
      ctx.beginPath();
      ctx.ellipse(x, y - 18, 25, 16, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#151210";
      ctx.fillRect(x - 11, y - 3, 6, 4);
      ctx.fillRect(x + 5, y - 3, 6, 4);
    }
    pixelNoise(ctx, W, H, 40, 78);
    ctx.strokeStyle = "#e8e4da";
    ctx.lineWidth = 16;
    ctx.strokeRect(0, 0, W, H);
    return toTexture(canvas);
  });

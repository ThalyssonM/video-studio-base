import * as THREE from "three";
import { random } from "remotion";
import { CINEMATIC } from "../../config/theme";

/**
 * Texturas procedurais (canvas), criadas uma vez por página e reaproveitadas.
 * Nenhuma contém texto: apenas gradientes, ruído e listras.
 */

const cache = new Map<string, THREE.Texture>();

const make = (
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  setup?: (t: THREE.CanvasTexture) => void,
): THREE.Texture => {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  setup?.(tex);
  cache.set(key, tex);
  return tex;
};

/** Brilho radial suave (halos de luz, olhos, faíscas). */
export const glowTexture = () =>
  make("glow", 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.65)");
    g.addColorStop(0.45, "rgba(255,255,255,0.16)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

/** Nuvem de fumaça: manchas radiais sobrepostas com bordas irregulares. */
export const smokeTexture = () =>
  make("smoke", 256, 256, (ctx) => {
    for (let i = 0; i < 46; i++) {
      const a = random(`sm-a-${i}`) * Math.PI * 2;
      const r = random(`sm-r-${i}`) * 70;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      const s = 30 + random(`sm-s-${i}`) * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, s);
      const o = 0.05 + random(`sm-o-${i}`) * 0.08;
      g.addColorStop(0, `rgba(255,255,255,${o})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
  });

/** Listras de advertência (amarelo/preto) para batentes e comportas. */
export const hazardTexture = () =>
  make(
    "hazard",
    128,
    128,
    (ctx) => {
      ctx.fillStyle = CINEMATIC.colors.hazardDark;
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = CINEMATIC.colors.hazard;
      for (let i = -2; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 64, 0);
        ctx.lineTo(i * 64 + 32, 0);
        ctx.lineTo(i * 64 + 32 + 128, 128);
        ctx.lineTo(i * 64 + 128, 128);
        ctx.closePath();
        ctx.fill();
      }
      // desgaste
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = `rgba(20,18,14,${0.15 + random(`hz-${i}`) * 0.35})`;
        ctx.fillRect(
          random(`hzx-${i}`) * 128,
          random(`hzy-${i}`) * 128,
          1 + random(`hzw-${i}`) * 6,
          1 + random(`hzh-${i}`) * 3,
        );
      }
    },
    (t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    },
  );

/** Gradiente vertical para cones de luz volumétrica (forte no topo). */
export const beamTexture = () =>
  make("beam", 8, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.0)");
    g.addColorStop(0.04, "rgba(255,255,255,0.55)");
    g.addColorStop(0.35, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
  });

/** Superfície metálica gasta (manchas e riscos), em tons de cinza. */
export const grimeTexture = () =>
  make(
    "grime",
    256,
    256,
    (ctx) => {
      ctx.fillStyle = CINEMATIC.colors.texGrime;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 120; i++) {
        const x = random(`gr-x-${i}`) * 256;
        const y = random(`gr-y-${i}`) * 256;
        const s = 6 + random(`gr-s-${i}`) * 40;
        const g = ctx.createRadialGradient(x, y, 0, x, y, s);
        const dark = random(`gr-d-${i}`) < 0.7;
        g.addColorStop(
          0,
          dark ? "rgba(20,20,20,0.35)" : "rgba(200,200,200,0.18)",
        );
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }
      ctx.strokeStyle = "rgba(30,30,30,0.35)";
      for (let i = 0; i < 40; i++) {
        ctx.lineWidth = 0.5 + random(`gr-l-${i}`);
        ctx.beginPath();
        const x = random(`gr-lx-${i}`) * 256;
        const y = random(`gr-ly-${i}`) * 256;
        ctx.moveTo(x, y);
        ctx.lineTo(
          x + (random(`gr-lx2-${i}`) - 0.5) * 80,
          y + random(`gr-ly2-${i}`) * 30,
        );
        ctx.stroke();
      }
    },
    (t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.NoColorSpace;
    },
  );

/** Piso de grade metálica (repetível). */
export const gratingTexture = () =>
  make(
    "grating",
    128,
    128,
    (ctx) => {
      ctx.fillStyle = CINEMATIC.colors.texGratingLight;
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = CINEMATIC.colors.texGratingDark;
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 4; x++) {
          ctx.fillRect(x * 32 + 4, y * 16 + 4, 24, 8);
        }
      }
    },
    (t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    },
  );

/** Ruído de granulação de filme (HTML), devolvido como data URL. */
let grainUrl: string | null = null;
export const grainDataUrl = (): string => {
  if (grainUrl) return grainUrl;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(random(`grain-${i}`) * 255);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  grainUrl = canvas.toDataURL("image/png");
  return grainUrl;
};

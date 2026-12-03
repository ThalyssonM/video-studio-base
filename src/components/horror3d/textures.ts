import * as THREE from "three";
import { seeded } from "./util";

/**
 * Texturas procedurais (canvas) para dar sujeira e detalhe às superfícies
 * low-poly sem depender de arquivos externos. Cacheadas por chave.
 */
const cache = new Map<string, THREE.Texture>();

const make = (
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeat: [number, number],
): THREE.Texture => {
  const k = `${key}:${repeat.join("x")}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(k, tex);
  return tex;
};

const grime = (ctx: CanvasRenderingContext2D, s: number, seed: number, n: number, alpha: number) => {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * s;
    const y = rnd() * s;
    const r = 2 + rnd() * s * 0.08;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = rnd() < 0.5 ? 0 : 255;
    g.addColorStop(0, `rgba(${v},${v},${v},${alpha * rnd()})`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

/** Parede de concreto com painéis e escorridos. */
export const wallTexture = (repeat: [number, number]) =>
  make(
    "wall",
    512,
    (ctx, s) => {
      ctx.fillStyle = "#d4d6da";
      ctx.fillRect(0, 0, s, s);
      grime(ctx, s, 11, 500, 0.12);
      // juntas dos painéis
      ctx.strokeStyle = "rgba(20,20,22,0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, s - 4, s - 4);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.lineTo(s, s * 0.5);
      ctx.stroke();
      // rebites
      ctx.fillStyle = "rgba(30,30,32,0.6)";
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(14 + (i * (s - 28)) / 7, 14, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // escorridos
      const rnd = seeded(5);
      for (let i = 0; i < 14; i++) {
        const x = rnd() * s;
        const h = s * (0.2 + rnd() * 0.5);
        const g = ctx.createLinearGradient(0, s * 0.5, 0, s * 0.5 + h);
        g.addColorStop(0, "rgba(25,20,15,0.25)");
        g.addColorStop(1, "rgba(25,20,15,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, s * 0.5, 2 + rnd() * 5, h);
      }
    },
    repeat,
  );

/** Piso de grade/placas metálicas. */
export const floorTexture = (repeat: [number, number]) =>
  make(
    "floor",
    512,
    (ctx, s) => {
      ctx.fillStyle = "#c4c6ca";
      ctx.fillRect(0, 0, s, s);
      // placas antiderrapantes
      ctx.strokeStyle = "rgba(15,15,16,0.7)";
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, s, s);
      ctx.strokeRect(0, 0, s / 2, s / 2);
      ctx.strokeRect(s / 2, s / 2, s / 2, s / 2);
      ctx.fillStyle = "rgba(200,200,205,0.10)";
      for (let y = 10; y < s; y += 22) {
        for (let x = (y / 22) % 2 ? 10 : 21; x < s; x += 22) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(((x + y) / 22) % 2 ? 0.7 : -0.7);
          ctx.fillRect(-6, -1.5, 12, 3);
          ctx.restore();
        }
      }
      grime(ctx, s, 23, 400, 0.22);
      // arranhões de garras
      const rnd = seeded(77);
      ctx.strokeStyle = "rgba(220,220,225,0.10)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(x + k * 7, y);
          ctx.lineTo(x + k * 7 + 30 * rnd(), y + 60 + 40 * rnd());
          ctx.stroke();
        }
      }
    },
    repeat,
  );

/** Metal escovado e sujo (portas, consoles). */
export const metalTexture = (repeat: [number, number]) =>
  make(
    "metal",
    256,
    (ctx, s) => {
      ctx.fillStyle = "#d8dade";
      ctx.fillRect(0, 0, s, s);
      const rnd = seeded(41);
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = `rgba(${rnd() < 0.5 ? 0 : 255},${rnd() < 0.5 ? 0 : 255},255,${0.03 * rnd()})`;
        ctx.fillRect(0, rnd() * s, s, 1);
      }
      grime(ctx, s, 9, 160, 0.25);
    },
    repeat,
  );

/** Ruído de vídeo para monitores de segurança (varia com o frame). */
export const staticTexture = (frameBucket: number) =>
  make(
    `static-${frameBucket % 6}`,
    128,
    (ctx, s) => {
      const img = ctx.createImageData(s, s);
      const rnd = seeded(1000 + (frameBucket % 6));
      for (let i = 0; i < s * s; i++) {
        const row = Math.floor(i / s);
        const v = rnd() * 255 * (row % 3 === 0 ? 0.6 : 1);
        img.data[i * 4] = v * 0.7;
        img.data[i * 4 + 1] = v;
        img.data[i * 4 + 2] = v * 0.8;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    [1, 1],
  );

/** Mancha radial suave (fumaça, halos de luz). */
export const softSpot = () =>
  make(
    "soft",
    128,
    (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.4, "rgba(255,255,255,0.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    },
    [1, 1],
  );

/** Fumaça com bordas irregulares. */
export const smokeTexture = () =>
  make(
    "smoke",
    256,
    (ctx, s) => {
      const rnd = seeded(303);
      for (let i = 0; i < 60; i++) {
        const a = rnd() * Math.PI * 2;
        const d = rnd() * s * 0.25;
        const x = s / 2 + Math.cos(a) * d;
        const y = s / 2 + Math.sin(a) * d;
        const r = s * (0.08 + rnd() * 0.18);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(255,255,255,0.10)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      }
    },
    [1, 1],
  );

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { HORROR_THEME } from "../../../config/theme";
import { Box, seeded, type V3 } from "./primitives";

const C = HORROR_THEME.colors;

/** Tipos de conteúdo desenhados na tela do celular 3D. */
export type ScreenKind = "home" | "homeGap" | "photo" | "lock";

const roundRect = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

/** Ícone do MalO: quadrado escuro, "lente" clara e pupila vermelha deslocada. */
export const drawMaloIcon = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.fillStyle = C.maloIconBg;
  roundRect(g, x, y, s, s, s * 0.24);
  g.fill();
  g.strokeStyle = C.maloLens;
  g.lineWidth = s * 0.08;
  g.beginPath();
  g.arc(x + s / 2, y + s / 2, s * 0.27, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = C.maloPupil;
  g.beginPath();
  g.arc(x + s * 0.56, y + s * 0.47, s * 0.08, 0, Math.PI * 2);
  g.fill();
};

/** Desenha a tela (canvas 2D) — sem palavras: só ícones, formas e algarismos. */
const drawScreen = (kind: ScreenKind, w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, "#1b2333");
  grd.addColorStop(1, "#07090d");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);

  if (kind === "home" || kind === "homeGap") {
    const cols = 4;
    const size = w * 0.16;
    const gapX = (w - cols * size) / (cols + 1);
    const rnd = seeded(17);
    for (let i = 0; i < 20; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = gapX + col * (size + gapX);
      const y = h * 0.1 + row * (size + gapX * 1.4);
      if (kind === "homeGap" && i === 6) continue; // vaga onde ficava o MalO
      g.fillStyle = C.iconPalette[Math.floor(rnd() * C.iconPalette.length)];
      roundRect(g, x, y, size, size, size * 0.24);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.beginPath();
      g.arc(x + size / 2, y + size / 2, size * 0.18, 0, Math.PI * 2);
      g.fill();
    }
    // dock
    g.fillStyle = "rgba(255,255,255,0.08)";
    roundRect(g, w * 0.05, h * 0.86, w * 0.9, h * 0.1, w * 0.08);
    g.fill();
  } else if (kind === "photo") {
    // "Foto" escura: corredor com porta clara ao fundo.
    const pg = g.createLinearGradient(0, 0, 0, h);
    pg.addColorStop(0, "#0d1118");
    pg.addColorStop(1, "#1a1d22");
    g.fillStyle = pg;
    g.fillRect(0, h * 0.12, w, h * 0.72);
    g.fillStyle = "rgba(190,205,230,0.35)";
    g.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.34);
    g.fillStyle = "rgba(0,0,0,0.7)";
    g.fillRect(w * 0.44, h * 0.42, w * 0.05, h * 0.22);
    g.fillStyle = "rgba(220,212,195,0.6)";
    g.beginPath();
    g.arc(w * 0.62, h * 0.4, w * 0.025, 0, Math.PI * 2);
    g.fill();
  } else if (kind === "lock") {
    g.fillStyle = "rgba(240,243,247,0.9)";
    g.font = `600 ${Math.round(w * 0.2)}px sans-serif`;
    g.textAlign = "center";
    g.fillText("03:33", w / 2, h * 0.24);
    g.fillStyle = "rgba(34,38,47,0.9)";
    roundRect(g, w * 0.06, h * 0.55, w * 0.88, h * 0.12, w * 0.05);
    g.fill();
    drawMaloIcon(g, w * 0.1, h * 0.57, w * 0.14);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * Celular 3D deitado (tela para +y). `lit` 0..1 controla o brilho da tela;
 * com `mirror`, a tela apagada vira um espelho escuro (reflexo real da cena).
 */
export const Phone3D: React.FC<{
  p: V3;
  r?: V3;
  screen?: ScreenKind;
  lit?: number;
  glow?: number;
  mirror?: boolean;
  mirrorTint?: string;
}> = ({ p, r = [0, 0, 0], screen = "home", lit = 1, glow = 1, mirror = false, mirrorTint = "#5a5e66" }) => {
  const body = useMemo(() => new RoundedBoxGeometry(0.076, 0.009, 0.158, 3, 0.008), []);
  const tex = useMemo(() => drawScreen(screen, 256, 532), [screen]);
  const reflector = useMemo(() => {
    if (!mirror) return null;
    const geo = new THREE.PlaneGeometry(0.069, 0.149);
    const ref = new Reflector(geo, {
      textureWidth: 1024,
      textureHeight: 2048,
      color: new THREE.Color(mirrorTint),
      clipBias: 0.002,
    });
    ref.rotation.x = -Math.PI / 2;
    ref.position.y = 0.0048;
    return ref;
  }, [mirror, mirrorTint]);

  return (
    <group position={p} rotation={r}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial color={C.phoneBody} roughness={0.35} metalness={0.5} />
      </mesh>
      {reflector ? <primitive object={reflector} /> : null}
      <mesh position={[0, 0.0052, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[0.069, 0.149]} />
        <meshBasicMaterial
          map={tex}
          transparent
          opacity={lit}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      {/* reflexo especular discreto do vidro */}
      <mesh position={[0, 0.0055, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <planeGeometry args={[0.069, 0.149]} />
        <meshStandardMaterial
          color="#000000"
          roughness={0.08}
          metalness={1}
          transparent
          opacity={mirror ? 0.12 : 0.25}
          depthWrite={false}
        />
      </mesh>
      {lit * glow > 0.01 ? (
        <pointLight
          position={[0, 0.12, 0]}
          color={C.phoneLight}
          intensity={0.55 * lit * glow}
          distance={1.6}
          decay={2}
        />
      ) : null}
    </group>
  );
};

/** Aparelhos que vão para a gaveta. */
export const Tablet: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box s={[0.18, 0.008, 0.25]} m={{ c: "#191b20", rough: 0.4, metal: 0.4 }} />
    <Box p={[0, 0.0045, 0]} s={[0.165, 0.001, 0.232]} m={{ c: C.screenOff, rough: 0.1, metal: 0.6 }} cast={false} />
  </group>
);

export const OldPhone: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box s={[0.068, 0.011, 0.14]} m={{ c: "#2a2d33", rough: 0.5, metal: 0.3 }} />
    <Box p={[0, 0.006, 0]} s={[0.06, 0.001, 0.125]} m={{ c: C.screenOff, rough: 0.1 }} cast={false} />
  </group>
);

export const Watch: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box s={[0.04, 0.012, 0.045]} m={{ c: "#16181c", rough: 0.3, metal: 0.6 }} />
    <Box p={[0, -0.002, 0.06]} s={[0.022, 0.004, 0.08]} m={{ c: "#22252a" }} />
    <Box p={[0, -0.002, -0.06]} s={[0.022, 0.004, 0.08]} m={{ c: "#22252a" }} />
  </group>
);

export const Laptop: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box s={[0.32, 0.018, 0.22]} m={{ c: "#2b2e34", rough: 0.4, metal: 0.5 }} />
  </group>
);

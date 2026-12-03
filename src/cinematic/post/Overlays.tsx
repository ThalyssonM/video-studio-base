import type { CSSProperties } from "react";
import { AbsoluteFill, Img, random, useCurrentFrame } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { grainDataUrl } from "../core/textures";

/**
 * Camadas de acabamento sobre o canvas 3D (sem texto):
 * granulação, vinheta, flashes, fades e o visual de câmera de segurança.
 */

const G = CINEMATIC.grade;
const C = CINEMATIC.colors;

const TILE = 256;
const COLS = Math.ceil(VIDEO.width / TILE) + 1;
const ROWS = Math.ceil(VIDEO.height / TILE) + 1;

/** Ruído em ladrilhos (Img do Remotion, que espera o carregamento), deslocado a cada quadro. */
const GrainLayer: React.FC<{
  opacity: number;
  blend: CSSProperties["mixBlendMode"];
}> = ({ opacity, blend }) => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`gx-${frame}`) * TILE);
  const oy = Math.floor(random(`gy-${frame}`) * TILE);
  const src = grainDataUrl();
  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        opacity,
        mixBlendMode: blend,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: ox - TILE,
          top: oy - TILE,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${TILE}px)`,
        }}
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <Img
            key={i}
            src={src}
            style={{
              width: TILE,
              height: TILE,
              display: "block",
              imageRendering: "pixelated",
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Granulação de filme animada + vinheta. Fica sobre o vídeo inteiro. */
export const FilmLook: React.FC<{ grain?: number }> = ({
  grain = G.grainOpacity,
}) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <GrainLayer opacity={grain} blend="overlay" />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${G.vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Clarão de tela cheia (disparos, impactos). */
export const Flash: React.FC<{ amount: number; color?: string }> = ({
  amount,
  color = C.flashWarm,
}) =>
  amount > 0.003 ? (
    <AbsoluteFill
      style={{
        background: color,
        opacity: Math.min(1, amount),
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  ) : null;

/** Escurecimento (fade para/de preto). */
export const Fade: React.FC<{ amount: number }> = ({ amount }) =>
  amount > 0.003 ? (
    <AbsoluteFill
      style={{
        background: C.black,
        opacity: Math.min(1, amount),
        pointerEvents: "none",
      }}
    />
  ) : null;

/** Visual de câmera de segurança: monocromático esverdeado, linhas, ruído, barra rolante. */
export const CctvLook: React.FC<{
  children: React.ReactNode;
  glitch?: number;
  noise?: number;
}> = ({ children, glitch = 0, noise = 0.18 }) => {
  const frame = useCurrentFrame();
  const g = glitch * (random(`gl-${Math.floor(frame / 2)}`) > 0.6 ? 1 : 0.15);
  const shift = (random(`gs-${frame}`) - 0.5) * 60 * g;
  const roll = ((frame * 7) % 2400) - 300;
  const rec = Math.floor(frame / 18) % 2 === 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.black }}>
      <AbsoluteFill
        style={{
          filter: `grayscale(0.85) sepia(0.35) hue-rotate(55deg) saturate(1.4) contrast(1.25) brightness(${1.05 + g * 0.4})`,
          transform: `translateX(${shift}px) skewX(${g * 4}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: G.cctvTint, mixBlendMode: "overlay" }}
      />
      <GrainLayer opacity={noise + g * 0.3} blend="screen" />
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 2px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 6px)",
          opacity: G.scanlineOpacity * 2.5,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: roll,
          height: 260,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(200,255,220,0.07) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
      {/* marcas de canto e indicador de gravação (sem texto) */}
      {[
        { left: 70, top: 260, b: "borderLeft", c: "borderTop" },
        { right: 190, top: 260, b: "borderRight", c: "borderTop" },
        { left: 70, bottom: 440, b: "borderLeft", c: "borderBottom" },
        { right: 190, bottom: 440, b: "borderRight", c: "borderBottom" },
      ].map((p, i) => {
        const { b, c, ...pos } = p;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 90,
              height: 90,
              ...pos,
              [b]: "5px solid rgba(210,235,220,0.55)",
              [c]: "5px solid rgba(210,235,220,0.55)",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          right: 210,
          top: 290,
          width: 30,
          height: 30,
          borderRadius: 15,
          background: CINEMATIC.colors.emergency,
          opacity: rec ? 0.9 : 0.15,
          boxShadow: `0 0 18px ${CINEMATIC.colors.emergency}`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

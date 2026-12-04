import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Capture, Rect } from "./evidence";
import { TEASER_LAYOUT as L } from "./layout";
import { TEASER_THEME as T } from "./theme";

const C = T.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Progresso 0→1 de uma mola a partir de `at` (frames). */
export const useSpring = (
  at: number,
  config: { damping?: number; mass?: number; stiffness?: number } = T.motion
    .smooth,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};

/* ------------------------------------------------------------------ */
/* Captura de documento com câmera e marca-texto                       */
/* ------------------------------------------------------------------ */

export type CameraKey = {
  /** Frame (relativo ao plano). */
  at: number;
  /** Centro do enquadramento, em px CSS da página capturada. */
  focusY: number;
  focusX?: number;
  zoom: number;
};

export type MarkerSpec = { rects: readonly Rect[]; at: number };

type DocumentCaptureProps = {
  capture: Capture;
  width: number;
  height: number;
  camera: CameraKey[];
  markers?: MarkerSpec[];
  /** Ajustes de imagem (fundo desfocado, por exemplo). */
  imageFilter?: string;
};

/**
 * Exibe uma captura de tela real, enquadrada por uma "câmera" que se move
 * entre pontos-chave, com marca-texto desenhado sobre trechos medidos.
 */
export const DocumentCapture: React.FC<DocumentCaptureProps> = ({
  capture,
  width,
  height,
  camera,
  markers = [],
  imageFilter,
}) => {
  const frame = useCurrentFrame();
  const k = capture.scale;
  const base = width / capture.imgWidth;
  const frames = camera.map((c) => c.at);
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const pick = (get: (c: CameraKey) => number) =>
    camera.length === 1
      ? get(camera[0])
      : interpolate(frame, frames, camera.map(get), ease);

  const zoom = pick((c) => c.zoom);
  const focusY = pick((c) => c.focusY);
  const focusX = pick((c) => c.focusX ?? capture.imgWidth / k / 2);
  const s = base * zoom;
  const imgW = capture.imgWidth * s;
  const imgH = capture.imgHeight * s;
  const tx = Math.min(0, Math.max(width - imgW, width / 2 - focusX * k * s));
  const ty = Math.min(0, Math.max(height - imgH, height / 2 - focusY * k * s));

  return (
    <div
      style={{ position: "relative", width, height, overflow: "hidden" }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: capture.imgWidth,
          height: capture.imgHeight,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        }}
      >
        <Img
          src={staticFile(capture.src)}
          style={{
            width: capture.imgWidth,
            height: capture.imgHeight,
            filter: imageFilter,
          }}
        />
        {markers.map((m, i) => (
          <MarkerStroke key={i} rects={m.rects} at={m.at} scale={k} />
        ))}
      </div>
    </div>
  );
};

/** Marca-texto que se desenha linha a linha sobre os retângulos. */
const MarkerStroke: React.FC<{
  rects: readonly Rect[];
  at: number;
  scale: number;
}> = ({ rects, at, scale }) => {
  const frame = useCurrentFrame();
  const total = rects.reduce((sum, r) => sum + r[2], 0);
  const drawn =
    interpolate(
      frame,
      [at, at + T.motion.markerFrames * rects.length],
      [0, 1],
      { ...clamp, easing: Easing.out(Easing.quad) },
    ) * total;
  let before = 0;
  const pad = 2;
  return (
    <>
      {rects.map(([x, y, w, h], i) => {
        const visible = Math.max(0, Math.min(w, drawn - before));
        before += w;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (x - pad) * scale,
              top: (y - pad / 2) * scale,
              width: (visible + (visible > 0 ? pad * 2 : 0)) * scale,
              height: (h + pad) * scale,
              background: C.marker,
              mixBlendMode: "multiply",
              borderRadius: 2 * scale,
            }}
          />
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Tipografia                                                          */
/* ------------------------------------------------------------------ */

/** Palavra/linha que "bate" na tela: escala de 1,35 → 1 com mola. */
export const PunchText: React.FC<{
  at: number;
  children: React.ReactNode;
  size: number;
  color?: string;
  marker?: boolean;
  style?: React.CSSProperties;
}> = ({ at, children, size, color = C.text, marker = false, style }) => {
  const frame = useCurrentFrame();
  const p = useSpring(at, T.motion.punch);
  const visible = frame >= at;
  const scale = interpolate(p, [0, 1], [T.motion.punchFromScale, 1]);
  const markerWidth = interpolate(
    frame,
    [at + 4, at + 4 + T.motion.markerFrames],
    [0, 100],
    { ...clamp, easing: Easing.out(Easing.cubic) },
  );
  return (
    <div
      style={{
        display: "inline-block",
        position: "relative",
        opacity: visible ? Math.min(1, p * 1.6) : 0,
        transform: `scale(${scale})`,
        transformOrigin: "left center",
        fontFamily: T.fonts.display,
        fontSize: size,
        lineHeight: 0.98,
        letterSpacing: T.letterSpacing.display,
        textTransform: "uppercase",
        color: marker ? C.markerInk : color,
        textShadow: marker ? undefined : T.shadows.text,
        ...style,
      }}
    >
      {marker ? (
        <span
          style={{
            position: "absolute",
            left: -size * 0.06,
            top: "8%",
            bottom: "2%",
            width: `calc(${markerWidth}% + ${size * 0.12}px)`,
            background: C.marker,
            zIndex: 0,
          }}
        />
      ) : null}
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </div>
  );
};

/** Rótulo monoespaçado acima da manchete (ex.: "O QUE ACONTECEU"). */
export const Kicker: React.FC<{
  at: number;
  children: React.ReactNode;
  color?: string;
}> = ({ at, children, color = C.marker }) => {
  const p = useSpring(at);
  return (
    <div
      style={{
        position: "absolute",
        top: L.kicker.top,
        left: L.left,
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [-30, 0])}px)`,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: T.fontSizes.kicker,
        letterSpacing: T.letterSpacing.mono,
        color,
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          background: color,
          borderRadius: T.radii.pill,
        }}
      />
      {children}
    </div>
  );
};

/** Crédito da fonte (rodapé do quadro, dentro da zona segura). */
export const SourceLine: React.FC<{ text: string; at?: number }> = ({
  text,
  at = 0,
}) => {
  const p = useSpring(at);
  return (
    <div
      style={{
        position: "absolute",
        top: L.source.top,
        left: L.left,
        width: L.contentWidth,
        opacity: p * 0.9,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.medium,
        fontSize: T.fontSizes.source,
        lineHeight: 1.35,
        letterSpacing: "0.02em",
        color: C.textMuted,
        borderTop: `2px solid ${C.hairline}`,
        paddingTop: 14,
      }}
    >
      {text}
    </div>
  );
};

/** Tradução/explicação sobre a evidência, com barra de destaque. */
export const Callout: React.FC<{
  at: number;
  children: React.ReactNode;
  top: number;
  accent?: string;
}> = ({ at, children, top, accent = C.marker }) => {
  const p = useSpring(at, T.motion.punch);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: L.left,
        maxWidth: L.contentWidth,
        opacity: Math.min(1, p * 1.5),
        transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
        display: "flex",
        background: C.ink,
        boxShadow: T.shadows.card,
        borderRadius: T.radii.sm,
        overflow: "hidden",
      }}
    >
      <div style={{ width: 10, background: accent }} />
      <div
        style={{
          padding: "18px 26px",
          fontFamily: T.fonts.ui,
          fontWeight: T.fontWeights.bold,
          fontSize: T.fontSizes.callout,
          lineHeight: 1.2,
          color: C.text,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Etiqueta inclinada tipo carimbo ("NÃO OFICIAL", "REMOVIDO"). */
export const Stamp: React.FC<{
  at: number;
  children: React.ReactNode;
  rotate?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ at, children, rotate = -6, size = T.fontSizes.chip, style }) => {
  const frame = useCurrentFrame();
  const p = useSpring(at, T.motion.punch);
  return (
    <div
      style={{
        display: "inline-block",
        opacity: frame >= at ? Math.min(1, p * 2) : 0,
        transform: `rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
        border: `5px solid ${C.alert}`,
        color: C.alert,
        background: C.alertSoft,
        padding: "8px 20px",
        borderRadius: T.radii.sm,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: size,
        letterSpacing: T.letterSpacing.mono,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Pílula informativa (dados de apoio). */
export const Chip: React.FC<{ at: number; children: React.ReactNode }> = ({
  at,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = useSpring(at, T.motion.punch);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        opacity: frame >= at ? Math.min(1, p * 1.6) : 0,
        transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
        padding: "14px 26px",
        borderRadius: T.radii.pill,
        border: `2px solid ${C.hairline}`,
        background: C.inkRaised,
        fontFamily: T.fonts.ui,
        fontWeight: T.fontWeights.bold,
        fontSize: T.fontSizes.chip,
        color: C.text,
      }}
    >
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: T.radii.pill,
          background: C.alert,
        }}
      />
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Camadas globais                                                     */
/* ------------------------------------------------------------------ */

/** Marca do canal + segmentos de progresso por plano. */
export const TopBar: React.FC<{
  segments: { from: number; to: number }[];
}> = ({ segments }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: L.topBar.top,
        left: L.left,
        width: L.contentWidth,
        height: L.topBar.height,
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      <div
        style={{
          fontFamily: T.fonts.display,
          fontSize: T.fontSizes.brand + 8,
          color: C.markerInk,
          background: C.marker,
          padding: "2px 14px",
          borderRadius: T.radii.sm,
          letterSpacing: "0.04em",
        }}
      >
        LPV
      </div>
      <div
        style={{
          fontFamily: T.fonts.mono,
          fontWeight: T.fontWeights.bold,
          fontSize: T.fontSizes.brand - 6,
          letterSpacing: T.letterSpacing.mono,
          color: C.textMuted,
          whiteSpace: "nowrap",
        }}
      >
        TESTE VISUAL
      </div>
      <div style={{ flex: 1, display: "flex", gap: 8 }}>
        {segments.map((seg, i) => {
          const fill = interpolate(frame, [seg.from, seg.to], [0, 100], clamp);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 6,
                borderRadius: T.radii.pill,
                background: C.frame,
                overflow: "hidden",
              }}
            >
              <div
                style={{ width: `${fill}%`, height: "100%", background: C.text }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Grão de filme animado + vinheta. */
export const FilmFinish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${C.vignette} 100%)`,
        }}
      />
      <svg
        width={L.width}
        height={L.height}
        style={{ position: "absolute", opacity: T.motion.grainOpacity }}
      >
        <filter id="lpv-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={frame % 12}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#lpv-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Flash branco curto nos cortes (dá "batida" à edição). */
export const CutFlash: React.FC<{ durationFrames?: number }> = ({
  durationFrames = 5,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, durationFrames], [0.55, 0], clamp);
  return <AbsoluteFill style={{ background: C.text, opacity: o }} />;
};

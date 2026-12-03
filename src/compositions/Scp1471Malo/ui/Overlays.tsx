import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HORROR_THEME } from "../../../config/theme";
import { HORROR_LAYOUT } from "../../../config/layout";
import { VIDEO } from "../../../config/video";
import { MaloIcon } from "./Phone";

const T = HORROR_THEME;

/** Granulação de filme animada (ruído SVG com semente por quadro, meia resolução). */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = T.grain.opacity }) => {
  const frame = useCurrentFrame();
  const w = VIDEO.width / 2;
  const h = VIDEO.height / 2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg
        width={w}
        height={h}
        style={{ width: VIDEO.width, height: VIDEO.height }}
        viewBox={`0 0 ${w} ${h}`}
      >
        <filter id={`grain-${frame % 12}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency={T.grain.baseFrequency}
            numOctaves={2}
            seed={frame % 12}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={w} height={h} filter={`url(#grain-${frame % 12})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Vinheta escura nas bordas. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = T.vignette.strength }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) ${
        T.vignette.inner * 100
      }%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/**
 * Moldura de "foto recebida pelo MalO": ícone do app e carimbo de data/hora
 * (apenas algarismos), indicador de página. Nenhuma frase escrita.
 */
export const PhotoChrome: React.FC<{
  stamp: string;
  page?: number;
  pages?: number;
  opacity?: number;
}> = ({ stamp, page, pages, opacity = 1 }) => {
  const L = HORROR_LAYOUT.photoChrome;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <div
        style={{
          position: "absolute",
          top: L.top,
          left: L.left,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: 0.85,
        }}
      >
        <MaloIcon size={L.iconSize} />
        <span
          style={{
            fontFamily: T.fonts.mono,
            fontSize: T.fontSizes.photoStamp,
            color: T.colors.uiText,
            letterSpacing: 2,
            textShadow: "0 2px 6px rgba(0,0,0,0.8)",
          }}
        >
          {stamp}
        </span>
      </div>
      {pages ? (
        <div
          style={{
            position: "absolute",
            bottom: L.bottom,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 14,
          }}
        >
          {Array.from({ length: pages }, (_, i) => (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                background: i === page ? T.colors.uiText : T.colors.uiBar,
              }}
            />
          ))}
        </div>
      ) : null}
      {/* leve moldura de visor */}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.05)" }} />
    </AbsoluteFill>
  );
};

/** Clarão discreto de obturador (sem picos: opacidade baixa). */
export const ShutterFlash: React.FC<{ at: number; frame: number }> = ({ at, frame }) => {
  const d = frame - at;
  if (d < 0 || d > 8) return null;
  return <AbsoluteFill style={{ background: "#dfe7f5", opacity: 0.12 * (1 - d / 8) }} />;
};

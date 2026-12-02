import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR } from "../../config/horrorTheme";
import { rng } from "../lib/anim";
import { grainTile } from "../lib/textures";

const FX = HORROR.fx;

/**
 * Lente da tomada: gradação de cor e motion blur direcional (filtro SVG)
 * aplicados ao canvas 3D. `id` deve ser único por tomada.
 */
export const Lens: React.FC<{
  id: string;
  blurX?: number;
  blurY?: number;
  contrast?: number;
  saturate?: number;
  brightness?: number;
  children: React.ReactNode;
}> = ({ id, blurX = 0, blurY = 0, contrast = FX.gradeContrast, saturate = FX.gradeSaturate, brightness = FX.gradeBrightness, children }) => {
  // Chromium apaga o quadro quando um eixo do desfoque é 0 e o outro < 1px:
  // só aplica a partir de 1px e mantém um mínimo no outro eixo.
  const blur = Math.max(blurX, blurY) >= 1;
  const bx = Math.max(blurX, 0.35);
  const by = Math.max(blurY, 0.35);
  const filter = `${blur ? `url(#${id}) ` : ""}contrast(${contrast}) saturate(${saturate}) brightness(${brightness})`;
  return (
    <>
      {blur ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} edgeMode="duplicate" />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{ filter }}>{children}</AbsoluteFill>
    </>
  );
};

/** Camadas finais sobre a imagem: flash, escurecimento e tinta vermelha. */
export const Overlay: React.FC<{ flash?: number; fade?: number; red?: number; flashColor?: string }> = ({
  flash = 0,
  fade = 0,
  red = 0,
  flashColor = "#ffffff",
}) => (
  <>
    {red > 0 ? (
      <AbsoluteFill style={{ background: HORROR.colors.emergency, opacity: red * 0.18, mixBlendMode: "multiply" }} />
    ) : null}
    {flash > 0 ? <AbsoluteFill style={{ background: flashColor, opacity: flash }} /> : null}
    {fade > 0 ? <AbsoluteFill style={{ background: "#000", opacity: fade }} /> : null}
  </>
);

/** Granulação de filme e vinheta, aplicadas ao vídeo inteiro. */
export const FilmFinish: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const tile = useMemo(() => grainTile(), []);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const r = rng(frame * 7919 + 13);
    const pattern = ctx.createPattern(tile, "repeat");
    if (!pattern) return;
    pattern.setTransform(new DOMMatrix().translate(Math.floor(r() * FX.grainSize), Math.floor(r() * FX.grainSize)));
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }, [frame, tile]);
  return (
    <>
      <canvas
        ref={ref}
        width={Math.round(width / 1.5)}
        height={Math.round(height / 1.5)}
        style={{ position: "absolute", inset: 0, width, height, opacity: FX.grainOpacity, mixBlendMode: "overlay" }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${FX.vignette}) 100%)`,
        }}
      />
    </>
  );
};

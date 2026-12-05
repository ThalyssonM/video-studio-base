import { AbsoluteFill, Img, Sequence } from "remotion";
import { THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { resolveAsset } from "../../lib/assets";

type Props = {
  shots: { src: string; from: number; duration: number }[];
};

/** Fator de redução da imagem desfocada (barato de renderizar e mais suave). */
const DOWNSCALE = 4;

/**
 * Fundo da cena: a captura atual ampliada e muito desfocada, sob um véu escuro.
 * Mantém a identidade escura do LPV e dá cor e movimento ao quadro inteiro.
 */
export const LpvBackdrop: React.FC<Props> = ({ shots }) => {
  const w = VIDEO.width / DOWNSCALE;
  const h = VIDEO.height / DOWNSCALE;
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      {shots.map((shot, i) => (
        <Sequence
          key={`${shot.src}-${i}`}
          from={shot.from}
          durationInFrames={shot.duration}
          layout="none"
        >
          <Img
            src={resolveAsset(shot.src)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: w,
              height: h,
              objectFit: "cover",
              transformOrigin: "0 0",
              transform: `scale(${DOWNSCALE * 1.1})`,
              filter: `blur(${THEME.motion.backdropBlur / DOWNSCALE}px) saturate(1.2)`,
              opacity: 0.55,
            }}
          />
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: THEME.colors.scrim }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 40%, transparent 30%, ${THEME.colors.background} 85%)`,
        }}
      />
    </AbsoluteFill>
  );
};

import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CameraMove } from "../../types/script";

type Props = {
  move: CameraMove;
  /** Intensidade do movimento. 0.08 = 8% de zoom/deslocamento. */
  intensity?: number;
  /** Área enquadrada (padrão: o quadro inteiro). Use para mídia em janela. */
  width?: number;
  height?: number;
  children: React.ReactNode;
};

/**
 * Movimento de câmera sutil (efeito Ken Burns) ao longo da duração
 * da Sequence em que está inserido. Para pan, o conteúdo é ampliado
 * levemente para que as bordas nunca apareçam.
 */
export const CameraMotion: React.FC<Props> = ({
  move,
  intensity = 0.08,
  width: areaWidth,
  height: areaHeight,
  children,
}) => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const { durationInFrames } = config;
  const width = areaWidth ?? config.width;
  const height = areaHeight ?? config.height;

  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.ease),
    },
  );

  let scale = 1;
  let x = 0;
  let y = 0;
  const panScale = 1 + intensity;
  const panX = (width * intensity) / 2;
  const panY = (height * intensity) / 2;

  switch (move) {
    case "zoom-in":
      scale = 1 + intensity * progress;
      break;
    case "zoom-out":
      scale = 1 + intensity * (1 - progress);
      break;
    case "pan-left":
      scale = panScale;
      x = interpolate(progress, [0, 1], [panX, -panX]);
      break;
    case "pan-right":
      scale = panScale;
      x = interpolate(progress, [0, 1], [-panX, panX]);
      break;
    case "pan-up":
      scale = panScale;
      y = interpolate(progress, [0, 1], [panY, -panY]);
      break;
    case "pan-down":
      scale = panScale;
      y = interpolate(progress, [0, 1], [-panY, panY]);
      break;
    case "none":
      break;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

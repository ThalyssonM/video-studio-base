import { useCurrentFrame, useVideoConfig } from "remotion";
import { TUTORIAL_LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import {
  rectAt,
  stageTransform,
  type CameraKey,
  type Size,
  type StageTransform,
} from "./stageCamera";

type Props = {
  /** Tamanho original da gravação (px da captura). */
  recording: Size;
  camera: CameraKey[];
  /** Conteúdo da gravação, desenhado no tamanho original. */
  children: React.ReactNode;
  /** Sobreposições (destaques, chamadas) em coordenadas do palco. */
  overlay?: (tr: StageTransform) => React.ReactNode;
};

/**
 * Palco da tela (docs/DIRECAO_TUTORIAIS.md): a gravação reenquadrada pela
 * câmera, recortada no palco, com as sobreposições acompanhando o zoom.
 */
export const ScreenStage: React.FC<Props> = ({
  recording,
  camera,
  children,
  overlay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { stage } = TUTORIAL_LAYOUT;
  const tr = stageTransform(rectAt(camera, frame / fps), recording, {
    width: stage.width,
    height: stage.height,
  });

  return (
    <div
      style={{
        position: "absolute",
        top: stage.top,
        left: stage.left,
        width: stage.width,
        height: stage.height,
        borderRadius: stage.radius,
        overflow: "hidden",
        backgroundColor: THEME.colors.backgroundRaised,
        boxShadow: `${THEME.shadows.window}, inset 0 0 0 2px ${THEME.colors.stageBorder}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: recording.width,
          height: recording.height,
          transformOrigin: "0 0",
          transform: `translate(${tr.tx}px, ${tr.ty}px) scale(${tr.scale})`,
        }}
      >
        {children}
      </div>
      {overlay ? overlay(tr) : null}
      {/* Contorno por cima de tudo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: stage.radius,
          boxShadow: `inset 0 0 0 2px ${THEME.colors.stageBorder}`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

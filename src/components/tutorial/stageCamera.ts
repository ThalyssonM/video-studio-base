import { Easing, interpolate } from "remotion";
import { THEME } from "../../config/theme";

/**
 * Enquadramento da gravação de tela dentro do palco (docs/DIRECAO_TUTORIAIS.md).
 * Retângulos em coordenadas NORMALIZADAS da gravação (0..1), para continuarem
 * corretos se a resolução da captura mudar.
 */
export type NormRect = { x: number; y: number; w: number; h: number };

/** A partir de `at` (s), a câmera se move até `rect`. */
export type CameraKey = { at: number; rect: NormRect };

export type Size = { width: number; height: number };

export type StageTransform = {
  /** Escala da gravação no palco (1 = pixel da captura = pixel do quadro). */
  scale: number;
  tx: number;
  ty: number;
};

export const FULL_RECT: NormRect = { x: 0, y: 0, w: 1, h: 1 };

const lerpRect = (a: NormRect, b: NormRect, p: number): NormRect => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
  w: a.w + (b.w - a.w) * p,
  h: a.h + (b.h - a.h) * p,
});

/** Retângulo enquadrado no instante `t`, com transição suave entre as chaves. */
export const rectAt = (keys: CameraKey[], t: number): NormRect => {
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  if (sorted.length === 0) return FULL_RECT;
  const move = THEME.motion.cameraMoveSeconds;
  let rect = sorted[0].rect;
  for (let i = 1; i < sorted.length; i++) {
    const k = sorted[i];
    if (t < k.at) break;
    const p = interpolate(t, [k.at, k.at + move], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    rect = lerpRect(rect, k.rect, p);
  }
  return rect;
};

/**
 * Converte o retângulo enquadrado em escala + deslocamento no palco.
 * O retângulo inteiro cabe no palco ("contain"); quando a gravação ampliada é
 * maior que o palco, o deslocamento é limitado para nunca mostrar além das bordas.
 */
export const stageTransform = (
  rect: NormRect,
  recording: Size,
  stage: Size,
): StageTransform => {
  const rw = rect.w * recording.width;
  const rh = rect.h * recording.height;
  const scale = Math.min(stage.width / rw, stage.height / rh);
  const fit = (
    center: number,
    recordingSize: number,
    stageSize: number,
  ): number => {
    const scaled = recordingSize * scale;
    if (scaled <= stageSize) return (stageSize - scaled) / 2;
    const t = stageSize / 2 - center * scale;
    return Math.min(0, Math.max(stageSize - scaled, t));
  };
  return {
    scale,
    tx: fit(
      (rect.x + rect.w / 2) * recording.width,
      recording.width,
      stage.width,
    ),
    ty: fit(
      (rect.y + rect.h / 2) * recording.height,
      recording.height,
      stage.height,
    ),
  };
};

/** Retângulo em pixels da GRAVAÇÃO → pixels do PALCO. */
export const toStageRect = (
  r: { x: number; y: number; width: number; height: number },
  tr: StageTransform,
) => ({
  left: tr.tx + r.x * tr.scale,
  top: tr.ty + r.y * tr.scale,
  width: r.width * tr.scale,
  height: r.height * tr.scale,
});

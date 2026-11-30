import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import { framesToMs, msToFrames } from "../../lib/time";
import type { Caption } from "../../types/script";

type Props = {
  captions: Caption[];
};

/**
 * Legendas sincronizadas com o tempo global do vídeo.
 * Deve ficar fora de <Sequence> (no nível da composição), pois
 * os tempos de cada legenda são absolutos.
 */
export const CaptionTrack: React.FC<Props> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = framesToMs(frame, fps);

  const active = captions.find((c) => nowMs >= c.startMs && nowMs < c.endMs);
  if (!active) {
    return null;
  }

  const pop = spring({
    frame: frame - msToFrames(active.startMs, fps),
    fps,
    config: { damping: 12, mass: 0.5 },
    durationInFrames: 8,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingLeft: SAFE_ZONE.left,
        paddingRight: SAFE_ZONE.right,
        // Logo acima da zona ocupada pelo título/descrição dos apps.
        paddingBottom: SAFE_ZONE.bottom + 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${0.85 + 0.15 * pop})`,
          maxWidth: "100%",
          textAlign: "center",
          color: THEME.colors.text,
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.caption,
          fontWeight: 800,
          lineHeight: 1.15,
          padding: "16px 28px",
          borderRadius: 20,
          backgroundColor: "rgba(0, 0, 0, 0.55)",
          WebkitTextStroke: "2px rgba(0,0,0,0.6)",
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};

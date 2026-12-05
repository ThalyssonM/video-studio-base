import { useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../../config/brand";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";

type Props = {
  label: string;
  /** Início da cena e duração do vídeo, em segundos (barra de progresso). */
  sceneStart: number;
  videoSeconds: number;
};

/** Selo de categoria com a marca do canal e o progresso do vídeo na base. */
export const LpvBadge: React.FC<Props> = ({
  label,
  sceneStart,
  videoSeconds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = useSpringIn(0, THEME.motion.springPop);
  const progress = Math.min(1, (sceneStart + frame / fps) / videoSeconds);
  const { badge } = LAYOUT.lpv;

  return (
    <div
      style={{
        position: "absolute",
        top: badge.top,
        height: badge.height,
        left: LAYOUT.contentCenterX,
        transform: `translateX(-50%) scale(${0.9 + 0.1 * pop})`,
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.sm,
        padding: `0 ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.sm,
        backgroundColor: THEME.colors.backgroundRaised,
        border: `2px solid ${THEME.colors.orangeSoft}`,
        boxShadow: THEME.shadows.soft,
        overflow: "hidden",
        fontFamily: THEME.fonts.heading,
        fontSize: THEME.fontSizes.lpvTag * 1.35,
        fontWeight: THEME.fontWeights.heavy,
        letterSpacing: 2,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          color: THEME.colors.tagText,
          backgroundColor: THEME.colors.orange,
          borderRadius: THEME.radii.sm / 2,
          padding: `2px ${THEME.spacing.xs}px`,
        }}
      >
        {BRAND.channel}
      </span>
      <span style={{ color: THEME.colors.text }}>{label}</span>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 4,
          width: `${progress * 100}%`,
          backgroundColor: THEME.colors.orange,
        }}
      />
    </div>
  );
};

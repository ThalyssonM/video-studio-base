import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { oscillate } from "../../lib/motion";

type Props = {
  /** Deslocamento para o frame global (movimento contínuo entre cenas). */
  frameOffset?: number;
  count?: number;
};

/** Elementos flutuantes discretos na faixa entre a janela e o apresentador. */
export const FloatingParticles: React.FC<Props> = ({
  frameOffset = 0,
  count = 9,
}) => {
  const frame = useCurrentFrame() + frameOffset;
  const { fps } = useVideoConfig();
  const { top, bottom } = LAYOUT.floating;

  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const x = 80 + random(`px-${i}`) * (VIDEO.width - 160);
        const y = top + random(`py-${i}`) * (bottom - top);
        const size = 6 + random(`ps-${i}`) * 12;
        const phase = random(`pp-${i}`) * Math.PI * 2;
        const dy =
          oscillate(frame, fps, 2.5 + random(`pt-${i}`) * 2, phase) * 14;
        const ring = i % 3 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y + dy,
              width: size,
              height: size,
              borderRadius: THEME.radii.pill,
              backgroundColor: ring ? "transparent" : THEME.colors.orange,
              border: ring ? `2px solid ${THEME.colors.textSpoken}` : undefined,
              opacity:
                0.25 + 0.35 * (0.5 + 0.5 * oscillate(frame, fps, 3.7, phase)),
            }}
          />
        );
      })}
    </>
  );
};

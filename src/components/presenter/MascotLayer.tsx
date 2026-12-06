import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import type { PresenterTrack } from "../../types/script";
import {
  buildChoreography,
  evaluateRig,
  type Placement,
} from "./mascot/choreography";
import { MascotRig } from "./mascot/MascotRig";

/**
 * Mascote apresentador contínuo: uma única instância sobre todas as cenas,
 * para que poses, olhar e deslocamentos nunca "pulem" nos cortes.
 * Animado pelos cues da produção e pelo envelope da narração (lip-sync).
 */
export const MascotLayer: React.FC<{ track: PresenterTrack }> = ({ track }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = LAYOUT.mascotStage;
  const place: Placement = useMemo(
    () => ({
      centerX: p.centerX,
      groundY: p.groundY,
      scale: p.scale,
      moveOffset: p.moveOffset,
      targets: p.targets,
    }),
    [p],
  );
  const choreo = useMemo(
    () => buildChoreography(track.cues, fps, place.moveOffset, track.envelope),
    [track, fps, place],
  );
  const state = evaluateRig(choreo, frame, place);
  const glowY = p.groundY - 170;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${state.x}px ${glowY}px, ${THEME.colors.glow} 0%, transparent 300px)`,
        }}
      />
      <svg
        width={VIDEO.width}
        height={VIDEO.height}
        viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <MascotRig
          state={state}
          symbolOffset={p.symbolOffset}
          showCap={track.showCap}
        />
      </svg>
    </AbsoluteFill>
  );
};

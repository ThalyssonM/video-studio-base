import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../../config/brand";
import type { MascotCue, MascotReaction } from "../../types/script";
import {
  buildChoreography,
  evaluateRig,
  type Placement,
} from "./mascot/choreography";
import { MascotRig } from "./mascot/MascotRig";

type Props = {
  /** Altura reservada para o mascote em px. */
  height: number;
  /** Reações em frames locais da cena, em ordem (API legada). */
  reactions?: { reaction: MascotReaction; atFrame: number }[];
  /** Cues completos (pose/expressão/olhar) em frames locais. */
  cues?: (Omit<MascotCue, "at"> & { atFrame: number })[];
  /** Deslocamento para o frame global (movimento contínuo entre cenas). */
  frameOffset?: number;
};

/**
 * Mascote oficial do LPV dentro de uma cena (STYLE_GUIDE.md §5), animado por
 * partes pelo mesmo rig da camada global (src/components/presenter/mascot).
 * Usado pelo template explainer e por cenas LPV sem a camada global.
 */
export const Mascot: React.FC<Props> = ({
  height,
  reactions = [],
  cues = [],
  frameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const width = height * BRAND.mascot.aspect;
  // Folga lateral e superior para braços erguidos e símbolos.
  const pad = height * 0.35;
  const place: Placement = useMemo(() => {
    const cx = width / 2 + pad;
    const ground = height * 0.98 + pad;
    return {
      centerX: cx,
      groundY: ground,
      scale: (height * 0.93) / BRAND.rig.totalHeight,
      moveOffset: 0,
      targets: {
        window: { x: cx - height * 0.15, y: ground - height * 2.2 },
        cards: { x: cx - height * 0.1, y: ground - height * 1.1 },
        left: { x: cx - height, y: ground - height * 1.6 },
        right: { x: cx + height, y: ground - height * 1.6 },
        up: { x: cx, y: ground - height * 3 },
      },
    };
  }, [height, pad, width]);
  const choreo = useMemo(() => {
    const all: MascotCue[] = [
      ...reactions.map((r) => ({
        at: (r.atFrame + frameOffset) / fps,
        reaction: r.reaction,
      })),
      ...cues.map(({ atFrame, ...rest }) => ({
        ...rest,
        at: (atFrame + frameOffset) / fps,
      })),
    ];
    return buildChoreography(all, fps, 0);
  }, [reactions, cues, frameOffset, fps]);
  const state = evaluateRig(choreo, frame + frameOffset, place);
  return (
    <div style={{ position: "relative", width, height }}>
      <svg
        width={width + pad * 2}
        height={height + pad}
        style={{
          position: "absolute",
          left: -pad,
          top: -pad,
          overflow: "visible",
        }}
      >
        <MascotRig
          state={state}
          symbolOffset={{ x: height * 0.18, y: -height * 0.5 }}
        />
      </svg>
    </div>
  );
};

import { useCurrentFrame, useVideoConfig } from "remotion";
import { MASCOT } from "../../config/mascot";
import { TUTORIAL_LAYOUT } from "../../config/layout";
import { poseFromCues, type MascotCue } from "./actions";
import { MascotCanvas } from "./MascotCanvas";

/** Distância dos pés à base do canvas, em px. */
const FOOT_MARGIN = 24;

/**
 * Mascote na vaga principal do layout vertical de tutorial (base do quadro).
 * PRÉVIA: ainda não integrado ao pipeline de produções.
 */
export const MascotSlot: React.FC<{ cues: MascotCue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pose, expression } = poseFromCues(cues, frame / fps);
  const m = TUTORIAL_LAYOUT.mascot;
  // Enquadramento que deixa o personagem com m.height.base px de altura,
  // com os pés FOOT_MARGIN px acima da base do canvas.
  const pxPerL = m.height.base / MASCOT.totalHeight;
  const visibleHeight = m.canvas.height / pxPerL;
  const centerY = (m.canvas.height / 2 - FOOT_MARGIN) / pxPerL;
  return (
    <div
      style={{
        position: "absolute",
        top: m.base.top,
        left: m.base.centerX - m.canvas.width / 2,
        width: m.canvas.width,
        height: m.canvas.height,
      }}
    >
      <MascotCanvas
        width={m.canvas.width}
        height={m.canvas.height}
        pose={pose}
        expression={expression}
        view="front"
        framing={{ centerY, visibleHeight }}
        shadow
      />
    </div>
  );
};

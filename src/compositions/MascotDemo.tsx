import { useMemo } from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { LAYOUT } from "../config/layout";
import { THEME } from "../config/theme";
import { VIDEO } from "../config/video";
import {
  buildChoreography,
  evaluateRig,
  type Placement,
} from "../components/presenter/mascot/choreography";
import { MascotRig } from "../components/presenter/mascot/MascotRig";
import type { MascotCue } from "../types/script";

/**
 * Demonstração curta do rig (para aprovação): o mascote em close (quadro
 * quadrado), andando, olhando e gesticulando em várias direções. Os alvos
 * ficam nas mesmas direções relativas dos vídeos LPV.
 * Renderize com `remotion render MascotDemo out/mascote-demo.mp4`.
 */
const SIZE = 1080;
const DEMO = {
  centerX: SIZE / 2,
  groundY: 1010,
  scale: 3.3,
  moveOffset: 180,
  targets: {
    window: { x: 470, y: 60 },
    cards: { x: 470, y: 380 },
    left: { x: 120, y: 420 },
    right: { x: 960, y: 420 },
    up: { x: 540, y: -300 },
  },
  symbolOffset: {
    x: (LAYOUT.mascotStage.symbolOffset.x * 3.3) / LAYOUT.mascotStage.scale,
    y: (LAYOUT.mascotStage.symbolOffset.y * 3.3) / LAYOUT.mascotStage.scale,
  },
};
const CUES: MascotCue[] = [
  { at: 0, pose: "wave", face: "happy", look: "viewer" },
  { at: 0.55, pose: "point", face: "curious", look: "window" },
  { at: 1.0, pose: "think", face: "thinking", look: "up" },
  { at: 1.45, pose: "point", face: "indignant", look: "left", move: "left" },
  { at: 2.0, pose: "hands-hips", face: "indignant", look: "viewer" },
  { at: 2.4, pose: "point", face: "skeptical", look: "right", move: "right" },
  { at: 2.95, pose: "shrug", face: "skeptical", look: "viewer" },
  { at: 3.3, pose: "gasp", face: "surprised", symbol: "!", move: "center" },
  { at: 3.75, pose: "arms-crossed", face: "skeptical", look: "left" },
  { at: 4.1, pose: "shake-no", face: "worried", look: "viewer" },
  { at: 4.45, pose: "cheer", face: "laugh", look: "up" },
];

const Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const stage = DEMO;
  const place: Placement = useMemo(
    () => ({
      centerX: stage.centerX,
      groundY: stage.groundY,
      scale: stage.scale,
      moveOffset: stage.moveOffset,
      targets: stage.targets,
    }),
    [stage],
  );
  const choreo = useMemo(
    () => buildChoreography(CUES, VIDEO.fps, place.moveOffset),
    [place],
  );
  const state = evaluateRig(choreo, frame, place);
  const glowY = stage.groundY - 250;
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${state.x}px ${glowY}px, ${THEME.colors.glow} 0%, transparent 450px)`,
        }}
      />
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <MascotRig state={state} symbolOffset={stage.symbolOffset} />
      </svg>
    </AbsoluteFill>
  );
};

export const MascotDemo: React.FC = () => (
  <Composition
    id="MascotDemo"
    component={Demo}
    width={SIZE}
    height={SIZE}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 5}
  />
);

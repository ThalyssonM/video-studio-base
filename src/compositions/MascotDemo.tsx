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
 * É a referência em movimento da aparência atual: sem acessório na cabeça.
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
  { at: 0.8, pose: "talk", face: "neutral", look: "viewer" },
  { at: 1.3, pose: "think", face: "thinking", look: "up" },
  { at: 2.1, pose: "point", face: "curious", look: "window" },
  { at: 2.8, pose: "point", face: "indignant", look: "left", move: "left" },
  {
    at: 3.6,
    pose: "hands-hips",
    face: "indignant",
    look: "viewer",
    symbol: "anger",
  },
  { at: 4.3, pose: "talk", face: "curious", look: "up" },
  { at: 5.0, pose: "point", face: "skeptical", look: "right", move: "right" },
  { at: 5.8, pose: "shrug", face: "skeptical", look: "viewer" },
  {
    at: 6.4,
    pose: "gasp",
    face: "surprised",
    look: "viewer",
    move: "center",
    symbol: "!",
  },
  { at: 7.1, pose: "arms-crossed", face: "skeptical", look: "left" },
  { at: 7.7, pose: "shake-no", face: "worried", look: "viewer" },
  { at: 8.3, pose: "finger-up", face: "thinking", look: "up" },
  { at: 9.0, pose: "cheer", face: "laugh", look: "up" },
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

/**
 * Retrato estático do mascote (acenando, olhos `><`), fundo transparente:
 * origem de `public/mascote/lpv-mascote.png` (ícone das janelas e avatar).
 * `npx remotion still MascotAvatar <saida.png> --frame=40 --image-format=png`
 * e recorte as bordas transparentes.
 */
const AVATAR = {
  width: 900,
  height: 900,
  centerX: 450,
  groundY: 830,
  scale: 3.6,
};
const AVATAR_CUES: MascotCue[] = [
  { at: 0, pose: "wave", face: "happy", look: "viewer" },
];

const Avatar: React.FC = () => {
  const frame = useCurrentFrame();
  const place: Placement = useMemo(
    () => ({
      centerX: AVATAR.centerX,
      groundY: AVATAR.groundY,
      scale: AVATAR.scale,
      moveOffset: 0,
      targets: DEMO.targets,
    }),
    [],
  );
  const choreo = useMemo(
    () => buildChoreography(AVATAR_CUES, VIDEO.fps, place.moveOffset),
    [place],
  );
  const state = evaluateRig(choreo, frame, place);
  return (
    <svg
      width={AVATAR.width}
      height={AVATAR.height}
      viewBox={`0 0 ${AVATAR.width} ${AVATAR.height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <MascotRig state={state} />
    </svg>
  );
};

export const MascotDemo: React.FC = () => (
  <>
    <Composition
      id="MascotDemo"
      component={Demo}
      width={SIZE}
      height={SIZE}
      fps={VIDEO.fps}
      durationInFrames={VIDEO.fps * 10}
    />
    <Composition
      id="MascotAvatar"
      component={Avatar}
      width={AVATAR.width}
      height={AVATAR.height}
      fps={VIDEO.fps}
      durationInFrames={VIDEO.fps * 3}
    />
  </>
);

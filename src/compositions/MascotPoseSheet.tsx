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
 * Folha de revisão do rig do mascote: todas as poses e expressões lado a lado,
 * com olhares para cima, para os lados e para a janela. Use com
 * `remotion still MascotPoseSheet <saida.png> --frame=<n>` para conferir
 * cabeça, braços e rosto antes de renderizar uma produção.
 */
const CELLS: (Omit<MascotCue, "at"> & { label: string })[] = [
  { label: "idle", pose: "idle", face: "neutral" },
  { label: "talk", pose: "talk", face: "neutral" },
  { label: "wave", pose: "wave", face: "happy" },
  { label: "point janela", pose: "point", face: "curious", look: "window" },
  { label: "point esq.", pose: "point", face: "indignant", look: "left" },
  { label: "point dir.", pose: "point", face: "skeptical", look: "right" },
  { label: "point público", pose: "point", face: "excited", look: "viewer" },
  { label: "point cartões", pose: "point", face: "happy", look: "cards" },
  { label: "present", pose: "present", face: "excited", look: "window" },
  { label: "count", pose: "count", face: "worried", look: "cards" },
  { label: "finger-up", pose: "finger-up", face: "thinking" },
  { label: "hands-hips", pose: "hands-hips", face: "indignant" },
  { label: "arms-crossed", pose: "arms-crossed", face: "skeptical" },
  { label: "facepalm", pose: "facepalm", face: "worried" },
  { label: "shrug", pose: "shrug", face: "skeptical" },
  { label: "calm-down", pose: "calm-down", face: "skeptical" },
  {
    label: "think (olha p/ cima)",
    pose: "think",
    face: "thinking",
    look: "up",
  },
  { label: "cheer", pose: "cheer", face: "laugh" },
  { label: "gasp", pose: "gasp", face: "surprised", symbol: "!" },
  { label: "stomp", pose: "stomp", face: "indignant", symbol: "anger" },
  { label: "shake-no", pose: "shake-no", face: "skeptical" },
  { label: "nod", pose: "nod", face: "happy" },
  { label: "olha p/ cima", pose: "talk", face: "curious", look: "up" },
  { label: "worried + suor", pose: "idle", face: "worried", symbol: "sweat" },
];

const COLS = 6;
const CELL_W = 360;
const CELL_H = 470;
const SCALE = 1.35;

const Cell: React.FC<{ cue: (typeof CELLS)[number]; index: number }> = ({
  cue,
  index,
}) => {
  const frame = useCurrentFrame();
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const ox = col * CELL_W;
  const oy = row * CELL_H;
  const stage = LAYOUT.mascotStage;
  const k = SCALE / stage.scale;
  // Mesmo enquadramento do vídeo, reduzido para a célula.
  const place: Placement = useMemo(() => {
    const cx = ox + CELL_W / 2;
    const ground = oy + CELL_H - 30;
    const map = (p: { x: number; y: number }) => ({
      x: cx + (p.x - stage.centerX) * k,
      y: ground + (p.y - stage.groundY) * k,
    });
    return {
      centerX: cx,
      groundY: ground,
      scale: SCALE,
      moveOffset: 0,
      targets: {
        window: map(stage.targets.window),
        cards: map(stage.targets.cards),
        left: map(stage.targets.left),
        right: map(stage.targets.right),
        up: map(stage.targets.up),
      },
    };
  }, [ox, oy, k, stage]);
  const { label, ...rest } = cue;
  const choreo = useMemo(
    () => buildChoreography([{ at: 0, ...rest }], VIDEO.fps, 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index],
  );
  const state = evaluateRig(choreo, frame, place);
  return (
    <>
      <text
        x={ox + 12}
        y={oy + 30}
        fill={THEME.colors.textMuted}
        fontFamily={THEME.fonts.body}
        fontSize={22}
        fontWeight={700}
      >
        {label}
      </text>
      <MascotRig
        state={state}
        symbolOffset={{
          x: stage.symbolOffset.x * k,
          y: stage.symbolOffset.y * k,
        }}
      />
    </>
  );
};

const Sheet: React.FC = () => {
  const rows = Math.ceil(CELLS.length / COLS);
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      <svg width={COLS * CELL_W} height={rows * CELL_H}>
        {CELLS.map((cue, i) => (
          <Cell key={cue.label} cue={cue} index={i} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const MascotPoseSheet: React.FC = () => (
  <Composition
    id="MascotPoseSheet"
    component={Sheet}
    width={COLS * CELL_W}
    height={Math.ceil(CELLS.length / COLS) * CELL_H}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 4}
  />
);

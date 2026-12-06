import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LpvBackdrop } from "../components/lpv/LpvBackdrop";
import { LpvBadge } from "../components/lpv/LpvBadge";
import { LpvCards } from "../components/lpv/LpvCards";
import { LpvHeadline } from "../components/lpv/LpvHeadline";
import { MediaWindow } from "../components/lpv/MediaWindow";
import { QuestionCard } from "../components/lpv/QuestionCard";
import { Mascot } from "../components/presenter/Mascot";
import { BRAND } from "../config/brand";
import { LAYOUT } from "../config/layout";
import { THEME } from "../config/theme";
import type { LpvCard, LpvSceneSpec } from "../types/script";

type Props = {
  scene: LpvSceneSpec;
  /** Frame global de início da cena (continuidade do mascote). */
  startFrame?: number;
};

/**
 * Template LPV (STYLE_GUIDE.md e docs/DIRECAO_VISUAL.md): frase curta,
 * selo de categoria, janela com capturas reais, cartões e mascote oficial.
 * Todos os tempos da cena estão no relógio da narração.
 */
export const LpvNewsScene: React.FC<Props> = ({ scene, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sceneStart = scene.startSeconds ?? 0;
  const toLocal = (at: number) => Math.round((at - sceneStart) * fps);
  const cards = scene.cards ?? [];

  const shotStarts = scene.shots.map((s) => Math.max(0, toLocal(s.at)));
  const backdrop = scene.shots.map((shot, i) => ({
    src: shot.src,
    from: shotStarts[i],
    duration: Math.max(
      1,
      (shotStarts[i + 1] ?? durationInFrames) - shotStarts[i],
    ),
  }));

  const question = cards.find(
    (c): c is Extract<LpvCard, { kind: "question" }> => c.kind === "question",
  );
  const questionFrom = question ? toLocal(question.at) : Infinity;
  const windowExit = question
    ? interpolate(frame, [questionFrom - 8, questionFrom], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const mascotHeight = LAYOUT.lpv.mascot.height;
  const mascotWidth = mascotHeight * BRAND.mascot.aspect;
  // Com a camada global (VideoAssembler), o mascote e seu brilho ficam lá.
  const localMascot = !scene.globalMascot;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      <LpvBackdrop shots={backdrop} />
      {localMascot ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% ${LAYOUT.lpv.mascot.bottom - mascotHeight / 2}px, ${THEME.colors.glow} 0%, transparent 28%)`,
          }}
        />
      ) : null}
      <LpvHeadline beats={scene.beats} sceneStart={sceneStart} />
      {scene.badge ? (
        <LpvBadge
          label={scene.badge}
          sceneStart={sceneStart}
          videoSeconds={
            scene.videoSeconds ?? sceneStart + scene.durationInSeconds
          }
        />
      ) : null}
      {windowExit > 0 ? (
        <MediaWindow
          shots={scene.shots}
          cards={cards}
          sceneStart={sceneStart}
          windowTitle={scene.windowTitle ?? BRAND.channel}
          enter={sceneStart === 0}
          exit={windowExit}
        />
      ) : null}
      {frame < questionFrom ? (
        <LpvCards cards={cards} sceneStart={sceneStart} />
      ) : null}
      {question ? (
        <QuestionCard
          card={question}
          from={questionFrom}
          toLocal={toLocal}
        />
      ) : null}
      {localMascot ? (
        <div
          style={{
            position: "absolute",
            top: LAYOUT.lpv.mascot.bottom - mascotHeight,
            left: LAYOUT.frameCenterX - mascotWidth / 2,
          }}
        >
          <Mascot
            height={mascotHeight}
            frameOffset={startFrame}
            cues={(scene.mascot ?? []).map(({ at, ...cue }) => ({
              ...cue,
              atFrame: toLocal(at),
            }))}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

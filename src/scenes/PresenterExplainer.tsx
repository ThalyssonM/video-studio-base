import { AbsoluteFill, useVideoConfig } from "remotion";
import { DemoRenderer } from "../components/demo/DemoRenderer";
import { AppWindow } from "../components/explainer/AppWindow";
import { FloatingParticles } from "../components/explainer/FloatingParticles";
import { KineticHeadline } from "../components/explainer/KineticHeadline";
import { StepBadge } from "../components/explainer/StepBadge";
import { Mascot } from "../components/presenter/Mascot";
import { BRAND } from "../config/brand";
import { LAYOUT } from "../config/layout";
import { THEME } from "../config/theme";
import { secondsToFrames } from "../lib/time";
import type {
  ExplainerSceneSpec,
  MascotReaction,
  RobotExpression,
  RobotGesture,
} from "../types/script";

/** Gesto/expressão do roteiro → reação do mascote oficial (STYLE_GUIDE.md §5). */
const toReaction = (
  gesture?: RobotGesture,
  expression?: RobotExpression,
): MascotReaction => {
  if (gesture === "celebrate") return "cheer";
  if (gesture === "point") return "point";
  if (expression === "surprised") return "surprised";
  if (expression === "thinking") return "nod";
  if (expression === "happy") return "wave";
  return "idle";
};

type Props = {
  scene: ExplainerSceneSpec;
  /** Frame global de início da cena (continuidade de movimentos). */
  startFrame?: number;
};

/**
 * Template principal (docs/DIRECAO_VISUAL.md): frase falada, selo de etapa,
 * janela de demonstração, elementos flutuantes e robô apresentador,
 * nas faixas definidas em src/config/layout.ts.
 */
export const PresenterExplainer: React.FC<Props> = ({
  scene,
  startFrame = 0,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const speechFrames = scene.phraseSeconds
    ? secondsToFrames(scene.phraseSeconds, fps)
    : Math.round(durationInFrames * 0.85);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      {/* Brilho quente atrás do apresentador */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${LAYOUT.presenter.top + 260}px, ${THEME.colors.glow} 0%, transparent 32%)`,
        }}
      />
      {scene.phrase ? (
        <KineticHeadline
          text={scene.phrase}
          speechFrames={speechFrames}
          keywords={scene.keywords}
        />
      ) : null}
      {scene.step ? (
        <StepBadge
          number={scene.step.number}
          label={scene.step.label}
          total={scene.stepTotal ?? scene.step.number}
        />
      ) : null}
      <AppWindow title={scene.windowTitle}>
        <DemoRenderer demo={scene.demo} />
      </AppWindow>
      <FloatingParticles frameOffset={startFrame} />
      <div
        style={{
          position: "absolute",
          top: LAYOUT.lpv.mascot.bottom - LAYOUT.lpv.mascot.height,
          left:
            LAYOUT.frameCenterX -
            (LAYOUT.lpv.mascot.height * BRAND.mascot.aspect) / 2,
        }}
      >
        <Mascot
          height={LAYOUT.lpv.mascot.height}
          frameOffset={startFrame}
          reactions={[
            {
              reaction: toReaction(scene.gesture, scene.expression),
              atFrame: 4,
            },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};

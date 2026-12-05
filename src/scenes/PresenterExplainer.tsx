import { AbsoluteFill, useVideoConfig } from "remotion";
import { DemoRenderer } from "../components/demo/DemoRenderer";
import { AppWindow } from "../components/explainer/AppWindow";
import { FloatingParticles } from "../components/explainer/FloatingParticles";
import { CameraMotion } from "../components/motion/CameraMotion";
import { KineticHeadline } from "../components/explainer/KineticHeadline";
import { StepBadge } from "../components/explainer/StepBadge";
import { Robot } from "../components/presenter/Robot";
import { LAYOUT } from "../config/layout";
import { THEME } from "../config/theme";
import { useSceneDuration } from "../lib/scene";
import { secondsToFrames } from "../lib/time";
import type { ExplainerSceneSpec } from "../types/script";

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
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();
  const speechFrames = scene.phraseSeconds
    ? secondsToFrames(scene.phraseSeconds, fps)
    : Math.round(durationInFrames * 0.85);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      <CameraMotion
        move={scene.camera ?? "none"}
        intensity={THEME.motion.cameraIntensity}
      >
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
            wordStartsMs={scene.phraseWords?.map((w) => w.startMs)}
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
            top: LAYOUT.presenter.top,
            left: LAYOUT.frameCenterX - LAYOUT.presenter.width / 2,
          }}
        >
          <Robot
            width={LAYOUT.presenter.width}
            expression={scene.expression}
            gesture={scene.gesture}
            fromGesture={scene.previousGesture}
            talkingUntilFrame={speechFrames}
            frameOffset={startFrame}
          />
        </div>
      </CameraMotion>
    </AbsoluteFill>
  );
};

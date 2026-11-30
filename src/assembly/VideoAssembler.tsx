import { AbsoluteFill, Audio, Sequence, useVideoConfig } from "remotion";
import { AudioLayer } from "../components/audio/AudioLayer";
import { CaptionTrack } from "../components/captions/CaptionTrack";
import { SafeZoneGuides } from "../components/layout/SafeZoneGuides";
import { SceneFade } from "../components/layout/SceneFade";
import { THEME } from "../config/theme";
import { resolveAsset } from "../lib/assets";
import { SceneRenderer } from "../scenes";
import type { VideoScript } from "../types/script";
import { buildTimeline } from "./timeline";

export type VideoProps = {
  script: VideoScript;
};

/**
 * Monta o vídeo a partir de um roteiro: cenas na linha do tempo,
 * legendas, áudio e (opcionalmente) as guias de zona segura.
 * Não contém estilos de cena — isso fica em src/scenes e src/components.
 */
export const VideoAssembler: React.FC<VideoProps> = ({ script }) => {
  const { fps } = useVideoConfig();
  const timeline = buildTimeline(script, fps);
  const lastIndex = timeline.entries.length - 1;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      {timeline.entries.map((entry, i) => {
        // Sem fade de entrada na primeira cena nem de saída na última,
        // para que o vídeo não comece/termine em tela vazia.
        const fade = Math.min(
          timeline.transitionFrames,
          Math.floor(entry.durationInFrames / 2),
        );
        return (
          <Sequence
            key={entry.scene.id}
            name={`${entry.scene.type}: ${entry.scene.id}`}
            from={entry.from}
            durationInFrames={entry.durationInFrames}
          >
            <SceneFade
              durationInFrames={entry.durationInFrames}
              fadeInFrames={i === 0 ? 0 : fade}
              fadeOutFrames={i === lastIndex ? 0 : fade}
            >
              <SceneRenderer scene={entry.scene} />
            </SceneFade>
            {entry.scene.narration ? (
              <Audio
                name={`Narração: ${entry.scene.id}`}
                src={resolveAsset(entry.scene.narration.src)}
                volume={entry.scene.narration.volume ?? 1}
              />
            ) : null}
          </Sequence>
        );
      })}

      {script.captions?.length ? (
        <CaptionTrack captions={script.captions} />
      ) : null}

      <AudioLayer
        narration={script.narration}
        music={script.music}
        soundEffects={script.soundEffects}
        duckMusic={script.scenes.some((s) => s.narration)}
      />

      {script.showSafeZones ? <SafeZoneGuides /> : null}
    </AbsoluteFill>
  );
};

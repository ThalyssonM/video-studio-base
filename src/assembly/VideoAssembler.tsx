import { AbsoluteFill, Audio, Sequence, useVideoConfig } from "remotion";
import { AudioLayer } from "../components/audio/AudioLayer";
import { CaptionTrack } from "../components/captions/CaptionTrack";
import { SafeZoneGuides } from "../components/layout/SafeZoneGuides";
import { SceneFade } from "../components/layout/SceneFade";
import { MascotLayer } from "../components/presenter/MascotLayer";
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
        // para que o vídeo não comece/termine em tela vazia. Entre duas cenas
        // "explainer" também não há fade: a composição é fixa e só o conteúdo
        // das faixas muda (docs/DIRECAO_VISUAL.md).
        const fade = Math.min(
          timeline.transitionFrames,
          Math.floor(entry.durationInFrames / 2),
        );
        // O mesmo vale para cenas "lpv": a janela e o mascote continuam e
        // os cortes acontecem dentro da janela de mídia.
        const prev = timeline.entries[i - 1]?.scene.type;
        const next = timeline.entries[i + 1]?.scene.type;
        const type = entry.scene.type;
        const fixedLayout = type === "explainer" || type === "lpv";
        const fadeIn = i === 0 || (fixedLayout && prev === type) ? 0 : fade;
        const fadeOut =
          i === lastIndex || (fixedLayout && next === type) ? 0 : fade;
        return (
          <Sequence
            key={entry.scene.id}
            name={`${entry.scene.type}: ${entry.scene.id}`}
            from={entry.from}
            durationInFrames={entry.durationInFrames}
          >
            <SceneFade
              durationInFrames={entry.durationInFrames}
              fadeInFrames={fadeIn}
              fadeOutFrames={fadeOut}
            >
              <SceneRenderer scene={entry.scene} startFrame={entry.from} />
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

      {script.presenter ? <MascotLayer track={script.presenter} /> : null}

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

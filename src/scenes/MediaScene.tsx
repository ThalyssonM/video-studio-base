import { AbsoluteFill } from "remotion";
import { Background } from "../components/layout/Background";
import { SafeArea } from "../components/layout/SafeArea";
import { MediaLayer } from "../components/media/MediaLayer";
import { CameraMotion } from "../components/motion/CameraMotion";
import { Headline } from "../components/text/Headline";
import type { MediaSceneSpec } from "../types/script";

/** Cena com imagem ou vídeo em tela cheia, movimento de câmera e manchete opcional. */
export const MediaScene: React.FC<{ scene: MediaSceneSpec }> = ({ scene }) => {
  return (
    <>
      <Background />
      <CameraMotion move={scene.camera ?? "zoom-in"}>
        <MediaLayer media={scene.media} />
      </CameraMotion>
      {scene.headline ? (
        <>
          {/* Escurece o topo para garantir leitura do texto sobre qualquer mídia. */}
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 45%)",
            }}
          />
          <SafeArea justify="flex-start">
            <Headline text={scene.headline} />
          </SafeArea>
        </>
      ) : null}
    </>
  );
};

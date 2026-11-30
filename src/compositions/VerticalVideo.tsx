import { Composition } from "remotion";
import { calculateVideoMetadata } from "../assembly/calculateMetadata";
import { VideoAssembler, type VideoProps } from "../assembly/VideoAssembler";
import { VIDEO } from "../config/video";

type Props = {
  /** ID exibido no Studio e usado em `npx remotion render <id>`. */
  id: string;
  script: VideoProps["script"];
};

/**
 * Registra uma composição vertical 1080x1920 @ 30fps para um roteiro.
 * Cada novo vídeo = um novo roteiro + uma linha <VerticalVideo /> no Root.
 */
export const VerticalVideo: React.FC<Props> = ({ id, script }) => {
  return (
    <Composition
      id={id}
      component={VideoAssembler}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      // Valor provisório; a duração real é calculada a partir do roteiro.
      durationInFrames={VIDEO.fps}
      defaultProps={{ script }}
      calculateMetadata={calculateVideoMetadata}
    />
  );
};

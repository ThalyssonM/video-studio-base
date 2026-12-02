import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { Scp173Video } from "./Scp173Video";
import { NARRATION_SECONDS } from "./shots";

export const SCP173_ID = "lpv-scp-173-sobrevivente";

/** Registra a composição vertical 1080×1920 com a duração exata da narração. */
export const Scp173Composition: React.FC = () => (
  <Composition
    id={SCP173_ID}
    component={Scp173Video}
    durationInFrames={Math.ceil(NARRATION_SECONDS * VIDEO.fps)}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);

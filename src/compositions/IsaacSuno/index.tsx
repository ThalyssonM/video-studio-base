import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { TOTAL_FRAMES } from "./timing";
import { IsaacSunoVideo } from "./Video";

/**
 * LPV — The Binding of Isaac, a corrida temática de GTA VI e as músicas
 * associadas ao Suno. Terceiro episódio da série, com o kit visual de Gta6Pc
 * e a narração em productions/lpv-isaac-suno.
 */
export const IsaacSuno: React.FC = () => (
  <Composition
    id="LPV-Isaac-Suno"
    component={IsaacSunoVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);

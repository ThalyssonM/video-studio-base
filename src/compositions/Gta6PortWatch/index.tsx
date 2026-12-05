import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { TOTAL_FRAMES } from "./timing";
import { Gta6PortWatchVideo } from "./Video";

/**
 * LPV — GTA VI no PC: a corrida do PortWatch VI. Segundo episódio da série,
 * com as peças visuais de Gta6Pc e a narração em productions/lpv-gta6-portwatch.
 */
export const Gta6PortWatch: React.FC = () => (
  <Composition
    id="LPV-GTA6-PortWatch"
    component={Gta6PortWatchVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);

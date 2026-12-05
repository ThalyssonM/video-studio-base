import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { TOTAL_FRAMES } from "./timing";
import { Gta6PcVideo } from "./Video";

/**
 * LPV — GTA 6 no PC. Documentário curto (vertical) montado sobre a narração
 * real em productions/lpv-gta6-pc (ver README da produção).
 */
export const Gta6Pc: React.FC = () => (
  <Composition
    id="LPV-GTA6-PC"
    component={Gta6PcVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);

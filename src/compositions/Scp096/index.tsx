import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { AUDIO } from "./beats";
import { Scp096Video } from "./Scp096Video";

/** Registro da composição (duração = duração exata da narração). */
export const Scp096: React.FC = () => (
  <Composition
    id="LPV-SCP096"
    component={Scp096Video}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={Math.ceil(AUDIO.durationSeconds * VIDEO.fps)}
  />
);

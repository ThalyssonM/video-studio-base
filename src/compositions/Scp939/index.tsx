import { Composition } from "remotion";
import { VIDEO } from "../../config/video";
import { Scp939Film } from "./Film";
import { TOTAL_SECONDS } from "./timeline";

/** SCP-939 — curta de terror em 3D low-poly, vertical, sem texto na tela. */
export const Scp939: React.FC = () => (
  <Composition
    id="SCP939"
    component={Scp939Film}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={Math.round(TOTAL_SECONDS * VIDEO.fps)}
    defaultProps={{ withAudio: true }}
  />
);

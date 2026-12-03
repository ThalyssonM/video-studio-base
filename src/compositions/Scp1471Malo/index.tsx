import { Composition, Folder } from "remotion";
import { VIDEO } from "../../config/video";
import { DURATION_FRAMES } from "./timing";
import { Scp1471MaloVideo } from "./Video";

/** Produção "SCP-1471 · MalO" — terror psicológico em 3D low-poly. */
export const Scp1471Malo: React.FC = () => (
  <Folder name="Cinematicos">
    <Composition
      id="Scp1471Malo"
      component={Scp1471MaloVideo}
      durationInFrames={DURATION_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  </Folder>
);

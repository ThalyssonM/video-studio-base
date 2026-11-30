import { Composition, Folder } from "remotion";
import { VIDEO } from "../config/video";
import { MaryCeleste } from "../documentary/mary-celeste/MaryCeleste";
import { TOTAL_FRAMES } from "../documentary/mary-celeste/timing";

/** Documentários 3D low-poly (nova direção do canal LPV). */
export const Documentaries: React.FC = () => (
  <Folder name="Documentarios">
    <Composition
      id="mary-celeste"
      component={MaryCeleste}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={TOTAL_FRAMES}
    />
  </Folder>
);

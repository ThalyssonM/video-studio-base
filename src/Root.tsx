import { Composition, Folder } from "remotion";
import { Lab } from "./horror/test/Lab";
import { Scp096 } from "./compositions/Scp096";
import { VIDEO } from "./config/video";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";

/**
 * Registro de composições.
 * - "Shorts": composições escritas em TypeScript (ex.: DemoVertical).
 * - "Producoes": geradas automaticamente a partir de productions/<slug>/production.json.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Shorts">
        <DemoVertical />
      </Folder>
      <Productions />
      <Folder name="LPV">
        <Scp096 />
        {/* Laboratório de modelos e poses (revisão dos personagens). */}
        <Composition id="LPV-Lab" component={Lab} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={90} defaultProps={{ subject: "stand" }} />
      </Folder>
    </>
  );
};

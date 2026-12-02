import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";
import { Scp173Composition } from "./lpv/scp173";

/**
 * Registro de composições.
 * - "Shorts": composições escritas em TypeScript (ex.: DemoVertical).
 * - "Producoes": geradas automaticamente a partir de productions/<slug>/production.json.
 * - "LPV": linha de terror lowpoly cinematográfico (cenas 3D, ver docs/DIRECAO_VISUAL_LPV_TERROR.md).
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Shorts">
        <DemoVertical />
      </Folder>
      <Productions />
      <Folder name="LPV">
        <Scp173Composition />
      </Folder>
    </>
  );
};

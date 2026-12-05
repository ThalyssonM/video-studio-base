import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Gta6Pc } from "./compositions/Gta6Pc";
import { Gta6PortWatch } from "./compositions/Gta6PortWatch";
import { IsaacSuno } from "./compositions/IsaacSuno";
import { Productions } from "./compositions/Productions";

/**
 * Registro de composições.
 * - "Shorts": composições escritas em TypeScript (ex.: DemoVertical).
 * - "LPV": documentários com cenas próprias (ex.: GTA 6 no PC).
 * - "Producoes": geradas automaticamente a partir de productions/<slug>/production.json.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Shorts">
        <DemoVertical />
      </Folder>
      <Folder name="LPV">
        <Gta6Pc />
        <Gta6PortWatch />
        <IsaacSuno />
      </Folder>
      <Productions />
    </>
  );
};

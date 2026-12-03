import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";
import { Scp1471Malo } from "./compositions/Scp1471Malo";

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
      <Scp1471Malo />
    </>
  );
};

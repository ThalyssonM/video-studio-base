import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";
import { Scp939 } from "./compositions/Scp939";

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
      <Folder name="Terror">
        <Scp939 />
      </Folder>
      <Productions />
    </>
  );
};

import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";
import { Dance1518 } from "./compositions/Dance1518";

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
        <Dance1518 />
      </Folder>
      <Productions />
    </>
  );
};

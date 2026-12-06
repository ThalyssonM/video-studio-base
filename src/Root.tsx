import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { MascotDemo } from "./compositions/MascotDemo";
import { MascotPoseSheet } from "./compositions/MascotPoseSheet";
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
      <Folder name="Revisao">
        <MascotPoseSheet />
        <MascotDemo />
      </Folder>
      <Productions />
    </>
  );
};

import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";
import { Productions } from "./compositions/Productions";
import {
  Scp682CastSheet,
  Scp682ModelSheet,
} from "./compositions/Scp682/ModelSheet";
import { Scp682Inspect } from "./compositions/Scp682/Inspect";
import { Scp682 } from "./compositions/Scp682/Scp682Film";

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
      <Folder name="Cinematic">
        <Scp682 />
        <Scp682ModelSheet />
        <Scp682CastSheet />
        <Scp682Inspect />
      </Folder>
      <Productions />
    </>
  );
};

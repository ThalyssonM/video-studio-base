import { Folder } from "remotion";
import { DemoVertical } from "./compositions/DemoVertical";

/**
 * Registro de composições. Cada vídeo novo ganha uma pasta em
 * src/compositions/<NomeDoVideo>/ com seu roteiro e é listado aqui.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Shorts">
      <DemoVertical />
    </Folder>
  );
};

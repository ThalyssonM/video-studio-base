import type { SceneSpec } from "../types/script";
import { BulletsScene } from "./BulletsScene";
import { MediaScene } from "./MediaScene";
import { TitleScene } from "./TitleScene";

/** Seleciona o componente visual de acordo com o tipo da cena. */
export const SceneRenderer: React.FC<{ scene: SceneSpec }> = ({ scene }) => {
  switch (scene.type) {
    case "title":
      return <TitleScene scene={scene} />;
    case "media":
      return <MediaScene scene={scene} />;
    case "bullets":
      return <BulletsScene scene={scene} />;
  }
};

import type { SceneSpec } from "../types/script";
import { BulletsScene } from "./BulletsScene";
import { LpvNewsScene } from "./LpvNewsScene";
import { MediaScene } from "./MediaScene";
import { PresenterExplainer } from "./PresenterExplainer";
import { TitleScene } from "./TitleScene";

/** Seleciona o componente visual de acordo com o tipo da cena. */
export const SceneRenderer: React.FC<{
  scene: SceneSpec;
  /** Frame global de início da cena. */
  startFrame?: number;
}> = ({ scene, startFrame }) => {
  switch (scene.type) {
    case "title":
      return <TitleScene scene={scene} />;
    case "media":
      return <MediaScene scene={scene} />;
    case "bullets":
      return <BulletsScene scene={scene} />;
    case "explainer":
      return <PresenterExplainer scene={scene} startFrame={startFrame} />;
    case "lpv":
      return <LpvNewsScene scene={scene} startFrame={startFrame} />;
  }
};

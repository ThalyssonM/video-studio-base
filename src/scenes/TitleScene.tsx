import { Background } from "../components/layout/Background";
import { SafeArea } from "../components/layout/SafeArea";
import { Title } from "../components/text/Title";
import type { TitleSceneSpec } from "../types/script";

/** Cena de abertura/capítulo: título grande sobre o fundo do tema. */
export const TitleScene: React.FC<{ scene: TitleSceneSpec }> = ({ scene }) => {
  return (
    <>
      <Background />
      <SafeArea>
        <Title
          title={scene.title}
          subtitle={scene.subtitle}
          kicker={scene.kicker}
        />
      </SafeArea>
    </>
  );
};

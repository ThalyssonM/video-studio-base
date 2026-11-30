import { Background } from "../components/layout/Background";
import { SafeArea } from "../components/layout/SafeArea";
import { BulletList } from "../components/text/BulletList";
import { Title } from "../components/text/Title";
import type { BulletsSceneSpec } from "../types/script";

/** Cena de lista (passos de tutorial, dicas, comparativos). */
export const BulletsScene: React.FC<{ scene: BulletsSceneSpec }> = ({
  scene,
}) => {
  return (
    <>
      <Background />
      <SafeArea>
        <div style={{ display: "flex", flexDirection: "column", gap: 64 }}>
          <Title title={scene.title} />
          <BulletList items={scene.items} />
        </div>
      </SafeArea>
    </>
  );
};

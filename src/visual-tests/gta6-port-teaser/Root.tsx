import { Composition, Folder } from "remotion";
import { VIDEO } from "../../config/video";
import { Gta6PortTeaser, TEASER_DURATION_FRAMES } from "./Teaser";

/**
 * Registro isolado do TESTE VISUAL (não altera src/Root.tsx).
 * Studio:  npx remotion studio src/visual-tests/gta6-port-teaser/index.ts
 * Render:  ver visual-tests/gta6-port-teaser/README.md
 */
export const TeaserRoot: React.FC = () => (
  <Folder name="TesteVisual">
    <Composition
      id="TesteVisual-GTA6-Port"
      component={Gta6PortTeaser}
      durationInFrames={TEASER_DURATION_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  </Folder>
);

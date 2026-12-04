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
    {/* v2: mesma edição, narração Gemini TTS (voz Sadaltager) já posicionada nos 10 s. */}
    <Composition
      id="TesteVisual-GTA6-Port-v2-voz"
      component={Gta6PortTeaser}
      durationInFrames={TEASER_DURATION_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={{
        narrationFile: "narracao-v2-sadaltager.wav",
        narrationOffset: 0,
      }}
    />
  </Folder>
);

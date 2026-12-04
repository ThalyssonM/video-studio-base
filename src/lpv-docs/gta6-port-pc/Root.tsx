import { Composition, Folder } from "remotion";
import { VIDEO } from "../../config/video";
import { TOTAL_FRAMES } from "./timing";
import { GtaPcDoc } from "./Video";

/**
 * Registro isolado do vídeo completo (não altera src/Root.tsx).
 * Studio: npx remotion studio src/lpv-docs/gta6-port-pc/index.ts
 */
export const DocRoot: React.FC = () => (
  <Folder name="LPV-Docs">
    <Composition
      id="LPV-GTA6-PC-Completo"
      component={GtaPcDoc}
      durationInFrames={TOTAL_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={{ trilha: "trilha.mp3" as string | undefined }}
    />
  </Folder>
);

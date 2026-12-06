import { Composition, Folder } from "remotion";
import { VIDEO } from "../config/video";
import { LAYOUT } from "../config/layout";
import {
  MascotPatchVideo,
  ProductionVideo,
} from "../production/ProductionVideo";
import { calculateProductionMetadata } from "../production/calculateMetadata";
import {
  compositionId,
  mascotPatchId,
  productions,
} from "../production/registry";

/** Uma composição por pasta em productions/. */
export const Productions: React.FC = () => {
  return (
    <Folder name="Producoes">
      {productions.map(({ slug, production }) => [
        <Composition
          key={slug}
          id={compositionId(slug)}
          component={ProductionVideo}
          width={VIDEO.width}
          height={VIDEO.height}
          fps={VIDEO.fps}
          durationInFrames={VIDEO.fps}
          defaultProps={{ slug, production }}
          calculateMetadata={calculateProductionMetadata}
        />,
        // Faixa do mascote (ver scripts/patch-mascot.mjs).
        <Composition
          key={`${slug}-patch`}
          id={mascotPatchId(slug)}
          component={MascotPatchVideo}
          width={VIDEO.width}
          height={VIDEO.height - LAYOUT.mascotStage.patchTop}
          fps={VIDEO.fps}
          durationInFrames={VIDEO.fps}
          defaultProps={{ slug, production }}
          calculateMetadata={calculateProductionMetadata}
        />,
      ])}
    </Folder>
  );
};

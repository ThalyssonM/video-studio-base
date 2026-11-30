import { Composition, Folder } from "remotion";
import { VIDEO } from "../config/video";
import { ProductionVideo } from "../production/ProductionVideo";
import { calculateProductionMetadata } from "../production/calculateMetadata";
import { compositionId, productions } from "../production/registry";

/** Uma composição por pasta em productions/. */
export const Productions: React.FC = () => {
  return (
    <Folder name="Producoes">
      {productions.map(({ slug, production }) => (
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
        />
      ))}
    </Folder>
  );
};

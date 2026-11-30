import { VideoAssembler } from "../assembly/VideoAssembler";
import type { VideoScript } from "../types/script";
import type { Production } from "./types";

export type ProductionProps = {
  slug: string;
  production: Production;
  /** Preenchido por calculateProductionMetadata. */
  script?: VideoScript;
};

export const ProductionVideo: React.FC<ProductionProps> = ({ script }) => {
  if (!script) {
    throw new Error("Roteiro não gerado: calculateMetadata não foi executado.");
  }
  return <VideoAssembler script={script} />;
};

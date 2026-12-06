import { VideoAssembler } from "../assembly/VideoAssembler";
import { LAYOUT } from "../config/layout";
import { VIDEO } from "../config/video";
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

/**
 * O mesmo vídeo, recortado na faixa do mascote (composição com a altura da
 * faixa). O conteúdo é idêntico ao da produção; só a área visível muda.
 */
export const MascotPatchVideo: React.FC<ProductionProps> = (props) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: -LAYOUT.mascotStage.patchTop,
      width: VIDEO.width,
      height: VIDEO.height,
    }}
  >
    <ProductionVideo {...props} />
  </div>
);

import { Composition, Folder } from "remotion";
import { FORMATS } from "../config/video";
import { MASCOT_SHEET_SECONDS, MascotModelSheet } from "./MascotModelSheet";
import {
  TUTORIAL_PREVIEW_SECONDS,
  TutorialLayoutPreview,
} from "./TutorialLayoutPreview";

/**
 * Composições de APROVAÇÃO (pasta "Aprovacao" no Studio).
 * Não fazem parte do pipeline de produções: o mascote e o layout de
 * tutorial só serão integrados depois de aprovados.
 */
export const Previews: React.FC = () => (
  <Folder name="Aprovacao">
    <Composition
      id="MascotModelSheet"
      component={MascotModelSheet}
      width={FORMATS.landscape.width}
      height={FORMATS.landscape.height}
      fps={FORMATS.landscape.fps}
      durationInFrames={MASCOT_SHEET_SECONDS * FORMATS.landscape.fps}
    />
    <Composition
      id="TutorialLayoutPreview"
      component={TutorialLayoutPreview}
      width={FORMATS.vertical.width}
      height={FORMATS.vertical.height}
      fps={FORMATS.vertical.fps}
      durationInFrames={TUTORIAL_PREVIEW_SECONDS * FORMATS.vertical.fps}
      defaultProps={{ showGuides: false }}
    />
    <Composition
      id="TutorialLayoutGuides"
      component={TutorialLayoutPreview}
      width={FORMATS.vertical.width}
      height={FORMATS.vertical.height}
      fps={FORMATS.vertical.fps}
      durationInFrames={TUTORIAL_PREVIEW_SECONDS * FORMATS.vertical.fps}
      defaultProps={{ showGuides: true }}
    />
  </Folder>
);

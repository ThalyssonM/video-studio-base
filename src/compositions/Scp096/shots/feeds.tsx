import { HORROR } from "../../../config/horrorTheme";
import type { Vec3 } from "../../../horror/lib/anim";
import { CCTV_LOOK, FeedScreen, PHOTO_LOOK, type ScreenLook } from "../../../horror/stage/FeedScreen";
import type { CameraSpec } from "../../../horror/stage/Stage";
import { CCTV_CAM, CellFeed, FacePhotoScene } from "./common";

/** Tela principal: câmera de vigilância da cela. */
export const MainFeedFor: React.FC<{ t: number; look?: Partial<ScreenLook>; sobAmt?: number; alarm?: number; pose?: Parameters<typeof CellFeed>[0]["pose"]; camera?: CameraSpec }> = ({
  t,
  look = {},
  sobAmt,
  alarm,
  pose,
  camera = CCTV_CAM,
}) => (
  <FeedScreen w={0.82} h={0.56} camera={camera} look={{ ...CCTV_LOOK, ...look }} time={t} fog={HORROR.fog.cell}>
    <CellFeed t={t} sobAmt={sobAmt} alarm={alarm} pose={pose} />
  </FeedScreen>
);

/** Terminal da fotografia (tela menor, à direita do console). */
const PHOTO_CAM = { pos: [0, 0, 0.95] as Vec3, target: [0, -0.02, 0] as Vec3, fov: 30 };
export const PhotoFeed: React.FC<{ t: number; reveal: number; power?: number }> = ({ t, reveal, power = 1 }) => (
  <FeedScreen w={0.42} h={0.3} res={[800, 572]} camera={PHOTO_CAM} look={{ ...PHOTO_LOOK, reveal, power }} time={t} background={HORROR.colors.photoBackground}>
    <FacePhotoScene />
  </FeedScreen>
);


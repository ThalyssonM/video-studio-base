import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../../config/brand";
import { resolveAsset } from "../../lib/assets";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate, useSpringIn } from "../../lib/motion";

type Props = {
  title: string;
  children: React.ReactNode;
};

/** Ícone do canal: mascote oficial do LPV. */
const ChannelIcon: React.FC = () => (
  <Img
    src={resolveAsset(BRAND.mascot.src)}
    style={{ height: LAYOUT.window.headerHeight - 16 }}
  />
);

/** Janela de demonstração com cabeçalho próprio do canal; entra e "respira". */
export const AppWindow: React.FC<Props> = ({ title, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = useSpringIn(0);
  const [minScale, maxScale] = THEME.motion.windowBreath;
  const breath = interpolate(
    oscillate(frame, fps),
    [-1, 1],
    [minScale, maxScale],
  );
  const { window: win } = LAYOUT;

  return (
    <div
      style={{
        position: "absolute",
        top: win.top,
        left: win.left,
        width: win.width,
        height: win.bottom - win.top,
        transform: `translateY(${(1 - enter) * 40}px) scale(${(0.94 + 0.06 * enter) * breath})`,
        opacity: enter,
        borderRadius: THEME.radii.lg,
        backgroundColor: THEME.colors.surface,
        boxShadow: THEME.shadows.window,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: win.headerHeight,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.sm,
          padding: `0 ${THEME.spacing.md}px`,
          backgroundColor: THEME.colors.surfaceHeader,
          borderBottom: `2px solid ${THEME.colors.surfaceBorder}`,
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.windowTitle,
          fontWeight: THEME.fontWeights.medium,
          color: THEME.colors.surfaceTextMuted,
        }}
      >
        <ChannelIcon />
        {title}
      </div>
      <div
        style={{
          flex: 1,
          padding: win.padding,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>
    </div>
  );
};

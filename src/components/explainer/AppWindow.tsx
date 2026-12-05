import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate, useSpringIn } from "../../lib/motion";

type Props = {
  title: string;
  children: React.ReactNode;
};

/** Ícone do canal: rosto do robô simplificado. `size` em px (padrão 36). */
export const ChannelIcon: React.FC<{ size?: number }> = ({ size = 36 }) => {
  const k = size / 36;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10 * k,
        backgroundColor: THEME.colors.robotBody,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6 * k,
        flexShrink: 0,
      }}
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            width: 7 * k,
            height: 13 * k,
            borderRadius: 4 * k,
            backgroundColor: THEME.colors.robotGlow,
          }}
        />
      ))}
    </div>
  );
};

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

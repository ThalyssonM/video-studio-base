import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";

type Props = {
  text: string;
};

/** Texto em caixa destacada para sobrepor imagens e vídeos. */
export const Headline: React.FC<Props> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 4, fps, config: { damping: 14 } });

  return (
    <div
      style={{
        alignSelf: "flex-start",
        transform: `scale(${p})`,
        transformOrigin: "left center",
        backgroundColor: "rgba(11, 15, 26, 0.82)",
        borderLeft: `12px solid ${THEME.colors.accent}`,
        borderRadius: THEME.radius,
        padding: "28px 36px",
        color: THEME.colors.text,
        fontFamily: THEME.fonts.heading,
        fontSize: 64,
        fontWeight: 800,
        lineHeight: 1.1,
      }}
    >
      {text}
    </div>
  );
};

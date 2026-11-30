import { AbsoluteFill } from "remotion";
import { SAFE_ZONE } from "../../config/video";

type Props = {
  children: React.ReactNode;
  justify?: React.CSSProperties["justifyContent"];
  align?: React.CSSProperties["alignItems"];
};

/** Área de conteúdo que respeita as margens das interfaces do Shorts/TikTok. */
export const SafeArea: React.FC<Props> = ({
  children,
  justify = "center",
  align = "stretch",
}) => {
  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE_ZONE.top,
        paddingBottom: SAFE_ZONE.bottom,
        paddingLeft: SAFE_ZONE.left,
        paddingRight: SAFE_ZONE.right,
        justifyContent: justify,
        alignItems: align,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

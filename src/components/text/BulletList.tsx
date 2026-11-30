import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";

type Props = {
  items: string[];
  /** Intervalo, em frames, entre a entrada de cada item. */
  staggerFrames?: number;
  startFrame?: number;
};

/** Lista de tópicos que entram um a um. */
export const BulletList: React.FC<Props> = ({
  items,
  staggerFrames = 12,
  startFrame = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
      {items.map((item, i) => {
        const p = spring({
          frame: frame - startFrame - i * staggerFrames,
          fps,
          config: { damping: 200 },
        });
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 28,
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`,
            }}
          >
            <div
              style={{
                flexShrink: 0,
                width: 64,
                height: 64,
                borderRadius: 16,
                backgroundColor: THEME.colors.accent,
                color: THEME.colors.background,
                fontFamily: THEME.fonts.heading,
                fontSize: 38,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                color: THEME.colors.text,
                fontFamily: THEME.fonts.body,
                fontSize: THEME.fontSizes.body,
                lineHeight: 1.25,
              }}
            >
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};

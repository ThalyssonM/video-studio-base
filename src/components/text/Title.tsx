import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";

type Props = {
  title: string;
  subtitle?: string;
  kicker?: string;
};

/** Bloco de título com entrada animada (kicker → título → subtítulo). */
export const Title: React.FC<Props> = ({ title, subtitle, kicker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 200 } });

  const style = (delay: number): React.CSSProperties => {
    const p = enter(delay);
    return {
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
    };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {kicker ? (
        <div
          style={{
            ...style(0),
            alignSelf: "flex-start",
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: THEME.colors.primary,
            color: THEME.colors.text,
            fontFamily: THEME.fonts.body,
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: 4,
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          ...style(6),
          color: THEME.colors.text,
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.title,
          fontWeight: 800,
          lineHeight: 1.05,
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            ...style(14),
            color: THEME.colors.textMuted,
            fontFamily: THEME.fonts.body,
            fontSize: THEME.fontSizes.subtitle,
            lineHeight: 1.3,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

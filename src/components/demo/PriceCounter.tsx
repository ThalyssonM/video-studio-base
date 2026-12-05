import { Easing, interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import type { Timed } from "../../types/script";
import { Chip, Label, Stamp, useSecondsToFrames } from "./timed";

type Props = {
  label: string;
  currency: string;
  value: number;
  suffix?: string;
  countAt: number;
  countSeconds: number;
  items?: Timed[];
  stamp?: Timed;
};

/** Valor em destaque que conta até o total, com itens e carimbo. */
export const PriceCounter: React.FC<Props> = ({
  label,
  currency,
  value,
  suffix = "",
  countAt,
  countSeconds,
  items = [],
  stamp,
}) => {
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  const start = toFrames(countAt);
  const end = start + Math.max(1, toFrames(countSeconds));
  const progress = interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const done = frame >= end;
  // Pulso suave do número depois de completo.
  const pulse = done ? 1 + 0.025 * Math.sin((frame - end) / 5) : 1;

  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: THEME.spacing.md,
      }}
    >
      <Label>{label}</Label>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: THEME.spacing.sm,
          fontFamily: THEME.fonts.heading,
          fontWeight: THEME.fontWeights.heavy,
          color: THEME.colors.surfaceText,
          transform: `scale(${pulse})`,
          transformOrigin: "left center",
        }}
      >
        <span style={{ fontSize: THEME.fontSizes.title * 0.6 }}>
          {currency}
        </span>
        <span
          style={{
            fontSize: THEME.fontSizes.counter,
            lineHeight: 1,
            letterSpacing: -4,
            color: THEME.colors.orange,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(value * progress)}
          {done ? suffix : ""}
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: THEME.spacing.sm }}>
        {items.map((it) => (
          <Chip key={it.text} text={it.text} at={it.at} />
        ))}
      </div>
      {stamp ? (
        <Stamp
          text={stamp.text}
          at={stamp.at}
          rotate={-10}
          style={{ right: 0, top: THEME.spacing.lg }}
        />
      ) : null}
    </div>
  );
};

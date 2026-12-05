import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { Timed } from "../../types/script";
import { enterStyle, useEnterAt } from "./timed";

const C = THEME.colors;

const Option: React.FC<{ option: Timed & { icon: string }; index: number }> = ({
  option,
  index,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useEnterAt(option.at, true);
  // As opções "respiram" alternadamente, convidando à escolha.
  const glow = 0.5 + 0.5 * oscillate(frame, fps, 1.6, index * Math.PI);
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: THEME.spacing.xs,
        padding: THEME.spacing.md,
        borderRadius: THEME.radii.md,
        backgroundColor: C.surfaceRaised,
        border: `4px solid ${C.orange}`,
        boxShadow: `0 0 ${12 + glow * 26}px ${C.orangeSoft}`,
        textAlign: "center",
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoLabel,
        fontWeight: THEME.fontWeights.heavy,
        lineHeight: THEME.lineHeights.tight,
        color: C.surfaceText,
        ...enterStyle(p, 40),
      }}
    >
      <div style={{ fontSize: THEME.fontSizes.subtitle * 1.2 }}>
        {option.icon}
      </div>
      {option.text}
    </div>
  );
};

/** Pergunta final em destaque, duas opções e chamada para comentar. */
export const PollQuestion: React.FC<{
  question: Timed;
  options: (Timed & { icon: string })[];
  cta: Timed;
}> = ({ question, options, cta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = useEnterAt(question.at, true);
  const c = useEnterAt(cta.at, true);
  const bounce = Math.abs(oscillate(frame, fps, 0.9)) * 10;
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: THEME.spacing.md,
      }}
    >
      <div
        style={{
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.windowBody * 1.1,
          fontWeight: THEME.fontWeights.heavy,
          lineHeight: THEME.lineHeights.tight,
          color: C.surfaceText,
          ...enterStyle(q),
        }}
      >
        {question.text}
      </div>
      <div style={{ display: "flex", gap: THEME.spacing.md }}>
        {options.map((o, i) => (
          <Option key={o.text} option={o} index={i} />
        ))}
      </div>
      <div
        style={{
          marginTop: "auto",
          alignSelf: "center",
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.sm,
          padding: `${THEME.spacing.sm}px ${THEME.spacing.lg}px`,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.orange,
          color: C.text,
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.windowBody,
          fontWeight: THEME.fontWeights.heavy,
          boxShadow: THEME.shadows.soft,
          ...enterStyle(c),
          transform: `${enterStyle(c).transform} translateY(${-bounce * Math.min(1, c)}px)`,
        }}
      >
        💬 {cta.text}
      </div>
    </div>
  );
};

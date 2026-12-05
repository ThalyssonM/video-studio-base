import { THEME } from "../../config/theme";
import { Label, enterStyle, useEnterAt } from "./timed";

const C = THEME.colors;

type Side = { label: string; value: string; caption: string; at: number };

const Column: React.FC<{
  side: Side;
  accent: boolean;
  children?: React.ReactNode;
}> = ({ side, accent, children }) => {
  const p = useEnterAt(side.at, true);
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: THEME.spacing.sm,
        padding: THEME.spacing.md,
        borderRadius: THEME.radii.md,
        backgroundColor: accent ? C.terminal : C.surfaceRaised,
        boxShadow: THEME.shadows.soft,
        ...enterStyle(p, 40),
      }}
    >
      <Label color={accent ? C.orange : C.surfaceTextMuted}>{side.label}</Label>
      <div
        style={{
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.title * 0.78,
          fontWeight: THEME.fontWeights.heavy,
          lineHeight: 1,
          letterSpacing: -2,
          color: accent ? C.text : C.orange,
        }}
      >
        {side.value}
      </div>
      <div
        style={{
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.demoLabel,
          fontWeight: THEME.fontWeights.bold,
          lineHeight: THEME.lineHeights.normal,
          color: accent ? C.terminalText : C.surfaceText,
        }}
      >
        {side.caption}
      </div>
      {children}
    </div>
  );
};

const Coin: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const p = useEnterAt(at, true);
  return (
    <div
      style={{
        padding: `4px ${THEME.spacing.sm}px`,
        borderRadius: THEME.radii.sm,
        backgroundColor: C.orangeSoft,
        border: `2px solid ${C.orange}`,
        color: C.surfaceText,
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoSmall,
        fontWeight: THEME.fontWeights.heavy,
        ...enterStyle(p, -30),
      }}
    >
      {text}
    </div>
  );
};

/** Comparação lado a lado: quem recebe de graça × quem paga. */
export const CompareSides: React.FC<{
  left: Side;
  right: Side;
  chips?: { text: string; at: number; count: number };
}> = ({ left, right, chips }) => {
  const vs = useEnterAt(Math.min(left.at, right.at) + 0.3, true);
  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        display: "flex",
        gap: THEME.spacing.lg,
        alignItems: "stretch",
      }}
    >
      <Column side={left} accent />
      <Column side={right} accent={false}>
        {chips ? (
          <div
            style={{ display: "flex", flexWrap: "wrap", gap: THEME.spacing.xs }}
          >
            {Array.from({ length: chips.count }, (_, i) => (
              <Coin key={i} text={chips.text} at={chips.at + i * 0.22} />
            ))}
          </div>
        ) : null}
      </Column>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 72,
          height: 72,
          marginLeft: -36,
          marginTop: -36,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.orange,
          color: C.text,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: THEME.fonts.heading,
          fontSize: THEME.fontSizes.demoLabel,
          fontWeight: THEME.fontWeights.heavy,
          boxShadow: THEME.shadows.soft,
          transform: `scale(${vs})`,
        }}
      >
        VS
      </div>
    </div>
  );
};

import { THEME } from "../../config/theme";
import type { Timed } from "../../types/script";
import { Label, enterStyle, useEnterAt } from "./timed";

const C = THEME.colors;

type Item = Timed & { tag?: string; icon?: string };

const Card: React.FC<{ item: Item }> = ({ item }) => {
  const p = useEnterAt(item.at, true);
  return (
    <div
      style={{
        display: "flex",
        gap: THEME.spacing.md,
        alignItems: "center",
        padding: THEME.spacing.md,
        borderRadius: THEME.radii.md,
        backgroundColor: C.surfaceRaised,
        borderLeft: `8px solid ${C.orange}`,
        boxShadow: THEME.shadows.soft,
        ...enterStyle(p, 40),
      }}
    >
      {item.icon ? (
        <div style={{ fontSize: THEME.fontSizes.subtitle, flexShrink: 0 }}>
          {item.icon}
        </div>
      ) : null}
      <div>
        {item.tag ? <Label color={C.orange}>{item.tag}</Label> : null}
        <div
          style={{
            fontFamily: THEME.fonts.body,
            fontSize: THEME.fontSizes.windowBody,
            fontWeight: THEME.fontWeights.heavy,
            lineHeight: THEME.lineHeights.normal,
            color: C.surfaceText,
          }}
        >
          {item.text}
        </div>
      </div>
    </div>
  );
};

/** Cartões que entram em sequência, sincronizados com a fala. */
export const CardStack: React.FC<{ items: Item[] }> = ({ items }) => (
  <div
    style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      gap: THEME.spacing.md,
    }}
  >
    {items.map((item) => (
      <Card key={item.text} item={item} />
    ))}
  </div>
);

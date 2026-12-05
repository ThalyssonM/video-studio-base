import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import type { Timed } from "../../types/script";
import { Label, enterStyle, useEnterAt, useSecondsToFrames } from "./timed";

const C = THEME.colors;

/** Trecho da citação; as aspas ficam coladas ao primeiro e ao último trecho. */
const Part: React.FC<{ part: Timed; first: boolean; last: boolean }> = ({
  part,
  first,
  last,
}) => {
  const p = useEnterAt(part.at, true);
  return (
    <span style={{ display: "inline-block", ...enterStyle(p, 16) }}>
      {first ? "“" : ""}
      {part.text}
      {last ? "”" : " "}
    </span>
  );
};

/** Citação em destaque, revelada no ritmo da fala, com tradução. */
export const QuoteCard: React.FC<{
  author: string;
  source: string;
  parts: Timed[];
  translation?: Timed;
}> = ({ author, source, parts, translation }) => {
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  const card = useEnterAt(0, true);
  const tr = useEnterAt(translation?.at ?? 0);
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
      <div
        style={{
          width: "100%",
          padding: THEME.spacing.lg,
          borderRadius: THEME.radii.md,
          backgroundColor: C.surfaceRaised,
          borderLeft: `10px solid ${C.orange}`,
          boxShadow: THEME.shadows.soft,
          ...enterStyle(card),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: THEME.spacing.sm,
            marginBottom: THEME.spacing.md,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: THEME.radii.pill,
              backgroundColor: C.orange,
              color: C.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: THEME.fonts.heading,
              fontSize: THEME.fontSizes.demoLabel,
              fontWeight: THEME.fontWeights.heavy,
            }}
          >
            ✓
          </div>
          <div>
            <div
              style={{
                fontFamily: THEME.fonts.body,
                fontSize: THEME.fontSizes.demoLabel,
                fontWeight: THEME.fontWeights.heavy,
                color: C.surfaceText,
              }}
            >
              {author}
            </div>
            <Label>{source}</Label>
          </div>
        </div>
        <div
          style={{
            fontFamily: THEME.fonts.heading,
            fontSize: THEME.fontSizes.quote,
            fontWeight: THEME.fontWeights.heavy,
            lineHeight: THEME.lineHeights.tight,
            color: C.surfaceText,
          }}
        >
          {parts
            .filter((p) => frame >= toFrames(p.at))
            .map((p, i) => (
              <Part
                key={p.text}
                part={p}
                first={i === 0}
                last={i === parts.length - 1}
              />
            ))}
        </div>
        {translation && frame >= toFrames(translation.at) ? (
          <div
            style={{
              marginTop: THEME.spacing.md,
              paddingTop: THEME.spacing.sm,
              borderTop: `2px solid ${C.surfaceBorder}`,
              fontFamily: THEME.fonts.body,
              fontSize: THEME.fontSizes.demoLabel,
              fontWeight: THEME.fontWeights.bold,
              color: C.orange,
              ...enterStyle(tr, 12),
            }}
          >
            🇧🇷 {translation.text}
          </div>
        ) : null}
      </div>
    </div>
  );
};

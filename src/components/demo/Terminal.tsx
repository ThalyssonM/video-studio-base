import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import { useReveal } from "./useReveal";

type Line = { text: string; ok?: boolean; comment?: boolean };

const CHARS_PER_FRAME = 1.6;

/** Terminal com linhas digitadas em sequência e check verde ao concluir. */
export const Terminal: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const frame = useCurrentFrame();
  const starts = useReveal(lines.length);
  const caretOn = Math.floor(frame / 15) % 2 === 0;
  const lastVisible = starts.filter((s) => s <= frame).length - 1;

  return (
    <div
      style={{
        flex: 1,
        borderRadius: THEME.radii.md,
        backgroundColor: THEME.colors.terminal,
        padding: THEME.spacing.lg,
        display: "flex",
        flexDirection: "column",
        gap: THEME.spacing.md,
        fontFamily: THEME.fonts.mono,
        fontSize: THEME.fontSizes.mono,
        color: THEME.colors.terminalText,
      }}
    >
      {lines.map((line, i) => {
        const elapsed = frame - starts[i];
        if (elapsed < 0) return null;
        const typed = Math.min(
          line.text.length,
          Math.floor(elapsed * CHARS_PER_FRAME),
        );
        const done = typed >= line.text.length;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: THEME.spacing.sm,
            }}
          >
            <span
              style={{
                color: line.comment
                  ? THEME.colors.textSpoken
                  : THEME.colors.orange,
              }}
            >
              {line.comment ? "#" : "$"}
            </span>
            <span
              style={{
                flex: 1,
                wordBreak: "break-all",
                color: line.comment
                  ? THEME.colors.textMuted
                  : THEME.colors.terminalText,
              }}
            >
              {line.text.slice(0, typed)}
              {!done || (i === lastVisible && caretOn) ? (
                <span style={{ color: THEME.colors.orange }}>▍</span>
              ) : null}
            </span>
            {line.ok && done ? (
              <span style={{ color: THEME.colors.green }}>✓</span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

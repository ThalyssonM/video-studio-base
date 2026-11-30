import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import { useReveal } from "./useReveal";

const DONE_AFTER_FRAMES = 18;

const Spinner: React.FC<{ frame: number }> = ({ frame }) => (
  <svg
    width={36}
    height={36}
    viewBox="0 0 36 36"
    style={{ transform: `rotate(${frame * 12}deg)` }}
  >
    <circle
      cx={18}
      cy={18}
      r={14}
      fill="none"
      stroke={THEME.colors.orange}
      strokeWidth={5}
      strokeLinecap="round"
      strokeDasharray="60 100"
    />
  </svg>
);

const Check: React.FC = () => (
  <svg width={36} height={36} viewBox="0 0 36 36">
    <circle cx={18} cy={18} r={18} fill={THEME.colors.green} />
    <path
      d="M10 18.5 L15.5 24 L26 12.5"
      stroke="#fff"
      strokeWidth={4}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Lista de tarefas: pendente (esmaecida) → carregando → concluída. */
export const Checklist: React.FC<{ items: string[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const starts = useReveal(items.length);

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: THEME.spacing.lg,
      }}
    >
      {items.map((item, i) => {
        const elapsed = frame - starts[i];
        const state =
          elapsed < 0
            ? "pending"
            : elapsed < DONE_AFTER_FRAMES
              ? "loading"
              : "done";
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: THEME.spacing.md,
              opacity: state === "pending" ? 0.3 : 1,
              fontFamily: THEME.fonts.mono,
              fontSize: THEME.fontSizes.mono,
              color: THEME.colors.surfaceText,
            }}
          >
            {state === "done" ? (
              <Check />
            ) : state === "loading" ? (
              <Spinner frame={frame} />
            ) : (
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  border: `3px solid ${THEME.colors.surfaceTextMuted}`,
                }}
              />
            )}
            {item}
          </div>
        );
      })}
    </div>
  );
};

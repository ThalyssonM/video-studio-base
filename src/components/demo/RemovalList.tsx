import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import type { Timed } from "../../types/script";
import {
  Chip,
  Label,
  Stamp,
  enterStyle,
  useEnterAt,
  useSecondsToFrames,
} from "./timed";

const C = THEME.colors;
/** Intervalo entre a remoção de um item e a do seguinte, em segundos. */
const STAGGER_SECONDS = 0.25;

const Row: React.FC<{ text: string; index: number; removeAt: number }> = ({
  text,
  index,
  removeAt,
}) => {
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  const enter = useEnterAt(index * 0.12);
  const start = toFrames(removeAt + index * STAGGER_SECONDS);
  const strike = interpolate(frame, [start, start + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.md,
        padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.sm,
        backgroundColor: C.surfaceRaised,
        boxShadow: THEME.shadows.soft,
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoLabel,
        fontWeight: THEME.fontWeights.bold,
        color: C.surfaceText,
        ...enterStyle(enter),
        opacity: Math.min(1, enter) * (1 - 0.6 * strike),
      }}
    >
      <span
        style={{
          width: 40,
          textAlign: "center",
          color: strike > 0.5 ? C.orange : C.green,
          fontWeight: THEME.fontWeights.heavy,
        }}
      >
        {strike > 0.5 ? "✕" : "✓"}
      </span>
      {text}
      <div
        style={{
          position: "absolute",
          left: THEME.spacing.md,
          top: "50%",
          height: 5,
          width: `calc(${strike * 100}% - ${THEME.spacing.lg}px)`,
          backgroundColor: C.orange,
          borderRadius: THEME.radii.pill,
        }}
      />
    </div>
  );
};

/** Inventário cujos itens são retirados um a um, seguido de um aviso. */
export const RemovalList: React.FC<{
  title: string;
  items: string[];
  removeAt: number;
  stamp: string;
  intro?: Timed;
  note?: Timed;
}> = ({ title, items, removeAt, stamp, intro, note }) => {
  const noteIn = useEnterAt(note?.at ?? 0, true);
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: THEME.spacing.sm,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Label>{title}</Label>
        {intro ? <Chip text={intro.text} at={intro.at} accent /> : null}
      </div>
      {items.map((it, i) => (
        <Row key={it} text={it} index={i} removeAt={removeAt} />
      ))}
      <Stamp
        text={stamp}
        at={removeAt + items.length * STAGGER_SECONDS}
        rotate={-7}
        style={{ right: THEME.spacing.md, top: THEME.spacing.xxl }}
      />
      {note && frame >= toFrames(note.at) ? (
        <div
          style={{
            marginTop: "auto",
            padding: THEME.spacing.sm,
            borderRadius: THEME.radii.sm,
            backgroundColor: C.terminal,
            color: C.text,
            fontFamily: THEME.fonts.body,
            fontSize: THEME.fontSizes.demoLabel,
            fontWeight: THEME.fontWeights.heavy,
            ...enterStyle(noteIn, 30),
          }}
        >
          {note.text}
        </div>
      ) : null}
    </div>
  );
};

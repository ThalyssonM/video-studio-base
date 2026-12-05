import { interpolate } from "remotion";
import { THEME } from "../../../config/theme";
import type { RivalSide } from "../../../types/script";
import { Crown } from "./illustrations";
import {
  ScoreChip,
  sideColor,
  Stage,
  UiLabel,
  useBetween,
  useCue,
  usePulse,
} from "./kit";

const C = THEME.colors;

type Row = {
  name: string;
  detail?: string;
  score: number;
  side: RivalSide;
  at: number;
};

const RankRow: React.FC<{
  row: Row;
  rank: number;
  pulseAt?: number;
  crown: number;
}> = ({ row, rank, pulseAt, crown }) => {
  const enter = useCue(row.at);
  const count = useBetween(row.at + 0.2, row.at + 1.1);
  const pulse = usePulse(pulseAt, 0.6);
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.md,
        padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.md,
        backgroundColor: C.backgroundRaised,
        borderLeft: `10px solid ${sideColor(row.side)}`,
        transform: `translateX(${(1 - enter) * 120}px)`,
        opacity: enter,
      }}
    >
      <div
        style={{
          fontSize: THEME.fontSizes.badge,
          fontWeight: THEME.fontWeights.heavy,
          color: C.orange,
          width: 64,
        }}
      >
        #{rank}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: THEME.fontSizes.windowBody,
            fontWeight: THEME.fontWeights.heavy,
          }}
        >
          {row.name}
        </div>
        {row.detail ? (
          <div
            style={{
              fontSize: THEME.fontSizes.label * 0.85,
              color: C.textMuted,
            }}
          >
            {row.detail}
          </div>
        ) : null}
      </div>
      <ScoreChip
        value={Math.round(row.score * count)}
        max={100}
        size={88}
        pulse={pulse}
      />
      {crown > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 30,
            top: -40,
            transform: `scale(${crown}) rotate(${(1 - crown) * -40}deg)`,
          }}
        >
          <Crown size={64} />
        </div>
      ) : null}
    </div>
  );
};

/** Ranking de notas com contagem, pulso, selo de empate e nota de rodapé. */
export const Scoreboard: React.FC<{
  label: string;
  rows: Row[];
  pulseAt?: number;
  tieLabel?: string;
  tieAt?: number;
  note?: string;
  noteAt?: number;
}> = ({ label, rows, pulseAt, tieLabel, tieAt, note, noteAt }) => {
  const tie = useCue(tieAt, THEME.motion.springPop);
  const noteIn = useCue(noteAt);
  const crown = useCue(noteAt, THEME.motion.springPop);
  const years = useBetween(noteAt ?? 0, (noteAt ?? 0) + 1.2);
  return (
    <Stage shakeAt={pulseAt !== undefined ? [pulseAt] : []}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: THEME.spacing.lg,
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.md,
        }}
      >
        <UiLabel text={label} />
        {rows.map((row, i) => (
          <RankRow
            key={row.name}
            row={row}
            rank={1}
            pulseAt={pulseAt}
            crown={i === rows.length - 1 ? crown : 0}
          />
        ))}
        {note ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: THEME.spacing.sm,
              opacity: noteIn,
              transform: `translateY(${(1 - noteIn) * 20}px)`,
              fontSize: THEME.fontSizes.label,
              fontWeight: THEME.fontWeights.bold,
            }}
          >
            <span style={{ color: C.amber, whiteSpace: "nowrap" }}>{note}</span>
            <div
              style={{
                flex: 1,
                height: 12,
                borderRadius: THEME.radii.pill,
                backgroundColor: C.backgroundRaised,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${years * 100}%`,
                  height: "100%",
                  backgroundColor: C.amber,
                }}
              />
            </div>
          </div>
        ) : null}
      </div>
      {tieLabel ? (
        <div
          style={{
            position: "absolute",
            right: 150,
            top: 186,
            transform: `scale(${tie}) rotate(-4deg)`,
            padding: `6px ${THEME.spacing.md}px`,
            borderRadius: THEME.radii.pill,
            backgroundColor: C.orange,
            fontSize: THEME.fontSizes.label,
            fontWeight: THEME.fontWeights.heavy,
            boxShadow: THEME.shadows.soft,
            whiteSpace: "nowrap",
            opacity: interpolate(tie, [0, 0.2], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          {tieLabel}
        </div>
      ) : null}
    </Stage>
  );
};

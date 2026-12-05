import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Stage, STAGE, UiLabel, useCue, usePulse } from "./kit";

const C = THEME.colors;

type Row = {
  name: string;
  detail?: string;
  at: number;
  hitAt: number;
  tag?: string;
  tagAt?: number;
  confused?: boolean;
};

const VictimRow: React.FC<{ row: Row }> = ({ row }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = useCue(row.at);
  const hitF = row.hitAt * fps;
  const bar = interpolate(frame, [hitF, hitF + 12], [1, 0.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hit = frame >= hitF;
  const jolt = usePulse(row.hitAt, 0.35);
  const tag = useCue(row.tagAt, THEME.motion.springPop);
  const wobble = row.confused && hit ? Math.sin(frame / 3) * 3 : 0;
  return (
    <div
      style={{
        position: "relative",
        opacity: enter,
        transform: `translateX(${(1 - enter) * 100 + jolt * 12}px) rotate(${wobble}deg)`,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: THEME.spacing.sm,
        }}
      >
        <span
          style={{
            fontSize: THEME.fontSizes.label * 1.15,
            fontWeight: THEME.fontWeights.heavy,
          }}
        >
          {row.name}
        </span>
        {row.detail ? (
          <span
            style={{
              fontSize: THEME.fontSizes.label * 0.8,
              color: C.textMuted,
            }}
          >
            {row.detail}
          </span>
        ) : null}
        {row.tag ? (
          <span
            style={{
              marginLeft: "auto",
              fontSize: THEME.fontSizes.label * 0.75,
              fontWeight: THEME.fontWeights.bold,
              color: C.stage,
              backgroundColor: row.confused ? C.amber : C.green,
              padding: "2px 12px",
              borderRadius: THEME.radii.pill,
              transform: `scale(${tag})`,
              whiteSpace: "nowrap",
            }}
          >
            {row.tag}
          </span>
        ) : null}
      </div>
      <div
        style={{
          height: 22,
          borderRadius: THEME.radii.pill,
          backgroundColor: C.backgroundRaised,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${bar * 100}%`,
            height: "100%",
            backgroundColor: hit ? C.red : C.green,
          }}
        />
      </div>
      {row.confused && hit ? (
        <div
          style={{
            position: "absolute",
            right: 10,
            top: -26,
            display: "flex",
            gap: 8,
          }}
        >
          {["?", "!", "?"].map((q, i) => (
            <span
              key={i}
              style={{
                fontSize: 40,
                fontWeight: THEME.fontWeights.heavy,
                color: C.amber,
                transform: `translateY(${Math.sin(frame / 5 + i) * 6}px)`,
              }}
            >
              {q}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** Barras de nota dos usuários despencando, com chuva de zeros. */
export const Collateral: React.FC<{
  label: string;
  rows: Row[];
  rainFrom: number;
  rainTo: number;
}> = ({ label, rows, rainFrom, rainTo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drops = 22;
  return (
    <Stage shakeAt={rows.map((r) => r.hitAt)}>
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
        {rows.map((r) => (
          <VictimRow key={r.name} row={r} />
        ))}
      </div>
      {/* chuva de zeros */}
      {Array.from({ length: drops }, (_, i) => {
        const start =
          rainFrom + random(`z-${i}`) * Math.max(0.1, rainTo - rainFrom - 0.6);
        const life = (t - start) / 0.9;
        if (life < 0 || life > 1) return null;
        const x = 30 + random(`zx-${i}`) * (STAGE.width - 80);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: -50 + life * (STAGE.height + 80),
              width: 46,
              height: 46,
              borderRadius: 10,
              backgroundColor: C.red,
              color: C.text,
              fontSize: 30,
              fontWeight: THEME.fontWeights.heavy,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${(random(`zr-${i}`) - 0.5) * 60}deg)`,
              opacity: 0.9,
            }}
          >
            0
          </div>
        );
      })}
    </Stage>
  );
};

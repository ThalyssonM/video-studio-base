import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { Timed } from "../../types/script";
import { Chip, enterStyle, useEnterAt } from "./timed";

const C = THEME.colors;
const VW = 760;
const VH = 230;

/** Ilustração própria de uma partida noturna (lua, névoa, árvores, fogueira). */
const NightScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = oscillate(frame, fps, 6) * 18;
  const flicker = 0.75 + 0.25 * Math.abs(Math.sin(frame * 0.7));
  const tree = (x: number, h: number, k: number) => (
    <path
      key={k}
      d={`M ${x} ${VH} L ${x + 6} ${VH - h} L ${x + 12} ${VH} Z M ${x + 6} ${VH - h * 0.6} L ${x - 26} ${VH - h * 0.85} M ${x + 6} ${VH - h * 0.45} L ${x + 40} ${VH - h * 0.75}`}
      stroke={C.backgroundRaised}
      strokeWidth={7}
      strokeLinecap="round"
      fill={C.backgroundRaised}
    />
  );
  return (
    <svg width="100%" height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs>
        <radialGradient id="moon-glow">
          <stop offset="0%" stopColor={C.orange} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.orange} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.textSpoken} stopOpacity={0} />
          <stop offset="100%" stopColor={C.textSpoken} stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <rect width={VW} height={VH} fill={C.terminal} />
      <circle cx={560} cy={70} r={120} fill="url(#moon-glow)" />
      <circle cx={560} cy={70} r={36} fill={C.robotGlow} opacity={0.9} />
      {tree(60, 190, 1)}
      {tree(170, 140, 2)}
      {tree(420, 170, 3)}
      {tree(660, 200, 4)}
      <rect
        x={-40 + drift}
        y={VH - 110}
        width={VW + 80}
        height={110}
        fill="url(#fog)"
      />
      <g transform={`translate(330 ${VH - 30})`}>
        <ellipse rx={40} ry={8} fill={C.backgroundRaised} />
        <path d="M -16 -2 Q 0 -60 16 -2 Z" fill={C.orange} opacity={flicker} />
        <path d="M -8 -2 Q 2 -34 10 -2 Z" fill={C.robotGlow} />
      </g>
    </svg>
  );
};

/** Tela de transmissão ao vivo: conteúdos liberados e nome do canal. */
export const StreamScreen: React.FC<{
  title: string;
  channel: Timed;
  unlocks: Timed[];
}> = ({ title, channel, unlocks }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const channelIn = useEnterAt(channel.at, true);
  const dot = interpolate(oscillate(frame, fps, 1), [-1, 1], [0.35, 1]);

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
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.sm,
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.demoLabel,
          fontWeight: THEME.fontWeights.heavy,
          color: C.surfaceText,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: THEME.spacing.xs,
            padding: `4px ${THEME.spacing.sm}px`,
            borderRadius: THEME.radii.sm,
            backgroundColor: C.orange,
            color: C.text,
            fontSize: THEME.fontSizes.demoSmall,
            letterSpacing: 2,
          }}
        >
          <span style={{ opacity: dot }}>●</span> AO VIVO
        </div>
        {title}
      </div>
      <div
        style={{
          position: "relative",
          borderRadius: THEME.radii.md,
          overflow: "hidden",
          boxShadow: THEME.shadows.soft,
        }}
      >
        <NightScene />
        <div
          style={{
            position: "absolute",
            left: THEME.spacing.sm,
            bottom: THEME.spacing.sm,
            padding: `6px ${THEME.spacing.sm}px`,
            borderRadius: THEME.radii.sm,
            backgroundColor: C.surfaceRaised,
            color: C.surfaceText,
            fontFamily: THEME.fonts.body,
            fontSize: THEME.fontSizes.demoLabel,
            fontWeight: THEME.fontWeights.heavy,
            ...enterStyle(channelIn),
          }}
        >
          🎥 {channel.text}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: THEME.spacing.sm }}>
        {unlocks.map((u) => (
          <Chip key={u.text} text={`🔓 ${u.text}`} at={u.at} accent />
        ))}
      </div>
    </div>
  );
};

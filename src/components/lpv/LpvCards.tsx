import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import type { LpvCard } from "../../types/script";
import { useLocalFrame } from "./time";

type ListCard = Extract<LpvCard, { kind: "list" }>;
type MeterCard = Extract<LpvCard, { kind: "meter" }>;

const { cards: band } = LAYOUT.lpv;

const panelStyle: React.CSSProperties = {
  position: "absolute",
  top: band.top,
  left: SAFE_ZONE.left,
  width: band.width,
  maxHeight: band.bottom - band.top,
  padding: `${THEME.spacing.md}px ${THEME.spacing.lg}px`,
  borderRadius: THEME.radii.md,
  backgroundColor: THEME.colors.backgroundRaised,
  borderLeft: `8px solid ${THEME.colors.orange}`,
  boxShadow: THEME.shadows.soft,
  fontFamily: THEME.fonts.body,
  boxSizing: "border-box",
};

const Marker: React.FC<{ tone: ListCard["tone"] }> = ({ tone }) => {
  const size = THEME.fontSizes.lpvCard;
  const color = tone === "positive" ? THEME.colors.green : THEME.colors.orange;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      style={{ flexShrink: 0 }}
    >
      <circle cx={20} cy={20} r={19} fill={color} />
      {tone === "positive" ? (
        <path
          d="M11 20.5 L17.5 27 L29 14"
          stroke={THEME.colors.text}
          strokeWidth={4.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : tone === "negative" ? (
        <path
          d="M13 13 L27 27 M27 13 L13 27"
          stroke={THEME.colors.tagText}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      ) : (
        <circle cx={20} cy={20} r={6} fill={THEME.colors.tagText} />
      )}
    </svg>
  );
};

const List: React.FC<{ card: ListCard; toLocal: (s: number) => number }> = ({
  card,
  toLocal,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - toLocal(card.at),
    fps,
    config: THEME.motion.springEnter,
  });
  return (
    <div
      style={{
        ...panelStyle,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      {card.title ? (
        <div
          style={{
            color: THEME.colors.textMuted,
            fontSize: THEME.fontSizes.lpvTag,
            fontWeight: THEME.fontWeights.heavy,
            letterSpacing: 2,
            marginBottom: THEME.spacing.sm,
          }}
        >
          {card.title}
        </div>
      ) : null}
      {card.items.map((item, i) => {
        const p = spring({
          frame: frame - toLocal(item.at),
          fps,
          config: THEME.motion.springPop,
        });
        if (frame < toLocal(item.at)) return null;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: THEME.spacing.sm,
              marginTop: i === 0 ? 0 : THEME.spacing.xs,
              color: THEME.colors.text,
              fontSize: THEME.fontSizes.lpvCard,
              fontWeight: THEME.fontWeights.bold,
              opacity: Math.min(1, p * 1.5),
              transform: `translateX(${(1 - p) * -30}px)`,
            }}
          >
            <Marker tone={card.tone ?? "neutral"} />
            {item.text}
          </div>
        );
      })}
    </div>
  );
};

/** Medidor de "hype": barra que cai (representação gráfica, não é dado medido). */
const Meter: React.FC<{ card: MeterCard; toLocal: (s: number) => number }> = ({
  card,
  toLocal,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toLocal(card.at);
  const enter = spring({
    frame: frame - start,
    fps,
    config: THEME.motion.springEnter,
  });
  const value = interpolate(
    frame,
    [start + 10, start + 10 + fps * 1.4],
    [card.from, card.to],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const shake =
    frame > start + 10 && frame < start + 10 + fps * 1.4
      ? Math.sin(frame * 3) * 2
      : 0;
  return (
    <div
      style={{
        ...panelStyle,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          color: THEME.colors.text,
          fontSize: THEME.fontSizes.lpvCard,
          fontWeight: THEME.fontWeights.heavy,
        }}
      >
        <span>{card.label}</span>
        <span
          style={{
            color: THEME.colors.orange,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(value)}%
        </span>
      </div>
      <div
        style={{
          marginTop: THEME.spacing.sm,
          height: 34,
          borderRadius: THEME.radii.pill,
          backgroundColor: THEME.colors.background,
          overflow: "hidden",
          transform: `translateX(${shake}px)`,
        }}
      >
        <div
          style={{
            width: `${value}%`,
            height: "100%",
            borderRadius: THEME.radii.pill,
            background: `linear-gradient(90deg, ${THEME.colors.textSpoken}, ${THEME.colors.orange})`,
          }}
        />
      </div>
      {card.note ? (
        <div
          style={{
            marginTop: THEME.spacing.xs,
            color: THEME.colors.textSpoken,
            fontSize: THEME.fontSizes.lpvTag,
            fontWeight: THEME.fontWeights.medium,
          }}
        >
          {card.note}
        </div>
      ) : null}
    </div>
  );
};

/** Faixa de cartões abaixo da janela: mostra o cartão mais recente já iniciado. */
export const LpvCards: React.FC<{ cards: LpvCard[]; sceneStart: number }> = ({
  cards,
  sceneStart,
}) => {
  const frame = useCurrentFrame();
  const toLocal = useLocalFrame(sceneStart);
  const band = cards.filter(
    (c): c is ListCard | MeterCard => c.kind === "list" || c.kind === "meter",
  );
  const current = [...band].reverse().find((c) => toLocal(c.at) <= frame);
  if (!current) return null;
  return current.kind === "list" ? (
    <List card={current} toLocal={toLocal} />
  ) : (
    <Meter card={current} toLocal={toLocal} />
  );
};

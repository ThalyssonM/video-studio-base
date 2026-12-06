import {
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE } from "../../config/video";
import { resolveAsset } from "../../lib/assets";
import type { LpvCard } from "../../types/script";
import { useLocalFrame } from "./time";

type ListCard = Extract<LpvCard, { kind: "list" }>;
type MeterCard = Extract<LpvCard, { kind: "meter" }>;
type RosterCard = Extract<LpvCard, { kind: "roster" }>;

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

const Marker: React.FC<{ tone: ListCard["tone"]; size: number }> = ({
  tone,
  size,
}) => {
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
  // Listas longas (4+ itens) usam texto menor para caber na faixa.
  const itemSize = THEME.fontSizes.lpvCard * (card.items.length > 3 ? 0.85 : 1);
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
              fontSize: itemSize,
              fontWeight: THEME.fontWeights.bold,
              opacity: Math.min(1, p * 1.5),
              transform: `translateX(${(1 - p) * -30}px)`,
            }}
          >
            <Marker
              tone={item.tone ?? card.tone ?? "neutral"}
              size={itemSize}
            />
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

/**
 * Retratos que entram um a um, no instante em que cada nome é falado.
 * O retrato mais recente ganha contorno laranja (é dele que a fala trata).
 */
const Roster: React.FC<{
  card: RosterCard;
  toLocal: (s: number) => number;
}> = ({ card, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = THEME.spacing.sm;
  const count = card.items.length;
  const tileW = (band.width - gap * (count - 1)) / count;
  const titleH = card.title ? THEME.fontSizes.lpvTag + THEME.spacing.xs : 0;
  const tileH = band.bottom - band.top - titleH;
  const latest = [...card.items]
    .reverse()
    .find((item) => toLocal(item.at) <= frame);
  return (
    <div
      style={{
        position: "absolute",
        top: band.top,
        left: SAFE_ZONE.left,
        width: band.width,
        fontFamily: THEME.fonts.body,
      }}
    >
      {card.title ? (
        <div
          style={{
            height: titleH,
            color: THEME.colors.textMuted,
            fontSize: THEME.fontSizes.lpvTag,
            fontWeight: THEME.fontWeights.heavy,
            letterSpacing: 2,
          }}
        >
          {card.title}
        </div>
      ) : null}
      <div style={{ display: "flex", gap }}>
        {card.items.map((item) => {
          const start = toLocal(item.at);
          const p = spring({
            frame: frame - start,
            fps,
            config: THEME.motion.springPop,
          });
          const active = latest === item;
          const zoom =
            1.04 +
            0.06 *
              interpolate(frame, [start, start + fps * 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
          return (
            <div
              key={item.label}
              style={{
                position: "relative",
                width: tileW,
                height: tileH,
                borderRadius: THEME.radii.md,
                overflow: "hidden",
                backgroundColor: THEME.colors.backgroundRaised,
                border: `4px solid ${active ? THEME.colors.orange : THEME.colors.orangeSoft}`,
                boxShadow: THEME.shadows.soft,
                // Antes do nome ser falado: moldura vazia esperando o retrato.
                opacity: frame < start ? 0.35 : Math.min(1, 0.35 + p),
                transform: `translateY(${(1 - p) * 50}px) scale(${(0.8 + 0.2 * p) * (active ? 1.03 : 1)})`,
                boxSizing: "border-box",
              }}
            >
              {frame < start ? null : (
                <Img
                  src={resolveAsset(item.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${zoom})`,
                    filter: active
                      ? undefined
                      : "saturate(0.7) brightness(0.8)",
                  }}
                />
              )}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: `${THEME.spacing.lg}px ${THEME.spacing.xs}px ${THEME.spacing.xs}px`,
                  background: `linear-gradient(180deg, transparent, ${THEME.colors.scrimStrong})`,
                  color: active ? THEME.colors.orange : THEME.colors.text,
                  fontFamily: THEME.fonts.heading,
                  fontWeight: THEME.fontWeights.heavy,
                  fontSize: THEME.fontSizes.lpvCard * 0.8,
                  textAlign: "center",
                }}
              >
                {frame < start ? "?" : item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

type BandCard = ListCard | MeterCard | RosterCard;

/** Faixa de cartões abaixo da janela: mostra o cartão mais recente já iniciado. */
export const LpvCards: React.FC<{ cards: LpvCard[]; sceneStart: number }> = ({
  cards,
  sceneStart,
}) => {
  const frame = useCurrentFrame();
  const toLocal = useLocalFrame(sceneStart);
  const bandCards = cards.filter(
    (c): c is BandCard =>
      c.kind === "list" || c.kind === "meter" || c.kind === "roster",
  );
  const current = [...bandCards].reverse().find((c) => toLocal(c.at) <= frame);
  if (!current) return null;
  if (current.kind === "roster")
    return <Roster card={current} toLocal={toLocal} />;
  return current.kind === "list" ? (
    <List card={current} toLocal={toLocal} />
  ) : (
    <Meter card={current} toLocal={toLocal} />
  );
};

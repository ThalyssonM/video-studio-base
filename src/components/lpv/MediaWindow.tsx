import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRAND } from "../../config/brand";
import { LAYOUT } from "../../config/layout";
import { BURST_SECONDS, THEME } from "../../config/theme";
import { resolveAsset } from "../../lib/assets";
import { oscillate } from "../../lib/motion";
import type {
  CameraMove,
  LpvCard,
  LpvShot,
  ShotSource,
} from "../../types/script";
import { MediaLayer } from "../media/MediaLayer";
import { CameraMotion } from "../motion/CameraMotion";
import { useLocalFrame } from "./time";

/** Texto do selo de origem: deixa claro o que é registro real e o que é ilustração. */
export const SOURCE_LABEL: Record<ShotSource, string> = {
  captura: "CAPTURA DO EVENTO",
  gameplay: "GAMEPLAY",
  teaser: "TEASER OFICIAL",
  arte: "ARTE OFICIAL",
  arquivo: "IMAGEM DE ARQUIVO",
  ilustracao: "REPRESENTAÇÃO ILUSTRATIVA",
  site: "SITE OFICIAL",
  tela: "CAPTURA DE TELA",
  logo: "LOGO OFICIAL",
  terminal: "SAÍDA REAL DO TERMINAL",
  documento: "ARQUIVO REAL",
  canal: "VÍDEOS DO CANAL",
};

/** Movimentos alternados quando a cena não define `camera`. */
const CAMERA_CYCLE: CameraMove[] = [
  "zoom-in",
  "pan-left",
  "zoom-out",
  "pan-right",
];

const { media } = LAYOUT.lpv;
const IMAGE_W = media.width;
const IMAGE_H = media.imageHeight;

type Props = {
  shots: LpvShot[];
  cards: LpvCard[];
  sceneStart: number;
  windowTitle: string;
  /** Primeira cena do vídeo: a janela entra; nas demais ela já está na tela. */
  enter: boolean;
  /** Opacidade/escala de saída (ex.: quando a pergunta final assume a tela). */
  exit: number;
};

const Shot: React.FC<{ shot: LpvShot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cutFrames, flashFrames } = THEME.motion;
  const p = spring({
    frame,
    fps,
    config: THEME.motion.springEnter,
    durationInFrames: cutFrames,
  });
  const flash = interpolate(frame, [0, flashFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const direction = index % 2 === 0 ? 1 : -1;
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${(1 - p) * direction * IMAGE_W * 0.12}px) scale(${1.05 - 0.05 * p})`,
        opacity: Math.min(1, p * 1.6),
      }}
    >
      <CameraMotion
        move={shot.camera ?? CAMERA_CYCLE[index % CAMERA_CYCLE.length]}
        intensity={THEME.motion.kenBurns}
        width={IMAGE_W}
        height={IMAGE_H}
      >
        <MediaLayer media={{ kind: "image", src: shot.src }} />
      </CameraMotion>
      {index > 0 ? (
        <AbsoluteFill
          style={{ backgroundColor: THEME.colors.flash, opacity: flash * 0.7 }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Carimbo de revelação sobre a imagem (ex.: "DRAKE"). */
const Stamp: React.FC<{ text: string; from: number; until?: number }> = ({
  text,
  from,
  until,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - from,
    fps,
    config: THEME.motion.springPop,
  });
  const out =
    until === undefined
      ? 1
      : interpolate(frame, [until - 6, until], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  if (frame < from || out <= 0) return null;
  const shake =
    Math.sin((frame - from) * 2.1) * 6 * Math.exp(-(frame - from) / 6);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", opacity: out }}
    >
      <div
        style={{
          transform: `translateX(${shake}px) rotate(-4deg) scale(${1.6 - 0.6 * pop})`,
          opacity: Math.min(1, pop * 2),
          padding: `${THEME.spacing.xs}px ${THEME.spacing.lg}px`,
          backgroundColor: THEME.colors.orange,
          color: THEME.colors.tagText,
          borderRadius: THEME.radii.sm,
          boxShadow: THEME.shadows.window,
          fontFamily: THEME.fonts.heading,
          fontWeight: THEME.fontWeights.heavy,
          fontSize: THEME.fontSizes.lpvStamp * Math.min(1, 9 / text.length),
          letterSpacing: -2,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Representação ilustrativa de falha técnica (tela preta + interferência).
 * Não é captura: o selo "REPRESENTAÇÃO ILUSTRATIVA" fica sempre visível.
 */
const Glitch: React.FC<{ from: number; until?: number; label?: string }> = ({
  from,
  until,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || (until !== undefined && frame >= until)) return null;
  const local = frame - from;
  const step = Math.floor(local / 2);
  const burst = random(`burst-${Math.floor(local / 9)}`) > 0.45;
  const enter = interpolate(local, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{ backgroundColor: THEME.colors.background, opacity: enter }}
    >
      {burst
        ? Array.from({ length: 7 }, (_, i) => {
            const y = random(`gy-${step}-${i}`) * IMAGE_H;
            const h = 4 + random(`gh-${step}-${i}`) * 36;
            const x = (random(`gx-${step}-${i}`) - 0.5) * 200;
            const colors = [
              THEME.colors.orange,
              THEME.colors.text,
              THEME.colors.textSpoken,
            ];
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: y,
                  left: x,
                  width: IMAGE_W * (0.4 + random(`gw-${step}-${i}`) * 0.8),
                  height: h,
                  backgroundColor: colors[i % colors.length],
                  opacity: 0.25 + random(`go-${step}-${i}`) * 0.5,
                }}
              />
            );
          })
        : null}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: THEME.spacing.md,
          flexDirection: "column",
          fontFamily: THEME.fonts.body,
        }}
      >
        <svg
          width={84}
          height={84}
          viewBox="0 0 84 84"
          style={{ transform: `rotate(${frame * 9}deg)` }}
        >
          <circle
            cx={42}
            cy={42}
            r={34}
            fill="none"
            stroke={THEME.colors.textSpoken}
            strokeWidth={8}
            strokeDasharray="120 220"
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            color: THEME.colors.textMuted,
            fontSize: THEME.fontSizes.lpvCard * 0.8,
            fontWeight: THEME.fontWeights.medium,
            opacity: 0.55 + 0.45 * Math.abs(oscillate(frame, fps, 0.7)),
          }}
        >
          {label ?? "sem imagem…"}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


/**
 * Virada de revelação (motion graphic, não é captura): a imagem treme,
 * raios de luz crescem do centro e tudo termina num clarão branco que
 * esconde o corte para a imagem revelada.
 */
const Burst: React.FC<{ from: number; seconds?: number }> = ({
  from,
  seconds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { rays, spin, flashFrames } = THEME.motion.burst;
  const peak = from + Math.round((seconds ?? BURST_SECONDS) * fps);
  if (frame < from || frame >= peak + flashFrames) return null;
  const grow = interpolate(frame, [from, peak], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flash =
    frame < peak
      ? Math.pow(grow, 4) * 0.6
      : interpolate(frame, [peak, peak + flashFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const raysOpacity = frame < peak ? grow : 0;
  const size = Math.max(IMAGE_W, IMAGE_H) * 1.6;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg
        width={size}
        height={size}
        viewBox="-100 -100 200 200"
        style={{
          position: "absolute",
          opacity: raysOpacity,
          transform: `rotate(${(frame - from) * spin}deg) scale(${0.4 + 0.8 * grow})`,
          mixBlendMode: "screen",
        }}
      >
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const w = 0.11;
          return (
            <path
              key={i}
              d={`M0 0 L${Math.cos(a - w) * 100} ${Math.sin(a - w) * 100} L${Math.cos(a + w) * 100} ${Math.sin(a + w) * 100} Z`}
              fill={i % 2 === 0 ? THEME.colors.orange : THEME.colors.flash}
              opacity={0.85}
            />
          );
        })}
        <circle
          r={10 + 16 * grow}
          fill={THEME.colors.flash}
          style={{ filter: `blur(${4 + 6 * grow}px)` }}
        />
      </svg>
      <AbsoluteFill
        style={{ backgroundColor: THEME.colors.flash, opacity: flash }}
      />
    </AbsoluteFill>
  );
};

/** Comparação lado a lado (ex.: épico × decepção). */
const Versus: React.FC<{
  card: Extract<LpvCard, { kind: "versus" }>;
  toLocal: (at: number) => number;
}> = ({ card, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toLocal(card.at);
  const end = card.until === undefined ? Infinity : toLocal(card.until);
  if (frame < start || frame >= end) return null;
  const out = Number.isFinite(end)
    ? interpolate(frame, [end - 6, end], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const arrow = card.connector === "arrow";
  const sides = [
    { ...card.left, dir: -1 },
    { ...card.right, dir: 1 },
  ];
  const vs = spring({
    frame: frame - toLocal(card.right.at),
    fps,
    config: THEME.motion.springPop,
  });
  return (
    <AbsoluteFill
      style={{ backgroundColor: THEME.colors.background, opacity: out }}
    >
      {sides.map((side, i) =>
        frame < toLocal(side.at) ? (
          // Lado ainda não falado: espaço reservado, sem tela preta.
          <div
            key={`wait-${i}`}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: i === 0 ? 0 : IMAGE_W / 2,
              width: IMAGE_W / 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: THEME.colors.backgroundRaised,
              color: THEME.colors.orange,
              fontFamily: THEME.fonts.heading,
              fontWeight: THEME.fontWeights.heavy,
              fontSize: THEME.fontSizes.lpvStamp * 1.4,
              opacity: 0.55 + 0.4 * Math.abs(oscillate(frame, fps, 1.2)),
            }}
          >
            ?
          </div>
        ) : null,
      )}
      {sides.map((side, i) => {
        const p = spring({
          frame: frame - toLocal(side.at),
          fps,
          config: THEME.motion.springEnter,
        });
        const zoom =
          1.08 +
          0.04 *
            interpolate(frame, [start, start + fps * 8], [0, 1], {
              extrapolateRight: "clamp",
            });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: i === 0 ? 0 : IMAGE_W / 2,
              width: IMAGE_W / 2,
              overflow: "hidden",
              transform: `translateX(${(1 - p) * side.dir * IMAGE_W * 0.5}px)`,
              opacity: p,
              borderLeft:
                i === 1 ? `4px solid ${THEME.colors.orange}` : undefined,
            }}
          >
            <Img
              src={resolveAsset(side.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${zoom})`,
                filter:
                  i === 1 && !arrow
                    ? "saturate(0.55) brightness(0.85)"
                    : undefined,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                padding: `${THEME.spacing.xl}px ${THEME.spacing.sm}px ${THEME.spacing.md}px`,
                background: `linear-gradient(180deg, transparent, ${THEME.colors.scrimStrong})`,
                textAlign: "center",
                color: i === 0 ? THEME.colors.orange : THEME.colors.text,
                fontFamily: THEME.fonts.heading,
                fontWeight: THEME.fontWeights.heavy,
                fontSize: THEME.fontSizes.lpvCard * 1.05,
                lineHeight: THEME.lineHeights.tight,
              }}
            >
              {side.label}
            </div>
          </div>
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {arrow ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: THEME.spacing.xs,
              transform: `translateX(${(vs - 1) * 60}px) scale(${vs})`,
            }}
          >
            <svg width={150} height={96} viewBox="0 0 150 96">
              <path
                d="M8 48 H112 M88 18 L126 48 L88 78"
                stroke={THEME.colors.background}
                strokeWidth={30}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 48 H112 M88 18 L126 48 L88 78"
                stroke={THEME.colors.orange}
                strokeWidth={18}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={260}
                strokeDashoffset={260 * (1 - Math.min(1, vs))}
              />
            </svg>
            {card.connectorLabel ? (
              <div
                style={{
                  padding: `4px ${THEME.spacing.sm}px`,
                  borderRadius: THEME.radii.pill,
                  backgroundColor: THEME.colors.orange,
                  color: THEME.colors.tagText,
                  fontFamily: THEME.fonts.heading,
                  fontWeight: THEME.fontWeights.heavy,
                  fontSize: THEME.fontSizes.lpvTag,
                  letterSpacing: 1.5,
                  whiteSpace: "nowrap",
                  boxShadow: THEME.shadows.window,
                }}
              >
                {card.connectorLabel}
              </div>
            ) : null}
          </div>
        ) : (
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: THEME.radii.pill,
              backgroundColor: THEME.colors.orange,
              color: THEME.colors.tagText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: THEME.fonts.heading,
              fontWeight: THEME.fontWeights.heavy,
              fontSize: THEME.fontSizes.lpvCard,
              transform: `scale(${vs})`,
              boxShadow: THEME.shadows.window,
            }}
          >
            VS
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

type QuoteCard = Extract<LpvCard, { kind: "quote" }>;

/** Bloco de citação: selo, texto entre aspas e linha original/nota. */
const QuoteBlock: React.FC<{
  kicker: string;
  text: string;
  sub?: string;
  strike: number;
  highlight: boolean;
}> = ({ kicker, text, sub, strike, highlight }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: THEME.spacing.xs,
      textAlign: "center",
      width: IMAGE_W - THEME.spacing.xl * 2,
    }}
  >
    <div
      style={{
        padding: `4px ${THEME.spacing.sm}px`,
        borderRadius: THEME.radii.pill,
        backgroundColor: highlight ? THEME.colors.orange : "transparent",
        border: `2px solid ${highlight ? THEME.colors.orange : THEME.colors.textMuted}`,
        color: highlight ? THEME.colors.tagText : THEME.colors.textMuted,
        fontFamily: THEME.fonts.body,
        fontWeight: THEME.fontWeights.heavy,
        fontSize: THEME.fontSizes.lpvTag,
        letterSpacing: 2,
      }}
    >
      {kicker}
    </div>
    <div
      style={{
        position: "relative",
        color: highlight ? THEME.colors.text : THEME.colors.textMuted,
        fontFamily: THEME.fonts.heading,
        fontWeight: THEME.fontWeights.heavy,
        fontSize: THEME.fontSizes.lpvCard * 1.3,
        lineHeight: THEME.lineHeights.tight,
        letterSpacing: -1,
      }}
    >
      <span style={{ color: THEME.colors.orange }}>“</span>
      {text}
      <span style={{ color: THEME.colors.orange }}>”</span>
      {strike > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            height: 8,
            width: `${strike * 100}%`,
            borderRadius: THEME.radii.pill,
            backgroundColor: THEME.colors.orange,
            transform: "rotate(-2deg)",
            boxShadow: THEME.shadows.soft,
          }}
        />
      ) : null}
    </div>
    {sub ? (
      <div
        style={{
          color: THEME.colors.textMuted,
          fontFamily: THEME.fonts.body,
          fontStyle: "italic",
          fontWeight: THEME.fontWeights.medium,
          fontSize: THEME.fontSizes.lpvTag,
        }}
      >
        {sub}
      </div>
    ) : null}
  </div>
);

/**
 * Citação sobre a imagem desfocada (texto noticiado, não captura do jogo).
 * Com `strikeAt`/`replacement`: risca o texto antigo e revela o novo.
 */
const Quote: React.FC<{
  card: QuoteCard;
  toLocal: (at: number) => number;
}> = ({ card, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toLocal(card.at);
  const end = card.until === undefined ? Infinity : toLocal(card.until);
  if (frame < start || frame >= end) return null;
  const enter = spring({
    frame: frame - start,
    fps,
    config: THEME.motion.springEnter,
  });
  const out = Number.isFinite(end)
    ? interpolate(frame, [end - 6, end], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const strike =
    card.strikeAt === undefined
      ? 0
      : interpolate(
          frame,
          [toLocal(card.strikeAt), toLocal(card.strikeAt) + 9],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
  const rep = card.replacement;
  const repP = rep
    ? spring({
        frame: frame - toLocal(rep.at),
        fps,
        config: THEME.motion.springPop,
      })
    : 0;
  const repOn = rep !== undefined && frame >= toLocal(rep.at);
  return (
    <AbsoluteFill
      style={{
        opacity: enter * out,
        backgroundColor: THEME.colors.scrimStrong,
        backdropFilter: "blur(10px)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 10,
          backgroundColor: THEME.colors.orange,
        }}
      />
      <div
        style={{
          position: "absolute",
          transform: `translateY(${repOn ? -105 * repP : (1 - enter) * 30}px) scale(${repOn ? 1 - 0.22 * repP : 1})`,
        }}
      >
        <QuoteBlock
          kicker={card.kicker}
          text={card.text}
          sub={card.sub}
          strike={strike}
          highlight={!repOn}
        />
      </div>
      {repOn && rep ? (
        <div
          style={{
            position: "absolute",
            opacity: Math.min(1, repP * 1.5),
            transform: `translateY(${95 + (1 - repP) * 50}px) scale(${0.85 + 0.15 * repP})`,
          }}
        >
          <QuoteBlock
            kicker={rep.kicker}
            text={rep.text}
            sub={rep.sub}
            strike={0}
            highlight
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Janela de mídia LPV: cabeçalho com a marca e o selo de origem,
 * capturas reais com zoom/pan lento, cortes com deslize e clarão
 * e sobreposições (carimbo, comparação, representação de falha).
 */
export const MediaWindow: React.FC<Props> = ({
  shots,
  cards,
  sceneStart,
  windowTitle,
  enter,
  exit,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const toLocal = useLocalFrame(sceneStart);
  const enterP = enter
    ? spring({ frame, fps, config: THEME.motion.springEnter })
    : 1;
  const breath =
    1 + 0.006 * oscillate(frame + Math.round(sceneStart * fps), fps);

  const starts = shots.map((s) => Math.max(0, toLocal(s.at)));
  const currentIndex = Math.max(0, starts.filter((s) => s <= frame).length - 1);
  const current = shots[currentIndex];

  const glitch = cards.find(
    (c): c is Extract<LpvCard, { kind: "glitch" }> =>
      c.kind === "glitch" &&
      frame >= toLocal(c.at) &&
      (c.until === undefined || frame < toLocal(c.until)),
  );
  const quote = cards.find(
    (c): c is QuoteCard =>
      c.kind === "quote" &&
      frame >= toLocal(c.at) &&
      (c.until === undefined || frame < toLocal(c.until)),
  );
  const versusOn = cards.some(
    (c) =>
      c.kind === "versus" &&
      frame >= toLocal(c.at) &&
      (c.until === undefined || frame < toLocal(c.until)),
  );
  const burst = cards.find(
    (c): c is Extract<LpvCard, { kind: "burst" }> =>
      c.kind === "burst" &&
      frame >= toLocal(c.at) &&
      frame < toLocal(c.at) + Math.round((c.seconds ?? BURST_SECONDS) * fps),
  );
  const shakeAmp = burst
    ? interpolate(
        frame,
        [
          toLocal(burst.at),
          toLocal(burst.at) + (burst.seconds ?? BURST_SECONDS) * fps,
        ],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      ) * 10
    : 0;
  const shakeX = shakeAmp * (random(`bx-${frame}`) - 0.5) * 2;
  const shakeY = shakeAmp * (random(`by-${frame}`) - 0.5) * 2;
  const tag = glitch
    ? SOURCE_LABEL.ilustracao
    : quote
      ? quote.source
      : SOURCE_LABEL[current.source];
  const illustrative = Boolean(glitch) || current.source === "ilustracao";

  return (
    <div
      style={{
        position: "absolute",
        top: media.top,
        left: media.left,
        width: media.width,
        transform: `translate(${shakeX}px, ${(1 - enterP) * 50 + shakeY}px) scale(${(0.94 + 0.06 * enterP) * breath * (0.9 + 0.1 * exit)})`,
        opacity: enterP * exit,
        borderRadius: THEME.radii.lg,
        overflow: "hidden",
        backgroundColor: THEME.colors.backgroundRaised,
        border: `2px solid ${THEME.colors.orangeSoft}`,
        boxShadow: THEME.shadows.window,
      }}
    >
      <div
        style={{
          height: media.headerHeight,
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.sm,
          padding: `0 ${THEME.spacing.md}px`,
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.windowTitle,
          fontWeight: THEME.fontWeights.bold,
          color: THEME.colors.textMuted,
          whiteSpace: "nowrap",
        }}
      >
        <Img
          src={resolveAsset(BRAND.mascot.src)}
          style={{ height: media.headerHeight - 14 }}
        />
        <span style={{ color: THEME.colors.text }}>{windowTitle}</span>
        <span style={{ flex: 1 }} />
        <span
          style={{
            fontSize: THEME.fontSizes.lpvTag,
            fontWeight: THEME.fontWeights.heavy,
            letterSpacing: 1.5,
            padding: `4px ${THEME.spacing.sm}px`,
            borderRadius: THEME.radii.pill,
            color: illustrative ? THEME.colors.orange : THEME.colors.tagText,
            backgroundColor: illustrative
              ? "transparent"
              : THEME.colors.surface,
            border: `2px solid ${illustrative ? THEME.colors.orange : THEME.colors.surface}`,
          }}
        >
          {tag}
        </span>
      </div>
      <div
        style={{
          position: "relative",
          width: IMAGE_W,
          height: IMAGE_H,
          overflow: "hidden",
          backgroundColor: THEME.colors.background,
        }}
      >
        {shots.map((shot, i) => {
          const from = starts[i];
          const next = starts[i + 1] ?? durationInFrames;
          return (
            <Sequence
              key={`${shot.src}-${i}`}
              from={from}
              durationInFrames={Math.max(
                1,
                next - from + THEME.motion.cutFrames,
              )}
              layout="none"
            >
              <AbsoluteFill style={{ zIndex: i }}>
                <Shot shot={shot} index={i} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
        <AbsoluteFill style={{ zIndex: shots.length + 1 }}>
          {cards.map((card, i) => {
            if (card.kind === "stamp")
              return (
                <Stamp
                  key={i}
                  text={card.text}
                  from={toLocal(card.at)}
                  until={
                    card.until === undefined ? undefined : toLocal(card.until)
                  }
                />
              );
            if (card.kind === "glitch")
              return (
                <Glitch
                  key={i}
                  from={toLocal(card.at)}
                  until={
                    card.until === undefined ? undefined : toLocal(card.until)
                  }
                  label={card.label}
                />
              );
            if (card.kind === "versus")
              return <Versus key={i} card={card} toLocal={toLocal} />;
            if (card.kind === "burst")
              return (
                <Burst
                  key={i}
                  from={toLocal(card.at)}
                  seconds={card.seconds}
                />
              );
            if (card.kind === "quote")
              return <Quote key={i} card={card} toLocal={toLocal} />;
            return null;
          })}
        </AbsoluteFill>
        {current.caption && !glitch && !quote && !versusOn ? (
          <div
            style={{
              position: "absolute",
              zIndex: shots.length + 2,
              left: THEME.spacing.sm,
              bottom: THEME.spacing.sm,
              padding: `4px ${THEME.spacing.sm}px`,
              borderRadius: THEME.radii.sm / 2,
              backgroundColor: THEME.colors.scrimStrong,
              color: THEME.colors.text,
              fontFamily: THEME.fonts.body,
              fontSize: THEME.fontSizes.lpvTag,
              fontWeight: THEME.fontWeights.bold,
            }}
          >
            {current.caption}
          </div>
        ) : null}
      </div>
    </div>
  );
};

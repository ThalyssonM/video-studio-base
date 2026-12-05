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
import { THEME } from "../../config/theme";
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
          fontSize: THEME.fontSizes.lpvStamp * (text.length > 10 ? 0.6 : 1),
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

/** Comparação lado a lado (ex.: épico × decepção). */
const Versus: React.FC<{
  card: Extract<LpvCard, { kind: "versus" }>;
  toLocal: (at: number) => number;
}> = ({ card, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toLocal(card.at);
  if (frame < start) return null;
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
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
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
                filter: i === 1 ? "saturate(0.55) brightness(0.85)" : undefined,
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
      </AbsoluteFill>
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
  const tag = glitch ? SOURCE_LABEL.ilustracao : SOURCE_LABEL[current.source];
  const illustrative = Boolean(glitch) || current.source === "ilustracao";

  return (
    <div
      style={{
        position: "absolute",
        top: media.top,
        left: media.left,
        width: media.width,
        transform: `translateY(${(1 - enterP) * 50}px) scale(${(0.94 + 0.06 * enterP) * breath * (0.9 + 0.1 * exit)})`,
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
            return null;
          })}
        </AbsoluteFill>
        {current.caption && !glitch ? (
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

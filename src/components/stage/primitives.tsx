import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { StageTone, TimedChip } from "../../types/script";

const S = THEME.stage;

export const toneColor = (tone: StageTone = "orange"): string =>
  tone === "green"
    ? THEME.colors.green
    : tone === "red"
      ? THEME.colors.red
      : tone === "neutral"
        ? THEME.colors.text
        : THEME.colors.orange;

/** Frame (local à cena) de um instante em segundos. */
export const useAtFrame = (seconds = 0): number => {
  const { fps } = useVideoConfig();
  return Math.round(seconds * fps);
};

/** Progresso com mola a partir de um instante em segundos (0 antes dele). */
export const useBeat = (
  seconds = 0,
  config: { damping?: number; mass?: number } = THEME.motion.springPop,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(seconds * fps), fps, config });
};

/** Tremor que decai após um impacto (px). */
export const impactShake = (
  frame: number,
  impactFrame: number,
  amplitude = 18,
): number => {
  const t = frame - impactFrame;
  if (t < 0 || t > 18) return 0;
  return Math.sin(t * 2.4) * amplitude * (1 - t / 18);
};

type StageProps = {
  children: React.ReactNode;
  /** Escala final da aproximação lenta. */
  zoomTo?: number;
  /** Deslocamento extra (tremor de impacto). */
  shakeX?: number;
  shakeY?: number;
  /** Posição horizontal do refletor (0–1). */
  spotX?: number;
  floor?: boolean;
  /** Camada fixa por cima (textos e etiquetas: sem zoom, sempre legíveis). */
  overlay?: React.ReactNode;
};

/**
 * Palco escuro que ocupa todo o corpo da janela: refletor, piso, vinheta,
 * feixes de luz em parallax e aproximação lenta da câmera.
 */
export const Stage: React.FC<StageProps> = ({
  children,
  zoomTo = S.cameraZoom,
  shakeX = 0,
  shakeY = 0,
  spotX = 0.5,
  floor = true,
  overlay,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, zoomTo], {
    extrapolateRight: "clamp",
  });
  const drift = oscillate(frame, fps, 6) * 12;
  const { width, height } = LAYOUT.stage;

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        margin: -LAYOUT.window.padding,
        overflow: "hidden",
        backgroundColor: S.background,
      }}
    >
      {/* Feixes de luz (camada de fundo, parallax) */}
      <AbsoluteFill
        style={{
          transform: `translateX(${drift}px) scale(${1 + (zoom - 1) * 0.5})`,
        }}
      >
        {[-1, 0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: width * spotX - 60 + i * 150,
              top: -80,
              width: 120,
              height: height * 1.3,
              background: `linear-gradient(180deg, ${S.spotlight} 0%, transparent 85%)`,
              transform: `rotate(${i * 14 + oscillate(frame, fps, 7, i) * 2}deg)`,
              transformOrigin: "50% 0%",
              filter: "blur(18px)",
            }}
          />
        ))}
      </AbsoluteFill>
      {/* Conteúdo (camada da frente, aproxima mais) */}
      <AbsoluteFill
        style={{
          transform: `translate(${shakeX - drift * 0.4}px, ${shakeY}px) scale(${zoom})`,
        }}
      >
        {floor ? (
          <div
            style={{
              position: "absolute",
              left: -100,
              right: -100,
              top: height * 0.72,
              bottom: -100,
              background: `radial-gradient(ellipse at ${spotX * 100}% 0%, ${S.floor} 0%, ${S.background} 70%)`,
            }}
          />
        ) : null}
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, transparent 45%, ${S.vignette} 100%)`,
          pointerEvents: "none",
        }}
      />
      {overlay ? (
        <AbsoluteFill
          style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}
        >
          {overlay}
        </AbsoluteFill>
      ) : null}
    </div>
  );
};

/** Faíscas que explodem a partir de um ponto num instante. */
export const Sparks: React.FC<{
  x: number;
  y: number;
  atFrame: number;
  count?: number;
  color?: string;
  seed?: string;
}> = ({ x, y, atFrame, count = 26, color = THEME.colors.gold, seed = "s" }) => {
  const frame = useCurrentFrame();
  const t = frame - atFrame;
  if (t < 0 || t > 40) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const angle = Math.PI + random(`${seed}a${i}`) * Math.PI; // para cima
        const speed = 6 + random(`${seed}v${i}`) * 14;
        const px = x + Math.cos(angle) * speed * t;
        const py = y + Math.sin(angle) * speed * t + 0.45 * t * t;
        const size = 3 + random(`${seed}z${i}`) * 5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: size,
              height: size * 3,
              borderRadius: size,
              backgroundColor: i % 4 === 0 ? THEME.colors.goldLight : color,
              boxShadow: `0 0 12px ${color}`,
              opacity: 1 - t / 40,
              transform: `rotate(${(angle * 180) / Math.PI + 90}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

/** Clarão rápido no impacto. */
export const Flash: React.FC<{ atFrame: number; color?: string }> = ({
  atFrame,
  color = THEME.colors.goldLight,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - atFrame, [0, 2, 12], [0, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{ backgroundColor: color, opacity: o, mixBlendMode: "screen" }}
    />
  );
};

/** Ícone de check/xis desenhado (não depende de fonte de emoji). */
export const Mark: React.FC<{
  ok: boolean;
  size?: number;
  progress?: number;
}> = ({ ok, size = 44, progress = 1 }) => {
  const color = ok ? THEME.colors.green : THEME.colors.red;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      style={{ flexShrink: 0 }}
    >
      <circle cx={22} cy={22} r={21} fill={color} opacity={0.18} />
      <circle
        cx={22}
        cy={22}
        r={20}
        fill="none"
        stroke={color}
        strokeWidth={3}
      />
      {ok ? (
        <path
          d="M12 23 L19 30 L32 15"
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={32}
          strokeDashoffset={32 * (1 - progress)}
        />
      ) : (
        <g
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={progress}
        >
          <path d="M14 14 L30 30" />
          <path d="M30 14 L14 30" />
        </g>
      )}
    </svg>
  );
};

/** Etiqueta com "pop" que entra num instante. */
export const Chip: React.FC<{
  chip: TimedChip;
  size?: number;
  filled?: boolean;
}> = ({ chip, size = S.chip, filled = false }) => {
  const pop = useBeat(chip.at);
  const color = toneColor(chip.tone);
  if (pop <= 0.001) return null;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: `${THEME.spacing.xs}px ${THEME.spacing.md}px`,
        borderRadius: THEME.radii.sm,
        border: `3px solid ${color}`,
        backgroundColor: filled ? color : "rgba(10, 9, 7, 0.75)",
        color: filled ? THEME.colors.background : color,
        fontFamily: THEME.fonts.heading,
        fontWeight: THEME.fontWeights.heavy,
        fontSize: size,
        whiteSpace: "nowrap",
        transform: `scale(${pop})`,
        opacity: Math.min(1, pop),
      }}
    >
      {chip.text}
    </div>
  );
};

/** Texto grande sobre o palco, com entrada em "slam". */
export const BigText: React.FC<{
  text: string;
  at: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, at, size = S.bigText, color = THEME.colors.text, style }) => {
  const pop = useBeat(at, { damping: 12, mass: 0.7 });
  if (pop <= 0.001) return null;
  return (
    <div
      style={{
        fontFamily: THEME.fonts.heading,
        fontWeight: THEME.fontWeights.heavy,
        fontSize: size,
        lineHeight: THEME.lineHeights.tight,
        letterSpacing: -2,
        color,
        textAlign: "center",
        whiteSpace: "nowrap",
        textShadow: "0 8px 30px rgba(0,0,0,0.7)",
        transform: `scale(${interpolate(pop, [0, 1], [2.4, 1])})`,
        opacity: Math.min(1, pop * 2),
        ...style,
      }}
    >
      {text}
    </div>
  );
};

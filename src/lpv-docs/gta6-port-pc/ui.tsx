import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DocumentCapture,
  type CameraKey,
  type MarkerSpec,
  useSpring,
} from "../../visual-tests/gta6-port-teaser/components";
import { NOTICE, focusOf, rectsOf, type NoticeId } from "./data";
import {
  DOC_LAYOUT as L,
  DOC_THEME as T,
  RELIABILITY_COLOR,
  RELIABILITY_LABEL,
  type Reliability,
} from "./theme";

const C = T.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Entrada padrão: sobe e aparece com mola a partir de `at`. */
export const useEnter = (at: number, punch = false) => {
  const frame = useCurrentFrame();
  const p = useSpring(at, punch ? T.motion.punch : T.motion.smooth);
  return {
    visible: frame >= at,
    p,
    style: {
      opacity: frame >= at ? Math.min(1, p * 1.4) : 0,
      transform: `translateY(${interpolate(p, [0, 1], [36, 0])}px)`,
    } as React.CSSProperties,
  };
};

/** Some com fade a partir de `at` (frames). */
export const useExit = (at: number | undefined, frames = 8): number => {
  const frame = useCurrentFrame();
  if (at === undefined) return 1;
  return interpolate(frame, [at, at + frames], [1, 0], clamp);
};

/** Bloco posicionado em absoluto na área segura. */
export const Box: React.FC<{
  top: number;
  children: React.ReactNode;
  left?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({ top, children, left = L.left, width = L.contentWidth, style }) => (
  <div style={{ position: "absolute", top, left, width, ...style }}>{children}</div>
);

/* ------------------------------------------------------------------ */
/* Selo de confiabilidade                                              */
/* ------------------------------------------------------------------ */
export const Badge: React.FC<{
  kind: Reliability;
  at: number;
  text?: string;
  style?: React.CSSProperties;
}> = ({ kind, at, text, style }) => {
  const e = useEnter(at, true);
  const color = RELIABILITY_COLOR[kind];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 16px",
        borderRadius: T.radii.sm,
        border: `3px solid ${color}`,
        color,
        background: C.panel,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: T.sizes.badge,
        letterSpacing: T.letterSpacing.mono,
        ...e.style,
        ...style,
      }}
    >
      <span style={{ width: 12, height: 12, borderRadius: 99, background: color }} />
      {text ?? RELIABILITY_LABEL[kind]}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Linha de manchete (título curto da cena, com palavras-chave)        */
/* ------------------------------------------------------------------ */
export const HeadlineLines: React.FC<{
  lines: { text: string; at: number; marker?: boolean; color?: string }[];
  size?: number;
  top?: number;
  exitAt?: number;
}> = ({ lines, size = T.sizes.headline, top = L.headline.top, exitAt }) => {
  const frame = useCurrentFrame();
  const out = useExit(exitAt);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: L.left,
        width: L.contentWidth,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        opacity: out,
      }}
    >
      {lines.map((l, i) => (
        <PunchLine key={i} {...l} size={size} frame={frame} />
      ))}
    </div>
  );
};

const PunchLine: React.FC<{
  text: string;
  at: number;
  size: number;
  frame: number;
  marker?: boolean;
  color?: string;
}> = ({ text, at, size, frame, marker, color = C.text }) => {
  const p = useSpring(at, T.motion.punch);
  const mw = interpolate(frame, [at + 4, at + 4 + T.motion.markerFrames], [0, 100], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div>
      <div
        style={{
          display: "inline-block",
          position: "relative",
          opacity: frame >= at ? Math.min(1, p * 1.6) : 0,
          transform: `scale(${interpolate(p, [0, 1], [T.motion.punchFromScale, 1])})`,
          transformOrigin: "left center",
          fontFamily: T.fonts.display,
          fontSize: size,
          lineHeight: 1.0,
          textTransform: "uppercase",
          color: marker ? C.markerInk : color,
          textShadow: marker ? undefined : T.shadows.text,
        }}
      >
        {marker ? (
          <span
            style={{
              position: "absolute",
              left: -size * 0.06,
              top: "6%",
              bottom: "0%",
              width: `calc(${mw}% + ${size * 0.12}px)`,
              background: C.marker,
            }}
          />
        ) : null}
        <span style={{ position: "relative" }}>{text}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Documento real (aviso DMCA) com câmera e marca-texto                 */
/* ------------------------------------------------------------------ */
export const DocPanel: React.FC<{
  notice: NoticeId;
  top: number;
  height: number;
  /** Enquadramentos: trecho a centralizar e instante. */
  shots: { at: number; trecho: string; zoom?: number }[];
  marks?: { at: number; trecho: string }[];
  at?: number;
  exitAt?: number;
  label?: string;
}> = ({ notice, top, height, shots, marks = [], at = 0, exitAt, label }) => {
  const e = useEnter(at);
  const out = useExit(exitAt);
  const n = NOTICE(notice);
  const header = 58;
  const camera: CameraKey[] = [];
  shots.forEach((s, i) => {
    const y = focusOf(notice, s.trecho);
    const z = s.zoom ?? 1;
    if (i > 0) camera.push({ at: s.at, focusY: camera[camera.length - 1].focusY, zoom: camera[camera.length - 1].zoom });
    camera.push({ at: i === 0 ? 0 : s.at + 16, focusY: y, zoom: z });
  });
  const markers: MarkerSpec[] = marks.map((m) => ({ at: m.at, rects: rectsOf(notice, m.trecho) }));
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: L.left,
        width: L.contentWidth,
        height,
        borderRadius: T.radii.md,
        overflow: "hidden",
        border: `2px solid ${C.frame}`,
        boxShadow: T.shadows.card,
        background: C.inkRaised,
        ...e.style,
        opacity: (e.style.opacity as number) * out,
      }}
    >
      <div
        style={{
          height: header,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 22px",
          fontFamily: T.fonts.mono,
          fontWeight: T.fontWeights.bold,
          fontSize: 22,
          letterSpacing: "0.03em",
          color: C.textMuted,
          borderBottom: `2px solid ${C.frame}`,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span style={{ color: C.alert }}>●</span>
        {label ?? `CAPTURA REAL · AVISO DMCA DA TAKE-TWO · ${n.data}`}
      </div>
      <DocumentCapture
        capture={n}
        width={L.contentWidth}
        height={height - header}
        camera={camera}
        markers={markers}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Cartões                                                             */
/* ------------------------------------------------------------------ */
export const Card: React.FC<{
  at: number;
  top: number;
  children: React.ReactNode;
  accent?: string;
  exitAt?: number;
  width?: number;
  left?: number;
  style?: React.CSSProperties;
}> = ({ at, top, children, accent = C.marker, exitAt, width = L.contentWidth, left = L.left, style }) => {
  const e = useEnter(at, true);
  const out = useExit(exitAt);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width,
        display: "flex",
        background: C.panel,
        border: `2px solid ${C.frame}`,
        borderRadius: T.radii.md,
        boxShadow: T.shadows.card,
        overflow: "hidden",
        ...e.style,
        opacity: (e.style.opacity as number) * out,
        ...style,
      }}
    >
      <div style={{ width: 10, background: accent, flexShrink: 0 }} />
      <div style={{ padding: "24px 30px", flex: 1 }}>{children}</div>
    </div>
  );
};

export const CardLabel: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = C.textMuted,
}) => (
  <div
    style={{
      fontFamily: T.fonts.mono,
      fontWeight: T.fontWeights.bold,
      fontSize: T.sizes.label,
      letterSpacing: T.letterSpacing.mono,
      color,
      marginBottom: 10,
    }}
  >
    {children}
  </div>
);

export const CardTitle: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({
  children,
  size = T.sizes.cardTitle,
  color = C.text,
}) => (
  <div
    style={{
      fontFamily: T.fonts.ui,
      fontWeight: T.fontWeights.heavy,
      fontSize: size,
      lineHeight: 1.15,
      color,
    }}
  >
    {children}
  </div>
);

export const CardText: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = C.textMuted,
}) => (
  <div
    style={{
      fontFamily: T.fonts.ui,
      fontWeight: T.fontWeights.medium,
      fontSize: T.sizes.cardBody,
      lineHeight: 1.25,
      color,
      marginTop: 8,
    }}
  >
    {children}
  </div>
);

/** Citação curta (texto original em destaque + tradução). */
export const QuoteCard: React.FC<{
  at: number;
  top: number;
  quote: string;
  translation?: string;
  who: string;
  exitAt?: number;
  accent?: string;
}> = ({ at, top, quote, translation, who, exitAt, accent }) => (
  <Card at={at} top={top} exitAt={exitAt} accent={accent}>
    <div
      style={{
        fontFamily: T.fonts.ui,
        fontWeight: T.fontWeights.heavy,
        fontSize: T.sizes.quote,
        lineHeight: 1.15,
        color: C.text,
      }}
    >
      “{quote}”
    </div>
    {translation ? <CardText>{translation}</CardText> : null}
    <div
      style={{
        marginTop: 14,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: T.sizes.tiny,
        letterSpacing: "0.04em",
        color: C.marker,
      }}
    >
      — {who}
    </div>
  </Card>
);

/** Manchete reproduzida como texto (não é captura da página). */
export const HeadlineCard: React.FC<{
  at: number;
  top: number;
  outlet: string;
  title: string;
  exitAt?: number;
}> = ({ at, top, outlet, title, exitAt }) => (
  <Card at={at} top={top} exitAt={exitAt} accent={C.reported}>
    <CardLabel color={C.reported}>MANCHETE · {outlet.toUpperCase()}</CardLabel>
    <div
      style={{
        fontFamily: T.fonts.ui,
        fontWeight: T.fontWeights.heavy,
        fontSize: 40,
        lineHeight: 1.18,
        color: C.text,
      }}
    >
      {title}
    </div>
    <div
      style={{
        marginTop: 12,
        fontFamily: T.fonts.mono,
        fontSize: 20,
        color: C.textDim,
      }}
    >
      título reproduzido em texto · página do veículo não capturada
    </div>
  </Card>
);

/** Número grande que conta até o valor. */
export const BigNumber: React.FC<{
  at: number;
  top: number;
  value: number;
  suffix?: string;
  label: string;
  color?: string;
  countFrames?: number;
  exitAt?: number;
  size?: number;
}> = ({ at, top, value, suffix = "", label, color = C.marker, countFrames = 28, exitAt, size = T.sizes.bigNumber }) => {
  const frame = useCurrentFrame();
  const e = useEnter(at, true);
  const out = useExit(exitAt);
  const v = Math.round(
    interpolate(frame, [at, at + countFrames], [0, value], { ...clamp, easing: Easing.out(Easing.cubic) }),
  );
  return (
    <Box top={top} style={{ ...e.style, opacity: (e.style.opacity as number) * out }}>
      <div
        style={{
          fontFamily: T.fonts.display,
          fontSize: size,
          lineHeight: 0.95,
          color,
          textShadow: T.shadows.text,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {v.toLocaleString("pt-BR")}
        {suffix}
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: T.fonts.ui,
          fontWeight: T.fontWeights.heavy,
          fontSize: 44,
          lineHeight: 1.15,
          color: C.text,
        }}
      >
        {label}
      </div>
    </Box>
  );
};

/** Pílula informativa com cor própria. */
export const Pill: React.FC<{
  at: number;
  children: React.ReactNode;
  color?: string;
  strike?: boolean;
}> = ({ at, children, color = C.text, strike }) => {
  const e = useEnter(at, true);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 26px",
        borderRadius: T.radii.pill,
        border: `2px solid ${color}`,
        background: C.panel,
        fontFamily: T.fonts.ui,
        fontWeight: T.fontWeights.heavy,
        fontSize: 40,
        color,
        textDecoration: strike ? "line-through" : undefined,
        ...e.style,
      }}
    >
      {children}
    </div>
  );
};

/** Captura real de uma página do GitHub (bloco principal, sem estilos). */
export const PageCapture: React.FC<{
  at: number;
  top: number;
  src: string;
  url: string;
  height: number;
  exitAt?: number;
}> = ({ at, top, src, url, height, exitAt }) => {
  const e = useEnter(at);
  const out = useExit(exitAt);
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [at, at + 120], [1, 1.06], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: L.left,
        width: L.contentWidth,
        height,
        borderRadius: T.radii.md,
        overflow: "hidden",
        border: `2px solid ${C.frame}`,
        boxShadow: T.shadows.card,
        background: "#FFFFFF",
        ...e.style,
        opacity: (e.style.opacity as number) * out,
      }}
    >
      <div
        style={{
          height: 58,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 22px",
          background: C.inkRaised,
          fontFamily: T.fonts.mono,
          fontWeight: T.fontWeights.bold,
          fontSize: 22,
          color: C.textMuted,
        }}
      >
        <span style={{ color: C.alert }}>●</span>
        CAPTURA REAL · {url}
      </div>
      <div style={{ padding: 26, transform: `scale(${zoom})`, transformOrigin: "0 0" }}>
        <Img src={staticFile(src)} style={{ width: L.contentWidth - 52 }} />
      </div>
    </div>
  );
};

/** Fundo: documento real desfocado + escurecimento (atmosfera, nunca informação). */
export const Backdrop: React.FC<{ notice: NoticeId; trecho: string; durationFrames: number }> = ({
  notice,
  trecho,
  durationFrames,
}) => {
  const y = focusOf(notice, trecho);
  return (
    <AbsoluteFill>
      <DocumentCapture
        capture={NOTICE(notice)}
        width={L.width}
        height={L.height}
        camera={[
          { at: 0, focusY: y, zoom: 2.4 },
          { at: durationFrames, focusY: y + 60, zoom: 2.75 },
        ]}
        imageFilter="blur(5px) brightness(0.2) contrast(1.1)"
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${C.scrim} 0%, rgba(6,7,10,0.55) 50%, ${C.scrim} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Barra superior: marca, capítulo e progresso por cena. */
export const DocTopBar: React.FC<{
  chapter: string;
  index: number;
  total: number;
  progress: number;
}> = ({ chapter, index, total, progress }) => (
  <div
    style={{
      position: "absolute",
      top: L.topBar.top,
      left: L.left,
      width: L.contentWidth,
      height: L.topBar.height,
      display: "flex",
      alignItems: "center",
      gap: 18,
    }}
  >
    <div
      style={{
        fontFamily: T.fonts.display,
        fontSize: 38,
        color: C.markerInk,
        background: C.marker,
        padding: "2px 14px",
        borderRadius: T.radii.sm,
      }}
    >
      LPV
    </div>
    <div
      style={{
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: 24,
        letterSpacing: T.letterSpacing.mono,
        color: C.textMuted,
        whiteSpace: "nowrap",
      }}
    >
      {String(index + 1).padStart(2, "0")} · {chapter}
    </div>
    <div style={{ flex: 1, display: "flex", gap: 5 }}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          style={{ flex: 1, height: 6, borderRadius: 99, background: C.frame, overflow: "hidden" }}
        >
          <div
            style={{
              width: `${i < index ? 100 : i === index ? progress * 100 : 0}%`,
              height: "100%",
              background: C.text,
            }}
          />
        </div>
      ))}
    </div>
  </div>
);

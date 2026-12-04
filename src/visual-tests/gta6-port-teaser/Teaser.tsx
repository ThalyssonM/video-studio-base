import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  Callout,
  Chip,
  CutFlash,
  DocumentCapture,
  FilmFinish,
  Kicker,
  PunchText,
  SourceLine,
  Stamp,
  TopBar,
  useSpring,
} from "./components";
import { CAPTURES, SOURCE_LINES } from "./evidence";
import { loadTeaserFonts } from "./fonts";
import { TEASER_LAYOUT as L } from "./layout";
import { TEASER_THEME as T } from "./theme";
import {
  CUES,
  DURATION_SECONDS,
  NARRATION_OFFSET,
  SHOTS,
  SHOT_ORDER,
  f,
} from "./timeline";

loadTeaserFonts();

const C = T.colors;
const AUDIO = "visual-tests/gta6-port-teaser/audio/";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Fundo: captura real desfocada e escurecida, ocupando o quadro. */
const DocBackdrop: React.FC<{
  focusY: [number, number];
  zoom: [number, number];
  durationFrames: number;
  brightness?: number;
}> = ({ focusY, zoom, durationFrames, brightness = 0.32 }) => (
  <AbsoluteFill>
    <DocumentCapture
      capture={CAPTURES.leonida}
      width={L.width}
      height={L.height}
      camera={[
        { at: 0, focusY: focusY[0], zoom: zoom[0] },
        { at: durationFrames, focusY: focusY[1], zoom: zoom[1] },
      ]}
      imageFilter={`blur(4px) brightness(${brightness}) contrast(1.15)`}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${C.scrim} 0%, rgba(6,7,10,0.35) 45%, ${C.scrim} 100%)`,
      }}
    />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Plano 1 — gancho: "GTA 6 já roda no PC"                             */
/* ------------------------------------------------------------------ */
const HookShot: React.FC = () => {
  const c = CUES.hook;
  const dur = f(SHOTS.hook.to - SHOTS.hook.from);
  return (
    <AbsoluteFill>
      <DocBackdrop focusY={[700, 720]} zoom={[2.4, 2.9]} durationFrames={dur} />
      <Kicker at={0}>PORT NÃO OFICIAL · DEZ/2026</Kicker>
      <div
        style={{
          position: "absolute",
          top: L.hero.top,
          left: L.left,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <PunchText at={f(c.gta)} size={T.fontSizes.hero}>
          GTA 6
        </PunchText>
        <PunchText at={f(c.roda)} size={T.fontSizes.headline}>
          já está rodando
        </PunchText>
        <div>
          <PunchText at={f(c.pc)} size={T.fontSizes.headline} marker>
            no PC
          </PunchText>
        </div>
        <div style={{ marginTop: 34 }}>
          <Stamp at={f(c.stamp)}>NÃO OFICIAL</Stamp>
        </div>
      </div>
      <SourceLine text={SOURCE_LINES.notice} at={f(0.3)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Plano 2 — o vazamento e a recompilação (evidência com marca-texto)  */
/* ------------------------------------------------------------------ */
const EvidenceCard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const p = useSpring(0);
  const header = 60;
  return (
    <div
      style={{
        position: "absolute",
        top: L.evidence.top,
        left: L.left,
        width: L.evidence.width,
        height: L.evidence.height,
        borderRadius: T.radii.md,
        overflow: "hidden",
        border: `2px solid ${C.frame}`,
        boxShadow: T.shadows.card,
        background: C.inkRaised,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [0.96, 1])})`,
      }}
    >
      <div
        style={{
          height: header,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "0 24px",
          fontFamily: T.fonts.mono,
          fontWeight: T.fontWeights.bold,
          fontSize: 24,
          letterSpacing: "0.04em",
          color: C.textMuted,
          borderBottom: `2px solid ${C.frame}`,
        }}
      >
        <span style={{ color: C.alert }}>●</span>
        CAPTURA REAL · AVISO DMCA · TAKE-TWO → GITHUB
      </div>
      {children}
    </div>
  );
};

const LeakShot: React.FC = () => {
  const frame = useCurrentFrame();
  const c = CUES.leak;
  const lead = CAPTURES.leonida;
  const cardInnerHeight = L.evidence.height - 60;
  const moveAt = f(c.move);
  const headlineSwap = interpolate(
    frame,
    [f(c.headlineB) - 4, f(c.headlineB)],
    [1, 0],
    clamp,
  );
  const calloutSwap = interpolate(
    frame,
    [f(c.calloutRecomp) - 4, f(c.calloutRecomp)],
    [1, 0],
    clamp,
  );
  return (
    <AbsoluteFill>
      <DocBackdrop
        focusY={[1200, 700]}
        zoom={[2.2, 2.4]}
        durationFrames={f(SHOTS.leak.to - SHOTS.leak.from)}
        brightness={0.18}
      />
      <Kicker at={f(c.kicker)}>O QUE ACONTECEU</Kicker>
      <div
        style={{
          position: "absolute",
          top: L.headline.top,
          left: L.left,
          opacity: headlineSwap,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <PunchText at={f(c.headlineA)} size={T.fontSizes.headline - 20}>
          Versão de Xbox
        </PunchText>
        <div>
          <PunchText at={f(c.headlineA) + 5} size={T.fontSizes.headline - 20} marker>
            vazada
          </PunchText>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: L.headline.top,
          left: L.left,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <PunchText at={f(c.headlineB)} size={T.fontSizes.headline - 20}>
          Recompilada
        </PunchText>
        <div>
          <PunchText at={f(c.headlineB) + 5} size={T.fontSizes.headline - 20} marker>
            por fãs
          </PunchText>
        </div>
      </div>

      <EvidenceCard>
        <DocumentCapture
          capture={lead}
          width={L.evidence.width}
          height={cardInnerHeight}
          camera={[
            { at: 0, focusY: 1250, zoom: 1.0 },
            { at: moveAt, focusY: 1230, zoom: 1.0 },
            { at: moveAt + 14, focusY: 740, zoom: 1.0 },
            { at: f(SHOTS.leak.to - SHOTS.leak.from), focusY: 725, zoom: 1.0 },
          ]}
          markers={[
            { rects: lead.highlights.leak.rects, at: f(c.markLeak) },
            {
              rects: lead.highlights.recompilation.rects,
              at: f(c.markRecomp),
            },
          ]}
        />
      </EvidenceCard>

      <div style={{ opacity: calloutSwap }}>
        <Callout at={f(c.calloutLeak)} top={1236}>
          20/11/2026: arquivos de uma build de Xbox Series de GTA VI vazaram
        </Callout>
      </div>
      <Callout at={f(c.calloutRecomp)} top={1236}>
        “Recompilação nativa para PC da versão de Xbox”
      </Callout>
      <SourceLine text={SOURCE_LINES.notice} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Plano 3 — a reação da Take-Two (avisos DMCA em leque + contador)    */
/* ------------------------------------------------------------------ */
const NoticeCard: React.FC<{
  capture: (typeof CAPTURES)[keyof typeof CAPTURES];
  at: number;
  index: number;
}> = ({ capture, at, index }) => {
  const p = useSpring(at, T.motion.punch);
  const R = L.reaction;
  const rot = [-7, 5, -2][index] ?? 0;
  const dx = [-70, 60, 0][index] ?? 0;
  const dy = [20, 50, 90][index] ?? 0;
  return (
    <div
      style={{
        position: "absolute",
        top: R.cardsTop + dy,
        left: L.left + (L.contentWidth - R.cardWidth) / 2 + dx,
        width: R.cardWidth,
        height: R.cardHeight,
        borderRadius: T.radii.md,
        overflow: "hidden",
        boxShadow: T.shadows.card,
        border: `2px solid ${C.frame}`,
        transform: `translateX(${interpolate(p, [0, 1], [900, 0])}px) rotate(${rot}deg)`,
      }}
    >
      <DocumentCapture
        capture={capture}
        width={R.cardWidth}
        height={R.cardHeight}
        camera={[{ at: 0, focusY: 170, zoom: 1.0 }]}
        markers={[{ rects: capture.highlights.network.rects, at: at + 6 }]}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "14px 20px",
          background: C.ink,
          fontFamily: T.fonts.mono,
          fontWeight: T.fontWeights.bold,
          fontSize: 24,
          color: C.text,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{capture.repo}</span>
        <span style={{ color: C.alert }}>{capture.noticeDate}</span>
      </div>
    </div>
  );
};

const ReactionShot: React.FC = () => {
  const frame = useCurrentFrame();
  const c = CUES.reaction;
  const dur = f(SHOTS.reaction.to - SHOTS.reaction.from);
  const count = Math.round(
    interpolate(frame, [f(c.counter), dur - 4], [0, CAPTURES.leonida.network], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const order = [CAPTURES.kelvaroq, CAPTURES.scarlettport, CAPTURES.leonida];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Kicker at={0} color={C.alert}>
        A REAÇÃO
      </Kicker>
      <div
        style={{
          position: "absolute",
          top: L.headline.top,
          left: L.left,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <PunchText at={f(c.headline)} size={T.fontSizes.headline - 20}>
          A Take-Two
        </PunchText>
        <PunchText at={f(c.headline) + 4} size={T.fontSizes.headline - 20} color={C.alert}>
          reagiu
        </PunchText>
      </div>
      {order.map((cap, i) => (
        <NoticeCard key={cap.repo} capture={cap} at={f(c.cards[i])} index={i} />
      ))}
      <div
        style={{
          position: "absolute",
          top: L.reaction.counterTop,
          left: L.left,
          display: "flex",
          alignItems: "baseline",
          gap: 22,
          opacity: frame >= f(c.counter) ? 1 : 0,
        }}
      >
        <span
          style={{
            fontFamily: T.fonts.display,
            fontSize: T.fontSizes.counter - 70,
            color: C.marker,
            textShadow: T.shadows.text,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {count.toLocaleString("pt-BR")}
        </span>
        <span
          style={{
            fontFamily: T.fonts.ui,
            fontWeight: T.fontWeights.heavy,
            fontSize: 38,
            lineHeight: 1.1,
            color: C.text,
            textShadow: T.shadows.text,
          }}
        >
          repositórios removidos
          <br />
          em um só aviso
        </span>
      </div>
      <SourceLine text={SOURCE_LINES.notices} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Plano 4 — a pergunta                                                */
/* ------------------------------------------------------------------ */
const QuestionShot: React.FC = () => {
  const frame = useCurrentFrame();
  const c = CUES.question;
  const dur = f(SHOTS.question.to - SHOTS.question.from);
  const outro = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: outro }}>
      <DocBackdrop
        focusY={[700, 1200]}
        zoom={[3.0, 3.4]}
        durationFrames={dur}
        brightness={0.2}
      />
      <Kicker at={0}>A PERGUNTA</Kicker>
      <div
        style={{
          position: "absolute",
          top: L.question.top - 100,
          left: L.left,
          width: L.contentWidth,
          display: "flex",
          flexWrap: "wrap",
          columnGap: 30,
          rowGap: 16,
          alignItems: "baseline",
        }}
      >
        {c.words.map((w) => (
          <PunchText
            key={w.text}
            at={f(w.at)}
            size={T.fontSizes.question}
            marker={"key" in w && w.key}
          >
            {w.text}
          </PunchText>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: L.question.chipsTop,
          left: L.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: T.fonts.mono,
            fontWeight: T.fontWeights.bold,
            fontSize: 26,
            letterSpacing: T.letterSpacing.mono,
            color: C.textMuted,
            opacity: frame >= f(c.chips[0]) ? 1 : 0,
          }}
        >
          NOS PORTS NÃO OFICIAIS, HOJE:
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <Chip at={f(c.chips[0])}>~12 a 30 FPS</Chip>
          <Chip at={f(c.chips[1])}>texturas faltando</Chip>
          <Chip at={f(c.chips[2])}>áudio quebrado</Chip>
        </div>
      </div>
      <SourceLine text={SOURCE_LINES.research} />
    </AbsoluteFill>
  );
};

const SHOT_COMPONENTS = {
  hook: HookShot,
  leak: LeakShot,
  reaction: ReactionShot,
  question: QuestionShot,
} as const;

/** TESTE VISUAL — abertura de ~10 s do mini-documentário sobre o port de GTA 6. */
export type TeaserProps = {
  /** Arquivo da narração (relativo a public/visual-tests/gta6-port-teaser/audio/). */
  narrationFile?: string;
  /** Início da narração no vídeo, em segundos. */
  narrationOffset?: number;
};

export const Gta6PortTeaser: React.FC<TeaserProps> = ({
  narrationFile = "narracao.wav",
  narrationOffset = NARRATION_OFFSET,
}) => {
  const segments = SHOT_ORDER.map((name) => ({
    from: f(SHOTS[name].from),
    to: f(SHOTS[name].to),
  }));
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {SHOT_ORDER.map((name) => {
        const Shot = SHOT_COMPONENTS[name];
        const from = f(SHOTS[name].from);
        const dur = f(SHOTS[name].to) - from;
        return (
          <Sequence key={name} name={name} from={from} durationInFrames={dur}>
            <Shot />
            {from > 0 ? <CutFlash /> : null}
          </Sequence>
        );
      })}
      <TopBar segments={segments} />
      <FilmFinish />
      <Sequence from={f(narrationOffset)} name="Narração">
        <Audio src={staticFile(AUDIO + narrationFile)} volume={1} />
      </Sequence>
      <Audio src={staticFile(AUDIO + "trilha.wav")} volume={0.7} />
    </AbsoluteFill>
  );
};

export const TEASER_DURATION_FRAMES = f(DURATION_SECONDS);

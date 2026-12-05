import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { oscillate } from "../../lib/motion";
import type { StageDemo } from "../../types/script";
import { ChannelIcon } from "../explainer/AppWindow";
import {
  BigText,
  Chip,
  Flash,
  Mark,
  Sparks,
  Stage,
  impactShake,
  useAtFrame,
  useBeat,
} from "./primitives";
import { TrophyIcon } from "./TrophyIcon";

type Props = Extract<StageDemo, { kind: "trophy" }>;

const { width: W } = LAYOUT.stage;
const S = THEME.stage;

const ChipColumn: React.FC<{ chips: Props["chips"] }> = ({ chips }) => (
  <div
    style={{
      position: "absolute",
      top: THEME.spacing.lg,
      left: THEME.spacing.lg,
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: THEME.spacing.sm,
    }}
  >
    {(chips ?? []).map((c, i) => (
      <Chip key={i} chip={c} />
    ))}
  </div>
);

/** Troféu que cai no palco escuro com impacto, faíscas e texto grande. */
const Drop: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const impact = useAtFrame(p.impactAt ?? 1);
  const fallFrames = 14;
  const size = 170;
  const landTop = 150;
  const t = interpolate(frame, [impact - fallFrames, impact], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const top = interpolate(t * t, [0, 1], [-size * 1.6, landTop]);
  const squash = useBeat((p.impactAt ?? 1) + 0.001, { damping: 8, mass: 0.4 });
  const sy = frame >= impact ? 1 - 0.12 * (1 - squash) : 1;
  const shake = impactShake(frame, impact);
  const glow = interpolate(frame - impact, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Stage
      shakeY={shake}
      overlay={
        <>
          <ChipColumn chips={p.chips} />
          {p.text ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 360 }}>
              <BigText
                text={p.text}
                at={p.textAt ?? 0}
                color={THEME.colors.orange}
              />
            </div>
          ) : null}
          <Flash atFrame={impact} />
        </>
      }
    >
      <div
        style={{
          position: "absolute",
          left: W / 2 - 220,
          top: landTop + size * 1.25 - 40,
          width: 440,
          height: 80,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, ${THEME.colors.gold} 0%, transparent 70%)`,
          opacity: 0.35 * glow,
        }}
      />
      {frame >= impact - fallFrames ? (
        <div
          style={{
            position: "absolute",
            left: W / 2 - size / 2,
            top,
            transform: `scaleY(${sy})`,
            transformOrigin: "50% 100%",
            filter: `drop-shadow(0 0 ${30 * glow}px ${THEME.colors.gold})`,
          }}
        >
          <TrophyIcon size={size} id="drop" />
        </div>
      ) : null}
      <Sparks x={W / 2} y={landTop + size * 1.25} atFrame={impact} count={34} />
    </Stage>
  );
};

/** Troféu pequeno e solitário; câmera se aproxima; número com impacto. */
const Alone: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const numberFrame = useAtFrame(p.numberAt ?? 0);
  const size = 80;
  const shake = impactShake(frame, numberFrame, 14);
  const label = useBeat(p.textAt ?? 0, THEME.motion.springEnter);
  return (
    <Stage
      zoomTo={S.cameraPush}
      shakeX={shake}
      overlay={
        <>
          <ChipColumn chips={p.chips} />
          {p.number ? (
            <div style={{ position: "absolute", right: 70, top: 40 }}>
              <BigText
                text={p.number}
                at={p.numberAt ?? 0}
                size={S.bigNumber}
                color={THEME.colors.orange}
              />
            </div>
          ) : null}
          {p.text ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 34,
                textAlign: "center",
                fontFamily: THEME.fonts.heading,
                fontWeight: THEME.fontWeights.heavy,
                fontSize: 56,
                color: THEME.colors.text,
                opacity: label,
                transform: `translateY(${(1 - label) * 30}px)`,
              }}
            >
              {p.text}
            </div>
          ) : null}
          <Flash atFrame={numberFrame} color={THEME.colors.orange} />
        </>
      }
    >
      <div
        style={{
          position: "absolute",
          left: W / 2 - 160,
          top: 300,
          width: 320,
          height: 60,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, rgba(255,236,200,0.22) 0%, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: W / 2 - size / 2,
          top: 330 - size * 1.25 + oscillate(frame, fps, 4) * 2,
        }}
      >
        <TrophyIcon size={size} id="alone" />
      </div>
    </Stage>
  );
};

/** Troféu girando, metade verde e metade vermelha, com as duas respostas. */
const Verdict: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Gira meia volta a cada ciclo e para de frente (as metades trocam de lado).
  const t = frame / fps;
  const cycle = 2.6;
  const spin = 0.7;
  const local = interpolate(t % cycle, [cycle - spin, cycle], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = local * local * (3 - 2 * local);
  const turn = Math.cos(Math.PI * (Math.floor(t / cycle) + eased));
  const yes = useBeat(p.yes?.at ?? 0);
  const no = useBeat(p.no?.at ?? 0);
  const end = useBeat(p.endCardAt ?? 999, THEME.motion.springEnter);
  const side = (v: { text: string } | undefined, pop: number, ok: boolean) =>
    v ? (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: THEME.spacing.sm,
          width: W / 2 - 50,
          transform: `scale(${pop})`,
          opacity: Math.min(1, pop),
          fontFamily: THEME.fonts.heading,
          fontWeight: THEME.fontWeights.heavy,
          fontSize: 44,
          color: ok ? THEME.colors.green : THEME.colors.red,
          whiteSpace: "nowrap",
        }}
      >
        {v.text}
        <Mark ok={ok} size={44} progress={Math.min(1, pop)} />
      </div>
    ) : null;

  return (
    <Stage
      overlay={
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 36,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0 10px",
            }}
          >
            {side(p.yes, yes, true)}
            {side(p.no, no, false)}
          </div>
          {p.no ? (
            <div
              style={{
                position: "absolute",
                left: W / 2 - 34,
                bottom: 40,
                width: 68,
                height: 52,
                borderRadius: THEME.radii.sm,
                backgroundColor: THEME.colors.backgroundRaised,
                color: THEME.colors.textMuted,
                fontFamily: THEME.fonts.heading,
                fontWeight: THEME.fontWeights.bold,
                fontSize: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: Math.min(1, no),
              }}
            >
              ou
            </div>
          ) : null}
          <ChipColumn chips={p.chips} />
          {p.endCardAt !== undefined && end > 0.001 ? (
            <AbsoluteFill
              style={{
                backgroundColor: THEME.colors.background,
                opacity: Math.min(1, end * 1.5),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: THEME.spacing.lg,
              }}
            >
              <div
                style={{
                  transform: `scale(${0.6 + 0.4 * end}) rotate(${(1 - end) * -20}deg)`,
                }}
              >
                <ChannelIcon size={150} />
              </div>
              <div
                style={{
                  fontFamily: THEME.fonts.heading,
                  fontWeight: THEME.fontWeights.heavy,
                  fontSize: 120,
                  letterSpacing: 12,
                  color: THEME.colors.text,
                  transform: `translateY(${(1 - end) * 40}px)`,
                }}
              >
                LP<span style={{ color: THEME.colors.orange }}>V</span>
              </div>
            </AbsoluteFill>
          ) : null}
        </>
      }
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 25% 40%, ${THEME.colors.green}33 0%, transparent 45%), radial-gradient(circle at 75% 40%, ${THEME.colors.red}33 0%, transparent 45%)`,
        }}
      />
      <div style={{ position: "absolute", left: W / 2 - 110, top: 40 }}>
        <TrophyIcon
          size={220}
          turn={turn}
          leftLight={THEME.colors.green}
          rightLight={THEME.colors.red}
          id="verdict"
        />
      </div>
      <Sparks
        x={W / 2}
        y={150}
        atFrame={useAtFrame(p.yes?.at ?? 0)}
        color={THEME.colors.green}
        seed="y"
        count={16}
      />
      <Sparks
        x={W / 2}
        y={150}
        atFrame={useAtFrame(p.no?.at ?? 0)}
        color={THEME.colors.red}
        seed="n"
        count={16}
      />
    </Stage>
  );
};

export const TrophyStage: React.FC<Props> = (p) =>
  p.mode === "drop" ? (
    <Drop {...p} />
  ) : p.mode === "alone" ? (
    <Alone {...p} />
  ) : (
    <Verdict {...p} />
  );

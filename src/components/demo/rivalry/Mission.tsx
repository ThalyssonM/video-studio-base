import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { Hourglass } from "./illustrations";
import { Stage, Stamp, UiLabel, useBetween, useCue } from "./kit";

const C = THEME.colors;

/**
 * Caso sem provas (descartado) → espera de anos → "missão" com
 * itens marcados em sequência.
 */
export const Mission: React.FC<{
  question: string;
  verdict: string;
  verdictAt: number;
  ignoreAt: number;
  waitLabel: string;
  waitCount: number;
  waitUnit: string;
  waitAt: number;
  waitEndAt: number;
  title: string;
  titleAt: number;
  steps: { text: string; at: number }[];
}> = ({
  question,
  verdict,
  verdictAt,
  ignoreAt,
  waitLabel,
  waitCount,
  waitUnit,
  waitAt,
  waitEndAt,
  title,
  titleAt,
  steps,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caseIn = useCue(0.05);
  const fly = useCue(ignoreAt, { damping: 30 });
  const wait = useCue(waitAt);
  const waitP = useBetween(waitAt + 0.1, waitEndAt);
  const mission = useCue(titleAt, THEME.motion.springPop);
  const waitOut = useCue(titleAt);
  const qBounce = Math.abs(Math.sin(frame / 7)) * 8;

  return (
    <Stage shakeAt={[verdictAt, titleAt]}>
      {/* caso: quem começou? */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: THEME.spacing.md,
          opacity: caseIn * (1 - fly),
          transform: `translate(${fly * -520}px, ${fly * 80}px) rotate(${fly * -25}deg)`,
        }}
      >
        <div
          style={{
            fontSize: THEME.fontSizes.score * 1.1,
            fontWeight: THEME.fontWeights.heavy,
            color: C.orange,
            transform: `translateY(${-qBounce}px)`,
          }}
        >
          ?
        </div>
        <div
          style={{
            fontSize: THEME.fontSizes.impact * 0.8,
            fontWeight: THEME.fontWeights.heavy,
          }}
        >
          {question}
        </div>
        <div style={{ position: "absolute", top: 230 }}>
          <Stamp
            text={verdict}
            at={verdictAt}
            color={C.red}
            rotate={-10}
            size={THEME.fontSizes.impact * 0.75}
          />
        </div>
      </div>
      {/* espera */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: interpolate(waitOut, [0, 1], [130, 24]),
          display: "flex",
          alignItems: "center",
          gap: THEME.spacing.md,
          opacity: wait,
          transform: `scale(${interpolate(waitOut, [0, 1], [1, 0.8])})`,
          transformOrigin: "left center",
        }}
      >
        <Hourglass
          size={interpolate(waitOut, [0, 1], [130, 70])}
          progress={waitP}
        />
        <div style={{ flex: 1 }}>
          <UiLabel text={waitLabel} />
          <div
            style={{
              fontSize: THEME.fontSizes.score * 0.7,
              fontWeight: THEME.fontWeights.heavy,
              color: C.amber,
            }}
          >
            {Math.round(waitCount * waitP)} {waitUnit}
          </div>
          <div
            style={{
              height: 14,
              borderRadius: THEME.radii.pill,
              backgroundColor: C.backgroundRaised,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${waitP * 100}%`,
                height: "100%",
                backgroundColor: C.amber,
              }}
            />
          </div>
        </div>
      </div>
      {/* missão */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 150,
          padding: THEME.spacing.md,
          borderRadius: THEME.radii.md,
          backgroundColor: C.backgroundRaised,
          border: `3px solid ${C.rivalA}`,
          transform: `scale(${mission})`,
          opacity: Math.min(1, mission * 1.3),
          display: "flex",
          flexDirection: "column",
          gap: THEME.spacing.sm,
        }}
      >
        <div
          style={{
            fontSize: THEME.fontSizes.label,
            fontWeight: THEME.fontWeights.heavy,
            color: C.rivalA,
            letterSpacing: 3,
          }}
        >
          {title}
        </div>
        {steps.map((s) => (
          <Step key={s.text} text={s.text} at={s.at} fps={fps} frame={frame} />
        ))}
      </div>
    </Stage>
  );
};

const Step: React.FC<{
  text: string;
  at: number;
  fps: number;
  frame: number;
}> = ({ text, at, fps, frame }) => {
  const done = frame >= at * fps;
  const check = useCue(at, THEME.motion.springPop);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.sm,
        fontSize: THEME.fontSizes.label * 1.15,
        fontWeight: THEME.fontWeights.bold,
        color: done ? C.text : C.textSpoken,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: THEME.radii.sm,
          border: `3px solid ${done ? C.green : C.textSpoken}`,
          backgroundColor: done ? C.green : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg
          width={30}
          height={30}
          viewBox="0 0 36 36"
          style={{ transform: `scale(${check})` }}
        >
          <path
            d="M8 18.5 L15 25 L28 11"
            stroke={C.text}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {text}
    </div>
  );
};

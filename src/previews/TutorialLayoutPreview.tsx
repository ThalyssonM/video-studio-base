import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { MascotCue } from "../components/mascot/actions";
import { MascotSlot } from "../components/mascot/MascotSlot";
import { CaptionBand } from "../components/tutorial/CaptionBand";
import { Callout } from "../components/tutorial/Callout";
import { ClickPulse } from "../components/tutorial/ClickPulse";
import { Highlight } from "../components/tutorial/Highlight";
import { LayoutGuides } from "../components/tutorial/LayoutGuides";
import { ScreenStage } from "../components/tutorial/ScreenStage";
import {
  FULL_RECT,
  toStageRect,
  type CameraKey,
  type StageTransform,
} from "../components/tutorial/stageCamera";
import { ShortText, StepHeader } from "../components/tutorial/StepHeader";
import { THEME } from "../config/theme";
import type { Caption } from "../types/script";
import {
  MOCK_ITEMS,
  MOCK_REGIONS,
  MOCK_SIZE,
  MockRecording,
} from "./MockRecording";

/**
 * PRÉVIA DO LAYOUT VERTICAL DE TUTORIAL (docs/DIRECAO_TUTORIAIS.md), para
 * aprovação. Usa uma gravação de exemplo e uma narração fictícia só como
 * texto; não faz parte do pipeline de produções.
 */

export const TUTORIAL_PREVIEW_SECONDS = 15;

/** Momentos da "narração" (s). */
const T = {
  typeStart: 2.4,
  typeEnd: 4.4,
  send: 4.6,
  click: 5.4,
  result: 6.4,
  answered: 9.4,
  done: 12.6,
};

const CAMERA: CameraKey[] = [
  { at: 0, rect: FULL_RECT },
  // Caixa de mensagem: escala ~1,0 (legível no celular)
  { at: 2.0, rect: { x: 0.333, y: 0.3, w: 0.44, h: 0.7 } },
  // Botão de enviar: escala ~1,5
  { at: T.send, rect: { x: 0.636, y: 0.62, w: 0.3, h: 0.5 } },
  // Resposta: escala ~0,95
  { at: T.result, rect: { x: 0.333, y: 0.12, w: 0.47, h: 0.66 } },
  // Plano geral final (contexto, ~2 s)
  { at: T.done, rect: FULL_RECT },
];

const CAPTIONS: Caption[] = [
  { text: "Vamos pedir uma lista de tarefas", startMs: 200, endMs: 2000 },
  { text: "Clique na caixa e escreva o pedido", startMs: 2000, endMs: 4600 },
  { text: "Depois, clique em enviar", startMs: 4600, endMs: 6400 },
  { text: "A resposta aparece em segundos", startMs: 6400, endMs: 9400 },
  { text: "Pronto: a semana está organizada", startMs: 9400, endMs: 12600 },
  { text: "Agora é a sua vez!", startMs: 12600, endMs: 14800 },
];

/** Ações do mascote sincronizadas com a narração. */
const MASCOT_CUES: MascotCue[] = [
  { action: "wave", at: 0.3 },
  { action: "point", at: 2.3, direction: "up-left" },
  { action: "point", at: 4.7, direction: "up-right" },
  { action: "watch", at: 6.5, duration: 2.9 },
  { action: "surprised", at: 9.4 },
  { action: "hop", at: 10.6 },
  { action: "cheer", at: 12.6 },
  { action: "encourage", at: 13.9 },
];

const STEPS = [
  { from: 0, to: T.result, step: 1, label: "escreve o pedido" },
  {
    from: T.result,
    to: TUTORIAL_PREVIEW_SECONDS,
    step: 2,
    label: "vê o resultado",
  },
];

const SHORT_TEXTS = [
  { from: 0, to: 2.0, text: "Novo chat" },
  { from: 2.0, to: T.send, text: "Escreva o pedido" },
  { from: T.send, to: T.result, text: "Clique em enviar" },
  { from: T.result, to: T.answered, text: "A IA responde" },
  { from: T.answered, to: T.done, text: "Lista pronta!" },
  { from: T.done, to: TUTORIAL_PREVIEW_SECONDS, text: "Sua vez!" },
];

const Overlays: React.FC<{ tr: StageTransform; fps: number }> = ({
  tr,
  fps,
}) => {
  const f = (s: number) => Math.round(s * fps);
  const input = toStageRect(MOCK_REGIONS.input, tr);
  const send = toStageRect(MOCK_REGIONS.send, tr);
  const response = toStageRect(MOCK_REGIONS.response, tr);
  const sendCenter = {
    x: send.left + send.width / 2,
    y: send.top + send.height / 2,
  };
  return (
    <>
      <Sequence from={f(2.6)} durationInFrames={f(T.send - 2.6)} layout="none">
        <Highlight rect={input} />
      </Sequence>
      <Sequence
        from={f(T.send + 0.4)}
        durationInFrames={f(T.result - T.send - 0.4)}
        layout="none"
      >
        <Highlight rect={send} spotlight={false} />
        <Callout
          text="Enviar"
          target={{
            x: sendCenter.x,
            y: send.top - THEME.tutorial.highlightPadding,
          }}
          startFrame={4}
        />
        <ClickPulse
          x={sendCenter.x}
          y={sendCenter.y}
          startFrame={f(T.click - T.send - 0.4)}
        />
      </Sequence>
      <Sequence
        from={f(T.answered)}
        durationInFrames={f(T.done - T.answered)}
        layout="none"
      >
        <Highlight rect={response} />
      </Sequence>
    </>
  );
};

export const TutorialLayoutPreview: React.FC<{ showGuides?: boolean }> = ({
  showGuides = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const typed = interpolate(t, [T.typeStart, T.typeEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const responseItems = interpolate(
    t,
    [T.result + 0.6, T.answered - 0.4],
    [0, MOCK_ITEMS.length],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.background }}>
      {STEPS.map((s) => (
        <Sequence
          key={s.step}
          from={f(s.from)}
          durationInFrames={f(s.to - s.from)}
          layout="none"
        >
          <StepHeader step={s.step} total={STEPS.length} label={s.label} />
        </Sequence>
      ))}
      {SHORT_TEXTS.map((s) => (
        <Sequence
          key={s.text}
          from={f(s.from)}
          durationInFrames={f(s.to - s.from)}
          layout="none"
        >
          <ShortText text={s.text} startFrame={3} />
        </Sequence>
      ))}

      <ScreenStage
        recording={MOCK_SIZE}
        camera={CAMERA}
        overlay={(tr) => <Overlays tr={tr} fps={fps} />}
      >
        <MockRecording
          typed={typed}
          sent={t >= T.click}
          responseItems={responseItems}
        />
      </ScreenStage>

      <CaptionBand captions={CAPTIONS} />
      <MascotSlot cues={MASCOT_CUES} />

      {showGuides ? <LayoutGuides /> : null}
    </AbsoluteFill>
  );
};

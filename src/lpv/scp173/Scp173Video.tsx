/**
 * LPV · SCP-173 — "Eu sobrevivi à criatura que mata quando você pisca".
 * Animação lowpoly cinematográfica de terror sincronizada com a narração original
 * (o áudio é usado sem alterações e é a única trilha sonora).
 */
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LPV } from "../../config/lpvTheme";
import { LpvCanvas } from "../engine/LpvCanvas";
import type { PostParams } from "../engine/PostFX";
import { warmHumans } from "../models/Human";
import { warmScp173 } from "../models/Scp173";
import { shotAt } from "./shots";

export const NARRATION_SRC = "productions/scp-173-sobrevivente/narracao.mp3";

warmScp173();
warmHumans();

export const Scp173Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const shot = shotAt(T);
  const ctx = { t: T - shot.start, T, frame, fps, dur: shot.end - shot.start };
  const g = LPV.grades[shot.grade];
  const post: PostParams = {
    ...g,
    lift: [...g.lift],
    gain: [...g.gain],
    frame,
    blink: 0,
    fade: 0,
    blur: 0,
    double: 0,
    distort: 0,
    flash: [0, 0, 0],
    ...shot.post?.(ctx),
  };
  return (
    <AbsoluteFill style={{ backgroundColor: LPV.palette.black }}>
      <Audio src={staticFile(NARRATION_SRC)} />
      <LpvCanvas post={post}>{shot.render(ctx)}</LpvCanvas>
    </AbsoluteFill>
  );
};

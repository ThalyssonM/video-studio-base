import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FilmFinish } from "../../components/documentary/Atmosphere";
import { DocCaptions } from "../../components/documentary/Overlays";
import { VIDEO } from "../../config/video";
import { CAPTIONS } from "./captions";
import { XF } from "./kit";
import { CAPTIONS_HIDDEN, NARRATION, SCENES, SOUNDTRACK, TOTAL_SECONDS } from "./timeline";
import type { SceneProps } from "./types";

const Shell: React.FC<{ C: React.FC<SceneProps>; d: number; fadeIn: boolean }> = ({ C, d, fadeIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - XF) / fps;
  const opacity = fadeIn
    ? interpolate(frame, [0, XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <C t={t} d={d} />
    </AbsoluteFill>
  );
};

/** "A Epidemia de Dança de 1518" — documentário histórico vertical. */
export const Dance1518Video: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((s, i) => {
        const end = SCENES[i + 1]?.start ?? TOTAL_SECONDS;
        const startF = Math.round(s.start * fps);
        const endF = Math.round(end * fps);
        const from = i === 0 ? -XF : startF - XF;
        return (
          <Sequence key={s.id} name={s.id} from={from} durationInFrames={endF - from + 1}>
            <Shell C={s.C} d={end - s.start} fadeIn={i > 0} />
          </Sequence>
        );
      })}
      <FilmFinish />
      <DocCaptions chunks={CAPTIONS} hidden={CAPTIONS_HIDDEN} />
      <Audio name="Narração" src={staticFile(NARRATION)} volume={1} />
      <Audio name="Trilha e ambiente" src={staticFile(SOUNDTRACK)} volume={0.6} />
    </AbsoluteFill>
  );
};

export const Dance1518: React.FC = () => (
  <Composition
    id="EpidemiaDanca1518"
    component={Dance1518Video}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={Math.round(TOTAL_SECONDS * VIDEO.fps)}
  />
);

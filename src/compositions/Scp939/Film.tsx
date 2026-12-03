import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { HORROR } from "../../config/theme";
import { SHOTS } from "./timeline";

export const SCP939_AUDIO = {
  /** Narração original, intocada (volume 1). */
  narration: "productions/scp-939/narracao.mp3",
  /** Trilha de ambiência + efeitos, já mixada abaixo da voz (scripts/scp-939/sound_design.py). */
  soundscape: "productions/scp-939/soundscape.flac",
} as const;

/** Filme completo: planos em sequência + narração + paisagem sonora. */
export const Scp939Film: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: HORROR.colors.void }}>
      {SHOTS.map(({ id, start, end, Component }) => {
        const from = Math.round(start * fps);
        const to = Math.round(end * fps);
        return (
          <Sequence key={id} name={id} from={from} durationInFrames={to - from} premountFor={fps}>
            <Component start={start} end={end} />
          </Sequence>
        );
      })}
      {withAudio ? (
        <>
          <Audio src={staticFile(SCP939_AUDIO.narration)} volume={1} />
          <Audio src={staticFile(SCP939_AUDIO.soundscape)} volume={1} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

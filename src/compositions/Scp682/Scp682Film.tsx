import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  staticFile,
} from "remotion";
import { CINEMATIC } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { secondsToFrames } from "../../lib/time";
import { FilmLook } from "../../cinematic/post/Overlays";
import cues from "./cues.json";
import { SHOT_COMPONENTS } from "./shots";

/** Compensa a lei de pan do upmix mono → estéreo (0,7071 por canal). */
const MONO_TO_STEREO = Math.SQRT2;

/**
 * SCP-682 — relato de sobrevivência (terror low-poly, 1080x1920, 30 fps).
 * Cada cena acompanha um trecho da narração (ver cues.json). Sem texto na tela.
 * Áudio: narração original intacta (ganho final 1,0) + trilha de efeitos/ambiente
 * gerada por scripts/sound/scp682_sound_design.py, já mixada abaixo da voz.
 */
export const Scp682Film: React.FC<{ withAudio?: boolean }> = ({
  withAudio = true,
}) => {
  const fps = VIDEO.fps;
  return (
    <AbsoluteFill style={{ background: CINEMATIC.colors.void }}>
      {cues.shots.map(([id, from, to]) => {
        const Shot = SHOT_COMPONENTS[id as string];
        const f0 = secondsToFrames(from as number, fps);
        const f1 = secondsToFrames(to as number, fps);
        return (
          <Sequence
            key={id as string}
            name={id as string}
            from={f0}
            durationInFrames={f1 - f0}
            premountFor={0}
          >
            {Shot ? <Shot start={from as number} /> : null}
          </Sequence>
        );
      })}
      <FilmLook />
      {withAudio ? (
        <>
          {/* A narração é mono: no upmix para estéreo o Remotion aplica -3 dB por canal.
              √2 devolve exatamente as amostras originais em L e R (ganho final 1,0). */}
          <Audio
            name="Narração (original)"
            src={staticFile(cues.narration.src)}
            volume={MONO_TO_STEREO}
          />
          <Audio
            name="Efeitos e ambiente"
            src={staticFile(cues.sfxStem)}
            volume={1}
          />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const Scp682: React.FC = () => (
  <Composition
    id="SCP682"
    component={Scp682Film}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={secondsToFrames(cues.durationSeconds, VIDEO.fps)}
    defaultProps={{ withAudio: true }}
  />
);

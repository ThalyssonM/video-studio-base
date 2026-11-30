import { Audio, Sequence, interpolate, useVideoConfig } from "remotion";
import { resolveAsset } from "../../lib/assets";
import { secondsToFrames } from "../../lib/time";
import type { AudioClip, MusicTrack, SoundEffect } from "../../types/script";

type Props = {
  narration?: AudioClip;
  music?: MusicTrack;
  soundEffects?: SoundEffect[];
  /** Força o ducking da trilha (ex.: quando as cenas têm narração própria). */
  duckMusic?: boolean;
};

/**
 * Camada de áudio do vídeo: narração, trilha sonora e efeitos.
 * - A trilha recebe fade-in/fade-out e é reduzida (ducking) quando há narração.
 * - Cada efeito sonoro toca a partir de `atSeconds` do vídeo.
 */
export const AudioLayer: React.FC<Props> = ({
  narration,
  music,
  soundEffects,
  duckMusic,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  const musicVolume = (f: number): number => {
    if (!music) {
      return 0;
    }
    const base = music.volume ?? 0.5;
    const level =
      narration || duckMusic ? (music.duckedVolume ?? base * 0.4) : base;
    const fade = Math.max(1, secondsToFrames(music.fadeSeconds ?? 1, fps));
    const safeFade = Math.min(fade, Math.floor(durationInFrames / 2));
    if (safeFade < 1) {
      return level;
    }
    return interpolate(
      f,
      [0, safeFade, durationInFrames - safeFade, durationInFrames],
      [0, level, level, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  };

  return (
    <>
      {narration ? (
        <Audio
          name="Narração"
          src={resolveAsset(narration.src)}
          volume={narration.volume ?? 1}
        />
      ) : null}
      {music ? (
        <Audio
          name="Trilha"
          src={resolveAsset(music.src)}
          loop={music.loop ?? true}
          loopVolumeCurveBehavior="extend"
          volume={musicVolume}
        />
      ) : null}
      {(soundEffects ?? []).map((sfx, i) => (
        <Sequence
          key={`${sfx.src}-${i}`}
          name={`SFX ${i + 1}`}
          from={secondsToFrames(sfx.atSeconds, fps)}
          layout="none"
        >
          <Audio src={resolveAsset(sfx.src)} volume={sfx.volume ?? 1} />
        </Sequence>
      ))}
    </>
  );
};

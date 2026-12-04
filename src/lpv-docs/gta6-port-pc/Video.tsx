import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CutFlash, FilmFinish } from "../../visual-tests/gta6-port-teaser/components";
import { loadTeaserFonts } from "../../visual-tests/gta6-port-teaser/fonts";
import { CHAPTERS, SCENE_COMPONENTS } from "./scenes";
import { DOC_THEME as T } from "./theme";
import { SCENE_FRAMES, sceneById, sec } from "./timing";
import { DocTopBar } from "./ui";

loadTeaserFonts();

const AUDIO_DIR = "lpv-docs/gta6-port-pc/narracao/";

export type DocVideoProps = {
  /** Trilha/SFX mixada à parte (arquivo em public/lpv-docs/gta6-port-pc/). */
  trilha?: string;
};

const TopBarLive: React.FC<{ index: number; dur: number; chapter: string }> = ({
  index,
  dur,
  chapter,
}) => {
  const frame = useCurrentFrame();
  return (
    <DocTopBar
      chapter={chapter}
      index={index}
      total={SCENE_FRAMES.length}
      progress={Math.min(1, frame / Math.max(1, dur - 1))}
    />
  );
};

/** LPV · GTA 6 no PC: o que existe de verdade (vídeo completo). */
export const GtaPcDoc: React.FC<DocVideoProps> = ({ trilha }) => (
  <AbsoluteFill style={{ background: T.colors.ink }}>
    {SCENE_FRAMES.map((s, i) => {
      const Scene = SCENE_COMPONENTS[s.id];
      const timing = sceneById(s.id);
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <Scene />
          <TopBarLive index={i} dur={s.dur} chapter={CHAPTERS[s.id]} />
          {timing.provisorio ? null : (
            <Sequence from={sec(timing.audioEm)} name={`voz ${s.id}`}>
              <Audio src={staticFile(AUDIO_DIR + timing.arquivo)} />
            </Sequence>
          )}
          {i > 0 ? (
            <Sequence durationInFrames={T.cut.flashFrames} name="corte">
              <AbsoluteFill style={{ opacity: T.cut.flashOpacity / 0.55 }}>
                <CutFlash durationFrames={T.cut.flashFrames} />
              </AbsoluteFill>
            </Sequence>
          ) : null}
        </Sequence>
      );
    })}
    {trilha ? <Audio src={staticFile(`lpv-docs/gta6-port-pc/${trilha}`)} /> : null}
    <FilmFinish />
  </AbsoluteFill>
);

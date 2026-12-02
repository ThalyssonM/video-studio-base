import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { FilmFinish } from "../../horror/fx/PostFx";
import { ShotContext } from "../../horror/shot";
import { AUDIO } from "./beats";
import { SHOTS } from "./timeline";

/**
 * LPV — SCP-096 | animação cinematográfica de terror (lowpoly).
 * Narração original intacta; cada tomada é uma sequência ancorada nas batidas.
 * Sem legendas nem textos sobrepostos.
 */
export const Scp096Video: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s) => {
        const from = Math.round(s.start * fps);
        const to = Math.round(s.end * fps);
        return (
          <Sequence key={s.id} name={s.id} from={from} durationInFrames={Math.max(1, to - from)} premountFor={0}>
            <ShotContext.Provider value={{ id: s.id, start: from / fps, end: to / fps }}>
              <s.Comp />
            </ShotContext.Provider>
          </Sequence>
        );
      })}
      <FilmFinish />
      <Audio src={staticFile(AUDIO.src)} />
    </AbsoluteFill>
  );
};

import { AbsoluteFill, Img, OffthreadVideo, useVideoConfig } from "remotion";
import { resolveAsset } from "../../lib/assets";
import { secondsToFrames } from "../../lib/time";
import type { MediaSource } from "../../types/script";

type Props = {
  media: MediaSource;
};

/** Exibe uma imagem ou um vídeo ocupando todo o quadro. */
export const MediaLayer: React.FC<Props> = ({ media }) => {
  const { fps } = useVideoConfig();
  const src = resolveAsset(media.src);
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: media.fit ?? "cover",
  };

  return (
    <AbsoluteFill>
      {media.kind === "image" ? (
        <Img src={src} style={style} />
      ) : (
        <OffthreadVideo
          src={src}
          style={style}
          muted={!media.withAudio}
          trimBefore={
            media.startAtSeconds
              ? secondsToFrames(media.startAtSeconds, fps)
              : undefined
          }
        />
      )}
    </AbsoluteFill>
  );
};

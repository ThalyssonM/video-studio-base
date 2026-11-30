import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

type Props = {
  durationInFrames: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  children: React.ReactNode;
};

/**
 * Aplica fade de entrada e saída a uma cena.
 * Deve ser usado dentro de uma <Sequence>, pois lê o frame local.
 */
export const SceneFade: React.FC<Props> = ({
  durationInFrames,
  fadeInFrames,
  fadeOutFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const fadeOut =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [durationInFrames - fadeOutFrames, durationInFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      {children}
    </AbsoluteFill>
  );
};

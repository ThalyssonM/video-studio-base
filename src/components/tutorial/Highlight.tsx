import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";

type Props = {
  /** Retângulo em px do palco. */
  rect: { left: number; top: number; width: number; height: number };
  /** Frame local de entrada. */
  startFrame?: number;
  /** Escurece tudo ao redor (foco). */
  spotlight?: boolean;
};

/** Destaque: contorno laranja que se desenha ao redor do elemento, com foco opcional. */
export const Highlight: React.FC<Props> = ({
  rect,
  startFrame = 0,
  spotlight = true,
}) => {
  const frame = useCurrentFrame();
  const {
    highlightPadding: pad,
    highlightStroke,
    highlightRadius,
  } = THEME.tutorial;
  const draw = interpolate(
    frame,
    [startFrame, startFrame + THEME.motion.highlightDrawFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const w = rect.width + pad * 2;
  const h = rect.height + pad * 2;
  const perimeter = 2 * (w + h);
  return (
    <>
      {spotlight ? (
        <div
          style={{
            position: "absolute",
            left: rect.left - pad,
            top: rect.top - pad,
            width: w,
            height: h,
            borderRadius: highlightRadius,
            boxShadow: `0 0 0 4000px ${THEME.colors.spotlightDim}`,
            opacity: draw,
          }}
        />
      ) : null}
      <svg
        style={{
          position: "absolute",
          left: rect.left - pad,
          top: rect.top - pad,
          overflow: "visible",
        }}
        width={w}
        height={h}
      >
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={highlightRadius}
          fill="none"
          stroke={THEME.colors.orange}
          strokeWidth={highlightStroke}
          strokeDasharray={perimeter}
          strokeDashoffset={perimeter * (1 - draw)}
          strokeLinecap="round"
        />
      </svg>
    </>
  );
};

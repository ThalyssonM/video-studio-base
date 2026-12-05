import { THEME } from "../../config/theme";

type Props = {
  size: number;
  /** Luz colorida nas metades esquerda/direita (modo veredito). */
  leftLight?: string;
  rightLight?: string;
  /** -1..1: simula a rotação (largura aparente e lado do brilho). */
  turn?: number;
  id?: string;
};

/** Formas do troféu; `paint` preenche taça, alças e base. */
const Shape: React.FC<{ paint: string; base: string; star: string }> = ({
  paint,
  base,
  star,
}) => (
  <>
    <path
      d="M48 40 C10 40 10 105 62 112"
      fill="none"
      stroke={paint}
      strokeWidth={12}
    />
    <path
      d="M152 40 C190 40 190 105 138 112"
      fill="none"
      stroke={paint}
      strokeWidth={12}
    />
    <path
      d="M40 22 H160 C160 95 135 135 100 140 C65 135 40 95 40 22 Z"
      fill={paint}
    />
    <path
      d="M100 50 L108 70 L130 71 L113 84 L119 105 L100 93 L81 105 L87 84 L70 71 L92 70 Z"
      fill={star}
    />
    <rect x="88" y="138" width="24" height="40" fill={paint} />
    <rect x="60" y="176" width="80" height="18" rx="4" fill={paint} />
    <rect x="46" y="194" width="108" height="34" rx="6" fill={base} />
  </>
);

/** Troféu genérico (taça, alças, haste e base), desenhado em SVG. */
export const TrophyIcon: React.FC<Props> = ({
  size,
  leftLight,
  rightLight,
  turn = 1,
  id = "t",
}) => {
  const C = THEME.colors;
  const sx = Math.max(0.08, Math.abs(turn));
  const flip = turn < 0;
  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 200 250"
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C.goldDeep} />
          <stop offset={flip ? 0.72 : 0.28} stopColor={C.goldLight} />
          <stop offset="0.55" stopColor={C.gold} />
          <stop offset="1" stopColor={C.goldDeep} />
        </linearGradient>
        <clipPath id={`${id}-l`}>
          <rect x="-20" y="0" width="120" height="250" />
        </clipPath>
        <clipPath id={`${id}-r`}>
          <rect x="100" y="0" width="120" height="250" />
        </clipPath>
      </defs>
      <g transform={`translate(100 0) scale(${sx} 1) translate(-100 0)`}>
        <Shape paint={`url(#${id}-g)`} base={C.goldDeep} star={C.goldLight} />
        {leftLight ? (
          <g clipPath={`url(#${id}-${flip ? "r" : "l"})`} opacity={0.62}>
            <Shape paint={leftLight} base={leftLight} star={leftLight} />
          </g>
        ) : null}
        {rightLight ? (
          <g clipPath={`url(#${id}-${flip ? "l" : "r"})`} opacity={0.62}>
            <Shape paint={rightLight} base={rightLight} star={rightLight} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

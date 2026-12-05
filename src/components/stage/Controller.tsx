import { THEME } from "../../config/theme";

/** Controle genérico de videogame dentro de uma embalagem lacrada (plástico com brilho). */
export const SealedController: React.FC<{ width: number; shine: number }> = ({
  width,
  shine,
}) => {
  const C = THEME.colors;
  return (
    <svg width={width} height={width * 0.75} viewBox="0 0 320 240">
      <defs>
        <linearGradient id="pad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.robotBodyLight} />
          <stop offset="1" stopColor={C.robotBody} />
        </linearGradient>
        <linearGradient id="wrap" x1="0" y1="0" x2="1" y2="1">
          <stop
            offset={Math.max(0, shine - 0.12)}
            stopColor="#fff"
            stopOpacity="0"
          />
          <stop offset={shine} stopColor="#fff" stopOpacity="0.55" />
          <stop
            offset={Math.min(1, shine + 0.12)}
            stopColor="#fff"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      {/* caixa */}
      <rect
        x="8"
        y="8"
        width="304"
        height="224"
        rx="18"
        fill={C.backgroundRaised}
        stroke={C.textSpoken}
        strokeWidth="3"
      />
      {/* controle */}
      <path
        d="M70 80 Q160 60 250 80 Q290 90 296 160 Q300 200 268 196 Q246 192 226 160 H94 Q74 192 52 196 Q20 200 24 160 Q30 90 70 80 Z"
        fill="url(#pad)"
      />
      <rect x="78" y="104" width="14" height="44" rx="4" fill={C.textSpoken} />
      <rect x="63" y="119" width="44" height="14" rx="4" fill={C.textSpoken} />
      {[
        [232, 104],
        [252, 124],
        [212, 124],
        [232, 144],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="9"
          fill={i === 0 ? C.orange : C.textMuted}
        />
      ))}
      <circle cx="128" cy="150" r="16" fill={C.background} />
      <circle cx="192" cy="150" r="16" fill={C.background} />
      {/* plástico */}
      <rect x="8" y="8" width="304" height="224" rx="18" fill="url(#wrap)" />
      <rect
        x="8"
        y="8"
        width="304"
        height="224"
        rx="18"
        fill="#fff"
        opacity="0.05"
      />
      {/* lacre */}
      <rect
        x="150"
        y="0"
        width="20"
        height="240"
        fill={C.orange}
        opacity="0.9"
      />
    </svg>
  );
};

import { THEME } from "../../config/theme";

/** Ampulheta: `progress` 0→1 escoa a areia de cima para baixo. */
export const Hourglass: React.FC<{
  height: number;
  progress: number;
  frame: number;
}> = ({ height, progress, frame }) => {
  const C = THEME.colors;
  const p = Math.min(1, Math.max(0, progress));
  const topLevel = 20 + 60 * p; // superfície da areia de cima desce
  const bottomLevel = 160 - 55 * p; // pilha de baixo sobe
  return (
    <svg width={height * 0.65} height={height} viewBox="0 0 120 184">
      <defs>
        <clipPath id="hg-top">
          <path d="M18 14 H102 Q102 60 64 90 H56 Q18 60 18 14 Z" />
        </clipPath>
        <clipPath id="hg-bottom">
          <path d="M56 94 H64 Q102 124 102 170 H18 Q18 124 56 94 Z" />
        </clipPath>
      </defs>
      <rect x="8" y="2" width="104" height="12" rx="4" fill={C.goldDeep} />
      <rect x="8" y="170" width="104" height="12" rx="4" fill={C.goldDeep} />
      <path
        d="M18 14 H102 Q102 60 64 92 Q102 124 102 170 H18 Q18 124 56 92 Q18 60 18 14 Z"
        fill="rgba(255,255,255,0.06)"
        stroke={C.textMuted}
        strokeWidth="3"
      />
      <rect
        x="0"
        y={topLevel}
        width="120"
        height="100"
        fill={C.orange}
        clipPath="url(#hg-top)"
      />
      <path
        d={`M18 170 L60 ${bottomLevel} L102 170 Z`}
        fill={C.orange}
        clipPath="url(#hg-bottom)"
      />
      {p < 1 ? (
        <line
          x1="60"
          y1="90"
          x2="60"
          y2="168"
          stroke={C.orange}
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeDashoffset={-frame * 2}
        />
      ) : null}
    </svg>
  );
};

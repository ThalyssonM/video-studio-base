import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../../config/theme";
import { oscillate } from "../../../lib/motion";

/**
 * Ilustrações genéricas e originais em SVG (sem personagens ou marcas
 * de terceiros). Cores em THEME.colors.illustration.
 */
const C = THEME.colors;
const I = THEME.colors.illustration;

/** Menino genérico de gorro verde com pompom, tocando flauta doce. */
export const FluteKid: React.FC<{ size?: number; playing: number }> = ({
  size = 300,
  playing,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sway = oscillate(frame, fps, 1.2) * 4 * playing;
  const bob = Math.abs(oscillate(frame, fps, 0.6)) * 6 * playing;
  return (
    <svg width={size} height={size} viewBox="0 0 300 300">
      <g transform={`translate(0 ${-bob}) rotate(${sway} 150 260)`}>
        {/* corpo */}
        <rect
          x={92}
          y={190}
          width={116}
          height={110}
          rx={50}
          fill={C.textMuted}
        />
        {/* cabeça */}
        <circle cx={150} cy={140} r={66} fill={I.skin} />
        {/* cabelo aparecendo sob o gorro */}
        <path
          d="M 88 128 Q 96 150 104 128 Q 112 150 120 128 L 120 110 L 88 110 Z"
          fill={I.hair}
        />
        <path
          d="M 212 128 Q 204 150 196 128 Q 188 150 180 128 L 180 110 L 212 110 Z"
          fill={I.hair}
        />
        {/* gorro (beanie) com barra e pompom */}
        <path d="M 82 122 Q 84 50 150 46 Q 216 50 218 122 Z" fill={C.rivalA} />
        <rect x={78} y={110} width={144} height={26} rx={13} fill={I.capDark} />
        <circle cx={150} cy={40} r={18} fill={I.capDark} />
        {/* olhos fechados (tocando concentrado) e bochechas */}
        <path
          d="M 120 146 Q 128 152 136 146"
          stroke={C.surfaceText}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 164 146 Q 172 152 180 146"
          stroke={C.surfaceText}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={114} cy={166} r={9} fill={C.orangeSoft} />
        <circle cx={186} cy={166} r={9} fill={C.orangeSoft} />
        {/* flauta doce na boca, inclinada para baixo */}
        <g transform="rotate(28 150 178)">
          <rect x={144} y={172} width={14} height={120} rx={7} fill={I.wood} />
          <rect
            x={142}
            y={172}
            width={18}
            height={16}
            rx={6}
            fill={I.woodDark}
          />
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={151}
              cy={206 + i * 18}
              r={3.5}
              fill={I.woodHole}
            />
          ))}
        </g>
        {/* mãos */}
        <circle cx={128} cy={214} r={13} fill={I.skin} />
        <circle cx={112} cy={246} r={13} fill={I.skin} />
      </g>
    </svg>
  );
};

/** Nota musical simples (colcheia). */
export const MusicNote: React.FC<{ size?: number; color?: string }> = ({
  size = 44,
  color = C.orange,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <ellipse cx={13} cy={31} rx={8} ry={6} fill={color} />
    <rect x={19} y={6} width={4} height={26} fill={color} />
    <path d="M 23 6 Q 34 10 32 20 Q 30 13 23 13 Z" fill={color} />
  </svg>
);

/** Buquê de flores genérico. */
export const Bouquet: React.FC<{ size?: number }> = ({ size = 200 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    {[-30, -10, 10, 30].map((a, i) => (
      <path
        key={a}
        d={`M 100 190 L ${100 + a * 1.4} ${70 + (i % 2) * 14}`}
        stroke={I.leaf}
        strokeWidth={6}
      />
    ))}
    {[
      [60, 66, 0],
      [100, 46, 1],
      [140, 66, 2],
      [80, 90, 3],
      [122, 92, 0],
      [100, 76, 2],
    ].map(([x, y, c], i) => (
      <g key={i}>
        {[0, 72, 144, 216, 288].map((r) => (
          <circle
            key={r}
            cx={x + Math.cos((r * Math.PI) / 180) * 12}
            cy={y + Math.sin((r * Math.PI) / 180) * 12}
            r={11}
            fill={I.petals[c]}
          />
        ))}
        <circle cx={x} cy={y} r={7} fill={C.amber} />
      </g>
    ))}
    <path d="M 64 128 L 136 128 L 116 196 L 84 196 Z" fill={C.surface} />
    <path
      d="M 82 150 Q 100 140 118 150"
      stroke={C.orange}
      strokeWidth={8}
      fill="none"
    />
  </svg>
);

/** Cofre de banco aberto com sacos de dinheiro e alarme girando. */
export const BankVault: React.FC<{ size?: number }> = ({ size = 220 }) => {
  const frame = useCurrentFrame();
  const angle = (frame * 9) % 360;
  return (
    <svg width={size} height={size} viewBox="0 0 220 220">
      <rect x={20} y={40} width={180} height={170} rx={18} fill={I.metalDark} />
      <circle cx={110} cy={125} r={66} fill={I.vaultInner} />
      {/* porta aberta, deslocada */}
      <g transform="translate(150 125) scale(0.35 1) translate(-110 -125)">
        <circle cx={110} cy={125} r={66} fill={I.metal} />
        <circle cx={110} cy={125} r={22} fill={I.metalDark} />
      </g>
      {/* sacos de dinheiro */}
      {[
        [86, 150],
        [118, 156],
        [100, 128],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={20} fill={I.money} />
          <rect
            x={x - 6}
            y={y - 28}
            width={12}
            height={10}
            rx={3}
            fill={I.money}
          />
          <text
            x={x}
            y={y + 8}
            textAnchor="middle"
            fontSize={22}
            fontWeight={800}
            fill={C.stage}
          >
            $
          </text>
        </g>
      ))}
      {/* sirene */}
      <rect x={92} y={14} width={36} height={26} rx={8} fill={C.red} />
      <g transform={`rotate(${angle} 110 26)`}>
        <path d="M 110 26 L 200 6 L 200 46 Z" fill={C.redSoft} />
      </g>
    </svg>
  );
};

/** Templo genérico sobre a água. `smooth` = versão remasterizada. */
export const WaterTemple: React.FC<{
  width: number;
  height: number;
  smooth: boolean;
  shadow: number;
}> = ({ width, height, smooth, shadow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cols = [70, 140, 210, 280];
  const waterY = 250;
  const wave = (x: number) =>
    smooth
      ? Math.sin(x / 26 + t * 2.2) * 6
      : Math.round(Math.sin(x / 40 + Math.floor(t * 4)) * 1) * 10;
  const pts = Array.from({ length: 25 }, (_, i) => {
    const x = (i / 24) * 360;
    return `${x},${waterY + wave(x)}`;
  }).join(" ");
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 340"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="sky-r" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={I.sky} />
          <stop offset="100%" stopColor={I.skyLight} />
        </linearGradient>
        <linearGradient id="col-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={I.stone} />
          <stop offset="100%" stopColor={I.stoneDark} />
        </linearGradient>
        <linearGradient id="water-r" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={I.waterLight} />
          <stop offset="100%" stopColor={I.water} />
        </linearGradient>
      </defs>
      <rect
        width={360}
        height={340}
        fill={smooth ? "url(#sky-r)" : I.skyFlat}
      />
      {/* frontão */}
      <path
        d="M 40 92 L 180 40 L 320 92 Z"
        fill={smooth ? "url(#col-r)" : I.stone}
      />
      <rect
        x={40}
        y={92}
        width={280}
        height={18}
        fill={smooth ? "url(#col-r)" : I.stoneDark}
      />
      {cols.map((x) => (
        <g key={x}>
          {smooth ? (
            <ellipse
              cx={x + 18 + 26 * shadow}
              cy={waterY - 4}
              rx={24}
              ry={8}
              fill="rgba(0,0,0,0.45)"
              opacity={shadow}
            />
          ) : null}
          <rect
            x={x}
            y={110}
            width={smooth ? 30 : 32}
            height={waterY - 110}
            rx={smooth ? 10 : 0}
            fill={smooth ? "url(#col-r)" : I.stone}
          />
          {smooth ? (
            <rect
              x={x + 4}
              y={116}
              width={6}
              height={waterY - 126}
              rx={3}
              fill="rgba(255,255,255,0.35)"
            />
          ) : (
            <rect
              x={x + 16}
              y={110}
              width={16}
              height={waterY - 110}
              fill={I.stoneDark}
            />
          )}
        </g>
      ))}
      <polygon
        points={`0,340 ${pts} 360,340`}
        fill={smooth ? "url(#water-r)" : I.water}
      />
      {smooth ? (
        <polygon
          points={`0,340 ${pts} 360,340`}
          fill="rgba(255,255,255,0.08)"
          transform="translate(0 10)"
        />
      ) : null}
    </svg>
  );
};

/** Brilho de quatro pontas (efeito "bonito"). */
export const Sparkle: React.FC<{ size?: number; color?: string }> = ({
  size = 36,
  color = C.text,
}) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    <path
      d="M22 2 C24 15 29 20 42 22 C29 24 24 29 22 42 C20 29 15 24 2 22 C15 20 20 15 22 2 Z"
      fill={color}
    />
  </svg>
);

/** Estrela de avaliação. */
export const Star: React.FC<{ size?: number; color?: string }> = ({
  size = 56,
  color = C.amber,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z"
      fill={color}
    />
  </svg>
);

/** Silhueta de avatar genérico. */
export const Avatar: React.FC<{ size?: number; color?: string }> = ({
  size = 96,
  color = C.textSpoken,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx={24} cy={24} r={24} fill={C.backgroundRaised} />
    <circle cx={24} cy={19} r={8} fill={color} />
    <path d="M 9 40 Q 24 24 39 40" fill={color} />
  </svg>
);

/** Ampulheta com areia escorrendo (0→1). */
export const Hourglass: React.FC<{ size?: number; progress: number }> = ({
  size = 90,
  progress,
}) => {
  const top = 34 * (1 - progress);
  const bottom = 34 * progress;
  return (
    <svg width={size} height={size} viewBox="0 0 60 80">
      <rect x={6} y={2} width={48} height={6} rx={3} fill={C.orange} />
      <rect x={6} y={72} width={48} height={6} rx={3} fill={C.orange} />
      <path
        d="M 12 8 L 48 8 L 32 40 L 48 72 L 12 72 L 28 40 Z"
        fill="none"
        stroke={C.textMuted}
        strokeWidth={3}
      />
      <path
        d={`M ${30 - top / 2} ${40 - top * 0.9} L ${30 + top / 2} ${40 - top * 0.9} L 30 40 Z`}
        fill={C.amber}
      />
      <path
        d={`M ${30 - bottom / 2} 71 L ${30 + bottom / 2} 71 L 30 ${71 - bottom * 0.8} Z`}
        fill={C.amber}
      />
      {progress > 0 && progress < 1 ? (
        <rect x={29} y={40} width={2} height={30} fill={C.amber} />
      ) : null}
    </svg>
  );
};

/** Coroa (topo do ranking). */
export const Crown: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 40 30">
    <path
      d="M 2 26 L 4 6 L 13 15 L 20 2 L 27 15 L 36 6 L 38 26 Z"
      fill={C.amber}
    />
  </svg>
);

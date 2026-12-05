import React from "react";
import { interpolate, random } from "remotion";
import { C, FONT, FS, FW, R, S } from "./kit";

/**
 * Arte original do vídeo (SVG/CSS). Nada aqui reproduz arte, logotipo ou
 * mapa oficial da Rockstar: o mapa de Leonida é uma silhueta genérica de
 * península, e o horizonte é uma ilustração própria.
 */

// ------------------------------------------------------------------ ícones
type IconProps = { size?: number; color?: string };

export const IconCheck: React.FC<IconProps> = ({ size = 34, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" stroke={C.background} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconCross: React.FC<IconProps> = ({ size = 34, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke={C.background} strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const IconRepo: React.FC<IconProps> = ({ size = 30, color = C.textMuted }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16H7.5A2.5 2.5 0 0 0 5 20.5z" />
    <path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5" />
  </svg>
);

export const IconBranch: React.FC<IconProps> = ({ size = 30, color = C.textMuted }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="6" cy="5" r="2.5" />
    <circle cx="6" cy="19" r="2.5" />
    <circle cx="18" cy="7" r="2.5" />
    <path d="M6 7.5v9M18 9.5c0 5-12 3-12 7" />
  </svg>
);

export const IconDoc: React.FC<IconProps> = ({ size = 30, color = C.textMuted }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M6 2h8l5 5v15H6z" />
    <path d="M14 2v5h5M9 12h7M9 16h7" />
  </svg>
);

export const IconFolder: React.FC<IconProps> = ({ size = 30, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill={color} />
  </svg>
);

export const IconScales: React.FC<IconProps> = ({ size = 160, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round">
    <path d="M50 12v70M30 86h40M18 26h64" />
    <circle cx="50" cy="12" r="4" fill={color} />
    <path d="M18 26l-12 28h24zM82 26l-12 28h24z" strokeLinejoin="round" />
    <path d="M6 54a12 8 0 0 0 24 0M70 54a12 8 0 0 0 24 0" />
  </svg>
);

export const IconServer: React.FC<{ alert?: number; size?: number }> = ({ alert = 0, size = 220 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(10 ${8 + i * 27})`}>
        <rect width="80" height="22" rx="4" fill={C.backgroundRaised} stroke={C.glassBorder} strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5].map((j) => (
          <rect key={j} x={8 + j * 7} y="8" width="4" height="6" rx="1" fill={C.textSpoken} />
        ))}
        <circle cx="66" cy="11" r="3.2" fill={i % 2 === 0 ? C.orange : C.green} opacity={0.4 + 0.6 * alert} />
      </g>
    ))}
  </svg>
);

// ------------------------------------------------------------------ monitor
/** Monitor de PC desenhado em CSS; o conteúdo da tela vem como filho. */
export const Monitor: React.FC<{
  width?: number;
  children?: React.ReactNode;
  glow?: number;
}> = ({ width = 640, children, glow = 0.5 }) => {
  const h = width * 0.58;
  return (
    <div style={{ width, position: "relative" }}>
      <div
        style={{
          width,
          height: h,
          borderRadius: R.sm,
          background: "#050506",
          border: `14px solid ${C.robotBody}`,
          boxShadow: `0 40px 90px ${C.shadowDeep}, 0 0 ${120 * glow}px ${C.orangeSoft}`,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {children}
        {/* reflexo do vidro */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(125deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 38%)",
            pointerEvents: "none",
          }}
        />
      </div>
      <div
        style={{
          width: width * 0.12,
          height: width * 0.09,
          margin: "0 auto",
          background: `linear-gradient(${C.robotBodyLight}, ${C.robotBody})`,
        }}
      />
      <div
        style={{
          width: width * 0.36,
          height: 14,
          margin: "0 auto",
          borderRadius: R.pill,
          background: C.robotBodyLight,
        }}
      />
    </div>
  );
};

/** Console genérico (caixa escura com ventilação), sem desenho de marca. */
export const ConsoleBox: React.FC<{ label: string; width?: number; glow?: number }> = ({
  label,
  width = 240,
  glow = 0.4,
}) => (
  <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
    <div
      style={{
        width,
        height: width * 1.15,
        borderRadius: R.md,
        background: `linear-gradient(160deg, ${C.robotBodyLight}, ${C.robotBody} 45%, #121316)`,
        border: `2px solid ${C.glassBorder}`,
        boxShadow: `0 30px 60px ${C.shadowDeep}, 0 0 ${80 * glow}px ${C.orangeSoft}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 7 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: width * 0.18,
            right: width * 0.18,
            top: width * (0.12 + i * 0.07),
            height: 5,
            borderRadius: 3,
            background: "rgba(0,0,0,0.45)",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          bottom: width * 0.12,
          left: width * 0.14,
          width: 12,
          height: 12,
          borderRadius: R.pill,
          background: C.orange,
          boxShadow: `0 0 16px ${C.orange}`,
        }}
      />
    </div>
    <div
      style={{
        fontFamily: FONT.heading,
        fontWeight: FW.heavy,
        fontSize: FS.small,
        color: C.textMuted,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        textAlign: "center",
      }}
    >
      {label}
    </div>
  </div>
);

// ------------------------------------------------------------------ cidade
/** Horizonte neon ao pôr do sol (ilustração própria). `light` 0–1 clareia. */
export const Skyline: React.FC<{ width: number; height: number; frame: number; light?: number }> = ({
  width,
  height,
  frame,
  light = 0,
}) => {
  const sunY = interpolate(light, [0, 1], [0.62, 0.48]);
  const buildings = Array.from({ length: 16 }, (_, i) => {
    const bw = 0.04 + random(`bw-${i}`) * 0.05;
    const bh = 0.18 + random(`bh-${i}`) * 0.34;
    return { x: i / 16 + random(`bx-${i}`) * 0.02, w: bw, h: bh };
  });
  return (
    <svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120a14" />
          <stop offset={0.55 - light * 0.1} stopColor={C.orangeDeep} />
          <stop offset="0.72" stopColor={C.orange} />
          <stop offset="1" stopColor="#1a0d08" />
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD08A" />
          <stop offset="1" stopColor={C.orange} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#sky)" />
      <circle cx="50" cy={sunY * 100} r={16 + light * 3} fill="url(#sun)" opacity={0.95} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="30" y={sunY * 100 + 2 + i * 3.2} width="40" height={0.9 + i * 0.25} fill="#1a0d08" opacity={0.85} />
      ))}
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x * 100} y={(0.74 - b.h) * 100} width={b.w * 100} height={b.h * 100} fill="#0d0809" />
          {Array.from({ length: 4 }, (_, k) => (
            <rect
              key={k}
              x={b.x * 100 + 0.8 + (k % 2) * (b.w * 50)}
              y={(0.74 - b.h) * 100 + 2 + Math.floor(k / 2) * 4}
              width="0.9"
              height="1.2"
              fill={C.robotGlow}
              opacity={0.35 + 0.5 * ((Math.floor(frame / 20) + i + k) % 3 === 0 ? 1 : 0)}
            />
          ))}
        </g>
      ))}
      {/* palmeiras */}
      {[8, 88].map((px, i) => (
        <g key={px} transform={`translate(${px} 74) scale(${i ? -1 : 1} 1)`}>
          <path d="M0 0 C1 -8 2 -14 4 -20" stroke="#0d0809" strokeWidth="1.4" fill="none" />
          {[-60, -20, 20, 60, 100].map((a) => (
            <path
              key={a}
              d="M4 -20 q6 -3 10 2"
              stroke="#0d0809"
              strokeWidth="1.2"
              fill="none"
              transform={`rotate(${a + Math.sin(frame / 25 + a) * 4} 4 -20)`}
            />
          ))}
        </g>
      ))}
      <rect y="74" width="100" height="26" fill="#0d0809" opacity="0.72" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={20 + ((i * 13 + frame * 0.2) % 60)} y={78 + i * 3.4} width={10 - i} height="0.5" fill={C.orange} opacity={0.5 - i * 0.06} />
      ))}
    </svg>
  );
};

// ------------------------------------------------------------------ mapa
const PENINSULA =
  "M40 92 L180 84 L330 78 L372 96 L470 98 L548 106 L582 150 L606 214 L630 290 L660 372 L692 450 L706 520 L700 584 L672 626 L630 648 L594 628 L566 584 L540 540 L512 494 L486 440 L470 386 L446 332 L416 284 L392 236 L364 196 L320 172 L250 156 L170 162 L96 156 L40 146 Z";
const KEYS = [
  [606, 668, 9],
  [578, 684, 8],
  [548, 696, 7],
  [516, 704, 6],
  [486, 708, 5],
  [458, 710, 4],
];
const ROADS = [
  "M120 120 L360 128 L470 150 L560 200 L610 300 L650 420 L672 520 L650 600",
  "M470 150 L480 300 L520 420 L600 520",
  "M360 128 L410 230 L470 330",
];

/** Mapa estilizado (silhueta genérica de península) com traçado animado. */
export const LeonidaMap: React.FC<{
  frame: number;
  drawAt: number;
  pinAt: number;
  width: number;
}> = ({ frame, drawAt, pinAt, width }) => {
  const draw = interpolate(frame, [drawAt, drawAt + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pin = interpolate(frame, [pinAt, pinAt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = ((frame - pinAt) % 40) / 40;
  return (
    <svg width={width} height={width * 0.95} viewBox="0 0 760 720" style={{ overflow: "visible" }}>
      <defs>
        <filter id="map-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke={C.gridLine} strokeWidth="2" />
        </pattern>
      </defs>
      <rect x="-200" y="-200" width="1160" height="1120" fill="url(#map-grid)" />
      <path d={PENINSULA} fill={C.orangeSoft} opacity={draw} />
      <path
        d={PENINSULA}
        fill="none"
        stroke={C.orange}
        strokeWidth="5"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - draw}
        filter="url(#map-glow)"
      />
      {ROADS.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={C.robotGlow}
          strokeWidth="3"
          strokeDasharray="12 10"
          opacity={0.55 * draw}
          strokeDashoffset={-frame * 1.5}
        />
      ))}
      {KEYS.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r * 1.6} ry={r} fill={C.orange} opacity={0.7 * draw} />
      ))}
      <ellipse cx="560" cy="430" rx="34" ry="26" fill="none" stroke={C.robotGlow} strokeWidth="3" opacity={0.5 * draw} />
      {pin > 0 ? (
        <g transform={`translate(668 560)`}>
          <circle r={20 + pulse * 70} fill="none" stroke={C.orange} strokeWidth="4" opacity={(1 - pulse) * pin} />
          <circle r={16 * pin} fill={C.orange} filter="url(#map-glow)" />
          <circle r={6 * pin} fill={C.text} />
        </g>
      ) : null}
    </svg>
  );
};

// ------------------------------------------------------------------ vídeo
/** Miniatura genérica de vídeo (2022): quadro escuro, play e minutagem. */
export const VideoTile: React.FC<{ seed: number; size: number; on: number }> = ({ seed, size, on }) => {
  const hue = random(`vt-${seed}`);
  return (
    <div
      style={{
        width: size,
        height: size * 0.62,
        borderRadius: 6,
        position: "relative",
        overflow: "hidden",
        opacity: on,
        transform: `scale(${0.6 + 0.4 * on})`,
        background: `linear-gradient(${130 + hue * 80}deg, #1c1612, ${hue > 0.5 ? C.orangeDeep : "#2a2420"})`,
        border: `1px solid ${C.glassBorder}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 0,
          height: 0,
          transform: "translate(-40%, -50%)",
          borderLeft: `${size * 0.14}px solid ${C.text}`,
          borderTop: `${size * 0.09}px solid transparent`,
          borderBottom: `${size * 0.09}px solid transparent`,
          opacity: 0.8,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 3,
          bottom: 2,
          fontFamily: FONT.mono,
          fontSize: Math.max(8, size * 0.11),
          color: C.textMuted,
        }}
      >
        0:{String(10 + Math.floor(hue * 49)).padStart(2, "0")}
      </div>
    </div>
  );
};

/** Padrão de textura ausente (xadrez magenta/preto). */
export const MissingTexture: React.FC<{ width: number; height: number; cell?: number }> = ({
  width,
  height,
  cell = 18,
}) => (
  <div
    style={{
      width,
      height,
      backgroundColor: C.missingTexture,
      backgroundImage: `linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%)`,
      backgroundSize: `${cell * 2}px ${cell * 2}px`,
      backgroundPosition: `0 0, ${cell}px ${cell}px`,
    }}
  />
);

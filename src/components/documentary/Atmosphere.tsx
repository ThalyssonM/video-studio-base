import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DOC_THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { rnd } from "./projection";

const C = DOC_THEME.colors;
const W = VIDEO.width;
const H = VIDEO.height;

/** Faixa de névoa no horizonte + nuvens de névoa que derivam lentamente. */
export const Fog: React.FC<{
  t: number;
  id: string;
  horizonY: number;
  density?: number;
  color?: string;
  low?: boolean;
}> = ({ t, id, horizonY, density = 0.6, color = C.fog, low = true }) => (
  <g style={{ pointerEvents: "none" }}>
    <defs>
      <linearGradient id={`${id}-band`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={0} />
        <stop offset="0.5" stopColor={color} stopOpacity={0.55 * density} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`${id}-puff`}>
        <stop offset="0" stopColor={color} stopOpacity={0.28 * density} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={0} y={horizonY - 520} width={W} height={900} fill={`url(#${id}-band)`} />
    {Array.from({ length: 9 }, (_, i) => {
      const speed = rnd(`${id}s${i}`, 8, 26) * (i % 2 ? 1 : -1);
      const x = ((rnd(`${id}x${i}`) * 1800 + t * speed) % 1800 + 1800) % 1800 - 360;
      const y = low
        ? horizonY + rnd(`${id}y${i}`, -260, 700)
        : rnd(`${id}y${i}`, 200, H - 200);
      return (
        <ellipse
          key={i}
          cx={x}
          cy={y + Math.sin(t * 0.3 + i) * 20}
          rx={rnd(`${id}rx${i}`, 380, 700)}
          ry={rnd(`${id}ry${i}`, 90, 200)}
          fill={`url(#${id}-puff)`}
        />
      );
    })}
  </g>
);

/** Feixes de luz volumétrica (ex.: entre telhados ou por uma janela). */
export const LightRays: React.FC<{
  t: number;
  id: string;
  x: number;
  y: number;
  angle?: number;
  count?: number;
  length?: number;
  opacity?: number;
  color?: string;
}> = ({ t, id, x, y, angle = 22, count = 5, length = 2200, opacity = 0.22, color = C.dust }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={opacity} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <g transform={`translate(${x},${y}) rotate(${-angle})`}>
      {Array.from({ length: count }, (_, i) => {
        const w = rnd(`${id}w${i}`, 40, 150);
        const off = rnd(`${id}o${i}`, -260, 260);
        const pulse = 0.6 + 0.4 * Math.sin(t * rnd(`${id}p${i}`, 0.3, 0.8) + i);
        return (
          <polygon
            key={i}
            points={`${off - w * 0.3},0 ${off + w * 0.3},0 ${off + w * 1.8},${length} ${off - w * 1.8},${length}`}
            fill={`url(#${id}-ray)`}
            opacity={pulse}
          />
        );
      })}
    </g>
  </g>
);

/** Poeira em suspensão, iluminada. */
export const Dust: React.FC<{ t: number; id: string; count?: number; opacity?: number }> = ({
  t,
  id,
  count = 70,
  opacity = 0.5,
}) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: count }, (_, i) => {
      const x0 = rnd(`${id}dx${i}`) * W;
      const y0 = rnd(`${id}dy${i}`) * H;
      const vx = rnd(`${id}vx${i}`, -10, 14);
      const vy = rnd(`${id}vy${i}`, -6, 12);
      const x = (((x0 + t * vx + Math.sin(t * 0.7 + i) * 18) % W) + W) % W;
      const y = (((y0 + t * vy) % H) + H) % H;
      const r = rnd(`${id}r${i}`, 1.2, 3.6);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * rnd(`${id}tw${i}`, 0.5, 2) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill={C.dust} opacity={opacity * tw} />;
    })}
  </g>
);

/**
 * Acabamento de cinema aplicado sobre todas as cenas:
 * correção de cor envelhecida, vinheta, granulação e leve tremulação de exposição.
 */
export const FilmFinish: React.FC<{ vignette?: number }> = ({ vignette = 1 }) => {
  const frame = useCurrentFrame();
  const flicker = 1 + 0.025 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: C.grade, mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 40%, ${C.vignette} 100%)`,
          opacity: vignette,
        }}
      />
      <AbsoluteFill style={{ opacity: DOC_THEME.motion.grainOpacity, mixBlendMode: "overlay" }}>
        <svg width={W} height={H}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(0, 1 - flicker) * 3 }} />
    </AbsoluteFill>
  );
};

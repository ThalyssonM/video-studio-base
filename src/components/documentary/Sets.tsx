import React from "react";
import { DOC_THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { Figure } from "./Figure";
import { type Cam2D, Layer } from "./Layers";
import { mix, rnd } from "./projection";

const C = DOC_THEME.colors;
const W = VIDEO.width;
const H = VIDEO.height;

const Glow: React.FC<{ id: string; x: number; y: number; r: number; color?: string; o?: number }> = ({
  id,
  x,
  y,
  r,
  color = C.lantern,
  o = 0.5,
}) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="0.4" stopColor={color} stopOpacity={o * 0.3} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** Vela com chama tremulante e fumaça fina. */
export const Candle: React.FC<{ id: string; x: number; y: number; h?: number; t: number; scale?: number }> = ({
  id,
  x,
  y,
  h = 90,
  t,
  scale = 1,
}) => {
  const fl = 1 + 0.08 * Math.sin(t * 13 + x) + 0.05 * Math.sin(t * 23 + y);
  const sway = 2.5 * Math.sin(t * 3 + x);
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <Glow id={`${id}-g`} x={0} y={-h - 22} r={260 * fl} o={0.45} />
      <rect x={-11} y={-h} width={22} height={h} fill={mix(C.parchment, "#000000", 0.35)} rx={3} />
      <rect x={-11} y={-h} width={7} height={h} fill={C.lanternCore} opacity={0.18} />
      <path d={`M0,${-h} l0,-8`} stroke={C.ink} strokeWidth={2} />
      <path
        d={`M${-6 * fl},${-h - 10} Q${sway},${-h - 48 * fl} ${6 * fl},${-h - 10} Q0,${-h - 2} ${-6 * fl},${-h - 10} Z`}
        fill={C.lanternCore}
      />
      <path
        d={`M0,${-h - 50} c${8 + sway * 3},-30 ${-14 + Math.sin(t) * 8},-60 ${4},-110 s${-10},-60 ${6 + Math.sin(t * 0.7) * 10},-120`}
        stroke={C.fog}
        strokeWidth={3}
        fill="none"
        opacity={0.18}
      />
    </g>
  );
};

/** Textura de pergaminho com manchas. */
export const ParchmentBase: React.FC<{ id: string; dark?: number }> = ({ id, dark = 0 }) => (
  <g>
    <defs>
      <filter id={`${id}-stain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="4" seed={7} />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 1.4 -0.55"
        />
      </filter>
      <radialGradient id={`${id}-burn`} cx="50%" cy="45%" r="70%">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#1A0F06" stopOpacity={0.85} />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={mix(C.parchment, "#000000", 0.1 + dark)} />
    <rect x={-300} y={-300} width={W + 600} height={H + 600} filter={`url(#${id}-stain)`} opacity={0.9} />
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={`url(#${id}-burn)`} />
  </g>
);

/** Linhas de escrita manuscrita ilegível, reveladas progressivamente. */
export const Handwriting: React.FC<{
  id: string;
  x: number;
  y: number;
  width: number;
  lines: number;
  lineGap?: number;
  progress: number;
  color?: string;
}> = ({ id, x, y, width, lines, lineGap = 62, progress, color = C.ink }) => (
  <g stroke={color} fill="none" strokeLinecap="round" strokeWidth={3.2} opacity={0.82}>
    {Array.from({ length: lines }, (_, i) => {
      const len = i === lines - 1 ? width * 0.55 : width * rnd(`${id}len${i}`, 0.86, 1);
      let d = `M${x},${y + i * lineGap}`;
      let cx = x;
      let k = 0;
      while (cx < x + len) {
        const step = rnd(`${id}s${i}-${k}`, 9, 17);
        const up = rnd(`${id}u${i}-${k}`, 10, 26) * (rnd(`${id}tall${i}-${k}`) > 0.85 ? 1.9 : 1);
        d += ` q${step / 2},${-up} ${step},0`;
        cx += step;
        if (rnd(`${id}sp${i}-${k}`) > 0.82) {
          cx += 14;
          d += ` m14,0`;
        }
        k++;
      }
      const lineProgress = Math.min(1, Math.max(0, progress * lines - i));
      const total = len * 2.6;
      return (
        <path
          key={i}
          d={d}
          strokeDasharray={total}
          strokeDashoffset={total * (1 - lineProgress)}
        />
      );
    })}
  </g>
);

/** Panorama de Estrasburgo ao amanhecer: telhados, catedral e névoa do rio. */
export const Skyline: React.FC<{ cam: Cam2D; t: number; id: string; light?: number; night?: boolean }> = ({
  cam,
  t,
  id,
  light = 0.55,
  night = false,
}) => {
  const skyTop = night ? C.skyNightTop : mix(C.skyNightTop, C.skyDayTop, light);
  const skyBot = night ? C.skyNightBottom : mix(C.skyDayBottom, C.skyDuskBottom, 0.55);
  const roofRow = (row: number, baseY: number, h: number, col: string) => {
    let d = `M-400,${H + 400} L-400,${baseY}`;
    let x = -400;
    let k = 0;
    while (x < W + 400) {
      const w = rnd(`${id}r${row}w${k}`, 110, 230);
      const gh = rnd(`${id}r${row}h${k}`, h * 0.35, h * 0.75);
      const body = rnd(`${id}r${row}bd${k}`, 0, h * 0.35);
      const by = baseY + rnd(`${id}r${row}b${k}`, -30, 30);
      d += ` L${x},${by} L${x},${by - body} L${x + w / 2},${by - body - gh} L${x + w},${by - body} L${x + w},${by}`;
      if (rnd(`${id}r${row}c${k}`) > 0.6) {
        const cx = x + w * 0.7;
        d += ` L${cx},${by - gh * 0.45} L${cx},${by - gh * 0.75} L${cx + 10},${by - gh * 0.75} L${cx + 10},${by - gh * 0.3}`;
      }
      x += w;
      k++;
    }
    d += ` L${W + 400},${H + 400} Z`;
    return <path d={d} fill={col} />;
  };
  const lit = (row: number, baseY: number) =>
    Array.from({ length: 26 }, (_, i) => {
      const on = rnd(`${id}win${row}${i}`) > 0.45;
      if (!on) return null;
      const x = rnd(`${id}wx${row}${i}`, -300, W + 300);
      const y = baseY + rnd(`${id}wy${row}${i}`, 20, 160);
      const fl = 0.7 + 0.3 * Math.sin(t * 5 + i);
      return <rect key={i} x={x} y={y} width={9} height={13} fill={C.window} opacity={(night ? 0.85 : 0.45) * fl} />;
    });
  const fogC = night ? C.rimCold : C.fogWarm;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="0.75" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fogC} stopOpacity={0} />
          <stop offset="0.5" stopColor={fogC} stopOpacity={night ? 0.25 : 0.45} />
          <stop offset="1" stopColor={fogC} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Layer cam={cam} depth={0.1}>
        <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#${id}-sky)`} />
        {!night ? <Glow id={`${id}-sun`} x={250} y={960} r={700} color={C.lantern} o={0.35} /> : null}
        {night ? <Glow id={`${id}-moon`} x={820} y={420} r={380} color={C.rimCold} o={0.3} /> : null}
      </Layer>
      <Layer cam={cam} depth={0.3}>
        {roofRow(0, 1010, 70, mix(skyBot, "#000000", 0.45))}
        <rect x={-600} y={900} width={W + 1200} height={260} fill={`url(#${id}-mist)`} />
      </Layer>
      <Layer cam={cam} depth={0.45}>
        <Cathedral x={640} baseY={1120} scale={1} col={mix(skyBot, "#000000", 0.62)} t={t} night={night} />
      </Layer>
      <Layer cam={cam} depth={0.6}>
        {roofRow(1, 1130, 120, mix(skyBot, "#000000", 0.7))}
        {lit(1, 1130)}
        <rect x={-600} y={1080} width={W + 1200} height={240} fill={`url(#${id}-mist)`} transform={`translate(${Math.sin(t * 0.2) * 40},0)`} />
      </Layer>
      <Layer cam={cam} depth={0.85}>
        {roofRow(2, 1300, 190, mix(skyBot, "#000000", 0.82))}
        {lit(2, 1300)}
      </Layer>
      <Layer cam={cam} depth={1.1}>
        {roofRow(3, 1560, 300, "#070605")}
      </Layer>
    </g>
  );
};

const Cathedral: React.FC<{ x: number; baseY: number; scale: number; col: string; t: number; night: boolean }> = ({
  x,
  baseY,
  scale,
  col,
  t,
  night,
}) => (
  <g transform={`translate(${x},${baseY}) scale(${scale})`} fill={col}>
    {/* nave */}
    <path d="M-40,0 L-40,-210 L120,-260 L400,-260 L400,0 Z" />
    {/* fachada oeste */}
    <path d="M-170,0 L-170,-420 L60,-420 L60,0 Z" />
    {/* plataforma e torre norte com flecha (assimetria característica) */}
    <path d="M-170,-420 L-170,-470 L-120,-470 L-120,-620 L-100,-640 L-40,-640 L-20,-620 L-20,-470 L60,-470 L60,-420 Z" />
    <path d="M-110,-640 L-104,-700 L-92,-780 L-80,-900 L-70,-1010 L-62,-900 L-50,-780 L-38,-700 L-32,-640 Z" />
    <path d="M-72,-1010 L-70,-1040 L-68,-1010 Z" />
    {/* rosácea */}
    <circle cx={-55} cy={-300} r={46} fill={C.window} opacity={night ? 0.35 : 0.12 + 0.04 * Math.sin(t)} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-150 + i * 60} y={-200} width={18} height={70} rx={9} fill={C.window} opacity={night ? 0.3 : 0.08} />
    ))}
  </g>
);

/** Sala do conselho: parede de pedra, janela gótica com luz fria, mesa e velas. */
export const Chamber: React.FC<{
  cam: Cam2D;
  t: number;
  id: string;
  people: Array<{ x: number; y: number; s: number; action: "stand" | "headshake" | "watch" | "handMouth"; facing?: 1 | -1; phase?: number }>;
  candles?: number;
}> = ({ cam, t, id, people, candles = 3 }) => {
  const stone = mix(C.stone, "#000000", 0.1);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A0908" />
          <stop offset="0.6" stopColor={stone} />
          <stop offset="1" stopColor="#050404" />
        </linearGradient>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.rimCold} stopOpacity={0.9} />
          <stop offset="1" stopColor={C.fog} stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id={`${id}-shaft`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.rimCold} stopOpacity={0.22} />
          <stop offset="1" stopColor={C.rimCold} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-table`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.wood} />
          <stop offset="1" stopColor={C.woodDark} />
        </linearGradient>
      </defs>
      <Layer cam={cam} depth={0.4}>
        <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill={`url(#${id}-wall)`} />
        {/* blocos de pedra */}
        <g stroke="#000" strokeOpacity={0.35} strokeWidth={2}>
          {Array.from({ length: 22 }, (_, r) => (
            <line key={r} x1={-500} x2={W + 500} y1={200 + r * 70} y2={200 + r * 70} />
          ))}
          {Array.from({ length: 22 * 9 }, (_, i) => {
            const r = Math.floor(i / 9);
            const xx = -480 + (i % 9) * 230 + (r % 2) * 115;
            return <line key={`v${i}`} x1={xx} x2={xx} y1={200 + r * 70} y2={270 + r * 70} />;
          })}
        </g>
        {/* janela gótica */}
        <path d="M400,1050 L400,560 Q400,430 540,380 Q680,430 680,560 L680,1050 Z" fill={`url(#${id}-win)`} opacity={0.75} />
        <g stroke="#0A0807" strokeWidth={10} fill="none">
          <path d="M540,385 L540,1050 M400,700 L680,700 M400,880 L680,880" />
          <path d="M400,1050 L400,560 Q400,430 540,380 Q680,430 680,560 L680,1050 Z" strokeWidth={22} />
        </g>
        <polygon points="400,560 680,560 1100,1900 -150,1900" fill={`url(#${id}-shaft)`} style={{ mixBlendMode: "screen" }} />
      </Layer>
      <Layer cam={cam} depth={0.7}>
        {people.map((p, i) => (
          <g key={i} transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
            <Figure kind="robe" action={p.action} t={t} phase={p.phase ?? i * 1.7} facing={p.facing ?? 1} rim={C.rimCold} rimOpacity={0.45} rimSide={i % 2 ? 1 : -1} />
          </g>
        ))}
      </Layer>
      <Layer cam={cam} depth={1}>
        {/* mesa */}
        <path d={`M-200,1360 L${W + 200},1360 L${W + 200},1440 L-200,1440 Z`} fill={`url(#${id}-table)`} />
        <path d={`M-200,1440 L${W + 200},1440 L${W + 200},${H + 300} L-200,${H + 300} Z`} fill="#070504" />
        {/* papéis e livros sobre a mesa */}
        <path d="M120,1362 L360,1352 L380,1372 L130,1382 Z" fill={C.parchment} opacity={0.75} />
        <path d="M620,1364 L840,1350 L860,1366 L640,1384 Z" fill={C.parchmentDark} opacity={0.8} />
        <rect x={430} y={1318} width={150} height={44} fill={C.woodDark} />
        <rect x={440} y={1292} width={130} height={28} fill={mix(C.wax, "#000000", 0.4)} />
        {Array.from({ length: candles }, (_, i) => (
          <Candle key={i} id={`${id}-c${i}`} x={180 + i * (720 / Math.max(1, candles - 1))} y={1362} h={80 + (i % 2) * 30} t={t} />
        ))}
      </Layer>
    </g>
  );
};

/** Mesa de estudo: livros antigos, manuscrito aberto, pena e vela. */
export const StudyDesk: React.FC<{ cam: Cam2D; t: number; id: string }> = ({ cam, t, id }) => (
  <g>
    <Layer cam={cam} depth={0.3}>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#080605" />
      {/* estante ao fundo */}
      {Array.from({ length: 4 }, (_, r) => (
        <g key={r}>
          <rect x={-300} y={260 + r * 220} width={W + 600} height={14} fill={C.woodDark} />
          {Array.from({ length: 24 }, (_, i) => {
            const w = rnd(`${id}bw${r}${i}`, 26, 52);
            const h = rnd(`${id}bh${r}${i}`, 120, 190);
            const x = -300 + i * 70 + rnd(`${id}bx${r}${i}`, 0, 12);
            return <rect key={i} x={x} y={260 + r * 220 - h} width={w} height={h} fill={mix(C.wood, "#000000", rnd(`${id}bc${r}${i}`, 0.4, 0.8))} />;
          })}
        </g>
      ))}
    </Layer>
    <Layer cam={cam} depth={1}>
      <rect x={-300} y={1150} width={W + 600} height={1200} fill={C.woodDark} />
      <g stroke="#000" strokeOpacity={0.4} strokeWidth={2}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M-300,${1180 + i * 60} Q${W / 2},${1170 + i * 60 + rnd(`${id}g${i}`, -14, 14)} ${W + 300},${1182 + i * 60}`} fill="none" />
        ))}
      </g>
      {/* pilha de livros */}
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={40 + i * 6} y={1150 - (i + 1) * 46} width={300 - i * 14} height={44} rx={4} fill={mix(i % 2 ? C.wax : C.wood, "#000000", 0.35 + i * 0.05)} />
      ))}
      {/* livro aberto */}
      <path d="M300,1420 Q480,1360 540,1400 Q600,1360 800,1420 L800,1700 Q600,1650 540,1690 Q480,1650 300,1700 Z" fill={C.parchment} />
      <path d="M540,1400 L540,1690" stroke={C.parchmentDark} strokeWidth={4} />
      <g transform="translate(330,1450) scale(0.42)">
        <Handwriting id={`${id}-hl`} x={0} y={0} width={420} lines={9} lineGap={50} progress={1} />
      </g>
      <g transform="translate(575,1450) scale(0.42)">
        <Handwriting id={`${id}-hr`} x={0} y={0} width={420} lines={5} lineGap={50} progress={1} />
      </g>
      <g transform="translate(680,1660) scale(0.55)">
        <Figure kind="woman" action="dance" t={t} color={C.ink} rimOpacity={0} />
      </g>
      {/* tinteiro e pena */}
      <rect x={860} y={1380} width={70} height={60} rx={10} fill="#0B0908" />
      <path d={`M895,1385 Q${960 + Math.sin(t) * 4},1200 1030,1060`} stroke={C.parchment} strokeWidth={6} fill="none" opacity={0.75} />
      <Candle id={`${id}-cd`} x={930} y={1150} h={150} t={t} scale={1.1} />
    </Layer>
  </g>
);

/** Natureza-morta da fome: mesa rústica, tigela vazia, casca de pão. */
export const HungerTable: React.FC<{ cam: Cam2D; t: number; id: string }> = ({ cam, t, id }) => (
  <g>
    <Layer cam={cam} depth={0.35}>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#090706" />
      {/* figuras exaustas sentadas na penumbra */}
      {[
        { x: 170, y: 1180, s: 3.2, f: 1 as const },
        { x: 860, y: 1200, s: 3.4, f: -1 as const },
        { x: 520, y: 1080, s: 2.6, f: 1 as const },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x},${p.y}) scale(${p.s})`} opacity={0.85}>
          <Figure kind={i === 1 ? "man" : "woman"} action="sit" t={t} phase={i * 2} facing={p.f} color="#030202" rim={C.rim} rimOpacity={0.3} />
        </g>
      ))}
    </Layer>
    <Layer cam={cam} depth={1}>
      <path d={`M-300,1250 L${W + 300},1250 L${W + 300},${H + 400} L-300,${H + 400} Z`} fill={C.woodDark} />
      <g stroke="#000" strokeOpacity={0.5} strokeWidth={3}>
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={-300} x2={W + 300} y1={1250 + i * 150} y2={1250 + i * 150} />
        ))}
        {Array.from({ length: 30 }, (_, i) => (
          <path key={`g${i}`} d={`M${rnd(`${id}gx${i}`, -200, W)},${1270 + (i % 5) * 150 + rnd(`${id}gy${i}`, 0, 120)} q120,${rnd(`${id}gq${i}`, -8, 8)} 260,0`} strokeWidth={1.2} fill="none" />
        ))}
      </g>
      {/* tigela vazia */}
      <ellipse cx={470} cy={1420} rx={230} ry={70} fill={mix(C.wood, "#000000", 0.2)} />
      <path d="M240,1420 Q260,1560 470,1570 Q680,1560 700,1420 Z" fill={C.wood} />
      <ellipse cx={470} cy={1425} rx={200} ry={56} fill="#0C0806" />
      <ellipse cx={420} cy={1410} rx={90} ry={16} fill={C.rim} opacity={0.08} />
      {/* casca de pão e colher */}
      <path d="M760,1520 Q800,1470 880,1488 Q930,1505 900,1540 Q840,1560 770,1545 Z" fill={mix(C.rye, "#000000", 0.45)} />
      <path d="M140,1600 L330,1560" stroke={mix(C.wood, "#000000", 0.1)} strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={120} cy={1606} rx={34} ry={16} fill={mix(C.wood, "#000000", 0.1)} />
      <Candle id={`${id}-cd`} x={880} y={1300} h={70} t={t} />
    </Layer>
  </g>
);

/** Campo de centeio ao vento; `ergot` (0..1) faz surgir esporões escuros do fungo. */
export const RyeField: React.FC<{ cam: Cam2D; t: number; id: string; ergot: number }> = ({ cam, t, id, ergot }) => {
  const stalk = (key: string, x: number, baseY: number, h: number, w: number, depthTone: number, infected: boolean) => {
    const bend = Math.sin(t * 1.1 + x * 0.01) * 0.06 * h + Math.sin(t * 2.3 + x * 0.03) * 0.015 * h;
    const tipX = x + bend;
    const tipY = baseY - h;
    const col = mix(C.rye, "#000000", depthTone);
    const grains = 12;
    const ear: React.ReactNode[] = [];
    for (let g = 0; g < grains; g++) {
      const k = g / grains;
      const gx = x + bend * (1 - k * 0.15) + (g % 2 ? w : -w) * 0.9;
      const gy = tipY + k * h * 0.22;
      const isErgot = infected && rnd(`${key}e${g}`) < 0.3 && ergot > rnd(`${key}t${g}`, 0, 0.9);
      ear.push(
        isErgot ? (
          <path key={g} d={`M${gx},${gy} l${(g % 2 ? 1 : -1) * w * 1.6},${-w * 3.6}`} stroke={C.ergot} strokeWidth={w * 1.25} strokeLinecap="round" fill="none" />
        ) : (
          <ellipse key={g} cx={gx} cy={gy} rx={w * 0.9} ry={w * 1.8} transform={`rotate(${g % 2 ? 25 : -25} ${gx} ${gy})`} fill={col} />
        ),
      );
      ear.push(
        <line key={`a${g}`} x1={gx} y1={gy} x2={gx + (g % 2 ? 1 : -1) * w * 1.5} y2={gy - w * 9} stroke={col} strokeWidth={Math.max(0.6, w * 0.15)} opacity={0.7} />,
      );
    }
    return (
      <g key={key}>
        <path d={`M${x},${baseY} Q${x + bend * 0.3},${baseY - h * 0.5} ${tipX},${tipY + h * 0.22}`} stroke={col} strokeWidth={w * 0.45} fill="none" />
        {ear}
      </g>
    );
  };
  const rows = [
    { depth: 0.4, n: 46, y: 1150, h: 260, w: 4, tone: 0.65 },
    { depth: 0.7, n: 26, y: 1450, h: 520, w: 7, tone: 0.45 },
    { depth: 1.0, n: 12, y: 1950, h: 980, w: 13, tone: 0.25 },
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.skyNightTop} />
          <stop offset="0.7" stopColor={C.skyDuskBottom} />
          <stop offset="1" stopColor={mix(C.skyDuskBottom, C.lantern, 0.3)} />
        </linearGradient>
      </defs>
      <Layer cam={cam} depth={0.1}>
        <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#${id}-sky)`} />
        <Glow id={`${id}-sun`} x={760} y={1060} r={620} o={0.45} />
        <rect x={-600} y={1100} width={W + 1200} height={1400} fill="#100B06" />
      </Layer>
      {rows.map((r, ri) => (
        <Layer key={ri} cam={cam} depth={r.depth}>
          {Array.from({ length: r.n }, (_, i) =>
            stalk(
              `${id}${ri}-${i}`,
              -200 + (i + rnd(`${id}x${ri}${i}`, -0.4, 0.4)) * ((W + 400) / r.n),
              r.y + rnd(`${id}y${ri}${i}`, -30, 30),
              r.h * rnd(`${id}h${ri}${i}`, 0.85, 1.1),
              r.w,
              r.tone,
              ri > 0 && rnd(`${id}inf${ri}${i}`) > 0.35,
            ),
          )}
        </Layer>
      ))}
    </g>
  );
};

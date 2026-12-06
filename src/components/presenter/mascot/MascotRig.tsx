/**
 * Desenho do mascote oficial do LPV por partes (SVG), a partir do estado do rig.
 * Preserva a identidade da arte original (public/mascote/lpv-mascote.png):
 * cubo laranja com arestas arredondadas, capelo preto com borla cinza,
 * braços e pernas curtos e olhos escuros (os >< originais na expressão feliz).
 *
 * Coordenadas: o grupo raiz fica no chão, no centro do mascote, em unidades do rig
 * (x para a direita, y para baixo). O corpo gira em 3D (yaw/pitch) e rola em 2D.
 */
import { useId } from "react";
import { BRAND } from "../../../config/brand";
import { THEME } from "../../../config/theme";
import type { ArmState, RigState } from "./choreography";
import {
  DEG,
  armDir,
  clamp,
  clipHalfPlane,
  convexHull,
  ellipsePoints,
  facingZ,
  lerp,
  pathFrom,
  project,
  type Vec2,
  type Vec3,
} from "./rigMath";

const C = THEME.colors.mascot;
const R = BRAND.rig;

/** Polígono com cantos arredondados (curvas quadráticas nos vértices). */
const roundedPath = (pts: Vec2[], radius: number) => {
  const n = pts.length;
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[(i + n - 1) % n];
    const next = pts[(i + 1) % n];
    const lp = Math.hypot(prev.x - p.x, prev.y - p.y) || 1;
    const ln = Math.hypot(next.x - p.x, next.y - p.y) || 1;
    const r1 = Math.min(radius, lp / 2);
    const r2 = Math.min(radius, ln / 2);
    const a = { x: p.x + ((prev.x - p.x) / lp) * r1, y: p.y + ((prev.y - p.y) / lp) * r1 };
    const b = { x: p.x + ((next.x - p.x) / ln) * r2, y: p.y + ((next.y - p.y) / ln) * r2 };
    parts.push(
      `${i === 0 ? "M" : "L"}${a.x.toFixed(2)} ${a.y.toFixed(2)} Q${p.x.toFixed(2)} ${p.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`,
    );
  }
  return parts.join(" ") + " Z";
};

const fmt = (n: number) => n.toFixed(2);

type Ids = { front: string; side: string; ao: string; shadow: string; clipFront: string; clipMouth: string };

/** Um braço: ombro → cotovelo → mão, com volume (sombra, base e brilho). */
const Arm: React.FC<{ shoulder: Vec2; arm: ArmState; side: -1 | 1 }> = ({
  shoulder,
  arm,
  side,
}) => {
  const t = R.arm.thickness;
  const d1 = armDir(arm.s, side);
  const elbow = { x: shoulder.x + d1.x * R.arm.upper, y: shoulder.y + d1.y * R.arm.upper };
  const d2 = armDir(arm.s + arm.e, side);
  const wrist = { x: elbow.x + d2.x * R.arm.fore, y: elbow.y + d2.y * R.arm.fore };
  const handAngle = arm.s + arm.e + arm.w;
  const d3 = armDir(handAngle, side);
  const hs = arm.handScale;
  const fist = clamp(arm.fist);
  const open = clamp(arm.open);
  const point = clamp(arm.point);
  const handLen = R.arm.hand * hs * (1 + 0.12 * open - 0.18 * fist);
  const handW = R.arm.hand * hs * (0.92 + 0.12 * open - 0.05 * fist);
  const hc = { x: wrist.x + d3.x * handLen * 0.55, y: wrist.y + d3.y * handLen * 0.55 };
  const rot = (Math.atan2(d3.y, d3.x) * 180) / Math.PI;
  const line = `M${fmt(shoulder.x)} ${fmt(shoulder.y)} L${fmt(elbow.x)} ${fmt(elbow.y)} L${fmt(wrist.x)} ${fmt(wrist.y)}`;
  // dedo indicador (apontar) e polegar (mão aberta) saem da luva
  const tip = { x: hc.x + d3.x * (handLen * 0.55 + 9 * point * hs), y: hc.y + d3.y * (handLen * 0.55 + 9 * point * hs) };
  const thumbSide = -side; // polegar para o lado de dentro
  const perp = { x: -d3.y * thumbSide, y: d3.x * thumbSide };
  const thumb = {
    x: hc.x + perp.x * handW * 0.62 - d3.x * handLen * 0.05,
    y: hc.y + perp.y * handW * 0.62 - d3.y * handLen * 0.05,
  };
  return (
    <g>
      <path d={line} stroke={C.limbShade} strokeWidth={t} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path
        d={line}
        transform={`translate(${-t * 0.09} ${-t * 0.11})`}
        stroke={C.limb}
        strokeWidth={t * 0.72}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d={line}
        transform={`translate(${-t * 0.18} ${-t * 0.22})`}
        stroke={C.limbLight}
        strokeWidth={t * 0.24}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity={0.55}
      />
      {point > 0.02 ? (
        <path
          d={`M${fmt(hc.x)} ${fmt(hc.y)} L${fmt(tip.x)} ${fmt(tip.y)}`}
          stroke={C.limbShade}
          strokeWidth={7.5 * hs}
          strokeLinecap="round"
          opacity={clamp(point * 1.5)}
        />
      ) : null}
      <g transform={`translate(${fmt(hc.x)} ${fmt(hc.y)}) rotate(${fmt(rot)})`}>
        <ellipse rx={handLen * 0.62} ry={handW * 0.62} fill={C.limbShade} />
        <ellipse cx={-1} cy={-1.2} rx={handLen * 0.5} ry={handW * 0.48} fill={C.limb} />
        <ellipse cx={-2} cy={-2.4} rx={handLen * 0.22} ry={handW * 0.16} fill={C.limbLight} opacity={0.5} />
      </g>
      {point > 0.02 ? (
        <circle cx={tip.x} cy={tip.y} r={3.2 * hs} fill={C.limb} opacity={clamp(point * 1.5)} />
      ) : null}
      {open > 0.05 && point < 0.5 ? (
        <ellipse
          cx={thumb.x}
          cy={thumb.y}
          rx={4.6 * hs}
          ry={3.4 * hs}
          transform={`rotate(${fmt(rot)} ${fmt(thumb.x)} ${fmt(thumb.y)})`}
          fill={C.limb}
          stroke={C.limbShade}
          strokeWidth={1.4}
          opacity={open}
        />
      ) : null}
    </g>
  );
};

/** Olho normal (elipse recortada pelas pálpebras) ou fechado (traço). */
const Eye: React.FC<{
  cx: number;
  cy: number;
  inner: 1 | -1;
  open: number;
  size: number;
  lidTilt: number;
  lowerLid: number;
}> = ({ cx, cy, inner, open, size, lidTilt, lowerLid }) => {
  const rx = 5.3 * size;
  const ry = 7.4 * size * Math.max(1, open);
  const o = clamp(open);
  const top = cy - ry + 2 * ry * (1 - o);
  const k = Math.tan(lidTilt * DEG) * inner;
  let poly = ellipsePoints(cx, cy, rx, ry);
  poly = clipHalfPlane(poly, k, -1, k * cx - top);
  poly = clipHalfPlane(poly, 0, 1, cy + ry - lowerLid * 1.3 * ry);
  const ys = poly.map((p) => p.y);
  const h = ys.length ? Math.max(...ys) - Math.min(...ys) : 0;
  if (h < 1.6) {
    const yLine = Math.min(cy + ry * 0.4, Math.max(cy - ry * 0.2, top));
    return (
      <path
        d={`M${fmt(cx - rx * 1.05)} ${fmt(yLine)} Q${fmt(cx)} ${fmt(yLine + 1.6)} ${fmt(cx + rx * 1.05)} ${fmt(yLine)}`}
        stroke={C.feature}
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  const shine = { x: cx - rx * 0.32 + inner * 0, y: cy - ry * 0.38 };
  const shineVisible = shine.y > top + 1.5 && o > 0.45;
  return (
    <g>
      <path d={pathFrom(poly)} fill={C.feature} />
      {shineVisible ? <circle cx={shine.x} cy={shine.y} r={1.7 * size} fill={C.eyeShine} /> : null}
    </g>
  );
};

/** Olho >< da arte original (expressões felizes). */
const Chevron: React.FC<{ cx: number; cy: number; inner: 1 | -1; amount: number }> = ({
  cx,
  cy,
  inner,
  amount,
}) => {
  const w = 5.5;
  const h = 6.4 * clamp(amount);
  return (
    <path
      d={`M${fmt(cx - inner * w)} ${fmt(cy - h)} L${fmt(cx + inner * w)} ${fmt(cy)} L${fmt(cx - inner * w)} ${fmt(cy + h)}`}
      stroke={C.feature}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
};

const Face: React.FC<{ state: RigState; ids: Ids }> = ({ state, ids }) => {
  const f = state.face;
  const g = state.gaze;
  const { eyeX, eyeY, mouthY } = R.face;
  const chev = state.chevron;
  const factor = clamp(Math.abs(2 * chev - 1));
  const blinkMul = Math.min(1, Math.min(f.eyeOpenL, f.eyeOpenR) / 0.98);
  const eyes = ([-1, 1] as const).map((sideSign) => {
    const inner = (sideSign === -1 ? 1 : -1) as 1 | -1;
    const cx = sideSign * eyeX + g.x;
    const cy = eyeY + g.y;
    const open = sideSign === -1 ? f.eyeOpenL : f.eyeOpenR;
    return chev >= 0.5 ? (
      <Chevron key={sideSign} cx={cx} cy={cy} inner={inner} amount={factor * blinkMul} />
    ) : (
      <Eye
        key={sideSign}
        cx={cx}
        cy={cy}
        inner={inner}
        open={open * factor}
        size={f.eyeSize}
        lidTilt={f.lidTilt}
        lowerLid={f.lowerLid}
      />
    );
  });
  const brows = ([-1, 1] as const).map((sideSign) => {
    const inner = sideSign === -1 ? 1 : -1;
    const raise = sideSign === -1 ? f.browRaiseL : f.browRaiseR;
    const tilt = sideSign === -1 ? f.browTiltL : f.browTiltR;
    const cx = sideSign * (eyeX + 0.5) + g.x * 0.6;
    const cy = eyeY - 13.5 - raise + g.y * 0.4 - (f.eyeSize - 1) * 6;
    const half = 7.2;
    const k = Math.tan(tilt * DEG);
    const p1 = { x: cx - half, y: cy + k * inner * -half };
    const p2 = { x: cx + half, y: cy + k * inner * half };
    return (
      <path
        key={sideSign}
        d={`M${fmt(p1.x)} ${fmt(p1.y)} Q${fmt(cx)} ${fmt(cy - 2.2)} ${fmt(p2.x)} ${fmt(p2.y)}`}
        stroke={C.feature}
        strokeWidth={3.8}
        strokeLinecap="round"
        fill="none"
      />
    );
  });

  // Boca: linha (fechada) ou forma aberta com língua.
  const mx = g.x * 0.5;
  const my = mouthY + g.y * 0.35;
  const hw = 7.6 * f.mouthWidth * (1 - 0.42 * clamp(f.mouthRound));
  const o = state.mouth * 8.5;
  const s = f.smile;
  const L = { x: mx - hw, y: my - s * 3.1 + f.mouthSkew * 2.6 };
  const Rr = { x: mx + hw, y: my - s * 3.1 - f.mouthSkew * 2.6 };
  let mouth: React.ReactNode;
  if (o < 1) {
    mouth = (
      <path
        d={`M${fmt(L.x)} ${fmt(L.y)} Q${fmt(mx)} ${fmt(my + s * 3.2 + o)} ${fmt(Rr.x)} ${fmt(Rr.y)}`}
        stroke={C.feature}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    );
  } else {
    const d = `M${fmt(L.x)} ${fmt(L.y)} Q${fmt(mx)} ${fmt(my - o * 0.32 + s * 1.2)} ${fmt(Rr.x)} ${fmt(Rr.y)} Q${fmt(mx)} ${fmt(my + o * 1.3 + s * 2.4)} ${fmt(L.x)} ${fmt(L.y)} Z`;
    mouth = (
      <g>
        <clipPath id={ids.clipMouth}>
          <path d={d} />
        </clipPath>
        <path d={d} fill={C.mouthInside} />
        <ellipse
          cx={mx}
          cy={my + o * 0.95 + s * 1.6}
          rx={hw * 0.62}
          ry={Math.max(1.5, o * 0.42)}
          fill={C.tongue}
          clipPath={`url(#${ids.clipMouth})`}
        />
        <path d={d} fill="none" stroke={C.feature} strokeWidth={2.2} strokeLinejoin="round" />
      </g>
    );
  }
  return (
    <g>
      {f.cheek > 0.02
        ? ([-1, 1] as const).map((sideSign) => (
            <ellipse
              key={sideSign}
              cx={sideSign * (eyeX + 7)}
              cy={eyeY + 15}
              rx={7.5}
              ry={4.2}
              fill={C.cheek}
              opacity={clamp(f.cheek)}
            />
          ))
        : null}
      {brows}
      {eyes}
      {mouth}
    </g>
  );
};

/** Símbolos rápidos acima da cabeça (!, ?, bronca, gota de suor). */
const Symbol: React.FC<{ kind: string; t: number; x: number; y: number }> = ({ kind, t, x, y }) => {
  const pop = clamp(t / 0.16);
  const scale = pop < 1 ? 0.4 + 0.8 * pop : 1 + 0.06 * Math.sin(t * 9) * Math.exp(-t * 2);
  const fade = clamp((THEME.motion.mascot.symbolSeconds - t) / 0.3);
  const float = -t * 10;
  const common = { opacity: fade, transform: `translate(${fmt(x)} ${fmt(y + float)}) scale(${fmt(scale)})` };
  if (kind === "!" || kind === "?") {
    return (
      <g {...common}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontFamily={THEME.fonts.heading}
          fontWeight={THEME.fontWeights.heavy}
          fontSize={92}
          fill={kind === "!" ? THEME.colors.orange : C.symbol}
          stroke={THEME.colors.background}
          strokeWidth={6}
          paintOrder="stroke"
        >
          {kind}
        </text>
      </g>
    );
  }
  if (kind === "anger") {
    const arc = (r: number) =>
      `M${-r} ${-6} Q${-6} ${-6} ${-6} ${-r} M${r} ${-6} Q${6} ${-6} ${6} ${-r} M${-r} ${6} Q${-6} ${6} ${-6} ${r} M${r} ${6} Q${6} ${6} ${6} ${r}`;
    return (
      <g {...common}>
        <path d={arc(20)} stroke={C.anger} strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  // gota de suor escorrendo
  return (
    <g opacity={fade} transform={`translate(${fmt(x - 10)} ${fmt(y + 70 + t * 26)}) scale(${fmt(scale)})`}>
      <path d="M0 -22 C 9 -8 14 0 14 7 A 14 14 0 0 1 -14 7 C -14 0 -9 -8 0 -22 Z" fill={C.sweat} stroke={THEME.colors.background} strokeWidth={3} />
      <ellipse cx={-4} cy={4} rx={3} ry={5} fill={C.eyeShine} opacity={0.7} />
    </g>
  );
};

export const MascotRig: React.FC<{
  state: RigState;
  symbolOffset?: Vec2;
}> = ({ state, symbolOffset = { x: 70, y: -205 } }) => {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids: Ids = {
    front: `mf-${rawId}`,
    side: `ms-${rawId}`,
    ao: `mo-${rawId}`,
    shadow: `msh-${rawId}`,
    clipFront: `mcf-${rawId}`,
    clipMouth: `mcm-${rawId}`,
  };
  const p = state.pose;
  const W = R.body.width;
  const H = R.body.height;
  const D = R.body.depth;
  const rad = R.body.radius;
  const yaw = R.camera.baseYaw + p.yaw;
  const pitch = R.camera.pitch + p.pitch;
  const P = (v: Vec3) => project(v, yaw, pitch);

  // Pulo: pés só saem do chão em pulos de verdade (não na respiração).
  const feetLift = Math.max(0, p.lift - 2.5);
  const hipY = -R.leg.height - p.lift;
  const sx = 1 + clamp(p.crouch, -0.2, 0.3) * 0.5;
  const sy = 1 - clamp(p.crouch, -0.2, 0.3);

  // Cubo: faces com tamanho cheio e cantos arredondados.
  const hx = W / 2;
  const hz = D / 2;
  const front = [
    P({ x: -hx, y: H, z: hz }),
    P({ x: hx, y: H, z: hz }),
    P({ x: hx, y: 0, z: hz }),
    P({ x: -hx, y: 0, z: hz }),
  ];
  const right = [
    P({ x: hx, y: H, z: hz }),
    P({ x: hx, y: H, z: -hz }),
    P({ x: hx, y: 0, z: -hz }),
    P({ x: hx, y: 0, z: hz }),
  ];
  const left = [
    P({ x: -hx, y: H, z: -hz }),
    P({ x: -hx, y: H, z: hz }),
    P({ x: -hx, y: 0, z: hz }),
    P({ x: -hx, y: 0, z: -hz }),
  ];
  const top = [
    P({ x: -hx, y: H, z: -hz }),
    P({ x: hx, y: H, z: -hz }),
    P({ x: hx, y: H, z: hz }),
    P({ x: -hx, y: H, z: hz }),
  ];
  const all = [...front, ...right, ...left, ...top];
  const hull = convexHull(all);
  const showRight = facingZ({ x: 1, y: 0, z: 0 }, yaw, pitch) > 0.01;
  const showLeft = facingZ({ x: -1, y: 0, z: 0 }, yaw, pitch) > 0.01;
  const showTop = facingZ({ x: 0, y: 1, z: 0 }, yaw, pitch) > 0.01;
  const frontPath = roundedPath(front, rad);

  // Mapa afim da face frontal: (u, v) da face → corpo.
  const [TL, TR, , BL] = front;
  const faceMatrix = `matrix(${fmt((TR.x - TL.x) / W)} ${fmt((TR.y - TL.y) / W)} ${fmt((BL.x - TL.x) / H)} ${fmt((BL.y - TL.y) / H)} ${fmt(TL.x)} ${fmt(TL.y)})`;

  // Capelo 3D (copa + tábua girada 45°), com atraso/quique em 2D.
  const cap = R.cap;
  const crownBase = H - cap.sink;
  const crownTop = crownBase + cap.crownHeight;
  const zo = -4;
  const cw = cap.crownWidth / 2;
  const cd = cap.crownDepth / 2;
  const crownFront = [
    P({ x: -cw, y: crownTop, z: cd + zo }),
    P({ x: cw, y: crownTop, z: cd + zo }),
    P({ x: cw, y: crownBase, z: cd + zo }),
    P({ x: -cw, y: crownBase, z: cd + zo }),
  ];
  const crownSide = showRight
    ? [
        P({ x: cw, y: crownTop, z: cd + zo }),
        P({ x: cw, y: crownTop, z: -cd + zo }),
        P({ x: cw, y: crownBase, z: -cd + zo }),
        P({ x: cw, y: crownBase, z: cd + zo }),
      ]
    : [
        P({ x: -cw, y: crownTop, z: -cd + zo }),
        P({ x: -cw, y: crownTop, z: cd + zo }),
        P({ x: -cw, y: crownBase, z: cd + zo }),
        P({ x: -cw, y: crownBase, z: -cd + zo }),
      ];
  const bh = cap.board / Math.SQRT2;
  const boardAt = (y: number) => [
    P({ x: bh, y, z: zo }),
    P({ x: 0, y, z: bh + zo }),
    P({ x: -bh, y, z: zo }),
    P({ x: 0, y, z: -bh + zo }),
  ];
  const boardTopY = crownTop + cap.boardThickness;
  const boardTop = boardAt(boardTopY);
  const boardBottom = boardAt(crownTop);
  const button = P({ x: 0, y: boardTopY, z: zo });
  const anchor = boardTop[0]; // canto direito: onde a borla pendura
  const pivot = P({ x: 0, y: crownBase, z: zo });
  const capTransform = `translate(0 ${fmt(-state.capLift)}) rotate(${fmt(state.capTilt)} ${fmt(pivot.x)} ${fmt(pivot.y)})`;
  const tasselRot = state.tassel - p.roll - state.capTilt;
  const T = R.tassel;

  // Ombros (nas faces laterais).
  const shoulderL = P({ x: -hx + 2, y: R.arm.shoulderY, z: 4 });
  const shoulderR = P({ x: hx - 2, y: R.arm.shoulderY, z: 4 });

  // Pernas: quadris presos ao corpo, pés no chão (ou no ar no pulo).
  const legOffset = (R.leg.gap + R.leg.width) / 2 + p.stance / 2;
  const cosYaw = Math.cos(yaw * DEG);
  const legs = ([-1, 1] as const).map((sideSign) => {
    const lift = (sideSign === -1 ? p.legL : p.legR) + feetLift;
    const hip = { x: p.lean + sideSign * legOffset * cosYaw, y: hipY + 6 };
    const foot = { x: sideSign * legOffset * cosYaw + p.lean * 0.35, y: -lift };
    const w = R.leg.width / 2;
    const legQuad = [
      { x: hip.x - w, y: hip.y },
      { x: hip.x + w, y: hip.y },
      { x: foot.x + w, y: foot.y - R.leg.footHeight * 0.5 },
      { x: foot.x - w, y: foot.y - R.leg.footHeight * 0.5 },
    ];
    const fw = R.leg.footWidth / 2;
    const fh = R.leg.footHeight;
    const footQuad = [
      { x: foot.x - fw, y: foot.y - fh },
      { x: foot.x + fw, y: foot.y - fh },
      { x: foot.x + fw + 1.5, y: foot.y + 1.5 },
      { x: foot.x - fw - 1.5, y: foot.y + 1.5 },
    ];
    return (
      <g key={sideSign}>
        <path d={roundedPath(legQuad, 6)} fill={C.limbShade} />
        <path
          d={roundedPath(legQuad.map((q, i) => ({ x: i === 1 || i === 2 ? q.x - w * 0.55 : q.x + 1, y: q.y })), 5)}
          fill={C.limb}
        />
        <path d={roundedPath(footQuad, 5)} fill={C.limbShade} />
        <path
          d={roundedPath(footQuad.map((q, i) => ({ x: i === 1 || i === 2 ? q.x - fw * 0.5 : q.x + 1, y: i < 2 ? q.y + 1 : q.y - 2.5 })), 4)}
          fill={C.limb}
        />
      </g>
    );
  });

  const shadowRx = 64 * (1 - Math.min(0.35, feetLift / 70));

  return (
    <g>
      <defs>
        <linearGradient id={ids.front} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.bodyLight} />
          <stop offset="0.45" stopColor={C.body} />
          <stop offset="1" stopColor={C.bodyShade} />
        </linearGradient>
        <linearGradient id={ids.side} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={C.side} />
          <stop offset="1" stopColor={C.sideDark} />
        </linearGradient>
        <linearGradient id={ids.ao} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.72" stopColor={C.occlusion} stopOpacity={0} />
          <stop offset="1" stopColor={C.occlusion} stopOpacity={1} />
        </linearGradient>
        <radialGradient id={ids.shadow}>
          <stop offset="0" stopColor={C.shadow} />
          <stop offset="1" stopColor={C.shadow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${fmt(state.x)} ${fmt(state.groundY)}) scale(${fmt(state.scale)})`}>
        <ellipse cx={p.lean * 0.4} cy={2} rx={shadowRx} ry={9} fill={`url(#${ids.shadow})`} />
        {legs}
        <g transform={`translate(${fmt(p.lean)} ${fmt(hipY)}) rotate(${fmt(p.roll)}) scale(${fmt(sx)} ${fmt(sy)})`}>
          {/* Cubo */}
          <path d={roundedPath(hull, rad)} fill={C.sideDark} />
          {showTop ? <path d={roundedPath(top, rad * 0.8)} fill={C.sideDark} /> : null}
          {showRight ? <path d={roundedPath(right, rad)} fill={`url(#${ids.side})`} /> : null}
          {showLeft ? <path d={roundedPath(left, rad)} fill={`url(#${ids.side})`} /> : null}
          <path d={frontPath} fill={`url(#${ids.front})`} />
          <clipPath id={ids.clipFront}>
            <path d={frontPath} />
          </clipPath>
          <g clipPath={`url(#${ids.clipFront})`}>
            <path d={pathFrom(front)} fill={`url(#${ids.ao})`} />
            {/* brilho da aresta arredondada (luz de cima/esquerda) */}
            <path
              d={`M${fmt(front[3].x + 3)} ${fmt(front[3].y - rad)} L${fmt(front[0].x + 3)} ${fmt(front[0].y + 3)} L${fmt(front[1].x - rad)} ${fmt(front[1].y + 3)}`}
              stroke={C.rim}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
          {/* Rosto mapeado na face frontal */}
          <g transform={faceMatrix}>
            <g transform={`translate(${W / 2} 0)`}>
              <Face state={state} ids={ids} />
            </g>
          </g>
          {/* Capelo */}
          <g transform={capTransform}>
            <path d={roundedPath(crownSide, 4)} fill={C.capCrownDark} />
            <path d={roundedPath(crownFront, 4)} fill={C.capCrown} />
            <path d={roundedPath(boardBottom, 3)} fill={C.capEdge} />
            <path d={roundedPath(boardTop, 3)} fill={C.cap} />
            <path
              d={`M${fmt(boardTop[2].x + 4)} ${fmt(boardTop[2].y)} L${fmt(boardTop[1].x)} ${fmt(boardTop[1].y - 2)}`}
              stroke={C.capEdge}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.6}
            />
            <ellipse cx={button.x} cy={button.y} rx={6} ry={3.2} fill={C.capCrown} />
            <path
              d={`M${fmt(button.x)} ${fmt(button.y)} Q${fmt((button.x + anchor.x) / 2)} ${fmt((button.y + anchor.y) / 2 - 3)} ${fmt(anchor.x)} ${fmt(anchor.y)}`}
              stroke={C.tasselLight}
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
            />
            <g transform={`translate(${fmt(anchor.x)} ${fmt(anchor.y)}) rotate(${fmt(tasselRot)})`}>
              <path d={`M0 0 L0 ${T.cord}`} stroke={C.tasselLight} strokeWidth={2.4} strokeLinecap="round" />
              <rect x={-3.4} y={T.cord - 1} width={6.8} height={4.5} rx={1.5} fill={C.tasselRing} />
              <path
                d={`M-2.6 ${T.cord + 3} L2.6 ${T.cord + 3} L${T.width / 2} ${T.cord + 3 + T.length} Q0 ${T.cord + 6 + T.length} ${-T.width / 2} ${T.cord + 3 + T.length} Z`}
                fill={C.tassel}
              />
              {[-2.6, 0, 2.6].map((dx) => (
                <path
                  key={dx}
                  d={`M${dx * 0.5} ${T.cord + 6} L${dx * 1.6} ${T.cord + 1 + T.length}`}
                  stroke={C.tasselLight}
                  strokeWidth={1}
                  opacity={0.7}
                />
              ))}
            </g>
          </g>
          {/* Braços na frente do corpo */}
          <Arm shoulder={shoulderL} arm={state.armL} side={-1} />
          <Arm shoulder={shoulderR} arm={state.armR} side={1} />
        </g>
      </g>
      {state.symbol ? (
        <Symbol
          kind={state.symbol.kind}
          t={state.symbol.t}
          x={state.x + symbolOffset.x + lerp(0, p.lean * state.scale, 1)}
          y={state.groundY + symbolOffset.y - p.lift * state.scale}
        />
      ) : null}
    </g>
  );
};

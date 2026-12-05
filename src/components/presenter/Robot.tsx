import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../../config/theme";
import { oscillate, useSpringIn } from "../../lib/motion";
import type { RobotExpression, RobotGesture } from "../../types/script";

type Props = {
  expression?: RobotExpression;
  gesture?: RobotGesture;
  /** Fala ativa até este frame (local); anima boca, antena e orelhas. */
  talkingUntilFrame?: number;
  /**
   * Deslocamento para o frame global do vídeo: mantém respiração e
   * flutuação contínuas quando o robô aparece em cenas consecutivas.
   */
  frameOffset?: number;
  width?: number;
  /**
   * Nível da voz (0–1) no quadro atual, medido na narração real.
   * Quando informado, substitui a animação sintética de fala.
   */
  voiceLevel?: number;
  /** Ângulos dos braços [esquerdo, direito] em graus; substitui o gesto. */
  arms?: readonly [number, number];
};

const C = THEME.colors;
const W = 620;
const H = 560;
const CX = W / 2;

/** Ângulos dos braços (graus, 0 = para baixo) por gesto: [esquerdo, direito]. */
export const ARM_ANGLES: Record<RobotGesture, [number, number]> = {
  idle: [12, -12],
  point: [12, -150], // braço direito aponta para a janela, acima
  celebrate: [150, -150],
};

const Eye: React.FC<{
  x: number;
  y: number;
  expression: RobotExpression;
  openness: number;
  side: -1 | 1;
}> = ({ x, y, expression, openness, side }) => {
  const fill = C.robotGlow;
  if (expression === "happy") {
    return (
      <path
        d={`M ${x - 28} ${y + 10} Q ${x} ${y - 26} ${x + 28} ${y + 10}`}
        stroke={fill}
        strokeWidth={14}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (expression === "surprised") {
    return <ellipse cx={x} cy={y} rx={34} ry={34 * openness} fill={fill} />;
  }
  // neutro e pensando: olho em cápsula; pensando = olho esquerdo semicerrado
  const h = (expression === "thinking" && side === -1 ? 30 : 66) * openness;
  return (
    <rect
      x={x - 22}
      y={y - h / 2}
      width={44}
      height={Math.max(4, h)}
      rx={22}
      fill={fill}
    />
  );
};

/**
 * Robô apresentador original do canal (ver docs/DIRECAO_VISUAL.md):
 * cabeça em cápsula grafite, rosto em tela com olhos luminosos,
 * antena e orelhas com luz laranja. Desenhado em SVG com gradientes
 * para aspecto 3D simplificado, sem dependências extras.
 */
export const Robot: React.FC<Props> = ({
  expression = "neutral",
  gesture = "idle",
  talkingUntilFrame = 0,
  frameOffset = 0,
  width = W,
  voiceLevel,
  arms,
}) => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = local + frameOffset;

  // Movimento contínuo
  const bob = oscillate(f, fps) * THEME.motion.floatAmplitude;
  const breathe =
    1 + oscillate(f, fps, THEME.motion.floatPeriodSeconds, 1) * 0.012;
  const headTilt = oscillate(f, fps, 5.3, 0.7) * 2.2;
  // Aceno de cabeça curto no início de cada cena (reação ao novo conteúdo)
  const nod = interpolate(local, [0, 6, 14], [0, 5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Piscar: ~a cada 3,5s, com variação determinística
  const blinkCycle = Math.round(fps * 3.5);
  const cycleIndex = Math.floor(f / blinkCycle);
  const blinkAt = Math.round(random(`blink-${cycleIndex}`) * (blinkCycle - 8));
  const inBlink = (f % blinkCycle) - blinkAt;
  const openness =
    inBlink >= 0 && inBlink < 6
      ? interpolate(inBlink, [0, 2, 3, 6], [1, 0.08, 0.08, 1])
      : 1;

  // Olhar: leve deriva; "pensando" olha para cima
  const lookX =
    oscillate(f, fps, 6.1, 2) * 6 + (expression === "thinking" ? 8 : 0);
  const lookY = expression === "thinking" ? -12 : oscillate(f, fps, 7.3, 1) * 3;

  // Fala
  const talking =
    voiceLevel !== undefined ? voiceLevel > 0.08 : local < talkingUntilFrame;
  const talkLevel =
    voiceLevel !== undefined
      ? voiceLevel
      : talking
        ? Math.abs(Math.sin(f * 0.9) * 0.6 + Math.sin(f * 0.37) * 0.4)
        : 0;
  const lightPulse = talking ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.45)) : 0.55;

  // Gesto: transição por mola a partir da pose neutra
  const g = useSpringIn(4, THEME.motion.springPop);
  const [targetL, targetR] = ARM_ANGLES[gesture];
  const armL = arms
    ? arms[0]
    : interpolate(g, [0, 1], [ARM_ANGLES.idle[0], targetL]);
  const armR = arms
    ? arms[1]
    : interpolate(g, [0, 1], [ARM_ANGLES.idle[1], targetR]);
  const wave = gesture === "celebrate" ? oscillate(local, fps, 0.6) * 8 : 0;

  const arm = (shoulderX: number, angle: number) => (
    <g transform={`rotate(${angle} ${shoulderX} 400)`}>
      <rect
        x={shoulderX - 26}
        y={392}
        width={52}
        height={150}
        rx={26}
        fill="url(#robot-limb)"
      />
      <circle cx={shoulderX} cy={548} r={30} fill="url(#robot-limb)" />
    </g>
  );

  return (
    <svg
      width={width}
      height={(width / W) * H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="robot-shell" cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor={C.robotBodyLight} />
          <stop offset="60%" stopColor={C.robotBody} />
          <stop offset="100%" stopColor="#15161A" />
        </radialGradient>
        <linearGradient id="robot-limb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.robotBodyLight} />
          <stop offset="100%" stopColor="#1A1B20" />
        </linearGradient>
        <linearGradient id="robot-visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A1D24" />
          <stop offset="100%" stopColor={C.robotVisor} />
        </linearGradient>
        <filter id="robot-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g transform={`translate(0 ${bob})`}>
        {/* Braços atrás do tronco */}
        <g transform={`rotate(${wave} 165 400)`}>{arm(165, armL)}</g>
        <g transform={`rotate(${-wave} 455 400)`}>{arm(455, armR)}</g>

        {/* Tronco */}
        <g
          transform={`translate(${CX} 600) scale(${breathe}) translate(${-CX} -600)`}
        >
          <rect
            x={CX - 175}
            y={372}
            width={350}
            height={260}
            rx={120}
            fill="url(#robot-shell)"
          />
          <circle
            cx={CX}
            cy={450}
            r={16}
            fill={C.orange}
            opacity={lightPulse}
            filter="url(#robot-glow)"
          />
        </g>
        <rect
          x={CX - 40}
          y={340}
          width={80}
          height={44}
          rx={18}
          fill={C.robotBody}
        />

        {/* Cabeça */}
        <g transform={`rotate(${headTilt + nod} ${CX} 340)`}>
          {/* Antena */}
          <rect
            x={CX - 5}
            y={36}
            width={10}
            height={40}
            rx={5}
            fill={C.robotBodyLight}
          />
          <circle
            cx={CX}
            cy={30}
            r={15}
            fill={C.robotGlow}
            opacity={lightPulse}
            filter="url(#robot-glow)"
          />
          {/* Orelhas */}
          {[118, 502].map((x) => (
            <g key={x}>
              <circle cx={x} cy={215} r={30} fill="url(#robot-limb)" />
              <circle
                cx={x}
                cy={215}
                r={13}
                fill={C.orange}
                opacity={lightPulse}
                filter="url(#robot-glow)"
              />
            </g>
          ))}
          <rect
            x={130}
            y={70}
            width={360}
            height={290}
            rx={140}
            fill="url(#robot-shell)"
          />
          {/* Tela do rosto */}
          <rect
            x={168}
            y={112}
            width={284}
            height={206}
            rx={96}
            fill="url(#robot-visor)"
          />
          <path
            d="M 200 140 Q 260 118 330 124"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={10}
            strokeLinecap="round"
            fill="none"
          />
          <g
            filter="url(#robot-glow)"
            transform={`translate(${lookX} ${lookY})`}
          >
            <Eye
              x={258}
              y={205}
              expression={expression}
              openness={openness}
              side={-1}
            />
            <Eye
              x={362}
              y={205}
              expression={expression}
              openness={openness}
              side={1}
            />
            <rect
              x={CX - 22}
              y={262 - talkLevel * 10}
              width={44}
              height={6 + talkLevel * 20}
              rx={6}
              fill={C.robotGlow}
              opacity={talking ? 0.9 : expression === "happy" ? 0.8 : 0.45}
            />
          </g>
        </g>
      </g>
    </svg>
  );
};

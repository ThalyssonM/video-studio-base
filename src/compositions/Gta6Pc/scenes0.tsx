import React from "react";
import { Monitor } from "./art";
import { C, Chip, FONT, FS, FW, Layer, R, STAGE, STAGE_H, shake } from "./kit";
import { GameScreen } from "./scenes1";
import { Cam, SceneShell, drift } from "./stage";
import { at, cena, ease, enter, mix, out, pop, ramp, sec } from "./timing";

// ===================================================================
// 0. Abertura — "GTA 6 no PC. A corrida contra a Rockstar."
// Um PC montado vira a linha de chegada de uma pista em perspectiva:
// a comunidade dispara na frente, a Rockstar fica para trás.
// ===================================================================

/** Pista em perspectiva, em coordenadas do palco (centro = 0,0). */
const HORIZONTE = -233; // ponto de fuga
const PERTO = 320; // borda de baixo da pista
const LARGURA = 760; // largura da pista na borda de baixo
const FUNDO = 4; // profundidade da linha de chegada (1 = perto)

/** Ponto da pista: progresso p (0 perto → 1 chegada) e posição lateral u (-1 a 1). */
const pista = (p: number, u: number) => {
  const d = 1 + (FUNDO - 1) * p;
  return { x: (u * LARGURA) / 2 / d, y: HORIZONTE + (PERTO - HORIZONTE) / d, s: 1 / d };
};

const frac = (v: number) => v - Math.floor(v);

/** Gabinete de PC com painel de vidro e ventoinhas girando. */
export const PcTower: React.FC<{ frame: number; height: number; on: number }> = ({ frame, height, on }) => {
  const w = height * 0.46;
  const inner = w * 0.84;
  const fan = inner * 0.74;
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height,
        borderRadius: R.sm,
        background: `linear-gradient(160deg, ${C.robotBodyLight}, ${C.robotBody})`,
        border: `3px solid ${C.glassBorder}`,
        boxShadow: `0 30px 70px ${C.shadowDeep}, 0 0 ${70 * on}px ${C.orangeSoft}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: (w - inner) / 2,
          top: (w - inner) / 2,
          width: inner,
          height: height - (w - inner),
          borderRadius: R.sm * 0.6,
          background: C.glass,
          border: `2px solid ${C.glassBorder}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-evenly",
          overflow: "hidden",
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: fan,
              height: fan,
              borderRadius: R.pill,
              border: `3px solid ${C.orange}`,
              opacity: 0.35 + 0.65 * on,
              boxShadow: `0 0 ${26 * on}px ${C.orangeGlow}, inset 0 0 18px ${C.orangeSoft}`,
              background: `repeating-conic-gradient(from ${frame * 23 * on + i * 40}deg, ${C.orangeSoft} 0deg 22deg, transparent 22deg 45deg)`,
            }}
          />
        ))}
      </div>
      {/* faixa de LED */}
      <div
        style={{
          position: "absolute",
          left: -3,
          top: height * 0.08,
          width: 6,
          height: height * 0.84,
          borderRadius: R.pill,
          background: C.orange,
          opacity: on,
          boxShadow: `0 0 22px ${C.orangeGlow}`,
        }}
      />
    </div>
  );
};

/** Teclado e mouse genéricos, deitados na mesa. */
export const Desk: React.FC<{ width: number; on: number }> = ({ width, on }) => (
  <div style={{ display: "flex", alignItems: "center", gap: width * 0.05 }}>
    <div
      style={{
        width,
        height: width * 0.22,
        borderRadius: R.sm,
        backgroundColor: C.robotBodyLight,
        backgroundImage: `linear-gradient(${C.robotBody} 3px, transparent 3px), linear-gradient(90deg, ${C.robotBody} 3px, transparent 3px)`,
        backgroundSize: `${width / 15}px ${width / 22}px`,
        border: `3px solid ${C.robotBody}`,
        boxShadow: `0 0 ${50 * on}px ${C.orangeSoft}, 0 18px 40px ${C.shadowDeep}`,
      }}
    />
    <div
      style={{
        width: width * 0.11,
        height: width * 0.17,
        borderRadius: R.pill,
        background: `linear-gradient(${C.robotBodyLight}, ${C.robotBody})`,
        border: `3px solid ${C.robotBody}`,
        boxShadow: `0 0 ${30 * on}px ${C.orangeSoft}`,
      }}
    />
  </div>
);

/** Corredor na pista: bola de luz com rastro. */
export const Runner: React.FC<{ size: number; lead?: boolean; children?: React.ReactNode }> = ({ size, lead, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: R.pill,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: lead ? C.orange : C.robotBodyLight,
      border: `${Math.max(3, size * 0.06)}px solid ${lead ? C.text : C.textMuted}`,
      boxShadow: lead ? `0 0 ${size * 0.7}px ${C.orangeGlow}` : `0 0 ${size * 0.3}px ${C.glassBorder}`,
      fontFamily: FONT.mono,
      fontWeight: FW.bold,
      fontSize: size * 0.32,
      color: C.background,
    }}
  >
    {children}
  </div>
);

export const SceneAbertura: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    pc: at("a1", "PC"),
    a2: at("a2"),
    corrida: at("a2", "corrida"),
    contra: at("a2", "contra"),
    rock: at("a2", "Rockstar"),
    fim: sec(cena("abertura").fim),
  };
  const d = drift(f, 4);
  const s0 = shake(f, 0, 12);
  const s1 = shake(f, k.rock, 14);
  // fase A → B: o PC vira a linha de chegada
  const toB = ease(f, k.a2 - 4, 16);
  const pcOn = pop(f, k.pc);
  const push = ease(f, k.fim - 14, 18);
  const monitorX = mix(-60, 0, toB);
  const monitorY = mix(-40, -186, toB);
  const monitorS = mix(1, 0.42, toB) * (1.05 - 0.05 * enter(f, -6));
  // pista
  const reveal = out(f, k.a2 - 2, 14);
  const offset = 0.004 * f + 0.028 * Math.max(0, f - k.corrida - 4);
  const pc = 0.55 * out(f, k.corrida, k.fim - k.corrida + 8);
  const pr = 0.16 * out(f, k.contra, k.fim - k.contra + 8);
  const cx = STAGE.width / 2;
  const cy = STAGE_H / 2;
  const P = (p: number, u: number) => {
    const q = pista(p, u);
    return `${cx + q.x},${cy + q.y}`;
  };
  const near = 0;
  const farP = reveal;
  const camera = {
    x: s0.x + s1.x,
    y: s0.y + s1.y + push * 150,
    z: d.z + push * 520,
  };
  const runners = [
    { p: pc, u: -0.48, lead: true, label: "COMUNIDADE", at: k.corrida, kind: "outline" as const },
    { p: pr, u: 0.48, lead: false, label: "ROCKSTAR", at: k.rock, kind: "muted" as const },
  ];
  return (
    <SceneShell id="abertura" frame={f} glitch={false}>
      <Cam rx={d.rx} ry={d.ry} x={camera.x} y={camera.y} z={camera.z}>
        {/* pista em perspectiva */}
        {reveal > 0 ? (
          <svg
            width={STAGE.width}
            height={STAGE_H}
            style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
          >
            <defs>
              <linearGradient id="abertura-asfalto" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor={C.backgroundRaised} />
                <stop offset="100%" stopColor={C.background} />
              </linearGradient>
            </defs>
            <polygon
              points={`${P(near, -1)} ${P(near, 1)} ${P(farP, 1)} ${P(farP, -1)}`}
              fill="url(#abertura-asfalto)"
              stroke={C.orange}
              strokeWidth={5}
              strokeLinejoin="round"
              opacity={0.95}
              style={{ filter: `drop-shadow(0 0 14px ${C.orangeGlow})` }}
            />
            {/* faixas transversais correndo na direção da câmera */}
            {Array.from({ length: 10 }, (_, i) => {
              const p = frac(i / 10 - offset);
              if (p > farP) return null;
              const a = pista(p, -1);
              const b = pista(p, 1);
              return (
                <line
                  key={`t${i}`}
                  x1={cx + a.x}
                  y1={cy + a.y}
                  x2={cx + b.x}
                  y2={cy + b.y}
                  stroke={C.gridLine}
                  strokeWidth={10 * a.s}
                  opacity={0.6 + 0.4 * ramp(f, k.corrida, 8)}
                />
              );
            })}
            {/* divisória central tracejada */}
            {Array.from({ length: 8 }, (_, i) => {
              const p0 = frac(i / 8 - offset * 1.2);
              const p1 = Math.min(farP, p0 + 0.045);
              if (p0 > farP) return null;
              const a = pista(p0, 0);
              const b = pista(p1, 0);
              return (
                <line
                  key={`c${i}`}
                  x1={cx + a.x}
                  y1={cy + a.y}
                  x2={cx + b.x}
                  y2={cy + b.y}
                  stroke={C.text}
                  strokeWidth={9 * a.s}
                  strokeLinecap="round"
                  opacity={0.55}
                />
              );
            })}
            {/* linhas de velocidade */}
            {Array.from({ length: 14 }, (_, i) => {
              const side = i % 2 ? 1 : -1;
              const t = frac(i / 14 + f * 0.045);
              const lane = 1.15 + (i % 3) * 0.35;
              const a = pista(1 - t, side * lane);
              const b = pista(Math.max(0, 1 - t - 0.12), side * lane);
              const o = ramp(f, k.corrida, 6) * (1 - push) * Math.sin(Math.PI * t);
              return (
                <line
                  key={`v${i}`}
                  x1={cx + a.x}
                  y1={cy + a.y}
                  x2={cx + b.x}
                  y2={cy + b.y}
                  stroke={i % 3 ? C.orange : C.text}
                  strokeWidth={4 * (0.5 + b.s)}
                  strokeLinecap="round"
                  opacity={o * 0.7}
                />
              );
            })}
          </svg>
        ) : null}

        {/* linha de chegada sob o PC */}
        <Layer y={pista(1, 0).y} opacity={ramp(f, k.a2 + 8, 8)}>
          <div
            style={{
              width: LARGURA / FUNDO,
              height: 16,
              background: `repeating-conic-gradient(${C.text} 0 25%, ${C.background} 0 50%) 0 0 / 16px 16px`,
              boxShadow: `0 0 24px ${C.orangeGlow}`,
            }}
          />
        </Layer>

        {/* corredores */}
        {runners.map((r) => {
          if (f < r.at - 6 || reveal <= 0) return null;
          const q = pista(r.p, r.u);
          const on = pop(f, r.at - 2);
          return (
            <React.Fragment key={r.label}>
              {r.lead
                ? [3, 2, 1].map((j) => {
                    const t = pista(Math.max(0, r.p - j * 0.035), r.u);
                    return (
                      <Layer key={j} x={t.x} y={t.y - 50 * t.s} z={10} scale={t.s * on} opacity={0.18 * (4 - j) * ramp(f, k.corrida + 4, 6)}>
                        <Runner size={110} lead />
                      </Layer>
                    );
                  })
                : null}
              <Layer x={q.x} y={q.y - 50 * q.s} z={20} scale={q.s * on}>
                <Runner size={110} lead={r.lead}>
                  {r.lead ? "</>" : null}
                </Runner>
              </Layer>
              <Layer x={q.x} y={q.y - 128 * q.s - 34} z={30} scale={(0.6 + 0.4 * q.s) * on}>
                <Chip kind={r.kind} size={FS.chip}>
                  {r.label}
                </Chip>
              </Layer>
            </React.Fragment>
          );
        })}
        {f >= k.contra - 2 ? (
          <Layer y={pista(0.3, 0).y + 40} z={40} scale={pop(f, k.contra)} opacity={1 - push}>
            <Chip kind="orange" size={FS.stageTitle * 0.6}>
              VS
            </Chip>
          </Layer>
        ) : null}

        {/* PC: monitor + gabinete + teclado */}
        <Layer
          x={mix(330, 520, toB)}
          y={10}
          z={-20}
          ry={-18}
          scale={0.4 + 0.6 * pcOn}
          opacity={Math.min(pcOn, 1 - toB)}
        >
          <PcTower frame={f} height={300} on={pcOn} />
        </Layer>
        <Layer
          x={-60}
          y={mix(258, 380, toB)}
          rx={58}
          scale={0.5 + 0.5 * pop(f, k.pc + 3)}
          opacity={Math.min(ramp(f, k.pc + 1, 5), 1 - toB)}
        >
          <Desk width={470} on={pcOn} />
        </Layer>
        <Layer x={monitorX} y={monitorY} z={30} ry={mix(-8, 0, toB)} scale={monitorS}>
          <Monitor width={620} glow={0.5 + 0.5 * pcOn}>
            <GameScreen frame={f} width={620} titleAt={-8} light={0.3 + 0.4 * pcOn} />
          </Monitor>
        </Layer>
      </Cam>
    </SceneShell>
  );
};

import React from "react";
import { interpolate, random } from "remotion";
import { IconCheck, IconCross, IconRepo } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, R, S } from "../Gta6Pc/kit";
import { ease, out, pop, ramp } from "./timing";

/**
 * Peças de interface do episódio PortWatch VI. Mesma linguagem do episódio
 * anterior (cartões de vidro, laranja, mono para nomes de projeto).
 */

/** Número em pt-BR com casas decimais fixas. */
export const pct = (n: number, casas: number) => n.toFixed(casas).replace(".", ",");

export type Linha = {
  nome: string;
  valor: number;
  casas: number;
  /** Quadro em que a linha entra (nome falado). */
  entra: number;
  /** Quadro em que a barra enche (número falado). */
  enche: number;
};

/** Ranking comunitário: posição, projeto, barra e pontuação. */
export const Leaderboard: React.FC<{
  frame: number;
  linhas: Linha[];
  width: number;
  destaque?: number;
  /** Deslocamento vertical de cada linha (reordenação), em posições. */
  ordem?: number[];
  incerto?: number;
}> = ({ frame, linhas, width, destaque = 0, ordem, incerto = 0 }) => {
  const rowH = 92;
  return (
    <Card width={width} title="PORTWATCH VI · RANKING COMUNITÁRIO" padding={S.md}>
      <div style={{ position: "relative", height: rowH * linhas.length }}>
        {linhas.map((l, i) => {
          const on = pop(frame, l.entra);
          const fill = out(frame, l.enche, 22);
          const shown = l.valor * fill;
          const pos = ordem ? ordem[i] : i;
          const lead = i === destaque && fill > 0.5;
          const wobble = incerto * Math.sin(frame / 9 + i * 1.7) * 6;
          return (
            <div
              key={l.nome}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: pos * rowH,
                height: rowH - S.xs,
                display: "flex",
                alignItems: "center",
                gap: S.sm,
                padding: `0 ${S.sm}px`,
                borderRadius: R.sm,
                background: lead ? C.orangeSoft : "transparent",
                border: `2px solid ${lead ? C.orange : C.glassBorder}`,
                opacity: Math.min(1, on * 1.3),
                transform: `translateX(${(1 - on) * 60}px)`,
              }}
            >
              <div
                style={{
                  width: 44,
                  fontFamily: FONT.heading,
                  fontWeight: FW.heavy,
                  fontSize: FS.card,
                  color: lead ? C.orange : C.textMuted,
                }}
              >
                {incerto > 0.5 ? "?" : `${pos + 1}º`}
              </div>
              <div
                style={{
                  width: width * 0.34,
                  fontFamily: FONT.mono,
                  fontWeight: FW.bold,
                  fontSize: FS.card * 0.9,
                  color: C.text,
                  whiteSpace: "nowrap",
                }}
              >
                {l.nome}
              </div>
              <div
                style={{
                  flex: 1,
                  height: 18,
                  borderRadius: R.pill,
                  background: C.backgroundRaised,
                  border: `2px solid ${C.glassBorder}`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(0, shown + wobble)}%`,
                    height: "100%",
                    borderRadius: R.pill,
                    background: lead ? C.orange : C.textMuted,
                    boxShadow: lead ? `0 0 18px ${C.orangeGlow}` : undefined,
                  }}
                />
              </div>
              <div
                style={{
                  width: 120,
                  textAlign: "right",
                  fontFamily: FONT.heading,
                  fontWeight: FW.heavy,
                  fontSize: FS.card * 1.05,
                  color: lead ? C.orange : C.text,
                  fontVariantNumeric: "tabular-nums",
                  opacity: fill > 0 ? 1 : 0.25,
                }}
              >
                {incerto > 0.5 ? "?" : fill > 0 ? `${pct(shown, l.casas)}%` : "—"}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: S.xs,
          fontFamily: FONT.body,
          fontSize: FS.small,
          color: C.textMuted,
          textAlign: "center",
        }}
      >
        pontuação de testes e relatos da comunidade · não é a porcentagem do jogo pronto
      </div>
    </Card>
  );
};

/** Anel de pontuação com contador (ex.: 78,3%). */
export const ScoreRing: React.FC<{
  frame: number;
  at: number;
  valor: number;
  casas: number;
  size: number;
  legenda: string;
  marca80?: number;
}> = ({ frame, at, valor, casas, size, legenda, marca80 = 0 }) => {
  const t = out(frame, at, 30);
  const r = size / 2 - 18;
  const circ = 2 * Math.PI * r;
  const v = valor * t;
  const a80 = (0.8 * 360 - 90) * (Math.PI / 180);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill={C.glass} stroke={C.glassBorder} strokeWidth={22} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={C.orange}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={`${(circ * v) / 100} ${circ}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 16px ${C.orangeGlow})` }}
        />
        {marca80 > 0 ? (
          <line
            x1={size / 2 + Math.cos(a80) * (r - 30)}
            y1={size / 2 + Math.sin(a80) * (r - 30)}
            x2={size / 2 + Math.cos(a80) * (r + 30)}
            y2={size / 2 + Math.sin(a80) * (r + 30)}
            stroke={C.text}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={marca80}
          />
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: S.xs,
        }}
      >
        <div
          style={{
            fontFamily: FONT.heading,
            fontWeight: FW.heavy + 100,
            fontSize: size * 0.24,
            lineHeight: 1,
            letterSpacing: -size * 0.008,
            color: C.text,
            textShadow: `0 0 ${size * 0.08}px ${C.orangeGlow}`,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {pct(v, casas)}%
        </div>
        <div
          style={{
            maxWidth: size * 0.62,
            textAlign: "center",
            fontFamily: FONT.heading,
            fontWeight: FW.heavy,
            fontSize: FS.small,
            letterSpacing: 1.5,
            lineHeight: 1.2,
            color: C.orange,
            textTransform: "uppercase",
            opacity: ramp(frame, at + 10, 10),
          }}
        >
          {legenda}
        </div>
      </div>
    </div>
  );
};

/** Barra de progresso de "jogo pronto" (para mostrar o que a pontuação NÃO é). */
export const FakeProgress: React.FC<{ frame: number; at: number; width: number; label: string; valor: number }> = ({
  frame,
  at,
  width,
  label,
  valor,
}) => {
  const t = ease(frame, at, 24);
  return (
    <Card width={width} padding={S.md}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT.heading,
          fontWeight: FW.heavy,
          fontSize: FS.card,
          color: C.text,
          marginBottom: S.sm,
        }}
      >
        <span>{label}</span>
        <span style={{ color: C.textMuted, fontVariantNumeric: "tabular-nums" }}>{Math.round(valor * t)}%</span>
      </div>
      <div style={{ height: 30, borderRadius: R.pill, background: C.backgroundRaised, overflow: "hidden" }}>
        <div
          style={{
            width: `${valor * t}%`,
            height: "100%",
            background: `repeating-linear-gradient(45deg, ${C.textMuted} 0 14px, ${C.textSpoken} 14px 28px)`,
            backgroundPosition: `${frame}px 0`,
          }}
        />
      </div>
    </Card>
  );
};

/** Linha "certo × errado" com ícone. */
export const Verdict: React.FC<{ ok: boolean; children: React.ReactNode; on: number }> = ({ ok, children, on }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: S.sm,
      padding: `${S.sm}px ${S.md}px`,
      borderRadius: R.md,
      background: C.glass,
      border: `2px solid ${ok ? C.green : C.orange}`,
      fontFamily: FONT.heading,
      fontWeight: FW.heavy,
      fontSize: FS.card,
      color: C.text,
      whiteSpace: "nowrap",
      opacity: Math.min(1, on * 1.3),
      transform: `scale(${0.85 + 0.15 * on})`,
    }}
  >
    {ok ? <IconCheck size={38} /> : <IconCross size={38} />}
    {children}
  </div>
);

/** Etapa numerada que acende (escada de progresso). */
export const Step: React.FC<{ n: number; label: string; on: number; done: number; width: number }> = ({
  n,
  label,
  on,
  done,
  width,
}) => (
  <div
    style={{
      width,
      display: "flex",
      alignItems: "center",
      gap: S.md,
      padding: `${S.sm}px ${S.md}px`,
      borderRadius: R.md,
      background: C.glass,
      border: `2px solid ${done > 0.5 ? C.orange : C.glassBorder}`,
      boxShadow: done > 0.5 ? `0 0 40px ${C.orangeSoft}` : undefined,
      opacity: 0.35 + 0.65 * on,
      fontFamily: FONT.heading,
      fontWeight: FW.heavy,
      fontSize: FS.card,
      color: C.text,
    }}
  >
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: R.pill,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: done > 0.5 ? C.orange : C.backgroundRaised,
        color: done > 0.5 ? C.background : C.textMuted,
        transform: `scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(done - 0.6) * 3)})`,
      }}
    >
      {n}
    </div>
    <span style={{ whiteSpace: "nowrap" }}>{label}</span>
    <div style={{ flex: 1 }} />
    {done > 0.5 ? <IconCheck size={34} /> : null}
  </div>
);

/** Fator de avaliação: ícone + rótulo + medidor indeterminado (sem valores). */
export const Factor: React.FC<{ frame: number; label: string; on: number; icon: React.ReactNode; width: number }> = ({
  frame,
  label,
  on,
  icon,
  width,
}) => (
  <div
    style={{
      width,
      padding: S.md,
      borderRadius: R.md,
      background: C.glass,
      border: `2px solid ${on > 0.5 ? C.orange : C.glassBorder}`,
      boxShadow: on > 0.5 ? `0 0 40px ${C.orangeSoft}` : undefined,
      opacity: 0.3 + 0.7 * Math.min(1, on),
      transform: `scale(${0.9 + 0.1 * Math.min(1, on)})`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: S.sm,
    }}
  >
    <div style={{ color: C.orange, height: 56, display: "flex", alignItems: "center" }}>{icon}</div>
    <div
      style={{
        fontFamily: FONT.heading,
        fontWeight: FW.heavy,
        fontSize: FS.small * 1.05,
        letterSpacing: 1,
        textAlign: "center",
        textTransform: "uppercase",
        color: C.text,
        lineHeight: 1.15,
        minHeight: FS.small * 2.5,
        display: "flex",
        alignItems: "center",
      }}
    >
      {label}
    </div>
    <div style={{ width: "100%", height: 10, borderRadius: R.pill, background: C.backgroundRaised, overflow: "hidden" }}>
      <div
        style={{
          width: "35%",
          height: "100%",
          borderRadius: R.pill,
          background: C.orange,
          transform: `translateX(${(((frame * 2.2) % 400) - 100) * on}%)`,
          opacity: on,
        }}
      />
    </div>
  </div>
);

/** Linha de projeto derrubado: nome ocultado, status indisponível. */
export const RemovedRow: React.FC<{ seed: number; dead: number; on: number }> = ({ seed, dead, on }) => {
  const w = 180 + random(`rm-${seed}`) * 160;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: S.sm,
        padding: `${S.xs + 2}px ${S.sm}px`,
        borderRadius: R.sm,
        border: `2px solid ${C.glassBorder}`,
        opacity: Math.min(1, on * 1.3),
      }}
    >
      <IconRepo size={28} color={dead > 0.5 ? C.textSpoken : C.orange} />
      <div
        style={{
          width: w,
          height: 16,
          borderRadius: 4,
          background: dead > 0.5 ? C.textSpoken : C.textMuted,
          opacity: 0.7,
        }}
      />
      <div style={{ flex: 1 }} />
      <Chip kind={dead > 0.5 ? "muted" : "outline"} size={FS.small}>
        {dead > 0.5 ? "DERRUBADO" : "ATIVO"}
      </Chip>
    </div>
  );
};

/** Placa de vídeo genérica (sem marca desenhada), com ventoinhas girando. */
export const GpuCard: React.FC<{ frame: number; width: number; label: string; on: number }> = ({
  frame,
  width,
  label,
  on,
}) => {
  const h = width * 0.38;
  const fan = h * 0.72;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
      <div
        style={{
          width,
          height: h,
          borderRadius: R.sm,
          background: `linear-gradient(160deg, ${C.robotBodyLight}, ${C.robotBody})`,
          border: `3px solid ${C.glassBorder}`,
          boxShadow: `0 24px 60px ${C.shadowDeep}, 0 0 ${60 * on}px ${C.orangeSoft}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-evenly",
          position: "relative",
        }}
      >
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              width: fan,
              height: fan,
              borderRadius: R.pill,
              border: `3px solid ${C.orange}`,
              opacity: 0.4 + 0.6 * on,
              background: `repeating-conic-gradient(from ${frame * 25 * on + i * 30}deg, ${C.orangeSoft} 0deg 22deg, transparent 22deg 45deg)`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: width * 0.1,
            right: width * 0.1,
            bottom: -10,
            height: 10,
            background: `repeating-linear-gradient(90deg, ${C.orangeDeep} 0 10px, transparent 10px 14px)`,
          }}
        />
      </div>
      <Chip kind={on > 0.5 ? "orange" : "muted"} size={FS.chip}>
        {label}
      </Chip>
    </div>
  );
};

/** Pequena janela de log de testes rolando (texto genérico, sem números). */
export const TestLog: React.FC<{ frame: number; at: number; width: number; lines?: number }> = ({
  frame,
  at,
  width,
  lines = 6,
}) => {
  const ETAPAS = ["inicia o executável", "carrega o menu", "entra no mundo", "relato enviado", "nova versão testada"];
  const start = Math.max(0, frame - at);
  const k = Math.floor(start / 5);
  return (
    <Card width={width} title="TESTES DA COMUNIDADE" padding={S.sm}>
      <div style={{ height: lines * 34, overflow: "hidden", fontFamily: FONT.mono, fontSize: FS.small, color: C.textMuted }}>
        {Array.from({ length: lines }, (_, i) => {
          const idx = k + i;
          const ok = random(`tl-${idx}`) > 0.3;
          return (
            <div key={idx} style={{ height: 34, display: "flex", alignItems: "center", gap: S.xs, whiteSpace: "nowrap" }}>
              <span style={{ color: ok ? C.green : C.orange }}>{ok ? "✓" : "…"}</span>
              <span>teste · {ETAPAS[Math.floor(random(`te-${idx}`) * ETAPAS.length)]}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export const lerp = (frame: number, a: number, b: number, from: number, to: number) =>
  interpolate(frame, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

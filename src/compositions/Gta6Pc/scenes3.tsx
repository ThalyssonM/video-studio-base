import React from "react";
import { random } from "remotion";
import { IconCheck, IconRepo, MissingTexture, Skyline } from "./art";
import { AVISOS, BrowserFrame, Capture451, DocViewer, RepoCard, Translation } from "./evidence";
import { C, Card, Chip, Counter, FONT, FS, FW, GlitchBars, Hero, Layer, R, S, Stamp, Typed, shake } from "./kit";
import { NoticePaper } from "./scenes1";
import { Cam, Label, Node, Pill, SceneShell, drift } from "./stage";
import { at, ease, enter, mix, out, pop, ramp } from "./timing";

// ===================================================================
// 7. Resultados
// ===================================================================
const CHECKS = [
  { t: "mundo", cue: "mundo" },
  { t: "luz do sol", cue: "luz" },
  { t: "sombras", cue: "sombras" },
  { t: "saves", cue: "saves" },
];

/** Medidor semicircular de quadros por segundo (faixa 2–5 destacada). */
const FpsGauge: React.FC<{ frame: number; at: number; size: number }> = ({ frame, at: a, size }) => {
  const max = 60;
  const ang = (v: number) => Math.PI * (1 - v / max);
  const r = size / 2 - 14;
  const cx = size / 2;
  const cy = size / 2;
  const arc = (v1: number, v2: number) => {
    const [a1, a2] = [ang(v1), ang(v2)];
    return `M${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy - r * Math.sin(a2)}`;
  };
  const t = out(frame, a, 18);
  const wobble = 3.5 + Math.sin(frame / 4) * 1.4;
  const v = mix(30, wobble, t);
  const na = ang(v);
  return (
    <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
      <path d={arc(0, max)} stroke={C.backgroundRaised} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={arc(2, 5)} stroke={C.orange} strokeWidth={22} fill="none" opacity={0.4 + 0.6 * t} />
      {[0, 30, 60].map((m) => (
        <text
          key={m}
          x={cx + (r - 40) * Math.cos(ang(m))}
          y={cy - (r - 40) * Math.sin(ang(m)) + 8}
          fill={C.textMuted}
          fontSize={22}
          fontFamily="monospace"
          textAnchor="middle"
        >
          {m}
        </text>
      ))}
      <line x1={cx} y1={cy} x2={cx + (r - 8) * Math.cos(na)} y2={cy - (r - 8) * Math.sin(na)} stroke={C.text} strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={12} fill={C.orange} />
    </svg>
  );
};

/** Forma de onda de áudio; `broken` 0–1 a corrompe. */
const Waveform: React.FC<{ frame: number; width: number; broken: number }> = ({ frame, width, broken }) => (
  <svg width={width} height={70}>
    {Array.from({ length: 48 }, (_, i) => {
      const base = 10 + Math.abs(Math.sin(i * 0.7 + frame / 5)) * 40;
      const glitch = random(`wf-${i}-${Math.floor(frame / 2)}`);
      const h = broken > 0.5 ? (glitch > 0.6 ? 66 : glitch < 0.3 ? 2 : base * 0.4) : base;
      return (
        <rect
          key={i}
          x={i * (width / 48)}
          y={35 - h / 2}
          width={width / 48 - 3}
          height={h}
          rx={2}
          fill={broken > 0.5 && glitch > 0.6 ? C.orange : C.textMuted}
        />
      );
    })}
  </svg>
);

export const SceneResultados: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    r1: at("r1"),
    r2: at("r2"),
    parte: at("r2", "parte"),
    impr: at("r2", "impressiona"),
    r3: at("r3"),
    tt: at("r3", "Take-Two"),
    func: at("r3", "funcional"),
    r4: at("r4"),
    mac: at("r4", "Mac"),
    dois: at("r4", "2"),
    r5: at("r5"),
    rel: at("r5", "relatos"),
    tex: at("r5", "texturas"),
    aud: at("r5", "áudio"),
    r6: at("r6"),
    ini: at("r6", "inicialização"),
    nao: at("r6", "não"),
  };
  const d = drift(f, 7);
  const s = shake(f, k.r5, 16);
  const qOut = ease(f, k.r3 - 6, 10);
  const docOut = ease(f, k.r4 - 6, 10);
  const macOut = ease(f, k.r5 - 4, 8);
  const brokenOut = ease(f, k.r6 - 6, 10);
  const half = out(f, k.parte - 2, 18);
  return (
    <SceneShell id="resultados" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x} y={s.y}>
        {/* E funcionou? Em parte. */}
        {qOut < 1 ? (
          <Layer y={-10} z={60} opacity={1 - qOut} scale={(1 - qOut * 0.3) * (0.7 + 0.3 * enter(f, k.r1 - 4))}>
            <div style={{ position: "relative", width: 420, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={420} height={420} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
                <circle cx={210} cy={210} r={180} stroke={C.backgroundRaised} strokeWidth={26} fill="none" />
                <circle
                  cx={210}
                  cy={210}
                  r={180}
                  stroke={C.orange}
                  strokeWidth={26}
                  fill="none"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - (f < k.parte - 2 ? ((f - k.r1) % 20) / 40 : 0.5 * half)}
                  transform={f < k.parte - 2 ? `rotate(${(f - k.r1) * 18} 210 210)` : undefined}
                />
              </svg>
              {f < k.parte ? (
                <Hero frame={f} at={k.r1} text="?" size={240} />
              ) : (
                <div style={{ textAlign: "center", transform: `scale(${pop(f, k.parte)})` }}>
                  <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy + 100, fontSize: 76, color: C.text, lineHeight: 1 }}>
                    EM
                    <br />
                    PARTE
                  </div>
                </div>
              )}
            </div>
            {f >= k.impr - 2
              ? Array.from({ length: 10 }, (_, i) => {
                  const a = (i / 10) * Math.PI * 2;
                  const t = out(f, k.impr - 2, 16);
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: 210 + Math.cos(a) * (200 + t * 70) - 9,
                        top: 210 + Math.sin(a) * (200 + t * 70) - 9,
                        width: 18,
                        height: 18,
                        borderRadius: R.pill,
                        background: i % 2 ? C.orange : C.text,
                        opacity: 1 - ramp(f, k.impr + 8, 14),
                      }}
                    />
                  );
                })
              : null}
          </Layer>
        ) : null}

        {/* a própria Take-Two fala em versão funcional */}
        {f >= k.r3 - 8 && docOut < 1 ? (
          <>
            <Layer
              y={-30 + (1 - enter(f, k.r3 - 6)) * 220}
              rx={(1 - enter(f, k.r3 - 6)) * 28}
              z={-docOut * 300}
              opacity={Math.min(1, enter(f, k.r3 - 6) * 1.3) * (1 - docOut)}
            >
              <DocViewer
                aviso={AVISOS.victoryBase}
                frame={f}
                marks={{ processo: k.tt - 4, funcional: k.func - 6 }}
                width={860}
                fontSize={28}
              />
            </Layer>
            <Layer y={250} z={60} scale={pop(f, k.func + 2)} opacity={1 - docOut}>
              <Translation>“uma versão de PC funcional, não autorizada”</Translation>
            </Layer>
          </>
        ) : null}

        {/* fork para Mac */}
        {f >= k.r4 - 8 && macOut < 1 ? (
          <>
            <Layer y={-215} z={20} scale={enter(f, k.r4 - 6)} opacity={1 - macOut}>
              <RepoCard
                owner="halfwave50"
                name="VIctory-macOS-halfwave50"
                width={860}
                meta={<>fork · Wine + D3DMetal · aviso de 01/12/2026</>}
              />
            </Layer>
            <Layer x={-205} y={115} z={40} opacity={(1 - macOut) * ramp(f, k.mac, 8)}>
              <Card width={430} padding={S.md}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.sm }}>
                  {CHECKS.map((c) => {
                    const o = pop(f, at("r4", c.cue) - 2);
                    return (
                      <div
                        key={c.t}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: S.xs,
                          padding: `${S.xs}px ${S.sm}px`,
                          borderRadius: R.sm,
                          background: o > 0.5 ? C.greenSoft : C.backgroundRaised,
                          border: `2px solid ${o > 0.5 ? C.green : C.glassBorder}`,
                          fontFamily: FONT.heading,
                          fontWeight: FW.heavy,
                          fontSize: FS.small * 1.05,
                          color: o > 0.5 ? C.text : C.textSpoken,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <div style={{ transform: `scale(${o})`, display: "flex" }}>
                          <IconCheck size={28} />
                        </div>
                        {c.t}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </Layer>
            <Layer x={235} y={115} z={40} opacity={(1 - macOut) * ramp(f, k.mac + 6, 8)}>
              <Card width={370} padding={S.md} accent={f >= k.dois} style={{ textAlign: "center" }}>
                <FpsGauge frame={f} at={k.dois - 4} size={300} />
                <div
                  style={{
                    fontFamily: FONT.heading,
                    fontWeight: FW.heavy + 100,
                    fontSize: FS.stageTitle * 0.9,
                    color: f >= k.dois ? C.orange : C.textSpoken,
                    lineHeight: 1,
                  }}
                >
                  2–5 FPS
                </div>
                <div style={{ marginTop: S.xs, fontFamily: FONT.body, fontSize: FS.small, color: C.textMuted }}>num M4 Pro</div>
              </Card>
            </Layer>
          </>
        ) : null}

        {/* longe do ideal: relatos da comunidade */}
        {f >= k.r5 - 4 && brokenOut < 1 ? (
          <>
            <Layer y={-275} z={60} scale={pop(f, k.rel - 2)} opacity={1 - brokenOut}>
              <Chip kind="light">RELATOS DA COMUNIDADE</Chip>
            </Layer>
            <Layer y={10} z={20} opacity={1 - brokenOut} scale={enter(f, k.r5 - 4)}>
              <Card width={780} padding={0} title="Teste · relato" accent>
                <div style={{ position: "relative", height: 330, overflow: "hidden" }}>
                  <Skyline width={780} height={330} frame={f} light={0.1} />
                  {[
                    [90, 120, 120, 150],
                    [330, 60, 140, 190],
                    [560, 140, 150, 120],
                    [230, 230, 220, 80],
                  ].map(([x, y, w, h], i) => {
                    const o = pop(f, k.tex - 2 + i * 3);
                    return (
                      <div
                        key={i}
                        style={{
                          position: "absolute",
                          left: x,
                          top: y,
                          transform: `scale(${Math.min(1, o)})`,
                          transformOrigin: "50% 50%",
                          opacity: Math.min(1, o * 1.5),
                        }}
                      >
                        <MissingTexture width={w} height={h} cell={16} />
                      </div>
                    );
                  })}
                  <GlitchBars frame={f} at={k.r5} dur={10} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: S.md, padding: S.md }}>
                  <Chip kind={f >= k.aud ? "orange" : "muted"} size={FS.small}>
                    ÁUDIO
                  </Chip>
                  <Waveform frame={f} width={560} broken={ramp(f, k.aud - 2, 2)} />
                </div>
              </Card>
            </Layer>
            <Layer y={285} z={40} scale={pop(f, k.aud + 8)} opacity={1 - brokenOut}>
              <Pill size={FS.small}>sem verificação independente</Pill>
            </Layer>
          </>
        ) : null}

        {/* inicialização não verificada */}
        {f >= k.r6 - 8 ? (
          <>
            <Layer y={-40 + (1 - enter(f, k.r6 - 6)) * 220} rx={(1 - enter(f, k.r6 - 6)) * 28} opacity={Math.min(1, enter(f, k.r6 - 6) * 1.3)}>
              <DocViewer aviso={AVISOS.xbox2windows} frame={f} marks={{ nao: k.ini - 4 }} width={860} fontSize={30} />
            </Layer>
            <Layer y={210} z={60} scale={pop(f, k.nao)}>
              <Translation>“inicialização do jogo completo não verificada”</Translation>
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 8. DMCA
// ===================================================================
const CODIGO = [
  "// ilustração",
  "carregar_executavel();",
  "iniciar_servicos_console();",
  "for (shader of shaders)",
  "  traduzir(shader, DX12);",
  "entrar_no_mundo();",
];

const DEZ01 = [
  "VIctory",
  "VIctory-NVIDIA",
  "victory-fork",
  "AnyXboxX",
  "ScarlettPort",
  "Vice-Tay",
  "klbf-lab",
  "VI-BR-PORT",
  "vilocity",
  "VIctory-macOS-halfwave50",
  "Street-Trash-III…",
];
const DEZ03 = [
  "kelvaroq",
  "VIctory-RDNA",
  "xcl",
  "mandy",
  "Xbox2Windows",
  "VIctory-macOS",
  "TuxBox",
  "OpenScarlett",
  "ruff-lab",
  "flamingo",
];

const TIMELINE = [
  { d: "24 NOV", cue: ["d2", "24"] },
  { d: "01 DEZ", cue: ["d3", "semana"] },
  { d: "03 DEZ", cue: ["d4", "dias"] },
] as const;

/** Linha do tempo dos avisos (24/11 → 01/12 → 03/12). */
const NoticeTimeline: React.FC<{ frame: number; width: number }> = ({ frame, width }) => (
  <div style={{ position: "relative", width, height: 90 }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 22, height: 6, borderRadius: 3, background: C.backgroundRaised }} />
    {TIMELINE.map((t, i) => {
      const cue = at(t.cue[0], t.cue[1]);
      const on = pop(frame, cue - 2);
      const x = 40 + (i * (width - 80)) / (TIMELINE.length - 1);
      const prevX = i ? 40 + ((i - 1) * (width - 80)) / (TIMELINE.length - 1) : x;
      return (
        <React.Fragment key={t.d}>
          {i > 0 ? (
            <div
              style={{
                position: "absolute",
                left: prevX,
                top: 22,
                height: 6,
                width: (x - prevX) * ramp(frame, cue - 8, 8),
                background: C.orange,
                borderRadius: 3,
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              left: x - 25,
              top: 0,
              width: 50,
              height: 50,
              borderRadius: R.pill,
              background: on > 0.5 ? C.orange : C.backgroundRaised,
              border: `4px solid ${on > 0.5 ? C.orange : C.glassBorder}`,
              boxShadow: on > 0.5 ? `0 0 30px ${C.orangeGlow}` : undefined,
              transform: `scale(${0.8 + 0.2 * Math.min(1.2, on)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: x,
              top: 58,
              transform: "translateX(-50%)",
              fontFamily: FONT.heading,
              fontWeight: FW.heavy,
              fontSize: FS.small,
              color: on > 0.5 ? C.text : C.textSpoken,
              whiteSpace: "nowrap",
            }}
          >
            {t.d}
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/** Cartão de aviso com o nome do repositório (removido). */
const NoticeChip: React.FC<{ name: string; on: number }> = ({ name, on }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: `${S.xs}px ${S.sm}px`,
      borderRadius: R.sm,
      background: C.glass,
      border: `2px solid ${C.orange}`,
      fontFamily: FONT.mono,
      fontWeight: FW.bold,
      fontSize: FS.small * 0.92,
      color: C.text,
      whiteSpace: "nowrap",
      transform: `translateY(${(1 - Math.min(1, on)) * 30}px) scale(${0.7 + 0.3 * Math.min(1.1, on)})`,
      opacity: Math.min(1, on * 1.5),
    }}
  >
    <IconRepo size={22} color={C.orange} />
    {name}
  </div>
);

export const SceneDmca: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    d1: at("d1"),
    tt: at("d1", "Take-Two"),
    agia: at("d1", "agia"),
    d2: at("d2"),
    derr: at("d2", "derrubou"),
    rede: at("d2", "rede"),
    n3007: at("d2", "3.007"),
    d3: at("d3"),
    n11: at("d3", "11"),
    d4: at("d4"),
    n10: at("d4", "10"),
    d5: at("d5"),
    n22: at("d5", "22"),
    n13: at("d5", "13"),
    d6: at("d6"),
    isto: at("d6", "isto"),
  };
  const d = drift(f, 8);
  const s = shake(f, k.agia, 18);
  const s2 = shake(f, k.derr, 12);
  const edOut = ease(f, k.d2 - 6, 10);
  const leoNet = ease(f, k.rede - 4, 12);
  const p2Out = ease(f, k.d3 - 4, 10);
  const p3Out = ease(f, k.d4 - 2, 8);
  const p4Out = ease(f, k.d5 - 4, 10);
  const p5Out = ease(f, k.d6 - 6, 10);
  const tlOut = p4Out;
  return (
    <SceneShell id="dmca" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x + s2.x} y={s.y + s2.y}>
        {/* o código avançava... */}
        {edOut < 1 ? (
          <>
            <Layer y={-10} z={-edOut * 300} opacity={1 - edOut} scale={enter(f, k.d1 - 6)}>
              <Card width={800} title="editor · port comunitário" padding={S.md}>
                <div
                  style={{
                    fontFamily: FONT.mono,
                    fontSize: FS.chip * 0.95,
                    lineHeight: 1.55,
                    color: C.terminalText,
                    filter: f >= k.agia ? "grayscale(1) brightness(0.5)" : undefined,
                  }}
                >
                  {CODIGO.map((l, i) => (
                    <div key={i} style={{ color: i === 0 ? C.textSpoken : undefined, minHeight: FS.chip * 1.45 }}>
                      <span style={{ color: C.textSpoken, marginRight: S.sm }}>{String(i + 1).padStart(2, " ")}</span>
                      <Typed frame={f} at={k.d1 - 6 + i * 7} text={l} cps={70} caret={i === CODIGO.length - 1} />
                    </div>
                  ))}
                </div>
              </Card>
            </Layer>
            {f >= k.tt - 4 ? (
              <Layer y={-270} z={60} scale={pop(f, k.tt - 4)} opacity={1 - edOut}>
                <Chip kind="orange">TAKE-TWO</Chip>
              </Layer>
            ) : null}
            <Layer y={0} z={160} opacity={1 - edOut}>
              <Stamp frame={f} at={k.agia} text="DMCA" size={130} />
            </Layer>
          </>
        ) : null}

        {/* linha do tempo dos avisos */}
        {f >= k.d2 - 6 && tlOut < 1 ? (
          <Layer y={-285} z={30} opacity={ramp(f, k.d2 - 6, 8) * (1 - tlOut)}>
            <NoticeTimeline frame={f} width={820} />
          </Layer>
        ) : null}

        {/* 24/11: Leonida e a rede de 3.007 repositórios */}
        {f >= k.d2 - 6 && p2Out < 1 ? (
          <>
            {leoNet < 1 ? (
              <Layer y={-40} z={40 - leoNet * 200} scale={(1 - leoNet * 0.7) * enter(f, k.d2 - 4)} opacity={1 - leoNet}>
                <div style={{ position: "relative" }}>
                  <RepoCard
                    owner="ItsNotRexed"
                    name="Leonida"
                    width={760}
                    dimmed={ramp(f, k.derr, 6) * 0.6}
                    quote="“Leonida Is A Native PC Recompilation Of The Xbox Version Of Grand Theft Auto 6”"
                  />
                  <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
                    <Stamp frame={f} at={k.derr} text="REMOVIDO" size={88} />
                  </div>
                </div>
              </Layer>
            ) : null}
            {f >= k.rede - 6 ? (
              <>
                {Array.from({ length: 300 }, (_, i) => {
                  const a = i * 2.39996;
                  const r = 34 + Math.sqrt(i) * 21;
                  const show = ramp(f, k.rede - 4 + (i / 300) * 18, 4);
                  const dead = ramp(f, k.n3007 + 6 + (i / 300) * 22, 4);
                  return (
                    <Layer key={i} x={Math.cos(a) * r} y={40 + Math.sin(a) * r * 0.62} z={-20}>
                      <div
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: R.pill,
                          background: dead > 0.5 ? C.textSpoken : C.orange,
                          opacity: show * (0.85 - dead * 0.45),
                        }}
                      />
                    </Layer>
                  );
                })}
                <Layer y={40} z={120} scale={pop(f, k.n3007 - 4)}>
                  <div
                    style={{
                      padding: `${S.sm}px ${S.lg}px`,
                      borderRadius: R.md,
                      background: C.glass,
                      border: `2px solid ${C.orange}`,
                      textAlign: "center",
                    }}
                  >
                    <Counter frame={f} at={k.n3007 - 2} to={3007} dur={26} size={150} />
                    <Label color={C.text} size={FS.chip}>
                      repositórios removidos
                    </Label>
                  </div>
                </Layer>
              </>
            ) : null}
          </>
        ) : null}

        {/* +11 e +10 avisos */}
        {f >= k.d3 - 6 && p4Out < 1
          ? [
              { list: DEZ01, cue: k.n11, n: "+11", start: k.d3 - 4, gone: p3Out },
              { list: DEZ03, cue: k.n10, n: "+10", start: k.d4 - 2, gone: p4Out },
            ].map((g) =>
              f >= g.start && g.gone < 1 ? (
                <React.Fragment key={g.n}>
                  <Layer y={-150} z={140} scale={pop(f, g.cue - 2)} opacity={1 - g.gone}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: S.sm }}>
                      <Hero frame={f} at={g.cue - 2} text={g.n} size={150} />
                      <Label color={C.text} size={FS.chip}>
                        avisos
                      </Label>
                    </div>
                  </Layer>
                  <Layer y={110} z={20} opacity={1 - g.gone} width={860}>
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: S.sm }}>
                      {g.list.map((name, i) => (
                        <NoticeChip key={name} name={name} on={pop(f, g.start + 2 + i * 1.6)} />
                      ))}
                    </div>
                  </Layer>
                </React.Fragment>
              ) : null,
            )
          : null}

        {/* totais */}
        {f >= k.d5 - 6 && p5Out < 1 ? (
          <>
            <Layer x={-215} y={-215} z={60} scale={enter(f, k.d5 - 4)} opacity={1 - p5Out}>
              <Card width={390} padding={S.md} style={{ textAlign: "center" }}>
                <Counter frame={f} at={k.n22 - 4} to={22} dur={16} size={96} />
                <Label color={C.text} size={FS.chip}>
                  avisos DMCA
                </Label>
              </Card>
            </Layer>
            <Layer x={215} y={-215} z={60} scale={enter(f, k.n13 - 8)} opacity={(1 - p5Out) * ramp(f, k.n13 - 8, 6)}>
              <Card width={390} padding={S.md} accent style={{ textAlign: "center" }}>
                <Counter frame={f} at={k.n13 - 4} to={13} dur={14} size={96} prefix="+" suffix=" mil" />
                <Label color={C.text} size={FS.chip}>
                  repositórios
                </Label>
              </Card>
            </Layer>
            <Layer y={120} z={0} opacity={1 - p5Out}>
              <svg width={860} height={330} viewBox="0 0 860 330">
                {Array.from({ length: 1389 }, (_, i) => {
                  const col = i % 60;
                  const row = Math.floor(i / 60);
                  const x = 8 + col * 14.2;
                  const y = 8 + row * 14;
                  const show = ramp(f, k.n13 - 6 + (i / 1389) * 20, 3);
                  const dead = ramp(f, k.n13 + 18 + col * 0.5, 6);
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r={5}
                      fill={dead > 0.5 ? C.textSpoken : C.orange}
                      opacity={show * (0.9 - dead * 0.55)}
                    />
                  );
                })}
              </svg>
              <div style={{ marginTop: S.xs, textAlign: "center" }}>
                <Label size={FS.small * 0.85}>cada ponto ≈ 10 repositórios</Label>
              </div>
            </Layer>
          </>
        ) : null}

        {/* hoje: HTTP 451 */}
        {f >= k.d6 - 8 ? (
          <Layer
            y={-10}
            z={mix(0, 120, ease(f, k.isto - 4, 16))}
            scale={enter(f, k.d6 - 6)}
            rx={(1 - enter(f, k.d6 - 6)) * 20}
          >
            <BrowserFrame
              url="github.com/Marvisak/VIctory"
              width={860}
              status={
                <Chip kind="orange" size={FS.small}>
                  HTTP 451
                </Chip>
              }
            >
              <Capture451 width={860} />
            </BrowserFrame>
          </Layer>
        ) : null}
        {f >= k.d6 - 8 ? (
          <Layer x={210} y={215} z={200} rz={-4} opacity={ramp(f, k.isto - 2, 4)} scale={pop(f, k.isto - 2) * 0.6}>
            <NoticePaper width={190} label="DMCA" />
          </Layer>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

/** Nó de repositório com nome (reutilizado na continuação). */
export const RepoNode: React.FC<{ name: string; on: number; dead?: number; size?: number }> = ({
  name,
  on,
  dead = 0,
  size = 96,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <Node size={size} on={on} dead={dead}>
      <IconRepo size={size * 0.42} color={dead > 0.5 ? C.textSpoken : C.orange} />
    </Node>
    <div
      style={{
        fontFamily: FONT.mono,
        fontWeight: FW.bold,
        fontSize: FS.small,
        color: dead > 0.5 ? C.textSpoken : C.text,
        opacity: Math.min(1, on * 1.4),
        whiteSpace: "nowrap",
      }}
    >
      {name}
    </div>
  </div>
);

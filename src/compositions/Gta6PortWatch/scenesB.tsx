import React from "react";
import { random } from "remotion";
import { IconCheck, Monitor } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, Hero, Layer, R, S, Stamp, shake } from "../Gta6Pc/kit";
import { GameScreen, NoticePaper } from "../Gta6Pc/scenes1";
import { RepoNode } from "../Gta6Pc/scenes3";
import { Cam, Node, Wire, along, drift } from "../Gta6Pc/stage";
import { Factor, GpuCard, Leaderboard, RemovedRow, Step } from "./parts";
import { LINHAS } from "./scenesA";
import { Shell } from "./shell";
import { at, ease, enter, mix, out, pop, ramp } from "./timing";

/** Ícones simples (traço) dos fatores. */
const Ico: React.FC<{ d: string }> = ({ d }) => (
  <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={C.orange} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICONES = {
  avanco: "M4 20 L4 4 M4 5 L16 5 L13 9 L16 13 L4 13",
  grafico: "M3 5 h18 v12 h-18 z M3 14 l5-5 l4 4 l3-3 l6 6",
  velocidade: "M12 14 L17 8 M4 18 a8 8 0 1 1 16 0",
  estabilidade: "M12 3 L20 7 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V7 Z M8.5 12 l2.5 2.5 l4.5-5",
};

// ===================================================================
// 6. Significado — o que a pontuação considera
// ===================================================================
export const SceneSignificado: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    s1: at("s1"),
    s2: at("s2"),
    abre: at("s2", "abre"),
    s3: at("s3"),
    exec: at("s3", "executar"),
    menu: at("s3", "menu"),
    mundo: at("s3", "mundo"),
    jog: at("s3", "jogável"),
    s4: at("s4"),
    av: at("s4", "avançar"),
    fid: at("s4", "fidelidade"),
    vel: at("s4", "velocidade"),
    est: at("s4", "estabilidade"),
    s5: at("s5"),
    abrir: at("s5", "abrir"),
    longe: at("s5", "longe"),
    comp: at("s5", "completa"),
  };
  const d = drift(f, 13);
  const p1 = ease(f, k.s3 - 6, 14); // sai a pergunta, entram as etapas
  const p2 = ease(f, k.s4 - 6, 14); // etapas sobem, entram os fatores
  const p3 = ease(f, k.s5 - 6, 14); // comparação final
  const steps: [string, number][] = [
    ["executar o programa", k.exec],
    ["chegar ao menu", k.menu],
    ["entrar no mundo", k.mundo],
    ["estado jogável", k.jog],
  ];
  const fatores: [string, number, string][] = [
    ["até onde avança", k.av, ICONES.avanco],
    ["fidelidade gráfica", k.fid, ICONES.grafico],
    ["velocidade", k.vel, ICONES.velocidade],
    ["estabilidade", k.est, ICONES.estabilidade],
  ];
  const run = ease(f, k.abrir, 20) * 0.22 + ease(f, k.longe + 10, 50) * 0.04;
  return (
    <Shell id="significado" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z}>
        {/* pergunta: o que significa? */}
        {p1 < 1 ? (
          <>
            <Layer y={-110} z={20} scale={0.7 * (1 - 0.2 * p1)} opacity={1 - p1}>
              <div style={{ opacity: 0.85 }}>
                <Leaderboard frame={f} linhas={LINHAS.slice(0, 1).map((l) => ({ ...l, entra: -99, enche: -99 }))} width={840} />
              </div>
            </Layer>
            <Layer x={0} y={80} z={90} scale={pop(f, k.s1 + 6)} opacity={1 - p1}>
              <Hero frame={f} at={k.s1 + 6} text="?" size={200} color={C.orange} />
            </Layer>
            {f >= k.s2 - 2 ? (
              <Layer y={240} z={60} scale={pop(f, k.s2)} opacity={1 - p1}>
                <div style={{ display: "flex", gap: S.sm, alignItems: "center" }}>
                  <Chip kind="outline">
                    O JOGO ABRE? <IconCheck size={28} />
                  </Chip>
                  <div style={{ transform: `scale(${pop(f, k.abre + 6)})` }}>
                    <Chip kind="orange">NÃO É SÓ ISSO</Chip>
                  </div>
                </div>
              </Layer>
            ) : null}
          </>
        ) : null}
        {/* etapas */}
        {p1 > 0 && p3 < 1 ? (
          <Layer y={mix(30, -170, p2)} z={10} scale={mix(1, 0.62, p2)} opacity={Math.min(p1, 1 - p3)}>
            <div style={{ display: "flex", flexDirection: "column", gap: S.sm, alignItems: "center" }}>
              {steps.map(([label, t], i) => (
                <Step key={label} n={i + 1} label={label} on={ramp(f, t - 6, 6) * 0.6 + 0.4} done={ramp(f, t, 3)} width={600} />
              ))}
            </div>
          </Layer>
        ) : null}
        {/* fatores */}
        {p2 > 0 && p3 < 1 ? (
          <Layer y={140} z={40} opacity={Math.min(p2, 1 - p3)}>
            <div style={{ display: "flex", gap: S.sm }}>
              {fatores.map(([label, t, icon]) => (
                <Factor key={label} frame={f} label={label} on={pop(f, t)} icon={<Ico d={icon} />} width={196} />
              ))}
            </div>
          </Layer>
        ) : null}
        {/* abrir o jogo × experiência completa */}
        {p3 > 0 ? (
          <Layer y={-10} z={20} opacity={p3} scale={0.92 + 0.08 * p3}>
            <Card width={840} padding={S.lg}>
              <div style={{ position: "relative", height: 230 }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 100,
                    height: 22,
                    borderRadius: R.pill,
                    background: C.backgroundRaised,
                    border: `2px dashed ${C.glassBorder}`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 100,
                    height: 22,
                    width: `${run * 100}%`,
                    borderRadius: R.pill,
                    background: C.orange,
                    boxShadow: `0 0 20px ${C.orangeGlow}`,
                  }}
                />
                <div style={{ position: "absolute", left: `${run * 100}%`, top: 20, transform: "translateX(-40%)", opacity: ramp(f, k.abrir, 6) }}>
                  <Chip kind="green" size={FS.small}>
                    <IconCheck size={24} /> ABRIU GTA VI
                  </Chip>
                </div>
                <div style={{ position: "absolute", right: 0, top: 150, opacity: ramp(f, k.comp - 4, 8), transform: `scale(${pop(f, k.comp - 4)})` }}>
                  <Chip kind="outline" size={FS.small}>
                    EXPERIÊNCIA COMPLETA
                  </Chip>
                </div>
                <div style={{ position: "absolute", right: 10, top: 50, fontSize: 56 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      background: `repeating-conic-gradient(${C.text} 0 25%, ${C.background} 0 50%) 0 0 / 23px 23px`,
                      borderRadius: 4,
                      boxShadow: `0 0 20px ${C.orangeGlow}`,
                    }}
                  />
                </div>
                {f >= k.longe - 2 ? (
                  <div
                    style={{
                      position: "absolute",
                      left: `${run * 100 + 4}%`,
                      right: 90,
                      top: 166,
                      display: "flex",
                      alignItems: "center",
                      gap: S.xs,
                      opacity: ramp(f, k.longe, 8),
                      fontFamily: FONT.heading,
                      fontWeight: FW.heavy,
                      fontSize: FS.small,
                      color: C.textMuted,
                      letterSpacing: 2,
                    }}
                  >
                    <div style={{ flex: 1, height: 3, background: C.textMuted }} />
                    MUITO LONGE
                    <div style={{ flex: 1, height: 3, background: C.textMuted }} />
                  </div>
                ) : null}
              </div>
            </Card>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 7. Remoções — notificações de direitos autorais, projetos derrubados
// ===================================================================
const REDE: [number, number][] = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2;
  return [Math.cos(a) * 300, Math.sin(a) * 170 + 20];
});

export const SceneRemocoes: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    prob: at("d1", "problema"),
    d2: at("d2"),
    desap: at("d2", "desaparecer"),
    notif: at("d2", "notificações"),
    d3: at("d3"),
    derr: at("d3", "derrubados"),
    d4: at("d4"),
    cent: at("d4", "centenas"),
    d5: at("d5"),
    parou: at("d5", "parou"),
  };
  const d = drift(f, 17);
  const s1 = shake(f, k.notif, 14);
  const toList = ease(f, k.d3 - 6, 14);
  const toPeople = ease(f, k.d4 - 6, 14);
  const relight = ease(f, k.parou - 4, 14);
  return (
    <Shell id="remocoes" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        {/* projetos desaparecendo */}
        {toList < 1
          ? REDE.map(([x, y], i) => {
              const dead = ramp(f, k.desap + i * 5, 6);
              return (
                <Layer key={i} x={x} y={y} z={10} opacity={(1 - toList) * (1 - 0.6 * dead)} scale={pop(f, at("d1") + i * 2) * (1 - 0.2 * dead)}>
                  <RepoNode name="" on={1} dead={dead} size={84} />
                </Layer>
              );
            })
          : null}
        {f >= k.prob - 2 && toList < 1 ? (
          <Layer y={20} z={40} scale={pop(f, k.prob)} opacity={1 - ramp(f, k.notif - 4, 6)}>
            <Chip kind="orange" size={FS.stageTitle * 0.55}>
              OUTRO PROBLEMA
            </Chip>
          </Layer>
        ) : null}
        {f >= k.notif - 4 && toList < 1 ? (
          <Layer y={10} z={160} rz={-4} scale={(2 - out(f, k.notif - 4, 8)) * (1 - toList * 0.4)} opacity={ramp(f, k.notif - 4, 4) * (1 - toList)}>
            <NoticePaper width={300} label="NOTIFICAÇÃO · DIREITOS AUTORAIS" />
          </Layer>
        ) : null}
        {/* página do PortWatch: projetos derrubados */}
        {toList > 0 ? (
          <Layer y={mix(30, -130, toPeople)} z={20} scale={mix(1, 0.72, toPeople) * (0.9 + 0.1 * toList)} opacity={toList * (1 - relight * 0.75)}>
            <Card width={760} title="PORTWATCH VI · PROJETOS DERRUBADOS" padding={S.md}>
              <div style={{ display: "flex", flexDirection: "column", gap: S.xs }}>
                {Array.from({ length: 4 }, (_, i) => (
                  <RemovedRow key={i} seed={i} on={pop(f, k.d3 + i * 4)} dead={ramp(f, k.derr + i * 3, 2)} />
                ))}
              </div>
              <div style={{ marginTop: S.sm, fontFamily: FONT.body, fontSize: FS.small, color: C.textMuted, textAlign: "center" }}>
                nomes ocultados · ilustração da seção
              </div>
            </Card>
          </Layer>
        ) : null}
        {/* testadas por centenas de pessoas */}
        {toPeople > 0 ? (
          <Layer y={170} z={40} opacity={toPeople * (1 - relight)}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(25, 18px)", gap: 6 }}>
                {Array.from({ length: 100 }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: R.pill,
                      background: ramp(f, k.cent + random(`pp-${i}`) * 18, 4) > 0.5 ? C.orange : C.backgroundRaised,
                    }}
                  />
                ))}
              </div>
              <Chip kind="outline" size={FS.small}>
                VERSÕES TESTADAS POR CENTENAS DE PESSOAS
              </Chip>
            </div>
          </Layer>
        ) : null}
        {/* a corrida não parou */}
        {f >= k.d5 ? (
          <Layer y={170} z={90} scale={pop(f, k.parou)} opacity={ramp(f, k.parou, 6)}>
            <div style={{ display: "flex", gap: S.lg, padding: S.md, borderRadius: R.lg, background: C.glass, border: `2px solid ${C.glassBorder}` }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: 80, height: 80, borderRadius: R.pill, background: C.green, boxShadow: `0 0 50px ${C.green}` }} />
              ))}
            </div>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 8. Caminhos — NVIDIA, AMD, compatibilidade, desempenho, memória
// ===================================================================
const META: [number, number] = [300, -20];

export const SceneCaminhos: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    novos: at("c1", "Novos"),
    dif: at("c1", "diferentes"),
    nv: at("c2", "NVIDIA"),
    amd: at("c2", "AMD"),
    compat: at("c3", "compatibilidade"),
    desemp: at("c3", "desempenho"),
    mem: at("c3", "memória"),
    c4: at("c4"),
    cam: at("c4", "caminhos"),
    obj: at("c4", "objetivo"),
  };
  const d = drift(f, 19);
  const gpus = ease(f, k.compat - 6, 14);
  const conv = ease(f, k.cam - 4, 24);
  const origens: { p: [number, number]; at: number; label: string }[] = [
    { p: [-330, -230], at: k.nv, label: "NVIDIA" },
    { p: [-330, -80], at: k.amd, label: "AMD" },
    { p: [-330, 70], at: k.compat, label: "COMPATIBILIDADE" },
    { p: [-330, 180], at: k.desemp, label: "DESEMPENHO" },
    { p: [-330, 280], at: k.mem, label: "USO DE MEMÓRIA" },
  ];
  return (
    <Shell id="caminhos" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z}>
        {/* novos projetos surgindo */}
        {f < k.nv + 6
          ? Array.from({ length: 7 }, (_, i) => (
              <Layer key={i} x={(i - 3) * 120} y={(i % 2 ? -1 : 1) * 60} z={20} scale={pop(f, k.novos + i * 3)} opacity={1 - ramp(f, k.nv - 4, 8)}>
                <Node size={80} on={1}>
                  {"</>"}
                </Node>
              </Layer>
            ))
          : null}
        {f >= k.dif - 2 && f < k.nv + 6 ? (
          <Layer y={210} z={40} scale={pop(f, k.dif)} opacity={1 - ramp(f, k.nv - 4, 8)}>
            <Chip kind="outline">MANEIRAS DIFERENTES DE EXECUTAR</Chip>
          </Layer>
        ) : null}
        {/* placas de vídeo */}
        {f >= k.nv - 6 && gpus < 1 ? (
          <>
            <Layer x={-200} y={0} z={30} ry={12} scale={pop(f, k.nv) * (1 - 0.3 * gpus)} opacity={1 - gpus}>
              <GpuCard frame={f} width={340} label="NVIDIA" on={1} />
            </Layer>
            <Layer x={200} y={0} z={30} ry={-12} scale={pop(f, k.amd) * (1 - 0.3 * gpus)} opacity={1 - gpus}>
              <GpuCard frame={f} width={340} label="AMD" on={1} />
            </Layer>
          </>
        ) : null}
        {/* caminhos até o mesmo objetivo */}
        {gpus > 0
          ? origens.map((o, i) => {
              const tt = mix(0.25, 1, conv);
              return (
                <React.Fragment key={o.label}>
                  <Wire from={o.p} to={META} draw={Math.max(ramp(f, Math.max(o.at, k.compat - 6), 12) * 0.25, tt * ramp(f, k.compat - 6, 1))} bend={0.18 * (i - 2)} width={4} dash={conv > 0.9} frame={f} />
                  <Layer x={o.p[0]} y={o.p[1]} z={30} scale={pop(f, Math.max(k.compat - 6, o.at))} opacity={gpus}>
                    <Chip kind={i < 2 ? "orange" : "outline"} size={FS.small}>
                      {o.label}
                    </Chip>
                  </Layer>
                  {conv > 0.6
                    ? [0, 1, 2].map((j) => {
                        const t = ((f - k.cam) / 30 + j / 3 + i * 0.13) % 1;
                        const [x, y] = along(o.p, META, t, 0.18 * (i - 2));
                        return (
                          <Layer key={j} x={x} y={y} z={40}>
                            <div style={{ width: 12, height: 12, borderRadius: R.pill, background: C.orange, boxShadow: `0 0 14px ${C.orange}` }} />
                          </Layer>
                        );
                      })
                    : null}
                </React.Fragment>
              );
            })
          : null}
        {gpus > 0 ? (
          <Layer x={META[0]} y={META[1]} z={50} scale={0.8 + 0.3 * pop(f, k.obj)} opacity={gpus}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
              <Monitor width={260} glow={0.4 + 0.6 * conv}>
                <GameScreen frame={f} width={260} titleAt={k.compat} bright={0.4 + 0.6 * conv} />
              </Monitor>
              <Chip kind={conv > 0.8 ? "orange" : "muted"} size={FS.small}>
                MESMO OBJETIVO
              </Chip>
            </div>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 9. Diferença — executar uma parte × port completo; a pontuação máxima
// ===================================================================
export const SceneDiferenca: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    parte: at("p1", "parte"),
    port: at("p1", "port"),
    comp: at("p1", "completo"),
    p2: at("p2"),
    claro: at("p2", "claro"),
    max: at("p3", "máxima"),
    inteiro: at("p3", "inteiro"),
    concl: at("p3", "concluído"),
    func: at("p3", "funcionando"),
    adeq: at("p3", "adequado"),
  };
  const d = drift(f, 23);
  const toScale = ease(f, k.p2 - 6, 16);
  const marker = out(f, k.claro, 24);
  const reqs: [string, number][] = [
    ["jogo inteiro", k.inteiro],
    ["concluído", k.concl],
    ["funcionando", k.func],
    ["desempenho adequado", k.adeq],
  ];
  return (
    <Shell id="diferenca" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z}>
        {toScale < 1 ? (
          <>
            <Layer x={-215} y={-10} z={20} ry={12} scale={pop(f, k.parte - 4)} opacity={1 - toScale}>
              <Card width={360} padding={S.md}>
                <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.text, textAlign: "center" }}>EXECUTAR UMA PARTE</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginTop: S.md }}>
                  {Array.from({ length: 20 }, (_, i) => (
                    <div key={i} style={{ height: 34, borderRadius: 6, background: i < 6 ? C.orange : C.backgroundRaised, border: `2px solid ${C.glassBorder}` }} />
                  ))}
                </div>
              </Card>
            </Layer>
            <Layer x={215} y={-10} z={20} ry={-12} scale={pop(f, k.port - 2)} opacity={1 - toScale}>
              <Card width={360} padding={S.md} accent>
                <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.orange, textAlign: "center" }}>PORT COMPLETO</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginTop: S.md }}>
                  {Array.from({ length: 20 }, (_, i) => (
                    <div key={i} style={{ height: 34, borderRadius: 6, background: ramp(f, k.comp + i, 3) > 0.5 ? C.orange : C.backgroundRaised, border: `2px solid ${C.glassBorder}` }} />
                  ))}
                </div>
              </Card>
            </Layer>
            {f >= k.port ? (
              <Layer y={-10} z={90} scale={pop(f, k.port)} opacity={1 - toScale}>
                <Hero frame={f} at={k.port} text="≠" size={140} color={C.orange} />
              </Layer>
            ) : null}
            <Layer y={210} z={40} scale={pop(f, at("p1", "diferença"))} opacity={1 - toScale}>
              <Chip kind="outline">DIFERENÇA ENORME</Chip>
            </Layer>
          </>
        ) : null}
        {/* régua 0–100 do PortWatch */}
        {toScale > 0 ? (
          <Layer y={-130} z={20} opacity={toScale} scale={0.9 + 0.1 * toScale}>
            <Card width={840} title="PORTWATCH VI · ESCALA DA PONTUAÇÃO" padding={S.lg}>
              <div style={{ position: "relative", height: 150 }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 60, height: 24, borderRadius: R.pill, background: C.backgroundRaised, border: `2px solid ${C.glassBorder}` }} />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 60,
                    height: 24,
                    width: `${78.3 * marker}%`,
                    borderRadius: R.pill,
                    background: C.orange,
                    boxShadow: `0 0 18px ${C.orangeGlow}`,
                  }}
                />
                <div style={{ position: "absolute", left: `${78.3 * marker}%`, top: 0, transform: "translateX(-50%)", opacity: marker }}>
                  <Chip kind="orange" size={FS.small}>
                    78,3% · 1º DO RANKING
                  </Chip>
                </div>
                <div style={{ position: "absolute", left: 0, top: 100, fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.small, color: C.textMuted }}>0</div>
                <div
                  style={{
                    position: "absolute",
                    right: -4,
                    top: 52,
                    width: 40,
                    height: 40,
                    borderRadius: R.pill,
                    background: ramp(f, k.max, 6) > 0.5 ? C.text : C.backgroundRaised,
                    boxShadow: ramp(f, k.max, 6) > 0.5 ? `0 0 40px ${C.orangeGlow}` : undefined,
                  }}
                />
                <div style={{ position: "absolute", right: 0, top: 100, fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.text }}>100</div>
              </div>
            </Card>
          </Layer>
        ) : null}
        {f >= k.max - 4 ? (
          <Layer x={0} y={150} z={40} opacity={ramp(f, k.max - 4, 8)}>
            <Card width={700} title="PONTUAÇÃO MÁXIMA = " padding={S.md} accent>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.sm }}>
                {reqs.map(([label, t]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: S.xs,
                      fontFamily: FONT.heading,
                      fontWeight: FW.heavy,
                      fontSize: FS.card * 0.9,
                      color: ramp(f, t, 4) > 0.5 ? C.text : C.textSpoken,
                      transform: `scale(${0.9 + 0.1 * pop(f, t)})`,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {ramp(f, t, 4) > 0.5 ? <IconCheck size={32} /> : <div style={{ width: 32 }} />}
                    {label}
                  </div>
                ))}
              </div>
            </Card>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 10. Final — sem versão oficial; a pergunta; o ranking pode mudar
// ===================================================================
const Lane: React.FC<{ frame: number; label: string; meta: string; p: number; lead?: boolean; on: number }> = ({ frame, label, meta, p, lead, on }) => (
  <div style={{ width: 820, opacity: Math.min(1, on * 1.3), transform: `translateX(${(1 - on) * 80}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.small, letterSpacing: 1.5, color: lead ? C.orange : C.textMuted, marginBottom: S.xs }}>
      <span>{label}</span>
      <span style={{ color: C.text }}>{meta} ?</span>
    </div>
    <div style={{ position: "relative", height: 40, borderRadius: R.pill, background: C.backgroundRaised, border: `2px solid ${C.glassBorder}` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: R.pill,
          backgroundImage: `repeating-linear-gradient(90deg, ${C.gridLine} 0 30px, transparent 30px 60px)`,
          backgroundPosition: `${-frame * 6}px 0`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `calc(${p * 100}% - 20px)`,
          top: 2,
          width: 32,
          height: 32,
          borderRadius: R.pill,
          background: lead ? C.orange : C.textMuted,
          boxShadow: lead ? `0 0 24px ${C.orangeGlow}` : undefined,
        }}
      />
    </div>
  </div>
);

export const SceneFinal: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    of: at("f1", "oficialmente"),
    f2: at("f2"),
    perg: at("f2", "pergunta"),
    f3: at("f3"),
    jog: at("f3", "jogável"),
    rock: at("f3", "Rockstar"),
    f4: at("f4"),
    f5: at("f5"),
    atual: at("f5", "atualização"),
    rank: at("f5", "ranking"),
  };
  const d = drift(f, 29);
  const s1 = shake(f, k.of, 12);
  const q = ease(f, k.f2 - 4, 14);
  const lanes = ease(f, k.f3 - 4, 14);
  const toRank = ease(f, k.f5 - 6, 14);
  const raceP = (base: number, speed: number) => Math.min(0.88, base + speed * Math.max(0, f - k.f3) / 30);
  // reordenação ilustrativa: as posições trocam a cada "atualização"
  const ciclo = Math.max(0, Math.floor((f - k.atual) / 14));
  const ORDENS = [
    [0, 1, 2, 3],
    [1, 0, 3, 2],
    [2, 3, 0, 1],
    [3, 2, 1, 0],
    [1, 3, 0, 2],
  ];
  const ordem = f >= k.atual ? ORDENS[(ciclo % (ORDENS.length - 1)) + 1] : ORDENS[0];
  return (
    <Shell id="final" frame={f} hold>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        {q < 1 ? (
          <>
            <Layer y={-40} z={20} scale={0.8 * enter(f, at("f1") - 6)} opacity={1 - q}>
              <Monitor width={680} glow={0.5}>
                <GameScreen
                  frame={f}
                  width={680}
                  titleAt={at("f1")}
                  sub={
                    <Chip kind="outline" size={FS.chip * 1.1}>
                      PC ?
                    </Chip>
                  }
                />
              </Monitor>
            </Layer>
            {f >= k.of ? (
              <Layer y={170} z={120} opacity={1 - q}>
                <Stamp frame={f} at={k.of} text="SEM VERSÃO OFICIAL PARA PC" size={46} />
              </Layer>
            ) : null}
          </>
        ) : null}
        {q > 0 && lanes < 1 ? (
          <Layer y={-20} z={60} scale={pop(f, k.f2)} opacity={1 - lanes}>
            <Hero frame={f} at={k.f2} text="?" size={280} color={C.orange} />
          </Layer>
        ) : null}
        {lanes > 0 && toRank < 1 ? (
          <Layer y={-20} z={20} opacity={lanes * (1 - toRank)}>
            <div style={{ display: "flex", flexDirection: "column", gap: S.lg }}>
              <Lane frame={f} label="PROJETOS DA COMUNIDADE" meta="versão realmente jogável" p={raceP(0.3, 0.04)} lead on={pop(f, k.f3 + 2)} />
              <Lane frame={f} label="ROCKSTAR" meta="lançamento oficial no PC" p={raceP(0.2, 0.035)} on={pop(f, Math.min(k.rock, k.f3 + 40))} />
              <div style={{ textAlign: "center", opacity: ramp(f, k.f4, 8) }}>
                <Chip kind="orange">A CORRIDA JÁ ESTÁ ACONTECENDO</Chip>
              </div>
            </div>
          </Layer>
        ) : null}
        {toRank > 0 ? (
          <Layer y={-10} z={20} opacity={toRank} scale={0.92 + 0.08 * toRank}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
              <Leaderboard
                frame={f}
                linhas={LINHAS.map((l) => ({ ...l, entra: -99, enche: -99 }))}
                width={840}
                ordem={ordem}
                destaque={ordem.indexOf(0)}
                incerto={ramp(f, k.atual, 8)}
              />
              <Chip kind="muted" size={FS.small}>
                ILUSTRAÇÃO · CADA ATUALIZAÇÃO PODE MUDAR O RANKING
              </Chip>
            </div>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

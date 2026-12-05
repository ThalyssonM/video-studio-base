import React from "react";
import { random } from "remotion";
import { ConsoleBox, IconCheck, IconCross, IconFolder, Monitor } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, Hero, Layer, R, S, Stamp, shake } from "../Gta6Pc/kit";
import { PcTower } from "../Gta6Pc/scenes0";
import { GameScreen } from "../Gta6Pc/scenes1";
import { Cam, Node, Wire, along, drift } from "../Gta6Pc/stage";
import { FakeProgress, Leaderboard, Linha, ScoreRing, TestLog, Verdict } from "./parts";
import { Shell } from "./shell";
import { at, ease, enter, mix, pop, ramp } from "./timing";

const DEVS: [number, number][] = [
  [-330, 170],
  [-210, 230],
  [-80, 262],
  [80, 262],
  [210, 230],
  [330, 170],
];

// ===================================================================
// 1. Abertura — "GTA VI ainda não tem versão oficial para PC, mas a comunidade..."
// ===================================================================
export const SceneAbertura: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    oficial: at("a1", "oficial"),
    pc: at("a1", "PC"),
    com: at("a2", "comunidade"),
    rodar: at("a2", "rodar"),
    win: at("a2", "Windows"),
  };
  const d = drift(f, 2);
  const s1 = shake(f, k.oficial, 14);
  const lift = ease(f, k.com - 6, 16);
  const boot = ramp(f, k.rodar, 50);
  return (
    <Shell id="abertura" frame={f} glitch={false}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        <Layer x={mix(-50, 0, lift)} y={mix(-10, -70, lift)} z={mix(40, 0, lift)} ry={-10 + 6 * lift} scale={mix(1.02, 0.78, lift) * (0.88 + 0.12 * enter(f, -8))}>
          <Monitor width={700} glow={0.5 + 0.5 * lift}>
            <GameScreen
              frame={f}
              width={700}
              titleAt={-8}
              bright={1}
              sub={
                f >= k.pc - 2 ? (
                  <div style={{ transform: `scale(${pop(f, k.pc)})` }}>
                    <Chip kind="outline" size={FS.chip * 1.2}>
                      PC ?
                    </Chip>
                  </div>
                ) : null
              }
            />
          </Monitor>
        </Layer>
        <Layer x={320} y={0} z={-30} ry={-18} scale={0.55 + 0.45 * pop(f, k.pc)} opacity={Math.min(ramp(f, k.pc, 6), 1 - lift)}>
          <PcTower frame={f} height={320} on={pop(f, k.pc)} />
        </Layer>
        {f >= k.oficial ? (
          <Layer y={-30} z={140} opacity={1 - lift} scale={1 - 0.3 * lift}>
            <Stamp frame={f} at={k.oficial} text="SEM VERSÃO OFICIAL" size={62} />
          </Layer>
        ) : null}
        {/* comunidade: programadores ligados ao PC */}
        {f >= k.com - 4
          ? DEVS.map(([x, y], i) => {
              const o = pop(f, k.com + i * 3);
              return (
                <React.Fragment key={i}>
                  <Wire from={[x, y]} to={[0, 60]} draw={ramp(f, k.com + i * 3, 10)} width={3} dash frame={f} bend={0.1 * (i - 2.5)} />
                  <Layer x={x} y={y} z={30}>
                    <Node size={74} on={o}>
                      {"</>"}
                    </Node>
                  </Layer>
                </React.Fragment>
              );
            })
          : null}
        {f >= k.rodar - 4 ? (
          <Layer y={120} z={60} scale={pop(f, k.rodar)}>
            <Card width={520} padding={S.sm} accent>
              <div style={{ display: "flex", alignItems: "center", gap: S.sm, fontFamily: FONT.mono, fontSize: FS.small, color: C.text }}>
                <span style={{ color: C.orange }}>▶</span>
                <span style={{ whiteSpace: "nowrap" }}>tentando rodar no Windows</span>
                <div style={{ flex: 1, height: 12, borderRadius: R.pill, background: C.backgroundRaised, overflow: "hidden" }}>
                  <div
                    style={{
                      width: "30%",
                      height: "100%",
                      background: C.orange,
                      transform: `translateX(${((f * 4) % 420) - 100}%)`,
                      opacity: boot > 0 ? 1 : 0,
                    }}
                  />
                </div>
              </div>
            </Card>
          </Layer>
        ) : null}
        {f >= k.win - 2 ? (
          <Layer x={0} y={-262} z={80} scale={pop(f, k.win)}>
            <Chip kind="orange">WINDOWS</Chip>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 2. Gancho — 78,3% num ranking comunitário (e não 80% do jogo pronto)
// ===================================================================
export const SceneGancho: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    proj: at("b1", "projetos"),
    pont: at("b1", "pontuação"),
    num: at("b1", "78,3%"),
    rank: at("b1", "ranking"),
    b2: at("b2"),
    oitenta: at("b2", "80%"),
    calma: at("b3", "calma"),
    signi: at("b3", "significa"),
    pronto: at("b3", "pronto"),
    b4: at("b4"),
    hist: at("b4", "história"),
  };
  const d = drift(f, 5);
  const s1 = shake(f, k.num, 16);
  const s2 = shake(f, k.calma, 12);
  const toLeft = ease(f, k.signi - 6, 16);
  const away = ease(f, k.b4 - 4, 18);
  return (
    <Shell id="gancho" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + away * -160} x={s1.x + s2.x} y={s1.y + s2.y}>
        {/* projeto → anel da pontuação */}
        <Layer
          x={mix(0, -285, toLeft)}
          y={mix(-20, -120, toLeft)}
          z={40}
          scale={mix(1, 0.62, toLeft) * pop(f, k.proj)}
          opacity={1 - away}
        >
          <ScoreRing
            frame={f}
            at={k.num - 8}
            valor={78.3}
            casas={1}
            size={420}
            legenda="pontuação no ranking comunitário"
            marca80={ramp(f, k.oitenta, 8)}
          />
        </Layer>
        {f >= k.proj - 2 && toLeft < 1 ? (
          <Layer x={-200} y={-250} z={20} scale={pop(f, k.proj)} opacity={1 - toLeft}>
            <Chip kind="outline">UM DOS PROJETOS</Chip>
          </Layer>
        ) : null}
        {f >= k.rank - 2 && toLeft < 1 ? (
          <Layer x={0} y={250} z={60} scale={pop(f, k.rank)} opacity={1 - toLeft}>
            <Chip kind="light">RANKING COMUNITÁRIO · TESTES E RELATOS</Chip>
          </Layer>
        ) : null}
        {f >= k.oitenta - 2 && toLeft < 1 ? (
          <Layer x={250} y={-200} z={90} rz={-6} scale={pop(f, k.oitenta)} opacity={1 - toLeft}>
            <Chip kind="orange" size={FS.stageTitle * 0.62}>
              QUASE 80%!
            </Chip>
          </Layer>
        ) : null}
        {/* o que NÃO é */}
        {f >= k.signi - 4 ? (
          <>
            <Layer x={150} y={-140} z={10} scale={0.8 + 0.2 * enter(f, k.signi)} opacity={Math.min(ramp(f, k.signi, 8), 1 - away)}>
              <FakeProgress frame={f} at={k.signi + 4} width={430} label="GTA VI no PC · pronto" valor={80} />
            </Layer>
            {f >= k.pronto + 6 ? (
              <Layer x={150} y={-140} z={80} opacity={1 - away}>
                <Stamp frame={f} at={k.pronto + 6} text="NÃO É ISSO" size={60} />
              </Layer>
            ) : null}
            <Layer x={0} y={120} z={30} opacity={1 - away}>
              <div style={{ display: "flex", flexDirection: "column", gap: S.sm, alignItems: "center" }}>
                <Verdict ok on={pop(f, k.pronto + 10)}>
                  78,3% = pontuação num ranking de testes
                </Verdict>
                <Verdict ok={false} on={pop(f, k.pronto + 18)}>
                  78,3% ≠ porcentagem do jogo pronto
                </Verdict>
              </div>
            </Layer>
          </>
        ) : null}
        {/* "a história por trás desses números" */}
        {f >= k.b4 - 4
          ? ["78,3%", "?", "%", "?", "78,3%"].map((t, i) => {
              const o = ramp(f, k.hist + i * 4, 10);
              const zz = mix(-600, 200, ease(f, k.hist + i * 4, 70));
              return (
                <Layer key={i} x={(i - 2) * 170} y={(i % 2 ? -1 : 1) * 110} z={zz} opacity={o * 0.85}>
                  <Hero frame={f} at={k.hist + i * 4} text={t} size={110} color={i % 2 ? C.orange : C.text} />
                </Layer>
              );
            })
          : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 3. Origem — build de Xbox Series vazada; tentativas de rodar no computador
// ===================================================================
const CONSOLE: [number, number] = [-250, -40];
const PC: [number, number] = [230, -40];

export const SceneOrigem: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    build: at("o1", "build"),
    xbox: at("o1", "Xbox"),
    vaz: at("o1", "vazando"),
    o2: at("o2"),
    oficial: at("o2", "oficial"),
    devs: at("o2", "desenvolvedores"),
    exec: at("o2", "executar"),
    comp: at("o2", "computador"),
  };
  const d = drift(f, 7);
  const s1 = shake(f, k.vaz, 14);
  const flow = ramp(f, k.exec - 4, 12);
  return (
    <Shell id="origem" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        <Layer x={CONSOLE[0]} y={CONSOLE[1]} z={20} scale={enter(f, at("o1") - 6)}>
          <ConsoleBox label="Xbox Series" width={210} glow={0.3 + 0.5 * pop(f, k.xbox)} />
        </Layer>
        {f >= k.build - 4 ? (
          <Layer x={CONSOLE[0] + 150} y={CONSOLE[1] - 150} z={60} scale={pop(f, k.build)}>
            <Card width={300} padding={S.sm} accent>
              <div style={{ display: "flex", alignItems: "center", gap: S.sm }}>
                <IconFolder size={46} />
                <div style={{ fontFamily: FONT.mono, fontSize: FS.small, color: C.text, lineHeight: 1.3 }}>
                  build de GTA VI
                  <br />
                  <span style={{ color: C.textMuted }}>para Xbox Series</span>
                </div>
              </div>
            </Card>
          </Layer>
        ) : null}
        {/* vazamento: cópias se espalhando */}
        {f >= k.vaz - 2
          ? Array.from({ length: 12 }, (_, i) => {
              const t = ease(f, k.vaz + i * 2, 40);
              const ang = (i / 12) * Math.PI * 2 + 0.4;
              const r = 120 + 260 * t;
              return (
                <Layer
                  key={i}
                  x={CONSOLE[0] + 150 + Math.cos(ang) * r * 0.9}
                  y={CONSOLE[1] - 150 + Math.sin(ang) * r * 0.55}
                  z={30 - i * 4}
                  scale={0.6 * pop(f, k.vaz + i * 2)}
                  opacity={(1 - t * 0.6) * (1 - flow * 0.8)}
                >
                  <IconFolder size={54} color={i % 3 ? C.orange : C.textMuted} />
                </Layer>
              );
            })
          : null}
        {f >= k.vaz ? (
          <Layer x={CONSOLE[0] + 150} y={CONSOLE[1] - 40} z={120} opacity={1 - ramp(f, k.o2, 10)}>
            <Stamp frame={f} at={k.vaz} text="VAZOU" size={70} />
          </Layer>
        ) : null}
        {f >= k.oficial - 4 ? (
          <Layer x={0} y={-250} z={40} scale={pop(f, k.oficial)}>
            <Chip kind="muted">VERSÃO OFICIAL PARA PC: SEM DATA</Chip>
          </Layer>
        ) : null}
        {/* desenvolvedores e o PC */}
        {f >= k.devs - 4
          ? [-1, 0, 1].map((i) => (
              <Layer key={i} x={i * 120} y={200} z={30} scale={pop(f, k.devs + (i + 1) * 4)}>
                <Node size={70} on={1}>
                  {"</>"}
                </Node>
              </Layer>
            ))
          : null}
        <Layer x={PC[0]} y={PC[1]} z={10} scale={0.62 * enter(f, k.devs)} opacity={ramp(f, k.devs, 8)}>
          <Monitor width={520} glow={0.3 + 0.7 * flow}>
            <GameScreen frame={f} width={520} titleAt={k.comp} bright={0.2 + 0.8 * ramp(f, k.comp, 20)} />
          </Monitor>
        </Layer>
        {flow > 0 ? (
          <>
            <Wire from={CONSOLE} to={PC} draw={flow} bend={-0.3} width={5} dash frame={f} />
            {Array.from({ length: 10 }, (_, i) => {
              const t = ((f - k.exec) / 22 + i / 10) % 1;
              const [x, y] = along(CONSOLE, PC, t, -0.3);
              return (
                <Layer key={i} x={x} y={y} z={40} opacity={flow * (t < 0.9 ? 1 : 0.4)}>
                  <div style={{ width: 14, height: 14, borderRadius: R.pill, background: i % 3 ? C.orange : C.text, boxShadow: `0 0 16px ${C.orange}` }} />
                </Layer>
              );
            })}
          </>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 4. Desafio — não é só apertar Play; Xbox × PC; traduzir/reproduzir
// ===================================================================
const Stack: React.FC<{ titulo: string; camadas: string[]; on: number; destaque?: number }> = ({ titulo, camadas, on, destaque = -1 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: S.xs, alignItems: "center", opacity: Math.min(1, on * 1.3) }}>
    <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.orange, letterSpacing: 2 }}>{titulo}</div>
    {camadas.map((c, i) => (
      <div
        key={c}
        style={{
          width: 300,
          padding: `${S.sm}px ${S.md}px`,
          borderRadius: R.sm,
          background: C.glass,
          border: `2px solid ${i === destaque ? C.orange : C.glassBorder}`,
          fontFamily: FONT.heading,
          fontWeight: FW.bold,
          fontSize: FS.small * 1.1,
          color: C.text,
          textAlign: "center",
          transform: `translateY(${(1 - on) * (i + 1) * 20}px)`,
        }}
      >
        {c}
      </div>
    ))}
  </div>
);

export const SceneDesafio: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    inst: at("x1", "instalar"),
    play: at("x1", "Play"),
    x2: at("x2"),
    pc: at("x2", "PC"),
    dif: at("x2", "diferentes"),
    trad: at("x3", "traduzir"),
    repro: at("x3", "reproduzir"),
    func: at("x3", "funções"),
    win: at("x3", "Windows"),
  };
  const d = drift(f, 9);
  const press = ramp(f, k.play, 4) - ramp(f, k.play + 4, 4);
  const fail = ramp(f, k.play + 8, 6);
  const s1 = shake(f, k.play + 8, 14);
  const p2 = ease(f, k.x2 - 6, 14);
  const layer = ramp(f, k.trad - 4, 12);
  const ok = pop(f, k.win);
  return (
    <Shell id="desafio" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        {/* instalar e apertar Play */}
        {p2 < 1 ? (
          <>
            <Layer y={-140} z={20} opacity={1 - p2} scale={enter(f, at("x1") - 4)}>
              <Card width={560} padding={S.md}>
                <div style={{ fontFamily: FONT.mono, fontSize: FS.small, color: C.textMuted, marginBottom: S.sm }}>instalar GTA VI</div>
                <div style={{ height: 18, borderRadius: R.pill, background: C.backgroundRaised, overflow: "hidden" }}>
                  <div style={{ width: `${100 * ease(f, k.inst, 18)}%`, height: "100%", background: C.textMuted }} />
                </div>
              </Card>
            </Layer>
            <Layer y={60} z={60} opacity={1 - p2} scale={(1 - 0.08 * press) * pop(f, k.inst + 6)}>
              <div
                style={{
                  width: 300,
                  height: 110,
                  borderRadius: R.pill,
                  background: fail > 0.5 ? C.backgroundRaised : C.orange,
                  border: `4px solid ${fail > 0.5 ? C.orange : C.text}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: S.sm,
                  fontFamily: FONT.heading,
                  fontWeight: FW.heavy,
                  fontSize: FS.stageTitle,
                  color: fail > 0.5 ? C.orange : C.background,
                  boxShadow: `0 0 60px ${C.orangeSoft}`,
                }}
              >
                ▶ PLAY
              </div>
            </Layer>
            {fail > 0 ? (
              <Layer x={250} y={-10} z={100} scale={pop(f, k.play + 8)} opacity={1 - p2}>
                <IconCross size={110} />
              </Layer>
            ) : null}
            {fail > 0 ? (
              <Layer y={220} z={40} opacity={fail * (1 - p2)}>
                <Chip kind="muted">NÃO É TÃO SIMPLES</Chip>
              </Layer>
            ) : null}
          </>
        ) : null}
        {/* sistemas diferentes */}
        {p2 > 0 ? (
          <>
            <Layer x={-260} y={-20} z={10} ry={10}>
              <Stack titulo="XBOX" camadas={["GTA VI (build de Xbox)", "sistema do Xbox", "hardware do Xbox"]} on={p2} destaque={1} />
            </Layer>
            <Layer x={260} y={-20} z={10} ry={-10}>
              <Stack titulo="PC" camadas={["?", "Windows", "hardware do PC"]} on={pop(f, k.pc)} destaque={1} />
            </Layer>
            {f >= k.dif - 2 ? (
              <Layer y={-40} z={80} scale={pop(f, k.dif)} opacity={1 - layer}>
                <Hero frame={f} at={k.dif} text="≠" size={150} color={C.orange} />
              </Layer>
            ) : null}
            {layer > 0 ? (
              <>
                <Wire from={[-80, 10]} to={[80, 10]} draw={layer} width={5} dash frame={f} />
                <Layer y={-340} z={90} scale={0.8 + 0.2 * layer} opacity={layer}>
                  <Card width={330} padding={S.sm} accent>
                    <div style={{ textAlign: "center", fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.small, letterSpacing: 1.5, color: C.orange }}>
                      CAMADA DO PROJETO
                    </div>
                    <div style={{ display: "flex", gap: S.xs, justifyContent: "center", marginTop: S.xs }}>
                      <div style={{ transform: `scale(${pop(f, k.trad)})` }}>
                        <Chip kind="orange" size={FS.small}>
                          TRADUZIR
                        </Chip>
                      </div>
                      <div style={{ transform: `scale(${pop(f, k.repro)})` }}>
                        <Chip kind="outline" size={FS.small}>
                          REPRODUZIR
                        </Chip>
                      </div>
                    </div>
                  </Card>
                </Layer>
                {Array.from({ length: 8 }, (_, i) => {
                  const t = ((f - k.func) / 18 + i / 8) % 1;
                  return f >= k.func ? (
                    <Layer key={i} x={mix(-80, 80, t)} y={10} z={60} opacity={t < 0.9 ? 1 : 0.3}>
                      <div style={{ fontFamily: FONT.mono, fontSize: FS.small, color: i % 2 ? C.orange : C.text, fontWeight: FW.bold }}>{"ƒ()"}</div>
                    </Layer>
                  ) : null;
                })}
                {f >= k.win - 2 ? (
                  <Layer y={250} z={60} scale={ok}>
                    <Chip kind="green">
                      <IconCheck size={30} /> FUNCIONAR NO WINDOWS: O OBJETIVO
                    </Chip>
                  </Layer>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 5. Ranking — a corrida do PortWatch VI
// ===================================================================
export const LINHAS: Linha[] = [
  { nome: "Victory-xmem", valor: 78.3, casas: 1, entra: at("r2", "Victory-xmem"), enche: at("r2", "78,3%") - 4 },
  { nome: "Darner", valor: 75.2, casas: 1, entra: at("r3", "Darner"), enche: at("r3", "75,2%") - 4 },
  { nome: "ReVIctory", valor: 75, casas: 0, entra: at("r3", "ReVIctory"), enche: at("r3", "75%") - 4 },
  { nome: "Arbor-mix", valor: 72.4, casas: 1, entra: at("r3", "Arbor-mix"), enche: at("r3", "72,4%") - 4 },
];

export const SceneRanking: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    corrida: at("r1", "corrida"),
    r2: at("r2"),
    prim: at("r2", "primeira"),
    num: at("r2", "78,3%"),
    r4: at("r4"),
    dez: at("r4", "dezenas"),
    mil: at("r4", "milhares"),
  };
  const d = drift(f, 11);
  const lights = [0, 1, 2].map((i) => ramp(f, at("r1") + i * 8, 3));
  const go = ramp(f, k.corrida, 3);
  const lightsOut = ease(f, k.r2 - 8, 10);
  const s1 = shake(f, k.num, 12);
  const up = ease(f, k.r4 - 4, 16);
  return (
    <Shell id="ranking" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        {lightsOut < 1 ? (
          <Layer y={mix(-20, -320, lightsOut)} opacity={1 - lightsOut}>
            <div style={{ display: "flex", gap: S.lg, padding: S.lg, borderRadius: R.lg, background: C.glass, border: `2px solid ${C.glassBorder}` }}>
              {lights.map((l, i) => (
                <div
                  key={i}
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: R.pill,
                    background: go > 0.5 ? C.green : l > 0.5 ? C.orange : C.backgroundRaised,
                    boxShadow: go > 0.5 ? `0 0 60px ${C.green}` : l > 0.5 ? `0 0 50px ${C.orangeGlow}` : undefined,
                  }}
                />
              ))}
            </div>
          </Layer>
        ) : null}
        {go > 0
          ? Array.from({ length: 16 }, (_, i) => {
              const y = (random(`sp-${i}`) - 0.5) * 600;
              const t = ((f - k.corrida) / 14 + random(`spt-${i}`)) % 1;
              return (
                <Layer key={i} x={mix(500, -500, t)} y={y} z={-40} opacity={(1 - lightsOut * 0.7) * 0.5}>
                  <div style={{ width: 160 + random(`spw-${i}`) * 160, height: 4, borderRadius: R.pill, background: i % 3 ? C.orange : C.text }} />
                </Layer>
              );
            })
          : null}
        {f >= k.r2 - 6 ? (
          <Layer y={mix(10, -105, up)} z={20} scale={mix(1, 0.86, up) * (0.9 + 0.1 * enter(f, k.r2 - 6))} opacity={ramp(f, k.r2 - 6, 8)}>
            <Leaderboard frame={f} linhas={LINHAS} width={840} destaque={0} />
          </Layer>
        ) : null}
        {f >= k.prim - 2 && up < 1 ? (
          <Layer x={300} y={-215} z={90} rz={6} scale={pop(f, k.prim)} opacity={1 - up}>
            <Chip kind="orange" size={FS.stageTitle * 0.55}>
              1º LUGAR
            </Chip>
          </Layer>
        ) : null}
        {/* dezenas de versões e milhares de testes */}
        {f >= k.dez - 4 ? (
          <>
            <Layer x={-215} y={235} z={40} scale={pop(f, k.dez)}>
              <Card width={390} title="VERSÕES EM DESENVOLVIMENTO" padding={S.sm}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {Array.from({ length: 30 }, (_, i) => (
                    <div
                      key={i}
                      style={{
                        width: 52,
                        height: 22,
                        borderRadius: 6,
                        background: i % 5 === 0 ? C.orange : C.backgroundRaised,
                        border: `2px solid ${C.glassBorder}`,
                        opacity: ramp(f, k.dez + i, 3),
                      }}
                    />
                  ))}
                </div>
                <div style={{ marginTop: S.xs, textAlign: "center", fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.small, color: C.text }}>
                  DEZENAS DE VERSÕES
                </div>
              </Card>
            </Layer>
            {f >= k.mil - 4 ? (
              <Layer x={215} y={235} z={40} scale={pop(f, k.mil)}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
                  <TestLog frame={f} at={k.mil} width={390} lines={4} />
                  <Chip kind="outline" size={FS.small}>
                    MILHARES DE TESTES
                  </Chip>
                </div>
              </Layer>
            ) : null}
          </>
        ) : null}
      </Cam>
    </Shell>
  );
};




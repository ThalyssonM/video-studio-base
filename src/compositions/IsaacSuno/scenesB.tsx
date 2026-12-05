import React from "react";
import { IconCross, IconDoc, Monitor } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, Hero, Layer, Marker, S, Stamp, shake } from "../Gta6Pc/kit";
import { Cam, Label, Node, Wire, drift } from "../Gta6Pc/stage";
import { ARQUIVOS } from "./scenesA";
import { Bubble, FileTree, GameRoom, Magnifier, NeonMap, NoteItem, PatchBar, SpeakerCard, StatusRow, TrackRow } from "./parts";
import { Shell } from "./shell";
import { at, ease, enter, mix, pop, ramp } from "./timing";

// ===================================================================
// 5. Criador — Edmund McMillen diz que não sabia; investigação e remoção anunciada
// ===================================================================
export const SceneCriador: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    e1: at("e1"),
    estr: at("e1", "estranha"),
    criad: at("e1", "criador"),
    pron: at("e1", "pronunciou"),
    e2: at("e2"),
    edm: at("e2", "Edmund"),
    afir: at("e2", "afirmou"),
    ideia: at("e2", "ideia"),
    corr: at("e2", "corrida"),
    musica: at("e2", "música"),
    e3: at("e3"),
    invest: at("e3", "investigando"),
    acont: at("e3", "aconteceu"),
    remov: at("e3", "removidas"),
    e4: at("e4"),
    criad2: at("e4", "criador"),
    saber: at("e4", "saber"),
    faixas: at("e4", "faixas"),
    incl: at("e4", "incluídas"),
  };
  const d = drift(f, 12);
  const s1 = shake(f, k.estr, 10);
  const s2 = shake(f, k.saber, 14);
  const toCorner = ease(f, k.e2 - 6, 16);
  const quoteUp = ease(f, k.e3 - 6, 16);
  const phaseD = ease(f, k.e4 - 6, 18);
  const talking = ramp(f, k.pron, 8) * (1 - ramp(f, k.e4, 10));
  return (
    <Shell id="criador" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + phaseD * 30} x={s1.x + s2.x} y={s1.y + s2.y}>
        {/* quem falou */}
        <Layer
          x={mix(0, -110, toCorner)}
          y={mix(-20, -255, toCorner)}
          z={mix(40, 20, toCorner)}
          scale={mix(1, 0.78, toCorner) * (0.85 + 0.15 * enter(f, k.e1 - 6))}
          opacity={Math.min(ramp(f, k.e1 - 8, 10), 1 - phaseD * 0.85)}
        >
          <SpeakerCard
            frame={f}
            name="Edmund McMillen"
            nameAt={k.edm}
            role={f >= k.criad - 2 ? "criador de The Binding of Isaac" : "…"}
            width={640}
            talking={talking}
          />
        </Layer>
        {f >= k.estr - 2 && toCorner < 1 ? (
          <Layer x={60} y={-210} z={120} rz={6} scale={pop(f, k.estr)} opacity={1 - toCorner}>
            <Chip kind="orange" size={FS.stageTitle * 0.55}>
              AINDA MAIS ESTRANHO
            </Chip>
          </Layer>
        ) : null}
        {f >= k.pron - 2 && toCorner < 1 ? (
          <Layer x={0} y={170} z={80} scale={pop(f, k.pron)} opacity={1 - toCorner}>
            <Chip kind="light">ELE SE PRONUNCIOU</Chip>
          </Layer>
        ) : null}
        {/* o que ele afirmou (paráfrase da narração) */}
        {f >= k.afir - 6 ? (
          <Layer
            x={0}
            y={mix(40, -60, quoteUp)}
            z={mix(40, -40, quoteUp)}
            ry={-4}
            scale={(0.9 + 0.1 * enter(f, k.afir - 4)) * mix(1, 0.86, quoteUp)}
            opacity={Math.min(ramp(f, k.afir - 4, 10), 1 - phaseD)}
          >
            <Card width={760} title="o que ele afirmou" accent>
              <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card * 1.05, lineHeight: 1.35, color: C.text }}>
                <Marker frame={f} at={k.ideia - 4}>
                  não fazia ideia
                </Marker>{" "}
                de que a corrida diária incluía{" "}
                <Marker frame={f} at={k.musica}>
                  música gerada por IA
                </Marker>
              </div>
            </Card>
          </Layer>
        ) : null}
        {/* investigando + remoção anunciada */}
        {f >= k.e3 - 6 ? (
          <Layer x={0} y={175} z={60} opacity={1 - phaseD}>
            <div style={{ display: "flex", flexDirection: "column", gap: S.sm, alignItems: "center" }}>
              <StatusRow frame={f} on={pop(f, k.invest - 4)} label="investigando como aconteceu" done={0} doneLabel="" width={720} />
              <StatusRow frame={f} on={pop(f, k.remov - 10)} label="músicas" done={pop(f, k.remov + 4)} doneLabel="SERIAM REMOVIDAS" width={720} />
            </div>
          </Layer>
        ) : null}
        {/* nem o criador dizia saber */}
        {f >= k.e4 - 6 ? (
          <>
            <Layer x={0} y={-60} z={mix(-300, 40, phaseD)} opacity={phaseD}>
              <Hero frame={f} at={k.e4} text="?" size={300} color={C.orange} />
            </Layer>
            {f >= k.saber - 2 ? (
              <Layer x={0} y={150} z={120} scale={pop(f, k.saber)}>
                <Chip kind="orange" size={FS.stageTitle * 0.6}>
                  DIZIA NÃO SABER
                </Chip>
              </Layer>
            ) : null}
            {f >= k.faixas - 2 ? (
              <Layer x={0} y={250} z={100} scale={pop(f, k.faixas)}>
                <Chip kind="light">COMO AS FAIXAS FORAM INCLUÍDAS?</Chip>
              </Layer>
            ) : null}
            {[-1, 1].map((sd, i) =>
              f >= k.faixas + i * 4 ? (
                <Layer key={sd} x={sd * 290} y={-60 + i * 40} z={60} rz={sd * 10} scale={pop(f, k.faixas + i * 4)}>
                  <Node size={110} on={1}>
                    <IconDoc size={50} color={C.orange} />
                  </Node>
                </Layer>
              ) : null,
            )}
          </>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 6. Remoção — a atualização para PC tira os arquivos de música gerada
// ===================================================================
export const SceneRemocao: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    p1: at("p1"),
    nic: at("p1", "Nicalis"),
    lanc: at("p1", "lançou"),
    pc: at("p1", "PC"),
    remov: at("p1", "removeu"),
    arq: at("p1", "arquivos"),
    ger: at("p1", "gerada"),
    p2: at("p2"),
    corr: at("p2", "correção"),
    outros: at("p2", "outros"),
    pol: at("p2", "polêmica"),
    conta: at("p2", "conta"),
  };
  const d = drift(f, 15);
  const s1 = shake(f, k.remov, 12);
  const notes = ease(f, k.p2 - 6, 16);
  const flood = ramp(f, k.pol, 10);
  return (
    <Shell id="remocao" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z - flood * 60} x={s1.x} y={s1.y}>
        <Layer x={-215} y={-40} z={0} ry={14} scale={0.88 + 0.12 * enter(f, k.p1 - 8)} opacity={ramp(f, k.p1 - 10, 10) * (1 - 0.65 * flood)}>
          <Monitor width={400} glow={0.4 + 0.4 * ramp(f, k.lanc, 20)}>
            <div style={{ position: "absolute", inset: 0, padding: S.md, display: "flex", flexDirection: "column", justifyContent: "center", gap: S.sm, background: C.backgroundRaised }}>
              <Label color={C.orange}>atualização · PC</Label>
              <PatchBar frame={f} at={k.lanc} width={330} label="patch" />
            </div>
          </Monitor>
        </Layer>
        {f >= k.nic - 2 ? (
          <Layer x={-215} y={-250} z={90} scale={pop(f, k.nic)}>
            <Chip kind="orange">NICALIS</Chip>
          </Layer>
        ) : null}
        {f >= k.pc - 2 ? (
          <Layer x={-215} y={175} z={70} scale={pop(f, k.pc)}>
            <Chip kind="outline">SÓ NO PC</Chip>
          </Layer>
        ) : null}
        {/* faixas removidas */}
        <Layer x={180} y={mix(-20, -150, notes)} z={30} ry={-10} opacity={ramp(f, k.p1, 10) * (1 - 0.65 * flood)} scale={mix(1, 0.85, notes)}>
          <Card width={420} title="arquivos de música" padding={S.sm}>
            <div style={{ display: "flex", flexDirection: "column", gap: S.xs }}>
              {[0, 1, 2].map((i) => (
                <TrackRow key={i} seed={i} width={390} on={pop(f, k.p1 + 4 + i * 4)} removed={ramp(f, k.remov + i * 6, 10)} />
              ))}
            </div>
          </Card>
        </Layer>
        {/* notas da correção */}
        {f >= k.p2 - 6 ? (
          <Layer x={180} y={120} z={60} ry={-10} opacity={notes * (1 - 0.65 * flood)} scale={0.9 + 0.1 * notes}>
            <Card width={420} title="correção" padding={S.md}>
              <div style={{ display: "flex", flexDirection: "column", gap: S.sm }}>
                <NoteItem on={pop(f, k.corr)}>música gerada removida</NoteItem>
                <NoteItem on={pop(f, k.outros)}>outros ajustes</NoteItem>
              </div>
            </Card>
          </Layer>
        ) : null}
        {/* a polêmica já tinha se espalhado */}
        {f >= k.pol - 4
          ? [
              [-290, 270],
              [-40, 290],
              [230, 270],
            ].map(([x, y], i) => (
              <Layer key={i} x={x} y={y} z={150} rz={(i % 2 ? 1 : -1) * 5}>
                <Bubble on={pop(f, k.pol + i * 3)} seed={20 + i} mark="!" width={190} />
              </Layer>
            ))
          : null}
        {f >= k.conta - 2 ? (
          <Layer x={0} y={-10} z={220} scale={pop(f, k.conta)}>
            <Stamp frame={f} at={k.conta} text="POLÊMICA JÁ ESPALHADA" size={46} rotate={-5} />
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 7. Pergunta — quem colocou as músicas e como chegaram à versão final
// ===================================================================
const TRILHO: [number, number][] = [
  [-330, 120],
  [-110, 120],
  [110, 120],
  [330, 120],
];

export const ScenePergunta: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    q1: at("q1"),
    hoje: at("q1", "hoje"),
    perg: at("q1", "pergunta"),
    sem: at("q1", "sem"),
    q2: at("q2"),
    quem: at("q2", "Quem"),
    musicas: at("q2", "músicas"),
    jogo: at("q2", "jogo"),
    q3: at("q3"),
    como: at("q3", "como"),
    cheg: at("q3", "chegaram"),
    versao: at("q3", "versão"),
  };
  const d = drift(f, 18);
  const s1 = shake(f, k.sem, 16);
  const shrink = ease(f, k.q2 - 4, 14);
  const wire = (i: number) => ramp(f, k.cheg + i * 5, 10);
  return (
    <Shell id="pergunta" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x} y={s1.y}>
        {f < k.sem + 4 ? (
          <Layer x={0} y={-100} z={40} opacity={1 - ramp(f, k.sem, 4)} scale={pop(f, k.q1 - 4)}>
            <Hero frame={f} at={k.perg} text="?" size={260} color={C.orange} />
          </Layer>
        ) : null}
        {f >= k.hoje - 2 && f < k.sem + 4 ? (
          <Layer x={0} y={120} z={80} scale={pop(f, k.hoje)} opacity={1 - ramp(f, k.sem, 4)}>
            <Chip kind="light">ATÉ HOJE</Chip>
          </Layer>
        ) : null}
        {f >= k.sem ? (
          <Layer x={0} y={mix(-40, -235, shrink)} z={120} scale={mix(1, 0.62, shrink)}>
            <Stamp frame={f} at={k.sem} text="SEM RESPOSTA" size={84} />
          </Layer>
        ) : null}
        {/* trilho: faixas → ? → ? → versão final */}
        {f >= k.q2 - 6 ? (
          <>
            {[0, 1, 2].map((i) => (
              <Wire key={i} from={TRILHO[i]} to={TRILHO[i + 1]} draw={wire(i)} width={5} dash frame={f} />
            ))}
            <Layer x={TRILHO[0][0]} y={TRILHO[0][1]} z={40} scale={pop(f, k.musicas - 4)}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
                <Node size={120} on={1}>
                  <svg width={56} height={56} viewBox="0 0 24 24">
                    <path d="M9 18V5l12-2v13" stroke={C.orange} strokeWidth="2.4" fill="none" />
                    <circle cx="6" cy="18" r="3" fill={C.orange} />
                    <circle cx="18" cy="16" r="3" fill={C.orange} />
                  </svg>
                </Node>
                <Label>as faixas</Label>
              </div>
            </Layer>
            {[1, 2].map((i) => (
              <Layer key={i} x={TRILHO[i][0]} y={TRILHO[i][1]} z={60} scale={pop(f, i === 1 ? k.quem : k.como) * (1 + 0.06 * Math.sin(f / 5 + i))}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
                  <Node size={120} on={1}>
                    <span style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: 64, color: C.orange }}>?</span>
                  </Node>
                  <Label color={C.text}>{i === 1 ? "quem?" : "como?"}</Label>
                </div>
              </Layer>
            ))}
            {f >= k.q3 - 4 ? (
              <Layer x={TRILHO[3][0]} y={TRILHO[3][1]} z={40} scale={pop(f, k.versao - 6)}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
                  <Node size={120} on={1}>
                    <IconDoc size={56} color={f >= k.versao ? C.orange : C.textMuted} />
                  </Node>
                  <Label>versão final</Label>
                </div>
              </Layer>
            ) : null}
          </>
        ) : null}
        {f >= k.jogo - 2 ? (
          <Layer x={0} y={285} z={100} scale={pop(f, k.jogo)}>
            <div style={{ fontFamily: FONT.body, fontWeight: FW.medium, fontSize: FS.small, color: C.textMuted, whiteSpace: "nowrap" }}>
              a origem exata das faixas não foi esclarecida
            </div>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 8. Final — de homenagem a investigação; o segredo estava nos arquivos
// ===================================================================
export const SceneFinal: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    f1: at("f1"),
    gta: at("f1", "GTA"),
    virou: at("f1", "virou"),
    invest: at("f1", "investigação"),
    ia: at("f1", "inteligência"),
    f2: at("f2"),
    segr: at("f2", "segredo"),
    nao: at("f2", "não"),
    mapa: at("f2", "mapa"),
    f3: at("f3"),
    esc: at("f3", "escondido"),
    prop: at("f3", "próprios"),
    arq: at("f3", "arquivos"),
    jogo: at("f3", "jogo"),
  };
  const d = drift(f, 21);
  const s1 = shake(f, k.arq, 14);
  const turn = ease(f, k.virou - 4, 16);
  const toMap = ease(f, k.f2 - 4, 16);
  const toFiles = ease(f, k.f3 - 6, 16);
  const lens = ease(f, k.invest - 4, 30);
  return (
    <Shell id="final" frame={f} hold>
      <Cam rx={d.rx} ry={d.ry} z={d.z + toFiles * 30} x={s1.x} y={s1.y}>
        {/* homenagem → investigação */}
        <Layer
          x={mix(0, -230, toMap)}
          y={mix(-20, -190, toMap)}
          z={mix(30, -160, toMap)}
          ry={mix(-4, 10, toMap)}
          scale={mix(0.95, 0.5, toMap)}
          opacity={1 - toFiles}
        >
          <GameRoom frame={f} width={700} neon={1 - turn * 0.7} dim={turn * 0.6} />
        </Layer>
        <Layer x={mix(200, -100, toMap)} y={mix(-260, -300, toMap)} z={110} rz={-4} scale={pop(f, k.f1 - 2) * mix(1, 0.75, toMap)} opacity={1 - toFiles}>
          <Chip kind={turn > 0.5 ? "outline" : "orange"}>{turn > 0.5 ? "VIROU INVESTIGAÇÃO" : "HOMENAGEM A GTA VI"}</Chip>
        </Layer>
        {f >= k.invest - 4 && toMap < 1 ? (
          <Layer x={mix(-200, 120, lens)} y={mix(100, 20, lens)} z={150} rz={-10} opacity={ramp(f, k.invest - 4, 8) * (1 - toMap)}>
            <Magnifier size={190} />
          </Layer>
        ) : null}
        {f >= k.ia - 2 && toMap < 1 ? (
          <Layer x={0} y={230} z={120} scale={pop(f, k.ia)} opacity={1 - toMap}>
            <Chip kind="light">SOBRE INTELIGÊNCIA ARTIFICIAL</Chip>
          </Layer>
        ) : null}
        {/* não estava no mapa */}
        {f >= k.f2 - 6 ? (
          <Layer x={120} y={60} z={40} ry={-8} opacity={Math.min(toMap, 1 - toFiles)} scale={(0.9 + 0.1 * toMap) * mix(1, 0.8, toFiles)}>
            <div style={{ position: "relative" }}>
              <NeonMap frame={f} width={520} height={360} draw={ramp(f, k.segr, 30)} />
              {f >= k.mapa + 4 ? (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: C.dim, opacity: ramp(f, k.mapa + 4, 6) }}>
                  <div style={{ transform: `scale(${pop(f, k.mapa + 4)})` }}>
                    <IconCross size={120} />
                  </div>
                </div>
              ) : null}
            </div>
          </Layer>
        ) : null}
        {f >= k.mapa - 2 && toFiles < 1 ? (
          <Layer x={120} y={-160} z={110} scale={pop(f, k.mapa)} opacity={1 - toFiles}>
            <Chip kind="outline">NÃO ESTAVA NO MAPA</Chip>
          </Layer>
        ) : null}
        {/* estava nos arquivos */}
        {f >= k.f3 - 8 ? (
          <Layer x={-20} y={20} z={40} ry={-6} opacity={toFiles} scale={0.88 + 0.12 * toFiles}>
            <FileTree frame={f} items={ARQUIVOS} at={k.f3 - 4} width={520} stagger={2} hot={4} hotOn={ramp(f, k.arq, 6)} />
          </Layer>
        ) : null}
        {f >= k.esc ? (
          <Layer x={mix(-260, 170, ease(f, k.esc, 24))} y={mix(-200, 60, ease(f, k.esc, 24))} z={160} rz={-10} opacity={ramp(f, k.esc, 6)}>
            <Magnifier size={150} glow={ramp(f, k.arq, 8)} />
          </Layer>
        ) : null}
        {f >= k.jogo - 2 ? (
          <Layer x={-20} y={-255} z={140}>
            <Stamp frame={f} at={k.jogo - 2} text="NOS ARQUIVOS DO JOGO" size={44} rotate={-4} />
          </Layer>
        ) : null}
        {f >= k.prop - 2 ? (
          <Layer x={-20} y={270} z={110} scale={pop(f, k.prop)}>
            <Chip kind="orange">O SEGREDO ESTAVA AQUI</Chip>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

import React from "react";
import { IconDoc } from "../Gta6Pc/art";
import { C, Card, Chip, FONT, FS, FW, Hero, Layer, Marker, S, Stamp, shake } from "../Gta6Pc/kit";
import { Cam, Node, Wire, drift } from "../Gta6Pc/stage";
import { Verdict } from "../Gta6PortWatch/parts";
import {
  Bubble,
  DateTile,
  DropChart,
  FileItem,
  FileTree,
  GameRoom,
  Magnifier,
  MetaInspector,
  Person,
  Stars,
  StorePage,
  ThumbDown,
  Waveform,
} from "./parts";
import { Shell } from "./shell";
import { at, ease, enter, mix, pop, ramp } from "./timing";

/** Pastas e arquivos de áudio (nomes ilustrativos, não os nomes reais). */
export const ARQUIVOS: FileItem[] = [
  { name: "resources/", folder: true },
  { name: "music/", folder: true, depth: 1 },
  { name: "faixa_01.ogg", depth: 2 },
  { name: "faixa_02.ogg", depth: 2 },
  { name: "faixa_corrida.ogg", depth: 2 },
  { name: "sfx/", folder: true, depth: 1 },
];

// ===================================================================
// 1. Abertura — homenagem a GTA VI que virou polêmica; o motivo estava nos arquivos
// ===================================================================
export const SceneAbertura: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    homen: at("a1", "homenagem"),
    gta: at("a1", "GTA"),
    polem: at("a2", "polêmicas"),
    inesp: at("a2", "inesperadas"),
    games: at("a2", "games"),
    a3: at("a3"),
    escond: at("a3", "escondido"),
    arq: at("a3", "arquivos"),
    jogo: at("a3", "jogo"),
  };
  const d = drift(f, 1);
  const s1 = shake(f, k.polem, 16);
  const neon = ramp(f, k.homen, 14);
  const toLeft = ease(f, k.a3 - 6, 18);
  const sweep = ease(f, k.escond, 26);
  const lensX = mix(-30, 120, sweep);
  const lensY = mix(-120, 40, sweep);
  const intro = enter(f, -10);
  return (
    <Shell id="abertura" frame={f} glitch={false}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + mix(60, 0, intro)} x={s1.x} y={s1.y}>
        <Layer
          x={mix(0, -215, toLeft)}
          y={mix(-30, -10, toLeft)}
          z={mix(0, -40, toLeft)}
          ry={mix(-6, 12, toLeft)}
          rz={f >= k.polem ? mix(-2, 0, toLeft) : 0}
          scale={mix(1, 0.55, toLeft) * (0.9 + 0.1 * intro)}
        >
          <GameRoom frame={f} width={720} neon={neon} dim={ramp(f, k.polem, 10) * 0.5 * (1 - toLeft)} />
        </Layer>
        {f >= k.gta - 2 ? (
          <Layer x={mix(210, -150, toLeft)} y={mix(-250, -200, toLeft)} z={80} rz={-5} scale={pop(f, k.gta) * mix(1, 0.75, toLeft)}>
            <Chip kind="orange">HOMENAGEM A GTA VI</Chip>
          </Layer>
        ) : null}
        {f >= k.polem && toLeft < 1 ? (
          <Layer y={30} z={150} opacity={1 - toLeft} scale={1 - 0.3 * toLeft}>
            <Stamp frame={f} at={k.polem} text="POLÊMICA" size={88} />
          </Layer>
        ) : null}
        {f >= k.inesp - 2 && toLeft < 1 ? (
          <Layer y={210} z={110} scale={pop(f, k.inesp)} opacity={1 - toLeft}>
            <Chip kind="light">UMA DAS MAIS INESPERADAS DOS GAMES</Chip>
          </Layer>
        ) : null}
        {/* "o motivo estava escondido dentro dos arquivos do jogo" */}
        {f >= k.a3 - 6 ? (
          <Layer x={205} y={10} z={30} ry={-8} opacity={ramp(f, k.a3 - 4, 10)} scale={0.9 + 0.1 * enter(f, k.a3 - 4)}>
            <FileTree frame={f} items={ARQUIVOS} at={k.a3} width={400} stagger={3} hot={4} hotOn={ramp(f, k.arq, 8)} />
          </Layer>
        ) : null}
        {f >= k.escond - 4 ? (
          <Layer x={lensX + 190} y={lensY} z={140} rz={-10} opacity={ramp(f, k.escond - 4, 8)}>
            <Magnifier size={170} glow={0.5 + 0.5 * ramp(f, k.arq, 10)} />
          </Layer>
        ) : null}
        {f >= k.jogo - 2 ? (
          <Layer x={205} y={-250} z={90} scale={pop(f, k.jogo)}>
            <Chip kind="outline">O MOTIVO ESTAVA AQUI</Chip>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 2. Atualização — nov/2026, Repentance+ e a corrida temática inspirada em GTA
// ===================================================================
export const SceneAtualizacao: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    nov: at("u1", "novembro"),
    ano: at("u1", "2026"),
    bind: at("u1", "Binding"),
    rep: at("u1", "Repentance+"),
    atual: at("u1", "atualização"),
    esp: at("u1", "especial"),
    corr: at("u1", "corrida"),
    gta: at("u1", "GTA"),
    u2: at("u2"),
    jog: at("u2", "jogadores"),
    desafio: at("u2", "desafio"),
    crim: at("u2", "criminal"),
    insp: at("u2", "inspirado"),
    grand: at("u2", "Grand"),
  };
  const d = drift(f, 4);
  const s1 = shake(f, k.corr, 12);
  const up = ease(f, k.bind - 4, 16);
  const swap = ease(f, k.u2 - 6, 18);
  return (
    <Shell id="atualizacao" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + swap * -60} x={s1.x} y={s1.y}>
        {/* data */}
        <Layer x={mix(0, -270, up)} y={mix(-20, -215, up)} z={40} scale={mix(1.15, 0.62, up) * pop(f, k.nov - 4)} opacity={1 - swap}>
          <DateTile frame={f} at={k.ano - 6} month="NOVEMBRO" year={2026} width={340} />
        </Layer>
        {/* nota da atualização */}
        {f >= k.bind - 6 ? (
          <Layer x={mix(70, -40, swap)} y={mix(40, -150, swap)} z={mix(20, -260, swap)} ry={-6} opacity={Math.min(ramp(f, k.bind - 4, 10), 1 - swap)} scale={0.9 + 0.1 * enter(f, k.bind - 4)}>
            <Card width={640} title="The Binding of Isaac: Repentance+" accent={f >= k.corr}>
              <div style={{ display: "flex", flexDirection: "column", gap: S.md, fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.text }}>
                <div style={{ opacity: ramp(f, k.atual, 8), display: "flex", alignItems: "center", gap: S.sm }}>
                  <span style={{ color: C.orange }}>+</span>
                  <span>atualização </span>
                  {f >= k.esp - 2 ? (
                    <span style={{ transform: `scale(${pop(f, k.esp)})`, display: "inline-block" }}>
                      <Chip kind="orange" size={FS.small}>ESPECIAL</Chip>
                    </span>
                  ) : null}
                </div>
                <div style={{ opacity: ramp(f, k.corr - 2, 8), whiteSpace: "nowrap" }}>
                  <span style={{ color: C.orange }}>+ </span>
                  <Marker frame={f} at={k.corr} dur={18}>
                    corrida temática de GTA VI
                  </Marker>
                </div>
              </div>
            </Card>
          </Layer>
        ) : null}
        {/* a corrida: tela neon, estrelas de desafio */}
        {f >= k.u2 - 8 ? (
          <Layer x={0} y={30} z={40} ry={mix(14, -4, swap)} opacity={swap} scale={0.76 + 0.14 * swap}>
            <GameRoom frame={f} width={620} neon={1} title="corrida temática · ilustração" />
          </Layer>
        ) : null}
        {f >= k.desafio - 4 ? (
          <Layer x={0} y={-250} z={110} scale={pop(f, k.desafio)}>
            <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
              <Chip kind="outline">DESAFIO CRIMINAL</Chip>
              <Stars frame={f} at={k.crim - 2} step={4} size={46} />
            </div>
          </Layer>
        ) : null}
        {f >= k.insp - 2 ? (
          <Layer x={0} y={282} z={120} scale={pop(f, k.insp)}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
              <Chip kind="light" size={FS.small * 1.05}>INSPIRADA NO UNIVERSO DE GRAND THEFT AUTO</Chip>
              <div style={{ opacity: ramp(f, k.grand, 10), fontFamily: FONT.body, fontSize: FS.small, color: C.textMuted, fontWeight: FW.medium }}>
                conteúdo do Isaac · não é conteúdo oficial de GTA VI
              </div>
            </div>
          </Layer>
        ) : null}
        {f >= k.jog - 2 && f < k.desafio + 6 ? (
          <Layer x={0} y={-250} z={130} scale={pop(f, k.jog)} opacity={1 - ramp(f, k.desafio, 6)}>
            <Chip kind="outline">JOGADORES</Chip>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 3. Metadados — a música investigada e a referência ao Suno nos arquivos
// ===================================================================
export const SceneMetadados: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    m1: at("m1"),
    invest: at("m1", "investigar"),
    musica: at("m1", "música"),
    m2: at("m2"),
    estranho: at("m2", "estranho"),
    m3: at("m3"),
    arq: at("m3", "arquivos"),
    meta: at("m3", "metadados"),
    apont: at("m3", "apontavam"),
    suno: at("m3", "Suno"),
    ferr: at("m3", "ferramenta"),
    gerar: at("m3", "gerar"),
    m4: at("m4"),
    susp: at("m4", "suspeita"),
    soav: at("m4", "soavam"),
    m5: at("m5"),
    cont: at("m5", "continham"),
    serv: at("m5", "serviço"),
  };
  const d = drift(f, 7);
  const s1 = shake(f, k.estranho, 14);
  const s2 = shake(f, k.suno, 16);
  const toTop = ease(f, k.m3 - 6, 16);
  const phaseC = ease(f, k.m4 - 6, 18);
  const lens = ease(f, k.invest - 4, 40);
  const glitch = ramp(f, k.estranho, 4) * (1 - ramp(f, k.estranho + 20, 10));
  return (
    <Shell id="metadados" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + phaseC * 40} x={s1.x + s2.x} y={s1.y + s2.y}>
        {/* player da trilha da corrida */}
        <Layer x={mix(0, -150, toTop)} y={mix(-20, -255, toTop)} z={mix(40, 0, toTop)} scale={mix(1, 0.62, toTop) * (0.88 + 0.12 * enter(f, k.m1 - 8))} opacity={1 - ramp(f, k.arq - 4, 10)}>
          <Card width={700} title="faixa_corrida.ogg · música da atualização" plainTitle accent={glitch > 0.2}>
            <Waveform frame={f} width={640} height={130} play={ramp(f, k.musica, 10)} glitch={glitch * 1.4} />
          </Card>
        </Layer>
        {f >= k.invest - 4 && toTop < 1 ? (
          <Layer x={mix(-260, 200, lens)} y={mix(60, -10, lens)} z={120} rz={-12} opacity={ramp(f, k.invest - 4, 8) * (1 - toTop)}>
            <Magnifier size={150} />
          </Layer>
        ) : null}
        {f >= k.estranho - 2 && toTop < 1 ? (
          <Layer x={0} y={190} z={140} scale={pop(f, k.estranho)} opacity={1 - toTop}>
            <Chip kind="orange" size={FS.stageTitle * 0.6}>
              ALGO ESTRANHO ?
            </Chip>
          </Layer>
        ) : null}
        {/* metadados */}
        {f >= k.arq - 6 ? (
          <Layer x={mix(-90, -180, phaseC)} y={mix(40, -170, phaseC)} z={mix(30, -200, phaseC)} ry={8} opacity={Math.min(ramp(f, k.arq - 4, 10), 1 - phaseC * 0.85)} scale={0.9 + 0.1 * enter(f, k.arq - 4)}>
            <MetaInspector frame={f} at={k.arq} hotAt={k.apont} width={560} labels={["título", "artista", "comentário", "software"]} />
          </Layer>
        ) : null}
        {f >= k.suno - 6 ? (
          <>
            <Wire from={[190, 110]} to={[250, -160]} draw={ramp(f, k.apont + 2, 10) * (1 - phaseC)} width={4} dash frame={f} bend={0.2} />
            <Layer x={mix(200, 200, phaseC)} y={mix(-245, -215, phaseC)} z={100} scale={pop(f, k.suno) * mix(1, 0.8, phaseC)}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
                <Hero frame={f} at={k.suno} text="SUNO" size={96} />
                {f >= k.ferr - 2 ? (
                  <div style={{ transform: `scale(${pop(f, k.ferr)})` }}>
                    <Chip kind="outline" size={FS.small}>
                      {f >= k.gerar - 2 ? "IA QUE GERA MÚSICAS" : "FERRAMENTA DE IA"}
                    </Chip>
                  </div>
                ) : null}
              </div>
            </Layer>
          </>
        ) : null}
        {/* não era só suspeita pelo som: estava nos arquivos */}
        {f >= k.m4 - 6 ? (
          <Layer x={-10} y={110} z={60} opacity={phaseC}>
            <div style={{ display: "flex", flexDirection: "column", gap: S.md, alignItems: "center" }}>
              <Verdict ok={false} on={pop(f, k.susp)}>
                só uma suspeita pelo som
              </Verdict>
              <Verdict ok on={pop(f, k.cont)}>
                informações dentro dos arquivos
              </Verdict>
            </div>
          </Layer>
        ) : null}
        {f >= k.soav ? (
          <Layer x={-300} y={-30} z={90} rz={-8} scale={pop(f, k.soav)} opacity={1 - ramp(f, k.cont, 8)}>
            <Waveform frame={f} width={150} height={60} play={1} bars={12} />
          </Layer>
        ) : null}
        {f >= k.serv - 2 ? (
          <Layer x={-10} y={285} z={110} scale={pop(f, k.serv)}>
            <Chip kind="light">ASSOCIADAS AO PRÓPRIO SERVIÇO</Chip>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};

// ===================================================================
// 4. Reação — a descoberta se espalha, críticas, página da loja e avaliações
// ===================================================================
const GENTE: [number, number][] = [
  [-340, -200],
  [-360, 20],
  [-300, 220],
  [-110, 270],
  [110, 270],
  [300, 220],
  [360, 20],
  [340, -200],
];

const BOLHAS: { x: number; y: number; mark: string }[] = [
  { x: -250, y: -250, mark: "IA?" },
  { x: 220, y: -270, mark: "!" },
  { x: -300, y: 110, mark: "!" },
  { x: 290, y: 130, mark: "IA?" },
  { x: -40, y: 250, mark: "!" },
];

export const SceneReacao: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    r1: at("r1"),
    desc: at("r1", "descoberta"),
    esp: at("r1", "espalhou"),
    com: at("r1", "comunidade"),
    r2: at("r2"),
    imed: at("r2", "imediata"),
    r3: at("r3"),
    crit: at("r3", "criticaram"),
    ia: at("r3", "inteligência"),
    princ: at("r3", "principalmente"),
    clar: at("r3", "claramente"),
    pag: at("r3", "página"),
    steam: at("r3", "Steam"),
    r4: at("r4"),
    aval: at("r4", "avaliações"),
    desp: at("r4", "despencar"),
  };
  const d = drift(f, 9);
  const s1 = shake(f, k.imed, 14);
  const s2 = shake(f, k.desp, 12);
  const back = ease(f, k.r3 - 4, 18);
  const store = ease(f, k.princ - 8, 16);
  const chart = ease(f, k.r4 - 6, 16);
  return (
    <Shell id="reacao" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x + s2.x} y={s1.y + s2.y}>
        {/* rede: o arquivo no centro, a comunidade ao redor */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - back * 0.8, transform: `translateZ(${mix(0, -420, back)}px)`, transformStyle: "preserve-3d" }}>
          {GENTE.map(([x, y], i) => (
            <Wire key={i} from={[0, 0]} to={[x, y]} draw={ramp(f, k.esp + i * 2, 10)} width={3} dash frame={f} bend={0.08 * (i % 2 ? 1 : -1)} />
          ))}
        </div>
        {GENTE.map(([x, y], i) => (
          <Layer key={i} x={x} y={y} z={mix(20, -420, back)} opacity={1 - back * 0.8}>
            <Node size={84} on={pop(f, k.esp + 8 + i * 2)}>
              <Person size={50} color={f >= k.com ? C.orange : C.textMuted} />
            </Node>
          </Layer>
        ))}
        <Layer z={mix(60, -420, back)} scale={pop(f, k.r1 - 6)} opacity={1 - back * 0.8}>
          <Node size={160} on={1}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <IconDoc size={56} color={C.orange} />
              <span style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.small, color: C.text }}>SUNO</span>
            </div>
          </Node>
        </Layer>
        {f >= k.desc - 2 && back < 1 ? (
          <Layer y={-130} z={120} scale={pop(f, k.desc)} opacity={1 - ramp(f, k.esp + 10, 8)}>
            <Chip kind="outline">A DESCOBERTA</Chip>
          </Layer>
        ) : null}
        {/* reação imediata: comentários */}
        {BOLHAS.map((b, i) =>
          f >= k.imed - 6 + i * 2 ? (
            <Layer key={i} x={b.x} y={b.y} z={140} rz={(i % 2 ? 1 : -1) * 4} opacity={1 - back}>
              <Bubble on={pop(f, k.imed - 6 + i * 3)} seed={i} mark={b.mark} />
            </Layer>
          ) : null,
        )}
        {/* críticas */}
        {f >= k.crit - 4 ? (
          <Layer x={0} y={mix(-30, -250, store)} z={90} scale={pop(f, k.crit) * mix(1, 0.8, store)} opacity={1 - chart}>
            <div style={{ display: "flex", alignItems: "center", gap: S.sm }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ transform: `scale(${pop(f, k.crit + i * 4)}) rotate(${(i - 1) * 8}deg)` }}>
                  <ThumbDown size={64} />
                </div>
              ))}
              <Chip kind="orange" style={{ opacity: ramp(f, k.ia, 6) }}>
                CRÍTICAS AO USO DE IA
              </Chip>
            </div>
          </Layer>
        ) : null}
        {f >= k.princ - 10 ? (
          <Layer x={0} y={mix(120, 60, store)} z={mix(-100, 20, store)} ry={-6} opacity={Math.min(store, 1 - chart)} scale={mix(0.9, 1, store) * mix(1, 0.8, chart)}>
            <StorePage frame={f} at={k.princ - 6} width={640} missing={ramp(f, k.clar, 6)} />
          </Layer>
        ) : null}
        {f >= k.steam - 2 && chart < 1 ? (
          <Layer x={250} y={-110} z={150} rz={6} scale={pop(f, k.steam)} opacity={1 - chart}>
            <Chip kind="light">STEAM</Chip>
          </Layer>
        ) : null}
        {/* avaliações despencando */}
        {f >= k.r4 - 8 ? (
          <Layer x={0} y={60} z={50} opacity={chart} scale={0.9 + 0.1 * chart}>
            <Card width={660} title="avaliações · ilustração sem números">
              <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
                <DropChart frame={f} at={k.aval} width={480} height={250} />
                <div style={{ display: "flex", flexDirection: "column", gap: S.sm }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ transform: `scale(${pop(f, k.desp + i * 4)}) translateY(${ramp(f, k.desp + i * 4, 20) * 10}px)` }}>
                      <ThumbDown size={56} />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Layer>
        ) : null}
      </Cam>
    </Shell>
  );
};


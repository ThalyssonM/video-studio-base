import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  Callout,
  Kicker,
  SourceLine,
  Stamp,
} from "../../visual-tests/gta6-port-teaser/components";
import { DMCA_TOTALS, HEADLINES, REPO_STATUS, VICTORY_FORKS } from "./data";
import { DOC_LAYOUT as L, DOC_THEME as T } from "./theme";
import { cue, sceneDuration, type SceneId } from "./timing";
import {
  Backdrop,
  Badge,
  BigNumber,
  Box,
  Card,
  CardLabel,
  CardText,
  CardTitle,
  DocPanel,
  HeadlineCard,
  HeadlineLines,
  PageCapture,
  Pill,
  QuoteCard,
  useEnter,
  useExit,
} from "./ui";

const C = T.colors;

/** Crédito da fonte que muda junto com a informação exibida. */
const Sources: React.FC<{ items: { at: number; text: string }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const current = [...items].reverse().find((s) => frame >= s.at) ?? items[0];
  return <SourceLine key={current.text} text={current.text} at={current.at} />;
};

/** Linha de lista que entra em sequência. */
const Row: React.FC<{ at: number; children: React.ReactNode; color?: string; mark?: string }> = ({
  at,
  children,
  color = C.text,
  mark = "•",
}) => {
  const e = useEnter(at, true);
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "baseline",
        fontFamily: T.fonts.ui,
        fontWeight: T.fontWeights.heavy,
        fontSize: 42,
        lineHeight: 1.2,
        color,
        marginTop: 10,
        ...e.style,
      }}
    >
      <span style={{ color: C.marker }}>{mark}</span>
      <span>{children}</span>
    </div>
  );
};

/* ================================================================== */
/* 1 — Gancho                                                          */
/* ================================================================== */
export const SceneHook: React.FC = () => {
  const id: SceneId = "c01-gancho";
  return (
    <AbsoluteFill>
      <Backdrop notice="leonida" trecho="descricao" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>LPV INVESTIGA · GTA 6 NO PC</Kicker>
      <HeadlineLines
        top={430}
        size={260}
        lines={[{ text: "GTA 6", at: cue(id, 0, 0) }]}
      />
      <HeadlineLines
        top={700}
        lines={[
          { text: "já está rodando", at: cue(id, 0, 0.35) },
          { text: "no PC?", at: cue(id, 0, 0.75), marker: true },
        ]}
      />
      <Box top={975}>
        <Stamp at={cue(id, 1, 0.1)} rotate={-3} size={32}>NÃO DO JEITO QUE VOCÊ IMAGINA</Stamp>
      </Box>
      <Card at={cue(id, 2, 0.1)} top={1065} accent={C.alert}>
        <CardLabel>VERSÃO OFICIAL PARA PC</CardLabel>
        <CardTitle>Não existe. Rockstar não anunciou data.</CardTitle>
      </Card>
      <Card at={cue(id, 3, 0.1)} top={1255} accent={C.marker}>
        <CardTitle size={40}>O que roda é uma build de console vazada</CardTitle>
      </Card>
      <Sources
        items={[
          { at: 0, text: "FUNDO · CAPTURA REAL DO AVISO DMCA DA TAKE-TWO (24/11/2026) · github.com/github/dmca" },
          { at: cue(id, 2, 0), text: "FONTE · SEM ANÚNCIO OFICIAL DE PC: PC GAMER; GHACKS (05/05/2026)" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 2 — Contexto                                                        */
/* ================================================================== */
export const SceneContext: React.FC = () => {
  const id: SceneId = "c02-contexto";
  return (
    <AbsoluteFill>
      <Backdrop notice="victory" trecho="builds" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>O CONTEXTO</Kicker>
      <HeadlineLines lines={[{ text: "Só nos consoles", at: cue(id, 0, 0) }]} />
      <Card at={cue(id, 0, 0.15)} top={580} accent={C.marker}>
        <CardLabel>LANÇAMENTO</CardLabel>
        <div style={{ fontFamily: T.fonts.display, fontSize: 130, lineHeight: 1, color: C.text }}>
          19 NOV 2026
        </div>
      </Card>
      <Box top={830} style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Pill at={cue(id, 0, 0.55)} color={C.proven}>PS5 ✓</Pill>
        <Pill at={cue(id, 0, 0.75)} color={C.proven}>XBOX SERIES ✓</Pill>
        <Pill at={cue(id, 2, 0.1)} color={C.alert} strike>PC</Pill>
      </Box>
      <QuoteCard
        at={cue(id, 1, 0.05)}
        top={950}
        quote="Você é julgado por servir o público principal"
        translation="“You're judged by serving the core” — sobre a Rockstar começar pelos consoles"
        who="STRAUSS ZELNICK, CEO DA TAKE-TWO, À BLOOMBERG (MAI/2026)"
      />
      <Box top={1300}>
        <Pill at={cue(id, 2, 0.3)} color={C.alert}>PC: sem data oficial</Pill>
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · LANÇAMENTO EM 19/11/2026 SÓ PARA PS5 E XBOX SERIES: KOTAKU, VGC, IBTIMES" },
          { at: cue(id, 1, 0), text: "FONTE · STRAUSS ZELNICK À BLOOMBERG (04/05/2026), VIA GHACKS E PC GAMER" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 3 — O vazamento                                                     */
/* ================================================================== */
export const SceneLeak: React.FC = () => {
  const id: SceneId = "c03-vazamento";
  const swap = cue(id, 2, 0);
  const quoteIn = useEnter(cue(id, 1, 0.3));
  return (
    <AbsoluteFill>
      <Backdrop notice="leonida" trecho="vazamento" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>O VAZAMENTO</Kicker>
      <HeadlineLines
        exitAt={swap - 6}
        lines={[
          { text: "20 de novembro", at: cue(id, 0, 0.05) },
          { text: "build vazada", at: cue(id, 0, 0.45), marker: true },
        ]}
      />
      <DocPanel
        notice="leonida"
        top={700}
        height={470}
        at={cue(id, 0, 0.1)}
        exitAt={swap - 6}
        shots={[{ at: 0, trecho: "vazamento" }]}
        marks={[{ at: cue(id, 0, 0.35), trecho: "vazamento" }]}
      />
      <Box top={1200} style={{ opacity: useExit(swap - 6) }}>
        <Badge
          kind="proven"
          at={cue(id, 1, 0.1)}
          text="COMPROVADO · AVISO DMCA DA TAKE-TWO, 24/11/2026"
        />
      </Box>
      <Box top={1270} style={{ ...quoteIn.style, opacity: useExit(swap - 6) * Number(quoteIn.style.opacity) }}>
        <CardText color={C.text}>“Em 20/11/2026, arquivos de uma build de Xbox Series de GTA VI foram distribuídos publicamente.”</CardText>
      </Box>
      <HeadlineLines
        lines={[
          { text: "Quem vazou?", at: swap },
        ]}
      />
      <HeadlineCard at={swap + 6} top={600} {...HEADLINES.notebookcheck} />
      <Card at={swap + 14} top={940} accent={C.reported}>
        <CardLabel color={C.reported}>O QUE AS REPORTAGENS DIZEM</CardLabel>
        <CardTitle>Grupo Cyberleek · ~209 GB</CardTitle>
        <CardText>Build de Xbox Series, versão 1.0.2.1</CardText>
      </Card>
      <Box top={1220}>
        <Badge kind="unconfirmed" at={swap + 24} text="AUTORIA E TAMANHO: NÃO CONFIRMADOS PELA ROCKSTAR" />
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · AVISO DMCA DA TAKE-TWO AO GITHUB, 24/11/2026 · github.com/github/dmca" },
          { at: swap, text: "FONTE · NOTEBOOKCHECK, KEENGAMER, GBATEMP (NOV/2026) · VERSÃO 1.0.2.1 CITADA NO AVISO DMCA DE 01/12" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 4 — A corrida dos projetos                                          */
/* ================================================================== */
const TimelineRow: React.FC<{ at: number; items: { date: string; text: string; at: number }[] }> = ({
  items,
}) => (
  <Box top={600} style={{ display: "flex", gap: 0 }}>
    {items.map((it, i) => (
      <TimelineNode key={i} {...it} last={i === items.length - 1} />
    ))}
  </Box>
);

const TimelineNode: React.FC<{ date: string; text: string; at: number; last: boolean }> = ({
  date,
  text,
  at,
  last,
}) => {
  const e = useEnter(at, true);
  return (
    <div style={{ flex: 1, ...e.style }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ width: 26, height: 26, borderRadius: 99, background: C.marker }} />
        {!last ? <div style={{ flex: 1, height: 4, background: C.hairline }} /> : null}
      </div>
      <div style={{ marginTop: 12, fontFamily: T.fonts.display, fontSize: 64, color: C.text }}>{date}</div>
      <div style={{ fontFamily: T.fonts.ui, fontWeight: T.fontWeights.bold, fontSize: 32, color: C.textMuted }}>
        {text}
      </div>
    </div>
  );
};

const ForkChip: React.FC<{ at: number; name: string }> = ({ at, name }) => {
  const e = useEnter(at, true);
  return (
    <div
      style={{
        padding: "10px 18px",
        borderRadius: T.radii.sm,
        border: `2px solid ${C.hairline}`,
        background: C.panel,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: 28,
        color: C.text,
        ...e.style,
      }}
    >
      {name}
    </div>
  );
};

export const SceneRace: React.FC = () => {
  const id: SceneId = "c04-corrida";
  const victoryAt = cue(id, 2, 0);
  const forksAt = cue(id, 3, 0);
  return (
    <AbsoluteFill>
      <Backdrop notice="victory" trecho="descricao" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>A CORRIDA</Kicker>
      <HeadlineLines
        exitAt={forksAt - 6}
        lines={[{ text: "Em um dia: projetos", at: cue(id, 0, 0) }]}
        size={T.sizes.headlineSmall}
      />
      <div style={{ opacity: useExit(forksAt - 6) }}>
        <TimelineRow
          at={0}
          items={[
            { date: "20/11", text: "build de Xbox vaza", at: cue(id, 0, 0.2) },
            { date: "21/11", text: "repositório Leonida abre", at: cue(id, 0, 0.5) },
          ]}
        />
      </div>
      <DocPanel
        notice="leonida"
        top={820}
        height={400}
        at={cue(id, 0, 0.55)}
        exitAt={victoryAt - 6}
        shots={[
          { at: 0, trecho: "dia_seguinte" },
          { at: cue(id, 1, 0), trecho: "descricao" },
        ]}
        marks={[
          { at: cue(id, 0, 0.7), trecho: "dia_seguinte" },
          { at: cue(id, 1, 0.2), trecho: "descricao" },
        ]}
      />
      <div style={{ opacity: useExit(victoryAt - 6) }}>
        <Callout at={cue(id, 1, 0.3)} top={1250}>
          LEONIDA: “recompilação nativa para PC da versão de Xbox”
        </Callout>
      </div>
      <DocPanel
        notice="victory"
        top={820}
        height={400}
        at={victoryAt}
        exitAt={forksAt - 6}
        shots={[{ at: 0, trecho: "descricao" }]}
        marks={[{ at: victoryAt + 8, trecho: "descricao" }]}
      />
      <div style={{ opacity: useExit(forksAt - 6) }}>
        <Callout at={victoryAt + 14} top={1250}>
          VICTORY: “uma tentativa de rodar GTA VI no PC”
        </Callout>
      </div>
      <HeadlineLines
        lines={[{ text: "Milhares de forks", at: forksAt, marker: true }]}
        size={T.sizes.headlineSmall}
      />
      <BigNumber
        at={forksAt + 4}
        top={580}
        value={DMCA_TOTALS.victoryNetwork}
        label="repositórios só na rede do VIctory (≈2.7k)"
        size={170}
      />
      <Box top={900} style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {VICTORY_FORKS.map((name, i) => (
          <ForkChip key={name} name={name} at={forksAt + 10 + i * 3} />
        ))}
      </Box>
      <Box top={1300}>
        <Badge kind="proven" at={forksAt + 20} text="NOMES REAIS LISTADOS NO AVISO DMCA DE 01/12/2026" />
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · AVISO DMCA DE 24/11/2026: LEONIDA ABRIU “NO DIA SEGUINTE” AO VAZAMENTO" },
          { at: victoryAt, text: "FONTE · AVISO DMCA DE 01/12/2026 (VICTORY) · github.com/github/dmca" },
          { at: forksAt, text: "FONTE · AVISO DMCA DE 01/12/2026: REDE DE 2.7K REPOSITÓRIOS E LISTA DE ESPELHOS" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 5 — Até onde chegaram                                               */
/* ================================================================== */
export const SceneProgress: React.FC = () => {
  const id: SceneId = "c05-progresso";
  const reportsAt = cue(id, 2, 0);
  return (
    <AbsoluteFill>
      <Backdrop notice="victory" trecho="commit" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>O PROGRESSO REAL</Kicker>
      <HeadlineLines
        exitAt={reportsAt - 6}
        lines={[
          { text: "Até onde", at: cue(id, 0, 0) },
          { text: "chegaram?", at: cue(id, 0, 0.45), marker: true },
        ]}
      />
      <DocPanel
        notice="victory"
        top={700}
        height={470}
        at={cue(id, 1, 0)}
        exitAt={reportsAt - 6}
        shots={[
          { at: 0, trecho: "funcional" },
          { at: cue(id, 1, 0.65), trecho: "commit" },
        ]}
        marks={[
          { at: cue(id, 1, 0.25), trecho: "funcional" },
          { at: cue(id, 1, 0.8), trecho: "commit" },
        ]}
      />
      <div style={{ opacity: useExit(reportsAt - 6) }}>
        <Callout at={cue(id, 1, 0.35)} top={1200}>
          Take-Two: “build de PC funcional, não autorizada”
        </Callout>
      </div>
      <HeadlineLines
        lines={[{ text: "O que se relata", at: reportsAt }]}
        size={T.sizes.headlineSmall}
      />
      <Card at={reportsAt + 4} top={580} accent={C.reported}>
        <CardLabel color={C.reported}>RELATOS DA COMUNIDADE</CardLabel>
        <Row at={cue(id, 2, 0.3)}>Desempenho baixo e instável</Row>
        <Row at={cue(id, 2, 0.6)}>Texturas faltando</Row>
        <Row at={cue(id, 2, 0.82)}>Áudio quebrado</Row>
      </Card>
      <QuoteCard
        at={cue(id, 2, 0.5)}
        top={930}
        accent={C.claim}
        quote="2–5 fps on an M4 Pro"
        translation="O próprio fork para Mac dizia rodar a 2 a 5 quadros por segundo"
        who="README DO VICTORY-MACOS, CITADO NO AVISO DMCA DE 01/12/2026"
      />
      <Box top={1220} style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Badge kind="claim" at={cue(id, 2, 0.55)} text="ALEGAÇÃO DO PROJETO" />
      </Box>
      <Box top={1290}>
        <Stamp at={cue(id, 3, 0.05)} rotate={-3}>SEM TESTE INDEPENDENTE</Stamp>
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · AVISO DMCA DE 01/12/2026 (VICTORY): “FUNCTIONING PC BUILD” E COMMIT CITADO" },
          { at: reportsAt, text: "FONTE · RELATOS EM RASTREADORES DA COMUNIDADE E FÓRUNS (SEM VERIFICAÇÃO) · AVISO DMCA 01/12" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 6 — Por que isso não é um port                                      */
/* ================================================================== */
const Step: React.FC<{ at: number; n: string; title: string; text: string; top: number }> = ({
  at,
  n,
  title,
  text,
  top,
}) => (
  <Card at={at} top={top} accent={C.marker}>
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <div style={{ fontFamily: T.fonts.display, fontSize: 96, color: C.marker, lineHeight: 1 }}>{n}</div>
      <div>
        <CardTitle size={44}>{title}</CardTitle>
        <CardText>{text}</CardText>
      </div>
    </div>
  </Card>
);

export const SceneWhy: React.FC = () => {
  const id: SceneId = "c06-por-que";
  const stepsAt = cue(id, 2, 0);
  const oneBuildAt = cue(id, 3, 0);
  const unverifiedAt = cue(id, 4, 0);
  const compareOut = useExit(stepsAt - 6);
  return (
    <AbsoluteFill>
      <Backdrop notice="kelvaroq" trecho="componentes" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>POR QUE NÃO É UM PORT</Kicker>
      <HeadlineLines
        exitAt={oneBuildAt - 6}
        lines={[
          { text: "Isso não é", at: cue(id, 0, 0) },
          { text: "um port", at: cue(id, 0, 0.4), marker: true },
        ]}
      />
      <div style={{ opacity: compareOut }}>
        <Card at={cue(id, 0, 0.6)} top={720} accent={C.proven}>
          <CardLabel color={C.proven}>PORT OFICIAL</CardLabel>
          <CardTitle size={42}>Feito pela Rockstar a partir do código-fonte, otimizado e testado para PC</CardTitle>
        </Card>
        <Card at={cue(id, 1, 0.1)} top={980} accent={C.alert}>
          <CardLabel color={C.alert}>ESTES PROJETOS</CardLabel>
          <CardTitle size={42}>Partem do executável feito para o hardware do Xbox</CardTitle>
        </Card>
      </div>
      <div style={{ opacity: useExit(oneBuildAt - 6) }}>
        <Step at={stepsAt + 4} top={700} n="1" title="Processador" text="traduzir o código do console" />
        <Step at={cue(id, 2, 0.4)} top={920} n="2" title="Gráficos" text="converter shaders para DirectX 12 ou Vulkan" />
        <Step at={cue(id, 2, 0.78)} top={1140} n="3" title="Sistema" text="imitar os serviços do console" />
      </div>
      <HeadlineLines
        lines={[{ text: "Os próprios projetos", at: oneBuildAt }]}
        size={T.sizes.headlineSmall}
      />
      <DocPanel
        notice="anyxboxx"
        top={580}
        height={420}
        at={oneBuildAt + 2}
        exitAt={unverifiedAt - 6}
        shots={[{ at: 0, trecho: "uma_build" }]}
        marks={[{ at: oneBuildAt + 10, trecho: "uma_build" }]}
      />
      <div style={{ opacity: useExit(unverifiedAt - 6) }}>
        <Callout at={oneBuildAt + 18} top={1040}>
          “Especializado em UMA build, a versão 1.0.2.1 de Xbox Series, e só traduz o que esse jogo precisa”
        </Callout>
      </div>
      <DocPanel
        notice="xbox2windows"
        top={580}
        height={420}
        at={unverifiedAt}
        shots={[{ at: 0, trecho: "nao_verificado" }]}
        marks={[
          { at: unverifiedAt + 8, trecho: "pesquisa" },
          { at: cue(id, 4, 0.45), trecho: "nao_verificado" },
        ]}
      />
      <Callout at={cue(id, 4, 0.5)} top={1040} accent={C.alert}>
        “A inicialização do jogo completo não foi verificada”
      </Callout>
      <Sources
        items={[
          { at: 0, text: "FONTE · ETAPAS: DESCRIÇÕES DOS PROJETOS NOS AVISOS DMCA (01 E 03/12) · SHADERS → VULKAN/DX12: NOTEBOOKCHECK" },
          { at: oneBuildAt, text: "FONTE · AVISO DMCA DE 01/12/2026 (ANYXBOXX) · github.com/github/dmca" },
          { at: unverifiedAt, text: "FONTE · AVISO DMCA DE 03/12/2026 (XBOX2WINDOWS) · github.com/github/dmca" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 7 — E pelo PlayStation 5?                                           */
/* ================================================================== */
export const ScenePs5: React.FC = () => {
  const id: SceneId = "c07-ps5";
  const emuAt = cue(id, 2, 0);
  return (
    <AbsoluteFill>
      <Backdrop notice="victory" trecho="builds" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>E O PS5?</Kicker>
      <HeadlineLines
        lines={[
          { text: "E pelo", at: cue(id, 0, 0) },
          { text: "PlayStation 5?", at: cue(id, 0, 0.4), marker: true },
        ]}
      />
      <DocPanel
        notice="victory"
        top={720}
        height={400}
        at={cue(id, 1, 0)}
        exitAt={emuAt - 6}
        shots={[{ at: 0, trecho: "builds" }]}
        marks={[{ at: cue(id, 1, 0.3), trecho: "builds" }]}
      />
      <Box top={1150} style={{ opacity: useExit(emuAt - 6) }}>
        <Badge kind="proven" at={cue(id, 1, 0.5)} text="BUILDS DE XBOX E DE PS5 VAZARAM · TAKE-TWO" />
      </Box>
      <HeadlineCard at={emuAt + 4} top={720} {...HEADLINES.wccftech} />
      <Card at={cue(id, 2, 0.5)} top={1050} accent={C.alert}>
        <CardLabel color={C.alert}>VIA EMULADOR DE PS5</CardLabel>
        <CardTitle>Nenhuma demonstração jogável verificada</CardTitle>
      </Card>
      <Sources
        items={[
          { at: 0, text: "FONTE · AVISO DMCA DE 01/12/2026: “XBOX AND PLAYSTATION 5 BUILDS” · github.com/github/dmca" },
          { at: emuAt, text: "FONTE · WCCFTECH; TWEAKTOWN (CLIPE DE CENA VIA EMULADOR, SEM GAMEPLAY, NÃO VERIFICADO)" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 8 — A reação da Take-Two                                            */
/* ================================================================== */
const StatusRow: React.FC<{ at: number; repo: string; http: number }> = ({ at, repo, http }) => {
  const e = useEnter(at, true);
  const ok = http === 451;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "12px 0",
        borderBottom: `2px solid ${C.frame}`,
        fontFamily: T.fonts.mono,
        fontWeight: T.fontWeights.bold,
        fontSize: 28,
        color: C.text,
        ...e.style,
      }}
    >
      <span>{repo}</span>
      <span style={{ color: C.alert }}>{ok ? "451 · REMOVIDO (DMCA)" : `${http} · NÃO EXISTE MAIS`}</span>
    </div>
  );
};

export const SceneTakedown: React.FC = () => {
  const id: SceneId = "c08-take-two";
  const leonidaAt = cue(id, 1, 0);
  const todayAt = cue(id, 2, 0);
  const statuses = REPO_STATUS.slice(0, 6);
  const page = REPO_STATUS.find((s) => s.imagem);
  return (
    <AbsoluteFill>
      <Backdrop notice="scarlettport" trecho="rede" durationFrames={sceneDuration(id)} />
      <Kicker at={0} color={C.alert}>A REAÇÃO</Kicker>
      <HeadlineLines
        lines={[
          { text: "A Take-Two", at: cue(id, 0, 0) },
          { text: "derruba tudo", at: cue(id, 0, 0.12), color: C.alert },
        ]}
        exitAt={todayAt - 6}
      />
      <div style={{ opacity: useExit(leonidaAt - 6) }}>
        <BigNumber
          at={cue(id, 0, 0.25)}
          top={720}
          value={DMCA_TOTALS.notices}
          label={`avisos DMCA em ${DMCA_TOTALS.days} dias (${DMCA_TOTALS.firstDate} → ${DMCA_TOTALS.lastDate})`}
          size={190}
        />
        <BigNumber
          at={cue(id, 0, 0.62)}
          top={1010}
          value={13}
          suffix=" MIL+"
          label="repositórios removidos (soma das redes)"
          size={190}
          color={C.alert}
          countFrames={20}
        />
      </div>
      <DocPanel
        notice="leonida"
        top={720}
        height={330}
        at={leonidaAt}
        exitAt={todayAt - 6}
        shots={[{ at: 0, trecho: "rede" }]}
        marks={[{ at: leonidaAt + 8, trecho: "rede" }]}
      />
      <div style={{ opacity: useExit(todayAt - 6) }}>
        <BigNumber
          at={cue(id, 1, 0.4)}
          top={1080}
          value={DMCA_TOTALS.leonida}
          label="repositórios num único aviso (Leonida)"
          size={170}
        />
      </div>
      <HeadlineLines
        lines={[{ text: "Hoje é assim", at: todayAt }]}
        size={T.sizes.headlineSmall}
      />
      {page?.imagem ? (
        <PageCapture
          at={todayAt + 2}
          top={580}
          height={300}
          src={`lpv-docs/gta6-port-pc/capturas/${page.imagem}`}
          url={page.url.replace("https://", "")}
        />
      ) : null}
      <Box top={910}>
        {statuses.map((s, i) => (
          <StatusRow key={s.repo} at={todayAt + 10 + i * 4} repo={s.repo} http={s.http} />
        ))}
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · 22 AVISOS DMCA EM github.com/github/dmca (24/11–03/12/2026) · REDES SOMAM ≈13,9 MIL" },
          { at: leonidaAt, text: "FONTE · AVISO DMCA DE 24/11/2026: “NETWORK OF 3,007 REPOSITORIES”" },
          { at: todayAt, text: "FONTE · CHECAGEM DAS PÁGINAS NO GITHUB EM 04/12/2026 (HTTP 451 = REMOVIDO POR DMCA)" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 9 — O risco real                                                    */
/* ================================================================== */
export const SceneRisk: React.FC = () => {
  const id: SceneId = "c09-risco";
  const scamAt = cue(id, 1, 0);
  return (
    <AbsoluteFill>
      <Backdrop notice="xbox2windows" trecho="pesquisa" durationFrames={sceneDuration(id)} />
      <Kicker at={0} color={C.alert}>O RISCO</Kicker>
      <HeadlineLines
        lines={[
          { text: "Fora do GitHub", at: cue(id, 0, 0) },
          { text: "sem garantia", at: cue(id, 0, 0.45), marker: true },
        ]}
        exitAt={scamAt - 6}
      />
      <div style={{ opacity: useExit(scamAt - 6) }}>
        <Card at={cue(id, 0, 0.55)} top={720} accent={C.reported}>
          <CardLabel color={C.reported}>CÓPIAS EM SITES DE TORRENT</CardLabel>
          <CardTitle>Sem como verificar o que vem dentro</CardTitle>
        </Card>
      </div>
      <HeadlineLines
        lines={[{ text: "Golpes", at: scamAt, color: C.alert }]}
        size={T.sizes.headlineSmall}
      />
      <HeadlineCard at={scamAt + 4} top={580} {...HEADLINES.bitdefender} />
      <Card at={cue(id, 1, 0.3)} top={900} accent={C.alert}>
        <CardLabel color={C.alert}>FALSO “CLIENTE DE GTA 6 PARA PC”</CardLabel>
        <CardTitle size={40}>Instalava um programa que rouba:</CardTitle>
      </Card>
      <Box top={1110} style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Pill at={cue(id, 1, 0.7)} color={C.alert}>senhas</Pill>
        <Pill at={cue(id, 1, 0.8)} color={C.alert}>contas de jogos</Pill>
        <Pill at={cue(id, 1, 0.9)} color={C.alert}>criptomoedas</Pill>
      </Box>
      <Box top={1250}>
        <Badge kind="proven" at={cue(id, 1, 0.95)} text="NÃO EXISTE GTA 6 OFICIAL PARA PC" />
      </Box>
      <Sources
        items={[
          { at: 0, text: "FONTE · REPACKS EM TORRENT: TWEAKTOWN, WINDOWSFORUM (NOV/2026)" },
          { at: scamAt, text: "FONTE · BITDEFENDER (20/11/2026)" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 10 — Fato × alegação                                                */
/* ================================================================== */
export const SceneFacts: React.FC = () => {
  const id: SceneId = "c10-fatos";
  return (
    <AbsoluteFill>
      <Backdrop notice="leonida" trecho="rede" durationFrames={sceneDuration(id)} />
      <Kicker at={0}>SEPARANDO OS FATOS</Kicker>
      <HeadlineLines
        lines={[{ text: "Fato × alegação", at: cue(id, 0, 0) }]}
        size={T.sizes.headlineSmall}
      />
      <Card at={cue(id, 0, 0.35)} top={570} accent={C.proven}>
        <CardLabel color={C.proven}>COMPROVADO</CardLabel>
        <CardTitle size={38}>Build de Xbox vazou (20/11) e foi recompilada para PC</CardTitle>
        <CardText>+13 mil repositórios removidos por DMCA</CardText>
      </Card>
      <Box top={810}>
        <Badge kind="proven" at={cue(id, 1, 0)} text="FONTE PRIMÁRIA: AVISOS DMCA" />
      </Box>
      <Card at={cue(id, 2, 0.05)} top={880} accent={C.claim}>
        <CardLabel color={C.claim}>ALEGAÇÃO</CardLabel>
        <CardTitle size={38}>Desempenho jogável</CardTitle>
        <CardText>Ex.: “66 FPS em 4K com DLSS” (TweakTown), de um projeto não lançado</CardText>
      </Card>
      <Card at={cue(id, 3, 0.1)} top={1130} accent={C.unconfirmed}>
        <CardLabel color={C.unconfirmed}>NÃO CONFIRMADO</CardLabel>
        <CardTitle size={38}>PC no início de 2027</CardTitle>
        <CardText>GamesBeat, com 4 fontes anônimas · Rockstar não confirmou</CardText>
      </Card>
      <Sources
        items={[
          { at: 0, text: "FONTE · AVISOS DMCA EM github.com/github/dmca" },
          { at: cue(id, 2, 0), text: "FONTE · TWEAKTOWN (ALEGAÇÃO DE PROJETO NÃO LANÇADO, SEM TESTE INDEPENDENTE)" },
          { at: cue(id, 3, 0), text: "FONTE · GAMESBEAT (13/10/2026), 4 FONTES ANÔNIMAS · SEM CONFIRMAÇÃO DA ROCKSTAR" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 11 — Conclusão                                                      */
/* ================================================================== */
const Answer: React.FC<{ at: number; top: number; q: string; a: string; color: string }> = ({
  at,
  top,
  q,
  a,
  color,
}) => (
  <Card at={at} top={top} accent={color}>
    <CardLabel color={color}>{q}</CardLabel>
    <CardTitle size={46}>{a}</CardTitle>
  </Card>
);

export const SceneConclusion: React.FC = () => {
  const id: SceneId = "c11-conclusao";
  const dur = sceneDuration(id);
  const brand = useEnter(dur - 40);
  return (
    <AbsoluteFill>
      <Backdrop notice="victory" trecho="descricao" durationFrames={dur} />
      <Kicker at={0}>RESUMINDO</Kicker>
      <HeadlineLines
        lines={[
          { text: "GTA 6 no PC", at: cue(id, 0, 0) },
          { text: "hoje", at: cue(id, 0, 0.2), marker: true },
        ]}
      />
      <Answer
        at={cue(id, 0, 0.3)}
        top={720}
        q="RODA NO PC?"
        a="Só como build vazada, instável e ilegal"
        color={C.claim}
      />
      <Answer at={cue(id, 1, 0)} top={950} q="É UM PORT COMPLETO?" a="Não" color={C.alert} />
      <Answer
        at={cue(id, 2, 0.2)}
        top={1140}
        q="QUER JOGAR NO PC COM SEGURANÇA?"
        a="Espere o anúncio oficial da Rockstar"
        color={C.proven}
      />
      <Box top={1400} style={{ ...brand.style, display: "flex", gap: 18, alignItems: "center" }}>
        <div
          style={{
            fontFamily: T.fonts.display,
            fontSize: 46,
            color: C.markerInk,
            background: C.marker,
            padding: "2px 16px",
            borderRadius: T.radii.sm,
          }}
        >
          LPV
        </div>
        <div style={{ fontFamily: T.fonts.mono, fontWeight: T.fontWeights.bold, fontSize: 26, color: C.textMuted }}>
          FONTES COMPLETAS NA DESCRIÇÃO
        </div>
      </Box>
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  "c01-gancho": SceneHook,
  "c02-contexto": SceneContext,
  "c03-vazamento": SceneLeak,
  "c04-corrida": SceneRace,
  "c05-progresso": SceneProgress,
  "c06-por-que": SceneWhy,
  "c07-ps5": ScenePs5,
  "c08-take-two": SceneTakedown,
  "c09-risco": SceneRisk,
  "c10-fatos": SceneFacts,
  "c11-conclusao": SceneConclusion,
};

export const CHAPTERS: Record<SceneId, string> = {
  "c01-gancho": "GTA 6 NO PC",
  "c02-contexto": "CONTEXTO",
  "c03-vazamento": "VAZAMENTO",
  "c04-corrida": "OS PROJETOS",
  "c05-progresso": "PROGRESSO",
  "c06-por-que": "POR QUE NÃO É PORT",
  "c07-ps5": "PS5",
  "c08-take-two": "TAKE-TWO",
  "c09-risco": "RISCOS",
  "c10-fatos": "FATOS",
  "c11-conclusao": "CONCLUSÃO",
};

// Mantém L disponível para ajustes de layout das cenas.
export const SCENE_LAYOUT = L;

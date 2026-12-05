import React from "react";
import { random } from "remotion";
import { ConsoleBox, IconCheck, IconCross, IconRepo, IconScales, IconServer, LeonidaMap, Monitor, Skyline, VideoTile } from "./art";
import { C, Card, Chip, Counter, FONT, FS, FW, Hero, Layer, R, S, Stamp, shake } from "./kit";
import { Cam, Label, Node, SceneShell, Wire, along, drift } from "./stage";
import { at, ease, enter, mix, out, pop, ramp } from "./timing";

// ===================================================================
// Peças compartilhadas
// ===================================================================

const DIAS = ["20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "01"];

/** Calendário de 20/11 a 01/12/2026 que acende dia a dia. */
export const Calendar: React.FC<{ frame: number; at: number; width: number; step?: number }> = ({
  frame,
  at: start,
  width,
  step = 2.5,
}) => {
  const gap = 10;
  const cell = (width - gap * (DIAS.length - 1)) / DIAS.length;
  return (
    <div style={{ display: "flex", gap, width }}>
      {DIAS.map((d, i) => {
        const lit = pop(frame, start + i * step);
        const month = i === 0 ? "NOV" : i === DIAS.length - 1 ? "DEZ" : "";
        return (
          <div key={d + i} style={{ width: cell, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div
              style={{
                height: FS.small,
                fontFamily: FONT.heading,
                fontWeight: FW.heavy,
                fontSize: FS.small * 0.85,
                color: C.orange,
                letterSpacing: 2,
              }}
            >
              {month}
            </div>
            <div
              style={{
                width: cell,
                height: cell * 1.05,
                borderRadius: R.sm * 0.6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT.mono,
                fontWeight: FW.bold,
                fontSize: cell * 0.42,
                background: lit > 0.5 ? C.orange : C.glass,
                color: lit > 0.5 ? C.background : C.textSpoken,
                border: `2px solid ${lit > 0.5 ? C.orange : C.glassBorder}`,
                transform: `translateY(${(1 - lit) * 8}px) scale(${0.9 + 0.1 * Math.min(1, lit)})`,
                boxShadow: lit > 0.5 ? `0 0 24px ${C.orangeSoft}` : undefined,
              }}
            >
              {d}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Conteúdo da tela do monitor: cidade + título do jogo. */
export const GameScreen: React.FC<{
  frame: number;
  width: number;
  titleAt: number;
  bright?: number;
  light?: number;
  sub?: React.ReactNode;
}> = ({ frame, width, titleAt, bright = 1, light = 0.2, sub }) => {
  const h = width * 0.58 - 28;
  const w = width - 28;
  const t = pop(frame, titleAt);
  return (
    <div style={{ position: "relative", width: w, height: h, filter: `brightness(${0.15 + 0.85 * bright})` }}>
      <Skyline width={w} height={h} frame={frame} light={light} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: S.xs,
          transform: `scale(${0.7 + 0.3 * t})`,
          opacity: Math.min(1, t * 1.5),
        }}
      >
        <Hero frame={frame} at={titleAt} text="GTA 6" size={w * 0.22} />
        {sub}
      </div>
      <div
        style={{
          position: "absolute",
          left: S.sm,
          bottom: S.xs,
          fontFamily: FONT.mono,
          fontSize: w * 0.032,
          color: C.text,
          opacity: Math.floor(frame / 12) % 2 === 0 ? 0.9 : 0.4,
        }}
      >
        ● REC · PC
      </div>
    </div>
  );
};

/** Pequeno cartão de repositório (miniatura) que pode ser removido. */
const RepoTile: React.FC<{ w: number; h: number; on: number; dead: number; seed: number }> = ({
  w,
  h,
  on,
  dead,
  seed,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: R.sm,
      background: C.glass,
      border: `2px solid ${dead > 0.5 ? C.glassBorder : C.orange}`,
      boxShadow: dead > 0.5 ? undefined : `0 0 18px ${C.orangeSoft}`,
      transform: `scale(${on * (1 - dead * 0.06)})`,
      opacity: Math.min(1, on * 1.4),
      padding: S.sm * 0.8,
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: 1 - dead * 0.7 }}>
      <IconRepo size={22} color={dead > 0.5 ? C.textSpoken : C.orange} />
      <div style={{ height: 9, width: w * (0.3 + random(`rt-${seed}`) * 0.3), borderRadius: 4, background: C.textMuted }} />
    </div>
    <div style={{ marginTop: 10, height: 7, width: w * 0.6, borderRadius: 4, background: C.textSpoken, opacity: 1 - dead * 0.7 }} />
    <div style={{ marginTop: 7, height: 7, width: w * 0.4, borderRadius: 4, background: C.textSpoken, opacity: 1 - dead * 0.7 }} />
    {dead > 0 ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: C.dim,
          opacity: dead,
          fontFamily: FONT.mono,
          fontWeight: FW.bold,
          fontSize: h * 0.34,
          color: C.textMuted,
        }}
      >
        451
      </div>
    ) : null}
  </div>
);

/** Folha de aviso DMCA (papel creme). */
export const NoticePaper: React.FC<{ width: number; label?: string }> = ({ width, label = "AVISO DMCA" }) => (
  <div
    style={{
      width,
      height: width * 1.25,
      borderRadius: R.sm,
      background: C.surface,
      boxShadow: `0 30px 70px ${C.shadowDeep}`,
      padding: width * 0.09,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        fontFamily: FONT.heading,
        fontWeight: FW.heavy,
        fontSize: width * 0.1,
        color: C.surfaceText,
        letterSpacing: 1,
      }}
    >
      {label}
    </div>
    <div style={{ height: 6, width: "40%", background: C.orange, borderRadius: 3, margin: `${width * 0.04}px 0` }} />
    {Array.from({ length: 9 }, (_, i) => (
      <div
        key={i}
        style={{
          height: width * 0.03,
          width: `${70 + random(`np-${i}`) * 30}%`,
          borderRadius: 3,
          background: C.surfaceTextMuted,
          opacity: 0.45,
          marginTop: width * 0.045,
        }}
      />
    ))}
  </div>
);

// ===================================================================
// 1. Gancho
// ===================================================================
const DEVS: [number, number][] = [
  [-330, -120],
  [-220, -170],
  [-110, -196],
  [0, -205],
  [110, -196],
  [220, -170],
  [330, -120],
];
const CONSOLE: [number, number] = [-250, 40];
const SCREEN: [number, number] = [205, 30];

export const SceneGancho: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    pc: at("g1", "PC"),
    rock: at("g2", "Rockstar"),
    g3: at("g3"),
    duas: at("g3", "duas"),
    prog: at("g3", "programadores"),
    versao: at("g3", "versão"),
    ligar: at("g3", "ligar"),
    comp: at("g3", "computador"),
    g4: at("g4"),
    tt: at("g4", "Take-Two"),
    rem: at("g4", "remoções"),
  };
  const d = drift(f, 1);
  const s1 = shake(f, k.rock, 18);
  const s2 = shake(f, k.tt, 16);
  const p2 = ease(f, k.g3 - 4, 18);
  const p3 = ease(f, k.g4 - 6, 12);
  const monIn = enter(f, at("g1") - 8);
  const bright = Math.max(1 - p2 * 0.85, ramp(f, k.ligar + 4, 10));
  const stream = ramp(f, k.ligar - 8, 10);
  const ok = pop(f, k.comp);
  return (
    <SceneShell id="gancho" frame={f} glitch={false}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s1.x + s2.x} y={s1.y + s2.y}>
        {/* Fase 1–2: monitor */}
        <Layer
          x={mix(0, SCREEN[0], p2)}
          y={mix(-20, SCREEN[1] + 30, p2)}
          z={mix(40, 0, p2)}
          ry={mix(-12, -16, p2)}
          scale={mix(1, 0.56, p2) * (0.85 + 0.15 * monIn)}
          opacity={1 - p3}
        >
          <Monitor width={760} glow={0.4 + 0.6 * bright}>
            <GameScreen frame={f} width={760} titleAt={1} bright={bright} />
          </Monitor>
        </Layer>
        {f < k.g3 + 10 ? (
          <Layer y={-30} z={160} opacity={1 - p2}>
            <Stamp frame={f} at={k.rock} text="NÃO OFICIAL" size={84} />
          </Layer>
        ) : null}

        {/* Fase 2: calendário, comunidade, console → PC */}
        {f >= k.duas - 6 && p3 < 1 ? (
          <>
            <Layer y={-292} opacity={Math.min(ramp(f, k.duas - 6, 6), 1 - p3)} width={820}>
              <Calendar frame={f} at={k.duas - 2} width={820} />
            </Layer>
            {DEVS.map(([x, y], i) => {
              const o = pop(f, k.prog + i * 3);
              return (
                <React.Fragment key={i}>
                  {i > 0 ? (
                    <Wire from={DEVS[i - 1]} to={[x, y]} draw={ramp(f, k.prog + i * 3, 6) * (1 - p3)} width={3} />
                  ) : null}
                  <Layer x={x} y={y} z={30} opacity={1 - p3}>
                    <Node size={66} on={o}>
                      {"</>"}
                    </Node>
                  </Layer>
                </React.Fragment>
              );
            })}
            <Layer x={CONSOLE[0]} y={CONSOLE[1] + 40} z={20} scale={enter(f, k.versao - 4)} opacity={1 - p3}>
              <ConsoleBox label="Versão de Xbox" width={180} glow={0.4 + stream * 0.6} />
            </Layer>
            {stream > 0 ? (
              <>
                <Wire from={CONSOLE} to={SCREEN} draw={stream * (1 - p3)} bend={-0.32} width={5} dash frame={f} />
                {Array.from({ length: 14 }, (_, i) => {
                  const t = ((f - k.ligar) / 20 + i / 14) % 1;
                  const [x, y] = along(CONSOLE, SCREEN, t, -0.32);
                  return (
                    <Layer key={i} x={x} y={y} z={40} opacity={stream * (1 - p3) * (t < 0.9 ? 1 : 0.4)}>
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: R.pill,
                          background: i % 3 ? C.orange : C.text,
                          boxShadow: `0 0 16px ${C.orange}`,
                        }}
                      />
                    </Layer>
                  );
                })}
              </>
            ) : null}
            <Layer x={SCREEN[0]} y={SCREEN[1] + 215} z={60} scale={ok} opacity={1 - p3}>
              <Chip kind="green">
                <IconCheck size={30} /> LIGOU NO PC
              </Chip>
            </Layer>
          </>
        ) : null}

        {/* Fase 3: resposta da Take-Two */}
        {f >= k.g4 - 6 ? (
          <>
            {Array.from({ length: 15 }, (_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const on = pop(f, k.g4 - 4 + random(`tile-${i}`) * 10);
              const dead = ramp(f, k.rem + col * 3 + row, 4);
              return (
                <Layer key={i} x={(col - 2) * 166} y={110 + (row - 1) * 102} z={-20}>
                  <RepoTile w={150} h={86} on={on} dead={dead} seed={i} />
                </Layer>
              );
            })}
            {f >= k.tt - 2 ? (
              <Layer
                x={0}
                y={mix(-40, -205, ease(f, k.rem - 6, 12))}
                z={180}
                rz={-6}
                scale={mix(1, 0.5, ease(f, k.rem - 6, 12)) * (2 - out(f, k.tt - 2, 7))}
                opacity={ramp(f, k.tt - 2, 4)}
              >
                <div style={{ position: "relative" }}>
                  <NoticePaper width={300} />
                  <div style={{ position: "absolute", left: "50%", top: "55%", transform: "translate(-50%, -50%)" }}>
                    <Stamp frame={f} at={k.tt + 2} text="DMCA" size={72} />
                  </div>
                </div>
              </Layer>
            ) : null}
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 2. Expectativa (Leonida, adiamentos, plataformas, PC sem data)
// ===================================================================
const DATAS = [
  { label: "PREVISTO", data: "OUTONO 2025" },
  { label: "ADIADO PARA", data: "26 MAI 2026" },
  { label: "LANÇAMENTO", data: "19 NOV 2026" },
];

export const SceneExpectativa: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    leo: at("e1", "Leonida"),
    estado: at("e1", "estado"),
    insp: at("e1", "inspirado"),
    vice: at("e1", "Vice"),
    e2: at("e2"),
    dois: at("e2", "dois"),
    adi: at("e2", "adiamentos"),
    d19: at("e2", "19"),
    ps: at("e2", "PlayStation"),
    xbox: at("e2", "Xbox"),
    e3: at("e3"),
    pc: at("e3", "PC"),
    sem: at("e3", "Sem"),
  };
  const d = drift(f, 2);
  const mapFall = ease(f, k.e2 - 8, 16);
  const zoom = ease(f, k.vice - 2, 26) * (1 - mapFall);
  const p3 = ease(f, k.e3 - 4, 10);
  const mapW = 700;
  const pin = { x: (668 / 760) * mapW, y: (560 / 720) * mapW * 0.95 };
  const tilt = mix(58, 34, out(f, at("e1") - 8, 40));
  const s = shake(f, k.sem, 14);
  return (
    <SceneShell id="expectativa" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z + zoom * 70} x={s.x} y={s.y}>
        {/* mapa */}
        <Layer
          x={70}
          y={mix(70, -40, mapFall)}
          z={mix(0, -420, mapFall)}
          rx={tilt}
          rz={-6 + Math.sin(f / 80) * 2}
          opacity={mix(1, 0.06, mapFall) * (1 - p3)}
          width={mapW}
        >
          <div style={{ position: "relative", transformStyle: "preserve-3d" }}>
            <LeonidaMap frame={f} drawAt={k.leo - 8} pinAt={k.vice} width={mapW} />
            {f >= k.vice && mapFall < 0.5 ? (
              <div
                style={{
                  position: "absolute",
                  left: pin.x,
                  top: pin.y - 40,
                  transform: `translate(-50%, -100%) rotateX(${-tilt}deg) scale(${pop(f, k.vice + 2)})`,
                  transformOrigin: "50% 100%",
                }}
              >
                <Chip kind="orange" size={FS.chip * 1.2}>
                  VICE CITY
                </Chip>
              </div>
            ) : null}
          </div>
        </Layer>
        <Layer y={-275} z={60} opacity={ramp(f, k.leo - 2, 6) * (1 - mapFall)} scale={0.8 + 0.2 * pop(f, k.leo - 2)}>
          <div
            style={{
              fontFamily: FONT.heading,
              fontWeight: FW.heavy + 100,
              fontSize: FS.stageTitle * 1.5,
              letterSpacing: 14,
              color: C.text,
              textShadow: `0 0 40px ${C.orangeGlow}`,
            }}
          >
            LEONIDA
          </div>
        </Layer>
        <Layer y={-185} z={60} opacity={1 - mapFall}>
          <div style={{ display: "flex", gap: S.sm }}>
            <div style={{ transform: `scale(${pop(f, k.estado)})` }}>
              <Chip kind="outline">ESTADO FICTÍCIO</Chip>
            </div>
            <div style={{ transform: `scale(${pop(f, k.insp)})` }}>
              <Chip kind="muted">INSPIRADO NA FLÓRIDA</Chip>
            </div>
          </div>
        </Layer>

        {/* datas: dois adiamentos */}
        {f >= k.e2 - 8 ? (
          <>
            <Layer y={-300} z={20} opacity={ramp(f, k.e2 - 4, 8) * (1 - p3)}>
              <Label>Datas de lançamento anunciadas</Label>
            </Layer>
            {DATAS.map((x, i) => {
              const inn = enter(f, k.e2 - 6 + i * 4);
              const cross = i === 0 ? pop(f, k.dois) : i === 1 ? pop(f, k.adi + 6) : 0;
              const win = i === 2 ? pop(f, k.d19) : 0;
              return (
                <Layer
                  key={x.data}
                  x={(i - 1) * 285}
                  y={-180 + (1 - inn) * 60}
                  z={win * 40}
                  opacity={Math.min(1, inn * 1.3) * (1 - p3)}
                >
                  <Card
                    width={265}
                    accent={win > 0.5}
                    padding={S.md}
                    style={{ opacity: 1 - cross * 0.45, textAlign: "center" }}
                  >
                    <Label size={FS.small * 0.85}>{x.label}</Label>
                    <div
                      style={{
                        marginTop: S.xs,
                        fontFamily: FONT.heading,
                        fontWeight: FW.heavy,
                        fontSize: FS.chip,
                        color: win > 0.5 ? C.orange : C.text,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {x.data}
                    </div>
                    {cross > 0 ? (
                      <div
                        style={{
                          position: "absolute",
                          left: "8%",
                          top: "50%",
                          height: 6,
                          width: `${84 * Math.min(1, cross)}%`,
                          background: C.orange,
                          transform: "rotate(-8deg)",
                          borderRadius: 3,
                        }}
                      />
                    ) : null}
                  </Card>
                  {cross > 0 ? (
                    <div style={{ position: "absolute", right: -10, top: -14, transform: `scale(${cross})` }}>
                      <IconCross size={42} />
                    </div>
                  ) : null}
                  {win > 0 ? (
                    <div style={{ position: "absolute", right: -10, top: -14, transform: `scale(${win})` }}>
                      <IconCheck size={42} />
                    </div>
                  ) : null}
                </Layer>
              );
            })}
            {[
              { x: -200, label: "PlayStation 5", cue: k.ps },
              { x: 200, label: "Xbox Series X|S", cue: k.xbox },
            ].map((p) => {
              const o = pop(f, p.cue - 3);
              const away = p3;
              return (
                <Layer
                  key={p.label}
                  x={p.x * (1 + away * 0.6)}
                  y={150}
                  z={-away * 200}
                  scale={Math.min(1.05, o)}
                  opacity={Math.min(1, o * 1.4) * (1 - away * 0.75)}
                >
                  <div style={{ position: "relative" }}>
                    <ConsoleBox label={p.label} width={190} glow={0.8} />
                    <div style={{ position: "absolute", right: -18, top: -18, transform: `scale(${pop(f, p.cue + 4)})` }}>
                      <IconCheck size={52} />
                    </div>
                  </div>
                </Layer>
              );
            })}
          </>
        ) : null}

        {/* E o PC? */}
        {f >= k.e3 - 6 ? (
          <>
            <Layer y={10} z={80} scale={0.6 + 0.4 * enter(f, k.pc - 6)} opacity={ramp(f, k.pc - 6, 6)}>
              <Monitor width={520} glow={0.8}>
                <div
                  style={{
                    width: 492,
                    height: 274,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: S.md,
                    background: `radial-gradient(circle, ${C.orangeDeep} 0%, ${C.background} 75%)`,
                    fontFamily: FONT.heading,
                    fontWeight: FW.heavy + 100,
                    color: C.text,
                  }}
                >
                  <span style={{ fontSize: 120 }}>PC</span>
                  <span
                    style={{
                      fontSize: 150,
                      color: C.orange,
                      transform: `scale(${1 + Math.sin(f / 5) * 0.06})`,
                      textShadow: `0 0 40px ${C.orangeGlow}`,
                    }}
                  >
                    ?
                  </span>
                </div>
              </Monitor>
            </Layer>
            <Layer y={150} z={200}>
              <Stamp frame={f} at={k.sem} text="SEM DATA" size={92} />
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 3. Vazamento de 2022
// ===================================================================
export const SceneVazamento2022: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    prim: at("h1", "primeiro"),
    set: at("h2", "setembro"),
    inv: at("h2", "invasão"),
    rock: at("h2", "Rockstar"),
    n90: at("h2", "90"),
    ini: at("h2", "inicial"),
    conf: at("h3", "confirmou"),
    hacker: at("h3", "hacker"),
    lap: at("h3", "Lapsus$"),
    just: at("h3", "justiça"),
  };
  const d = drift(f, 3);
  const yearUp = ease(f, k.set - 2, 16);
  const serverAway = ease(f, k.n90 - 8, 14);
  const gridDim = ease(f, k.conf - 6, 12);
  const gridOut = ease(f, k.hacker - 6, 14);
  const stampUp = ease(f, k.hacker - 6, 14);
  const s = shake(f, k.conf, 14);
  const alertOn = f >= k.inv ? (Math.floor((f - k.inv) / 4) % 2 === 0 ? 1 : 0.2) : 0;
  return (
    <SceneShell id="vazamento2022" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x} y={s.y}>
        {/* rebobinar até 2022 */}
        <Layer y={mix(-10, -120, yearUp)} z={40 - yearUp * 400} scale={mix(1, 0.6, yearUp)} opacity={1 - yearUp}>
          <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
            <div
              style={{
                fontFamily: FONT.heading,
                fontWeight: FW.heavy,
                fontSize: FS.hero * 0.45,
                color: C.orange,
                opacity: f < k.set ? (Math.floor(f / 6) % 2 ? 1 : 0.4) : 0,
              }}
            >
              ◀◀
            </div>
            <Counter
              frame={f}
              at={k.prim}
              from={2026}
              to={2022}
              dur={22}
              format={(n) => String(Math.round(n))}
            />
          </div>
        </Layer>

        {/* invasão */}
        {f >= k.inv - 6 ? (
          <Layer
            x={mix(-180, -340, serverAway)}
            y={mix(30, -262, serverAway)}
            scale={mix(1, 0.4, serverAway) * enter(f, k.inv - 6)}
            opacity={1 - gridOut}
          >
            <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
              <div style={{ filter: alertOn > 0.5 ? `drop-shadow(0 0 30px ${C.orange})` : undefined }}>
                <IconServer alert={alertOn} size={200} />
              </div>
              <div style={{ opacity: 1 - serverAway }}>
                <Chip kind={alertOn > 0.5 ? "orange" : "outline"}>INVASÃO</Chip>
              </div>
            </div>
          </Layer>
        ) : null}
        {f >= k.rock - 4 && serverAway < 1 ? (
          <Layer x={200} y={10} opacity={ramp(f, k.rock - 4, 6) * (1 - serverAway)} scale={enter(f, k.rock - 4)}>
            <Card width={380} title="Sistemas da Rockstar" padding={S.md}>
              {["acesso não autorizado", "vídeos de desenvolvimento"].map((t, i) => (
                <div
                  key={t}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: S.sm,
                    marginTop: i ? S.sm : 0,
                    fontFamily: FONT.mono,
                    fontSize: FS.small,
                    color: i === 0 ? C.orange : C.textMuted,
                    opacity: ramp(f, k.rock + i * 8, 4),
                  }}
                >
                  <span>{i === 0 ? "⚠" : "▸"}</span>
                  {t}
                </div>
              ))}
            </Card>
          </Layer>
        ) : null}

        {/* cerca de 90 vídeos */}
        {f >= k.n90 - 8 ? (
          <>
            <Layer y={50} z={-10} opacity={(1 - gridDim * 0.65) * (1 - gridOut * 0.8)}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 72px)", gap: 8 }}>
                {Array.from({ length: 90 }, (_, i) => (
                  <VideoTile key={i} seed={i} size={72} on={pop(f, k.n90 - 6 + random(`v90-${i}`) * 24)} />
                ))}
              </div>
            </Layer>
            <Layer y={10} z={120} opacity={ramp(f, k.n90, 6) * (1 - gridDim)}>
              <div
                style={{
                  padding: `${S.sm}px ${S.lg}px`,
                  borderRadius: R.md,
                  background: C.glass,
                  border: `2px solid ${C.orange}`,
                  display: "flex",
                  alignItems: "center",
                  gap: S.md,
                }}
              >
                <Counter frame={f} at={k.n90} to={90} dur={22} size={130} prefix="≈" />
                <Label color={C.text} size={FS.chip}>
                  vídeos
                </Label>
              </div>
            </Layer>
            <Layer y={140} z={120} scale={pop(f, k.ini - 2)} opacity={1 - gridDim}>
              <Chip kind="light">VERSÃO INICIAL DO JOGO</Chip>
            </Layer>
          </>
        ) : null}

        {/* confirmação, hacker e justiça */}
        {f >= k.conf - 2 ? (
          <Layer y={mix(-30, -205, stampUp)} z={160} scale={mix(1, 0.62, stampUp)}>
            <Stamp frame={f} at={k.conf} text="ATAQUE CONFIRMADO" size={70} />
          </Layer>
        ) : null}
        {f >= k.hacker - 6 ? (
          <>
            <Layer x={-205} y={70} z={40} scale={enter(f, k.hacker - 6)}>
              <Card width={360} padding={S.md} style={{ textAlign: "center" }}>
                <svg width={150} height={150} viewBox="0 0 100 100" style={{ display: "block", margin: "0 auto" }}>
                  <circle cx="50" cy="50" r="48" fill={C.backgroundRaised} stroke={C.glassBorder} strokeWidth="2" />
                  <circle cx="50" cy="40" r="17" fill={C.textSpoken} />
                  <path d="M20 88c4-18 16-26 30-26s26 8 30 26" fill={C.textSpoken} />
                  <text x="50" y="47" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.background} fontFamily="monospace">
                    ?
                  </text>
                </svg>
                <div style={{ marginTop: S.sm }}>
                  <Label color={C.text} size={FS.chip}>
                    Hacker
                  </Label>
                </div>
                <div style={{ marginTop: S.sm, transform: `scale(${pop(f, k.lap - 2)})` }}>
                  <Chip kind="orange">GRUPO LAPSUS$</Chip>
                </div>
              </Card>
            </Layer>
            <Wire from={[-20, 70]} to={[110, 70]} draw={ramp(f, k.just - 6, 8)} width={5} dash frame={f} />
            <Layer x={225} y={60} z={40} scale={pop(f, k.just - 4)}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.sm }}>
                <IconScales size={180} />
                <Label color={C.text} size={FS.chip}>
                  Justiça britânica
                </Label>
              </div>
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

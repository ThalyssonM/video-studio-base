import React from "react";
import { random } from "remotion";
import { IconCross, IconDoc, IconFolder, IconRepo, VideoTile } from "./art";
import { AVISOS, DocViewer, RepoCard, Translation } from "./evidence";
import { C, Card, Chip, FONT, FS, FW, Hero, Layer, Marker, R, S, STAGE, STAGE_H, Stamp, shake } from "./kit";
import { Cam, Label, Node, Pill, SceneShell, Wire, drift } from "./stage";
import { at, ease, enter, mix, out, pop, ramp } from "./timing";

// ------------------------------------------------------------------ peças
/** Anel de choque que se expande a partir do centro de um elemento. */
const Shock: React.FC<{ frame: number; at: number; size?: number }> = ({ frame, at: a, size = 520 }) => {
  const t = ramp(frame, a, 18);
  if (t <= 0 || t >= 1) return null;
  return (
    <div
      style={{
        width: size * t,
        height: size * t,
        borderRadius: R.pill,
        border: `${8 * (1 - t) + 1}px solid ${C.orange}`,
        opacity: 1 - t,
        boxShadow: `0 0 40px ${C.orangeGlow}`,
      }}
    />
  );
};

/** Parede de bytes rolando (código de máquina ilustrativo). */
const HexWall: React.FC<{ frame: number; rows: number; cols: number; size?: number; seed?: string }> = ({
  frame,
  rows,
  cols,
  size = FS.small,
  seed = "hx",
}) => {
  const off = Math.floor(frame / 3);
  return (
    <div style={{ fontFamily: FONT.mono, fontSize: size, lineHeight: 1.45, color: C.textMuted, whiteSpace: "pre" }}>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r}>
          <span style={{ color: C.orange }}>{(0x1400 + (r + off) * 16).toString(16).toUpperCase().padStart(6, "0")}  </span>
          {Array.from({ length: cols }, (_, c) =>
            Math.floor(random(`${seed}-${r + off}-${c}`) * 256)
              .toString(16)
              .toUpperCase()
              .padStart(2, "0"),
          ).join(" ")}
        </div>
      ))}
    </div>
  );
};

/** Bloco de diagrama (título + subtítulo). */
const Box: React.FC<{ title: string; sub?: string; accent?: boolean; width?: number; icon?: React.ReactNode }> = ({
  title,
  sub,
  accent,
  width = 330,
  icon,
}) => (
  <Card width={width} accent={accent} padding={S.md} style={{ textAlign: "center" }}>
    {icon ? <div style={{ display: "flex", justifyContent: "center", marginBottom: S.xs }}>{icon}</div> : null}
    <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.card, color: C.text, whiteSpace: "nowrap" }}>
      {title}
    </div>
    {sub ? (
      <div style={{ marginTop: 6, fontFamily: FONT.body, fontSize: FS.small, color: C.textMuted, whiteSpace: "nowrap" }}>{sub}</div>
    ) : null}
  </Card>
);

// ===================================================================
// 4. Vazamento de 2026
// ===================================================================
const BUILD = ["executável do jogo", "shaders", "texturas", "áudio", "mundo de Leonida"];

export const SceneVazamento2026: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    y26: at("v1", "2026"),
    outro: at("v1", "outro"),
    v2: at("v2"),
    arq: at("v2", "arquivos"),
    ileg: at("v2", "ilegalmente"),
    v3: at("v3"),
    vid: at("v3", "vídeos"),
    v4: at("v4"),
    jogo: at("v4", "jogo"),
    v5: at("v5"),
    rep: at("v5", "Reportagens"),
    cyb: at("v5", "Cyberleek"),
    sem: at("v5", "sem"),
  };
  const d = drift(f, 4);
  const s = shake(f, k.y26, 20);
  const s2 = shake(f, k.jogo, 12);
  const heroUp = ease(f, k.v2 - 8, 14);
  const docOut = ease(f, k.v3 - 6, 10);
  const p3Out = ease(f, k.v5 - 6, 10);
  const tileAside = ease(f, k.v4 - 4, 10);
  const slam = out(f, k.y26 - 1, 7);
  return (
    <SceneShell id="vazamento2026" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x + s2.x} y={s.y + s2.y}>
        {/* 2022 sai, 2026 entra */}
        <Layer y={-120} z={-200 - ease(f, k.y26 - 10, 12) * 600} scale={0.6} opacity={0.5 * (1 - ramp(f, k.y26 - 6, 8))}>
          <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy + 100, fontSize: FS.hero, color: C.text }}>2022</div>
        </Layer>
        {f >= k.y26 - 2 ? (
          <Layer
            y={-10}
            z={60 - heroUp * 500}
            scale={(2.2 - 1.2 * slam) * (1 + 0.08 * pop(f, k.outro) - 0.08 * ramp(f, k.outro, 14))}
            opacity={ramp(f, k.y26 - 2, 3) * (1 - heroUp)}
          >
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "absolute" }}>
                <Shock frame={f} at={k.y26 + 2} size={700} />
              </div>
              <div style={{ position: "absolute" }}>
                <Shock frame={f} at={k.outro} size={900} />
              </div>
              <Hero frame={f} at={k.y26} text="2026" size={FS.hero * 1.2} glitch={12} />
            </div>
          </Layer>
        ) : null}
        {f >= k.outro && heroUp < 1 ? (
          <Layer y={-10} z={0} opacity={1 - heroUp}>
            <svg width={900} height={600} viewBox="-450 -300 900 600" style={{ overflow: "visible" }}>
              {Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2;
                const t = ramp(f, k.outro, 16);
                const r1 = 180 + t * 160;
                const r2 = r1 + 60 * (1 - t);
                return (
                  <line
                    key={i}
                    x1={Math.cos(a) * r1}
                    y1={Math.sin(a) * r1 * 0.7}
                    x2={Math.cos(a) * r2}
                    y2={Math.sin(a) * r2 * 0.7}
                    stroke={C.orange}
                    strokeWidth={6}
                    strokeLinecap="round"
                    opacity={1 - t}
                  />
                );
              })}
            </svg>
          </Layer>
        ) : null}

        {/* aviso DMCA: o vazamento de 20/11 */}
        {f >= k.v2 - 8 && docOut < 1 ? (
          <>
            <Layer
              y={-10 + (1 - enter(f, k.v2 - 6)) * 200}
              rx={(1 - enter(f, k.v2 - 6)) * 30}
              z={-docOut * 300}
              opacity={Math.min(1, enter(f, k.v2 - 6) * 1.3) * (1 - docOut)}
            >
              <DocViewer aviso={AVISOS.leonidaVazamento} frame={f} marks={{ vazou: k.arq - 4 }} width={860} fontSize={27} />
            </Layer>
            <Layer y={268} z={60} scale={pop(f, k.ileg - 2)} opacity={1 - docOut}>
              <Translation>arquivos roubados · versão de Xbox Series</Translation>
            </Layer>
          </>
        ) : null}

        {/* não eram vídeos: era o jogo */}
        {f >= k.v3 - 6 && p3Out < 1 ? (
          <>
            <Layer
              x={mix(0, -250, tileAside)}
              y={mix(0, 40, tileAside)}
              z={-tileAside * 120}
              scale={mix(1, 0.62, tileAside) * enter(f, k.v3 - 6)}
              opacity={(1 - tileAside * 0.5) * (1 - p3Out)}
            >
              <div style={{ position: "relative" }}>
                <VideoTile seed={7} size={420} on={1} />
                <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${pop(f, k.vid)})` }}>
                  <IconCross size={150} />
                </div>
              </div>
            </Layer>
            {f >= k.v4 - 4 ? (
              <>
                <Layer x={140} y={10} z={-160} opacity={0.5 * ramp(f, k.v4 - 4, 8) * (1 - p3Out)}>
                  <HexWall frame={f} rows={14} cols={12} seed="leak" />
                </Layer>
                <Layer
                  x={150}
                  y={0}
                  z={80}
                  scale={(1.6 - 0.6 * out(f, k.jogo - 3, 8)) * (1 - p3Out * 0.3)}
                  opacity={ramp(f, k.jogo - 3, 3) * (1 - p3Out)}
                >
                  <Card width={480} accent title="Build de Xbox Series" icon={<IconFolder size={26} />} padding={S.md}>
                    {BUILD.map((b, i) => (
                      <div
                        key={b}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: S.sm,
                          padding: `${S.xs}px 0`,
                          fontFamily: FONT.mono,
                          fontSize: FS.chip * 0.9,
                          color: C.text,
                          opacity: ramp(f, k.jogo + i * 3, 4),
                          transform: `translateX(${(1 - ramp(f, k.jogo + i * 3, 4)) * 30}px)`,
                        }}
                      >
                        <IconDoc size={26} color={C.orange} />
                        {b}
                      </div>
                    ))}
                    <div style={{ marginTop: S.xs, textAlign: "right" }}>
                      <Label size={FS.small * 0.8}>ilustração</Label>
                    </div>
                  </Card>
                </Layer>
              </>
            ) : null}
          </>
        ) : null}

        {/* Cyberleek: só o que as reportagens dizem */}
        {f >= k.v5 - 6 ? (
          <>
            <Layer y={-250} z={40} scale={pop(f, k.rep - 2)}>
              <Chip kind="light">SEGUNDO REPORTAGENS</Chip>
            </Layer>
            <Layer y={-80} z={60} scale={0.7 + 0.3 * enter(f, k.cyb - 6)} opacity={ramp(f, k.cyb - 6, 6)}>
              <Card width={760} padding={S.lg} style={{ textAlign: "center" }}>
                <Label>Grupo citado</Label>
                <div style={{ marginTop: S.sm, display: "flex", justifyContent: "center" }}>
                  <Hero frame={f} at={k.cyb} text="CYBERLEEK" size={118} glitch={14} />
                </div>
              </Card>
            </Layer>
            <Layer y={105} z={160}>
              <Stamp frame={f} at={k.sem} text="SEM CONFIRMAÇÃO OFICIAL" size={42} rotate={-4} />
            </Layer>
            <Layer y={235} z={40} scale={pop(f, k.sem + 14)}>
              <Pill size={FS.small}>
                <span style={{ color: C.orange }}>●</span> sem relação comprovada com o ataque de 2022
              </Pill>
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 5. A corrida
// ===================================================================
const FORKS = [
  { name: "VIctory-NVIDIA", tag: "NVIDIA", pos: [-245, -205] as [number, number], cue: ["c4", "NVIDIA"] },
  { name: "VIctory-AMD", tag: "AMD", pos: [245, -205] as [number, number], cue: ["c4", "AMD"] },
  { name: "VIctory-Linux", tag: "LINUX", pos: [-245, 175] as [number, number], cue: ["c4", "Linux"] },
  { name: "VIctory-macOS", tag: "MAC", pos: [245, 175] as [number, number], cue: ["c4", "Mac"] },
] as const;

export const SceneCorrida: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    c1: at("c1"),
    corr: at("c1", "corrida"),
    c2: at("c2"),
    dia: at("c2", "dia"),
    rec: at("c2", "recompilação"),
    c3: at("c3"),
    vic: at("c3", "VIctory"),
    tent: at("c3", "tentativa"),
    c4: at("c4"),
    mult: at("c4", "multiplicou"),
  };
  const d = drift(f, 5);
  const s = shake(f, k.corr, 10);
  const lightsOut = ease(f, k.c2 - 8, 10);
  const leoAside = ease(f, k.c3 - 6, 14);
  const vicCollapse = ease(f, k.c4 - 6, 12);
  const green = f >= k.corr;
  return (
    <SceneShell id="corrida" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x} y={s.y}>
        {/* largada */}
        {lightsOut < 1 ? (
          <Layer y={mix(-30, -320, lightsOut)} opacity={1 - lightsOut}>
            <div
              style={{
                display: "flex",
                gap: S.lg,
                padding: S.lg,
                borderRadius: R.lg,
                background: C.glass,
                border: `2px solid ${C.glassBorder}`,
              }}
            >
              {[0, 1, 2].map((i) => {
                const on = f >= k.c1 + i * 6;
                const col = green ? C.green : on ? C.orange : C.backgroundRaised;
                return (
                  <div
                    key={i}
                    style={{
                      width: 150,
                      height: 150,
                      borderRadius: R.pill,
                      background: col,
                      boxShadow: on || green ? `0 0 60px ${col}` : undefined,
                      border: `4px solid ${C.glassBorder}`,
                    }}
                  />
                );
              })}
            </div>
          </Layer>
        ) : null}
        {green && f < k.c2 + 20 ? (
          <div style={{ position: "absolute", inset: -200, pointerEvents: "none" }}>
            {Array.from({ length: 26 }, (_, i) => {
              const y = random(`sl-y-${i}`) * (STAGE_H + 400);
              const speed = 60 + random(`sl-s-${i}`) * 50;
              const x = STAGE.width + 400 - ((f - k.corr) * speed + random(`sl-x-${i}`) * 900);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: 160 + random(`sl-w-${i}`) * 220,
                    height: 4,
                    borderRadius: 2,
                    background: i % 3 ? C.orange : C.text,
                    opacity: 0.5 * (1 - ramp(f, k.c2, 20)),
                  }}
                />
              );
            })}
          </div>
        ) : null}

        {/* Leonida */}
        {f >= k.dia - 6 && vicCollapse < 1 ? (
          <>
            <Layer
              x={mix((1 - enter(f, k.dia - 6)) * 700, -215, leoAside)}
              y={mix(-40, -268, leoAside)}
              z={-leoAside * 160}
              ry={(1 - enter(f, k.dia - 6)) * -40}
              scale={mix(1, 0.5, leoAside)}
              opacity={1 - leoAside * 0.45 - vicCollapse * 0.55}
            >
              <RepoCard
                owner="ItsNotRexed"
                name="Leonida"
                width={860}
                accent={leoAside < 0.5}
                quote={
                  <>
                    “Leonida Is A{" "}
                    <Marker frame={f} at={k.rec - 3} dur={16}>
                      Native PC Recompilation
                    </Marker>{" "}
                    Of The Xbox Version Of Grand Theft Auto 6”
                  </>
                }
                meta={<>aberto em 21/11/2026 · segundo o aviso DMCA de 24/11</>}
              />
            </Layer>
            <Layer y={205} z={60} scale={pop(f, k.rec + 2)} opacity={1 - leoAside}>
              <Translation>“recompilação nativa para PC”</Translation>
            </Layer>
          </>
        ) : null}

        {/* VIctory */}
        {f >= k.vic - 8 && vicCollapse < 1 ? (
          <>
            <Layer
              x={(1 - enter(f, k.vic - 8)) * 700}
              y={20}
              ry={(1 - enter(f, k.vic - 8)) * -40}
              z={40 - vicCollapse * 300}
              scale={1 - vicCollapse * 0.6}
              opacity={1 - vicCollapse}
            >
              <RepoCard
                owner="Marvisak"
                name="VIctory"
                width={800}
                accent
                quote={
                  <span style={{ fontSize: FS.card }}>
                    “
                    <Marker frame={f} at={k.tent - 3} dur={18}>
                      An attempt at running GTA VI on PC
                    </Marker>
                    ”
                  </span>
                }
                meta={<>aviso DMCA de 01/12/2026</>}
              />
            </Layer>
            <Layer y={262} z={80} scale={pop(f, k.tent + 8)} opacity={1 - vicCollapse}>
              <Translation>“uma tentativa de rodar GTA VI no PC”</Translation>
            </Layer>
          </>
        ) : null}

        {/* a ideia se multiplica: rede de forks */}
        {f >= k.c4 - 6 ? (
          <>
            {Array.from({ length: 70 }, (_, i) => {
              const a = random(`fk-a-${i}`) * Math.PI * 2;
              const r = 120 + random(`fk-r-${i}`) * 330;
              const t = out(f, k.mult - 4 + random(`fk-t-${i}`) * 26, 18);
              return (
                <Layer key={i} x={Math.cos(a) * r * t} y={Math.sin(a) * r * t * 0.78} z={-40}>
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: R.pill,
                      background: C.orange,
                      opacity: 0.55 * t,
                    }}
                  />
                </Layer>
              );
            })}
            {FORKS.map((x) => {
              const cue = at(x.cue[0], x.cue[1]);
              return (
                <Wire key={x.name} from={[0, -10]} to={x.pos} draw={ramp(f, cue - 6, 6)} width={5} dash frame={f} />
              );
            })}
            <Layer y={-10} z={60} scale={pop(f, k.c4 - 4)}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.xs }}>
                <Node size={150}>
                  <IconRepo size={64} color={C.orange} />
                </Node>
                <div style={{ fontFamily: FONT.mono, fontWeight: FW.bold, fontSize: FS.chip, color: C.text }}>VIctory</div>
              </div>
            </Layer>
            {FORKS.map((x) => {
              const cue = at(x.cue[0], x.cue[1]);
              const o = pop(f, cue - 2);
              return (
                <Layer key={x.name} x={x.pos[0]} y={x.pos[1]} z={80} scale={o} opacity={Math.min(1, o * 1.4)}>
                  <Card width={330} padding={S.sm} accent style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: FONT.mono, fontWeight: FW.bold, fontSize: FS.small * 1.1, color: C.text }}>
                      {x.name}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Chip kind="orange" size={FS.small}>
                        {x.tag}
                      </Chip>
                    </div>
                  </Card>
                </Layer>
              );
            })}
            <Layer y={305} z={40} scale={pop(f, k.mult + 6)}>
              <Pill size={FS.small}>
                rede do VIctory no aviso: <span style={{ color: C.orange }}>2,7 mil repositórios</span>
              </Pill>
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 6. Engenharia
// ===================================================================
const PASSOS = [
  { n: 1, verbo: "RECOMPILAR", de: "executável do Xbox", para: "Windows (x64)", cue: ["t3", "recompilar"], cue2: ["t3", "Windows"] },
  { n: 2, verbo: "RECRIAR", de: "serviços do console", para: "serviços no PC", cue: ["t3", "recriar"], cue2: ["t3", "serviços"] },
  { n: 3, verbo: "TRADUZIR", de: "shaders RDNA2", para: "DirectX 12", cue: ["t3", "traduzir"], cue2: ["t3", "DirectX"] },
] as const;

/** Mini viewport: triângulos sendo desenhados (o que um shader faz). */
const Viewport: React.FC<{ frame: number; at: number; w: number; h: number }> = ({ frame, at: a, w, h }) => {
  const tris = Array.from({ length: 22 }, (_, i) => {
    const cx = random(`tr-x-${i}`) * w;
    const cy = h * 0.3 + random(`tr-y-${i}`) * h * 0.7;
    const s = 26 + random(`tr-s-${i}`) * 40;
    return { pts: `${cx},${cy - s} ${cx - s},${cy + s * 0.6} ${cx + s},${cy + s * 0.6}`, i };
  });
  return (
    <div style={{ width: w, height: h, borderRadius: R.sm, overflow: "hidden", background: C.terminal, border: `2px solid ${C.orange}` }}>
      <svg width={w} height={h}>
        {tris.map((t) => {
          const p = ramp(frame, a + t.i * 1.2, 6);
          const fill = ramp(frame, a + 10 + t.i * 1.2, 8);
          return (
            <polygon
              key={t.i}
              points={t.pts}
              fill={t.i % 3 === 0 ? C.orange : t.i % 3 === 1 ? C.orangeDeep : C.robotBodyLight}
              fillOpacity={fill * 0.9}
              stroke={C.text}
              strokeWidth={1.5}
              strokeOpacity={p * (1 - fill * 0.7)}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const SceneEngenharia: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    t1: at("t1"),
    eng: at("t1", "engenharia"),
    t2: at("t2"),
    comp: at("t2", "compilado"),
    sis: at("t2", "sistema"),
    placa: at("t2", "placa"),
    t3: at("t3"),
    desen: at("t3", "desenham"),
  };
  const d = drift(f, 6);
  const hexToBox = ease(f, k.t2 - 6, 14);
  const diagOut = ease(f, k.t3 - 6, 12);
  const BP_W = STAGE.width + 120;
  const JOGO: [number, number] = [0, -175];
  const SIS: [number, number] = [-215, 115];
  const GPU: [number, number] = [215, 115];
  return (
    <SceneShell id="engenharia" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z}>
        {/* prancheta técnica */}
        <Layer z={-180} opacity={0.9 * ramp(f, k.t1 - 6, 14)}>
          <svg width={BP_W} height={STAGE_H + 160} style={{ display: "block" }}>
            {Array.from({ length: 24 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 48}
                y1={0}
                x2={i * 48}
                y2={(STAGE_H + 160) * ramp(f, k.eng + i * 0.6, 10)}
                stroke={C.gridLine}
                strokeWidth={i % 4 === 0 ? 3 : 1.5}
              />
            ))}
            {Array.from({ length: 18 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 48}
                x2={BP_W * ramp(f, k.eng + i * 0.6, 10)}
                y2={i * 48}
                stroke={C.gridLine}
                strokeWidth={i % 4 === 0 ? 3 : 1.5}
              />
            ))}
          </svg>
        </Layer>

        {/* código de máquina do Xbox */}
        {hexToBox < 1 ? (
          <Layer
            x={JOGO[0] * hexToBox}
            y={mix(0, JOGO[1], hexToBox)}
            scale={mix(1, 0.4, hexToBox) * enter(f, k.t1 - 6)}
            opacity={1 - hexToBox}
            z={20}
          >
            <Card width={820} title="Executável do Xbox · código de máquina" icon={<IconDoc size={26} color={C.orange} />} padding={S.md}>
              <HexWall frame={f} rows={9} cols={12} seed="xex" />
              <div style={{ marginTop: S.sm, textAlign: "right" }}>
                <Label size={FS.small * 0.8}>ilustração</Label>
              </div>
            </Card>
          </Layer>
        ) : null}

        {/* o jogo conversa com o sistema e com a GPU do Xbox */}
        {f >= k.t2 - 8 && diagOut < 1 ? (
          <>
            <Wire from={[JOGO[0] - 60, JOGO[1] + 60]} to={[SIS[0], SIS[1] - 70]} draw={ramp(f, k.sis - 6, 8) * (1 - diagOut)} width={6} dash frame={f} bend={0.15} />
            <Wire from={[JOGO[0] + 60, JOGO[1] + 60]} to={[GPU[0], GPU[1] - 70]} draw={ramp(f, k.placa - 6, 8) * (1 - diagOut)} width={6} dash frame={f} bend={-0.15} />
            <Layer x={JOGO[0]} y={mix(JOGO[1], -300, diagOut)} z={40} scale={pop(f, k.t2 - 6) * (1 - diagOut * 0.4)} opacity={1 - diagOut}>
              <Box title="JOGO" sub={f >= k.comp ? "compilado para o Xbox" : " "} accent icon={<IconFolder size={40} />} width={360} />
            </Layer>
            <Layer x={SIS[0]} y={SIS[1]} z={40} scale={pop(f, k.sis - 4)} opacity={1 - diagOut}>
              <Box title="SISTEMA DO XBOX" sub="serviços do console" width={380} />
            </Layer>
            <Layer x={GPU[0]} y={GPU[1]} z={40} scale={pop(f, k.placa - 4)} opacity={1 - diagOut}>
              <Box title="GPU DO XBOX" sub="placa de vídeo" width={380} />
            </Layer>
          </>
        ) : null}

        {/* o que é preciso para rodar no PC */}
        {f >= k.t3 - 6 ? (
          <>
            <Layer y={-305} z={20} opacity={ramp(f, k.t3 - 4, 8)}>
              <Label color={C.text}>Para rodar no PC</Label>
            </Layer>
            {PASSOS.map((p, i) => {
              const c1 = at(p.cue[0], p.cue[1]);
              const c2 = at(p.cue2[0], p.cue2[1]);
              const inn = enter(f, c1 - 8);
              const lit = pop(f, c2 - 2);
              const last = i === PASSOS.length - 1;
              return (
                <Layer key={p.n} y={-170 + i * 172} x={(1 - inn) * 500} z={inn * 20} opacity={Math.min(1, inn * 1.3)}>
                  <Card width={860} padding={S.md} accent={lit > 0.5}>
                    <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
                      <div
                        style={{
                          width: 70,
                          height: 70,
                          flexShrink: 0,
                          borderRadius: R.pill,
                          background: C.orange,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: FONT.heading,
                          fontWeight: FW.heavy,
                          fontSize: FS.card * 1.1,
                          color: C.background,
                        }}
                      >
                        {p.n}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy + 100, fontSize: FS.stageTitle * 0.72, color: C.text, letterSpacing: 1 }}>
                          {p.verbo}
                        </div>
                        <div style={{ marginTop: S.xs, display: "flex", alignItems: "center", gap: S.sm }}>
                          <Chip kind="muted" size={FS.small}>
                            {p.de}
                          </Chip>
                          <span style={{ color: C.orange, fontSize: FS.card, fontWeight: FW.heavy }}>→</span>
                          <div style={{ transform: `scale(${0.85 + 0.15 * Math.min(1, lit)})`, opacity: 0.35 + 0.65 * Math.min(1, lit) }}>
                            <Chip kind={lit > 0.5 ? "orange" : "outline"} size={FS.small}>
                              {p.para}
                            </Chip>
                          </div>
                        </div>
                      </div>
                      {last && f >= k.desen - 6 ? (
                        <div style={{ transform: `scale(${pop(f, k.desen - 6)})` }}>
                          <Viewport frame={f} at={k.desen - 4} w={170} h={110} />
                        </div>
                      ) : null}
                    </div>
                  </Card>
                </Layer>
              );
            })}
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

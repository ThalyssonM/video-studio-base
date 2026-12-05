import React from "react";
import { random } from "remotion";
import { IconCheck, Monitor, Skyline } from "./art";
import { RepoCard, Translation } from "./evidence";
import { C, Card, Chip, FONT, FS, FW, Layer, LpvDot, Marker, R, S, Stamp, shake } from "./kit";
import { Calendar, GameScreen } from "./scenes1";
import { RepoNode } from "./scenes3";
import { Cam, Label, Pill, SceneShell, Wire, along, drift } from "./stage";
import { at, ease, enter, mix, out, pop, ramp } from "./timing";

// ===================================================================
// 9. Continuação
// ===================================================================
const CADEIA: { name: string; pos: [number, number] }[] = [
  { name: "Leonida", pos: [-330, 60] },
  { name: "VIctory", pos: [-165, -90] },
  { name: "victory-fork", pos: [0, 60] },
  { name: "mandy", pos: [165, -90] },
  { name: "kelvaroq", pos: [330, 60] },
];

export const SceneContinuacao: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    n1: at("n1"),
    morreu: at("n1", "não"),
    n2: at("n2"),
    cont: at("n2", "continuação"),
    n3: at("n3"),
    motor: at("n3", "motor"),
    vic: at("n3", "VIctory"),
    rem: at("n3", "removido"),
    n4: at("n4"),
    pass: at("n4", "passando"),
  };
  const d = drift(f, 9);
  const sparkOut = ease(f, k.n2 - 6, 10);
  const mandyOut = ease(f, k.n3 - 6, 10);
  const graphOut = ease(f, k.n4 - 6, 10);
  const relay0 = k.n4 + 2;
  const relayDur = 52;
  return (
    <SceneShell id="continuacao" frame={f}>
      <Cam rx={d.rx} ry={d.ry} z={d.z}>
        {/* campo apagado + uma faísca que volta a acender */}
        {sparkOut < 1 ? (
          <>
            {Array.from({ length: 160 }, (_, i) => {
              const a = i * 2.39996;
              const r = 30 + Math.sqrt(i) * 30;
              const relit = ramp(f, k.morreu + 10 + Math.sqrt(i) * 2.5, 6) * (random(`rl-${i}`) > 0.55 ? 1 : 0);
              return (
                <Layer key={i} x={Math.cos(a) * r} y={Math.sin(a) * r * 0.7} z={-30} opacity={1 - sparkOut}>
                  <div
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: R.pill,
                      background: relit > 0.5 ? C.orange : C.textSpoken,
                      opacity: 0.45 + relit * 0.45,
                    }}
                  />
                </Layer>
              );
            })}
            <Layer z={80} opacity={1 - sparkOut}>
              <div style={{ position: "relative", width: 10, height: 10 }}>
                {[0, 1, 2].map((i) => {
                  const t = ((f - k.morreu - i * 10) % 30) / 30;
                  return f >= k.morreu + i * 10 ? (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: 5 - 160 * t,
                        top: 5 - 160 * t,
                        width: 320 * t,
                        height: 320 * t,
                        borderRadius: R.pill,
                        border: `4px solid ${C.orange}`,
                        opacity: 1 - t,
                      }}
                    />
                  ) : null;
                })}
                <div
                  style={{
                    position: "absolute",
                    left: -40,
                    top: -40,
                    width: 90,
                    height: 90,
                    borderRadius: R.pill,
                    background: `radial-gradient(circle, ${C.text} 0%, ${C.orange} 35%, transparent 70%)`,
                    transform: `scale(${pop(f, k.morreu) * (1 + Math.sin(f / 4) * 0.08)})`,
                  }}
                />
              </div>
            </Layer>
          </>
        ) : null}

        {/* uma continuação do Leonida */}
        {f >= k.n2 - 8 && mandyOut < 1 ? (
          <>
            <Layer
              y={mix(-40, -260, mandyOut)}
              z={-mandyOut * 200}
              scale={enter(f, k.n2 - 6) * (1 - mandyOut * 0.5)}
              opacity={1 - mandyOut}
            >
              <RepoCard
                owner="ProjectLeonida"
                name="mandy"
                width={860}
                accent
                quote={
                  <>
                    “
                    <Marker frame={f} at={k.cont - 4} dur={14}>
                      A continuation of Leonida
                    </Marker>
                    , the Xbox &gt; PC port interface for GTA VI”
                  </>
                }
                meta={<>aviso DMCA de 03/12/2026 · rede de 1,2 mil repositórios</>}
              />
            </Layer>
            <Layer y={175} z={60} scale={pop(f, k.cont + 6)} opacity={1 - mandyOut}>
              <Translation>“uma continuação do Leonida”</Translation>
            </Layer>
          </>
        ) : null}

        {/* o motor do VIctory, já removido */}
        {f >= k.n3 - 8 && graphOut < 1 ? (
          <>
            <Layer y={-235} z={40} scale={enter(f, k.n3 - 6)} opacity={1 - graphOut}>
              <Card width={860} padding={S.md} title="Aviso DMCA · 03/12/2026 · stellarr-studio/kelvaroq">
                <div style={{ fontFamily: FONT.mono, fontSize: FS.doc, lineHeight: 1.45, color: C.textMuted }}>
                  “...acknowledges recently taken down repositories{" "}
                  <Marker frame={f} at={k.motor - 4} dur={18}>
                    VIctory and victory-fork as its native engine
                  </Marker>
                  ”
                </div>
              </Card>
            </Layer>
            <Wire from={[-170, 90]} to={[170, 90]} draw={ramp(f, k.motor - 2, 10) * (1 - graphOut)} width={6} dash frame={f} />
            <Layer y={40} z={60} scale={pop(f, k.motor + 4)} opacity={1 - graphOut}>
              <Chip kind="orange">MOTOR</Chip>
            </Layer>
            <Layer x={-260} y={100} z={40} opacity={1 - graphOut}>
              <RepoNode name="kelvaroq" on={pop(f, k.n3 - 4)} size={120} />
            </Layer>
            <Layer x={260} y={100} z={40} opacity={1 - graphOut}>
              <div style={{ position: "relative" }}>
                <RepoNode name="VIctory" on={pop(f, k.vic - 4)} dead={ramp(f, k.rem - 2, 2)} size={120} />
                <div style={{ position: "absolute", left: "50%", top: "40%", transform: "translate(-50%, -50%)" }}>
                  <Stamp frame={f} at={k.rem} text="REMOVIDO" size={50} />
                </div>
              </div>
            </Layer>
          </>
        ) : null}

        {/* de mão em mão */}
        {f >= k.n4 - 8 ? (
          <>
            {CADEIA.slice(1).map((n, i) => (
              <Wire
                key={n.name}
                from={CADEIA[i].pos}
                to={n.pos}
                draw={ramp(f, k.n4 - 6 + i * 2, 8)}
                width={5}
                color={C.textSpoken}
              />
            ))}
            {CADEIA.slice(1).map((n, i) => {
              const seg = relayDur / (CADEIA.length - 1);
              const draw = ramp(f, relay0 + i * seg, seg);
              return <Wire key={`lit-${n.name}`} from={CADEIA[i].pos} to={n.pos} draw={draw} width={7} />;
            })}
            {CADEIA.map((n, i) => {
              const seg = relayDur / (CADEIA.length - 1);
              const lit = ramp(f, relay0 + i * seg - 2, 4);
              return (
                <Layer key={n.name} x={n.pos[0]} y={n.pos[1]} z={40} scale={1 + 0.15 * pop(f, relay0 + i * seg) - 0.15 * ramp(f, relay0 + i * seg + 6, 10)}>
                  <RepoNode name={n.name} on={pop(f, k.n4 - 6 + i * 2)} dead={1 - lit} size={100} />
                </Layer>
              );
            })}
            {(() => {
              const t = Math.max(0, Math.min(1, (f - relay0) / relayDur)) * (CADEIA.length - 1);
              const i = Math.min(CADEIA.length - 2, Math.floor(t));
              const [x, y] = along(CADEIA[i].pos, CADEIA[i + 1].pos, t - i);
              return f >= relay0 ? (
                <Layer x={x} y={y - 26} z={120}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: R.pill,
                      background: `radial-gradient(circle, ${C.text} 0%, ${C.orange} 45%, transparent 72%)`,
                      boxShadow: `0 0 50px ${C.orange}`,
                    }}
                  />
                </Layer>
              ) : null;
            })()}
            <Layer y={265} z={30} scale={pop(f, k.pass + 4)}>
              <Pill size={FS.small}>todos removidos depois por avisos DMCA</Pill>
            </Layer>
          </>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

// ===================================================================
// 10. Final
// ===================================================================
export const SceneFinal: React.FC<{ frame: number }> = ({ frame: f }) => {
  const k = {
    gta: at("f1", "GTA"),
    pc: at("f1", "PC"),
    f2: at("f2"),
    sem: at("f2", "sem"),
    f3: at("f3"),
    anon: at("f3", "anônimas"),
    y27: at("f3", "2027"),
    sem3: at("f3", "sem"),
    f4: at("f4"),
    comu: at("f4", "comunidade"),
    ligar: at("f4", "ligar"),
    duas: at("f4", "duas"),
    f5: at("f5"),
    f6: at("f6"),
    lpv: at("f6", "LPV"),
    prox: at("f6", "próximo"),
  };
  const d = drift(f, 10);
  const s = shake(f, k.sem, 12);
  const monBack = ease(f, k.f3 - 6, 14);
  const repOut = ease(f, k.f4 - 6, 10);
  const recapOut = ease(f, k.f5 - 6, 10);
  const sunrise = ease(f, k.f5 - 4, 50);
  const endIn = ease(f, k.f6 - 6, 14);
  return (
    <SceneShell id="final" frame={f} hold>
      <Cam rx={d.rx} ry={d.ry} z={d.z} x={s.x} y={s.y}>
        {/* E o GTA 6 oficial no PC? */}
        {monBack < 1 ? (
          <Layer
            y={mix(-20, -250, monBack)}
            z={mix(30, -300, monBack)}
            scale={(0.8 + 0.2 * enter(f, k.gta - 8)) * (1 - monBack * 0.4)}
            opacity={1 - monBack}
          >
            <Monitor width={700} glow={0.7}>
              <GameScreen
                frame={f}
                width={700}
                titleAt={k.gta}
                light={0.15}
                sub={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: S.sm,
                      fontFamily: FONT.heading,
                      fontWeight: FW.heavy + 100,
                      fontSize: 64,
                      color: C.text,
                      opacity: ramp(f, k.pc - 4, 6),
                    }}
                  >
                    PC
                    <span style={{ color: C.orange, transform: `scale(${pop(f, k.pc)})`, display: "inline-block" }}>?</span>
                  </div>
                }
              />
            </Monitor>
          </Layer>
        ) : null}
        {f >= k.sem - 2 && monBack < 1 ? (
          <Layer y={150} z={200} opacity={1 - monBack}>
            <Stamp frame={f} at={k.sem} text="SEM ANÚNCIO OFICIAL" size={62} rotate={-5} />
          </Layer>
        ) : null}

        {/* reportagem com fontes anônimas */}
        {f >= k.f3 - 8 && repOut < 1 ? (
          <>
            <Layer y={20} z={40} scale={enter(f, k.f3 - 6)} opacity={1 - repOut}>
              <Card width={860} padding={S.lg} title="Reportagem · GamesBeat · 13/10/2026">
                <div style={{ fontFamily: FONT.heading, fontWeight: FW.heavy, fontSize: FS.stageTitle * 0.8, color: C.text, lineHeight: 1.15 }}>
                  GTA 6 para PC no
                  <br />
                  <span style={{ color: f >= k.y27 ? C.orange : C.text }}>1º trimestre de 2027</span>
                </div>
                <div style={{ marginTop: S.md, display: "flex", gap: S.sm, flexWrap: "wrap" }}>
                  <div style={{ transform: `scale(${pop(f, k.anon - 2)})` }}>
                    <Chip kind="outline" size={FS.small}>
                      4 FONTES ANÔNIMAS
                    </Chip>
                  </div>
                  <div style={{ transform: `scale(${pop(f, k.sem3)})` }}>
                    <Chip kind="muted" size={FS.small}>
                      ROCKSTAR NÃO CONFIRMOU
                    </Chip>
                  </div>
                </div>
              </Card>
            </Layer>
            <Layer x={150} y={235} z={200} opacity={1 - repOut}>
              <Stamp frame={f} at={k.sem3 + 2} text="NÃO CONFIRMADO" size={60} rotate={-6} />
            </Layer>
          </>
        ) : null}

        {/* lembrança: menos de duas semanas */}
        {f >= k.f4 - 8 && recapOut < 1 ? (
          <>
            <Layer y={-280} opacity={ramp(f, k.f4 - 6, 8) * (1 - recapOut)} width={820}>
              <Calendar frame={f} at={k.duas - 18} width={820} step={1.6} />
            </Layer>
            <Layer y={20} z={20} scale={enter(f, k.comu - 8)} opacity={1 - recapOut}>
              <Monitor width={600} glow={0.4 + 0.6 * ramp(f, k.ligar, 10)}>
                <GameScreen frame={f} width={600} titleAt={k.ligar} bright={0.2 + 0.8 * ramp(f, k.ligar - 4, 10)} light={0.4} />
              </Monitor>
            </Layer>
            <Layer y={240} z={80} scale={pop(f, k.ligar + 6)} opacity={1 - recapOut}>
              <Chip kind="green">
                <IconCheck size={30} /> FEITO PELA COMUNIDADE
              </Chip>
            </Layer>
          </>
        ) : null}

        {/* imagina o que vem por aí: amanhecer */}
        {f >= k.f5 - 8 ? (
          <Layer
            y={mix(0, -40, endIn)}
            z={mix(0, -200, endIn)}
            scale={(0.92 + 0.08 * enter(f, k.f5 - 6)) * (1 + 0.1 * sunrise)}
            opacity={ramp(f, k.f5 - 6, 8) * (1 - endIn * 0.55)}
          >
            <div style={{ position: "relative", width: 860, height: 640, borderRadius: R.lg, overflow: "hidden", boxShadow: `0 40px 100px ${C.shadowDeep}` }}>
              <Skyline width={860} height={640} frame={f} light={sunrise} />
              {Array.from({ length: 26 }, (_, i) => {
                const t = ((f - k.f5) / 60 + random(`sp-${i}`)) % 1;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: random(`sp-x-${i}`) * 860,
                      top: 640 - t * 640,
                      width: 6,
                      height: 6,
                      borderRadius: R.pill,
                      background: i % 2 ? C.text : C.orange,
                      opacity: (1 - t) * 0.8,
                    }}
                  />
                );
              })}
            </div>
          </Layer>
        ) : null}

        {/* encerramento: Segue o LPV */}
        {f >= k.f6 - 6 ? (
          <Layer y={-20} z={160} scale={0.6 + 0.4 * out(f, k.f6 - 6, 14)} opacity={endIn}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: S.md }}>
              <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
                <div style={{ transform: "scale(3.2)", marginRight: S.md }}>
                  <LpvDot />
                </div>
                <div
                  style={{
                    fontFamily: FONT.heading,
                    fontWeight: FW.heavy + 100,
                    fontSize: FS.hero * 1.05,
                    lineHeight: 1,
                    color: C.text,
                    letterSpacing: -6,
                    textShadow: `0 0 60px ${C.orangeGlow}`,
                    transform: `scale(${1 + 0.06 * pop(f, k.lpv) - 0.06 * ramp(f, k.lpv + 4, 12)})`,
                  }}
                >
                  LPV
                </div>
              </div>
              <div style={{ transform: `scale(${pop(f, k.f6)})` }}>
                <Chip kind="orange" size={FS.chip * 1.3}>
                  SEGUE O LPV
                </Chip>
              </div>
              <div style={{ transform: `scale(${pop(f, k.prox - 2)})` }}>
                <Label color={C.text} size={FS.chip}>
                  próximo capítulo →
                </Label>
              </div>
            </div>
          </Layer>
        ) : null}
      </Cam>
    </SceneShell>
  );
};

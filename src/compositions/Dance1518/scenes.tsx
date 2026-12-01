import React from "react";
import { Dust, Fog, LightRays } from "../../components/documentary/Atmosphere";
import { Figure } from "../../components/documentary/Figure";
import { Layer } from "../../components/documentary/Layers";
import {
  ChapterLabel,
  HypothesisCard,
  TitleCard,
} from "../../components/documentary/Overlays";
import { ease, lerp, makeCam, project, poly, rnd } from "../../components/documentary/projection";
import {
  Chamber,
  Handwriting,
  HungerTable,
  ParchmentBase,
  RyeField,
  Skyline,
  StudyDesk,
} from "../../components/documentary/Sets";
import { ContactShadow, Lantern, type Mood, Placed, Street } from "../../components/documentary/Street";
import { DOC_THEME } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { Cue, crowd, type CrowdMember, Frame, span } from "./kit";
import type { SceneProps } from "./types";

const C = DOC_THEME.colors;
const W = VIDEO.width;
const H = VIDEO.height;

type Cam = ReturnType<typeof makeCam>;

/** Desenha membros de multidão com sombra de contato. */
const People: React.FC<{
  cam: Cam;
  list: CrowdMember[];
  t: number;
  action?: "dance" | "frantic" | "exhausted";
  visible?: (m: CrowdMember) => number;
  rimOpacity?: number;
  rim?: string;
  mixExhausted?: number;
}> = ({ cam, list, t, action = "dance", visible, rimOpacity = 0.5, rim, mixExhausted = 0 }) => (
  <g>
    {list.map((m, i) => {
      const v = visible ? visible(m) : 1;
      if (v <= 0.01) return null;
      const act = mixExhausted > 0 && rnd(`ex${i}`) < mixExhausted ? "exhausted" : action;
      return (
        <g key={i} opacity={v}>
          <ContactShadow cam={cam} X={m.X} Z={m.Z} />
          <Placed cam={cam} X={m.X} Z={m.Z} scale={rnd(`sc${i}`, 0.92, 1.06)}>
            <Figure kind={m.kind} action={act} t={t} phase={m.phase} energy={m.energy * (0.4 + 0.6 * v)} facing={m.facing} rimOpacity={rimOpacity} rim={rim} />
          </Placed>
        </g>
      );
    })}
  </g>
);

const night: Mood = { light: 0.08, fog: 0.75, windows: 0.45 };
const overcast: Mood = { light: 0.72, fog: 0.55, windows: 0.1 };

// 1 ─ Gancho: rua noturna, uma figura dança sozinha; título 1518.
export const SHook: React.FC<SceneProps> = ({ t }) => {
  const cam = makeCam({ z: lerp(-5, -3, ease(t / 3.6)), y: 1.5, x: 0.2 });
  return (
    <>
      <Frame>
        <Street cam={cam} m={night} t={t} id="hook" seed="a">
          <ContactShadow cam={cam} X={0} Z={14} />
          <Placed cam={cam} X={0} Z={14}>
            <Figure kind="woman" action="dance" t={t} energy={0.9} rimOpacity={0.7} />
          </Placed>
        </Street>
        <Fog t={t} id="hookf" horizonY={cam.horizonY} density={0.9} />
        <Dust t={t} id="hookd" opacity={0.35} />
      </Frame>
      <Cue at={-0.4}>
        <TitleCard kicker="A EPIDEMIA DE" title="DANÇA" year="1518" delay={4} />
      </Cue>
    </>
  );
};

// 2 ─ "Imagine uma cidade..." câmera baixa avança até a dançarina.
export const SLone: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const push = span(t, 4.6, d);
  const cam = makeCam({ x: lerp(-1.4, 0.3, k), y: 1.1, z: lerp(-1, 3.2, k) + push * 1.6 });
  const e = 0.85 + 0.45 * span(t, 4.4, 5.6);
  return (
    <Frame>
      <Street cam={cam} m={{ ...night, windows: 0.3 }} t={t} id="lone" seed="b">
        <ContactShadow cam={cam} X={0.3} Z={11} />
        <Placed cam={cam} X={0.3} Z={11}>
          <Figure kind="woman" action="dance" t={t} phase={2} energy={e} rimOpacity={0.75} />
        </Placed>
      </Street>
      <LightRays t={t} id="loner" x={820} y={260} angle={28} opacity={0.12} color={C.rimCold} />
      <Fog t={t} id="lonef" horizonY={cam.horizonY} density={0.75} />
      <Dust t={t} id="loned" opacity={0.4} />
    </Frame>
  );
};

// 3 ─ "Não era uma festa": close dos pés e da saia nas pedras molhadas.
export const SFeet: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(0.5, -0.3, k), y: 0.32, z: lerp(0, 0.4, k), focal: 1500, horizonY: 1180 });
  return (
    <Frame>
      <Street cam={cam} m={{ ...night, fog: 0.85 }} t={t} id="feet" seed="c">
        <Placed cam={cam} X={-1.6} Z={16}>
          <Figure kind="man" action="watch" t={t} rimOpacity={0.4} />
        </Placed>
        <ContactShadow cam={cam} X={0} Z={3.3} />
        <Placed cam={cam} X={0} Z={3.3}>
          <Figure kind="woman" action="dance" t={t} phase={4} energy={1.1} rimOpacity={0.8} />
        </Placed>
      </Street>
      <Fog t={t} id="feetf" horizonY={cam.horizonY} density={0.6} />
      <Dust t={t} id="feetd" opacity={0.3} />
    </Frame>
  );
};

// 4 ─ "Entrou para a história": crônica em pergaminho.
export const SChronicle: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = { x: lerp(-40, 30, k), y: lerp(60, -20, k), zoom: lerp(1.18, 1.04, k) };
  const write = span(t, 0, d - 0.6);
  const year = span(t, 2.3, 3.1);
  return (
    <Frame>
      <Layer cam={cam} depth={1}>
        <ParchmentBase id="chron" />
        <Handwriting id="chr1" x={150} y={560} width={760} lines={6} progress={write} />
        <g transform="translate(560,1330) scale(2.1)">
          <Figure kind="woman" action="dance" t={t * 0.25} phase={1} color={C.ink} rimOpacity={0} />
        </g>
        <Handwriting id="chr2" x={150} y={1420} width={760} lines={4} progress={write * 0.8} />
        <text x={160} y={470} fontFamily="'Liberation Serif', 'DejaVu Serif', serif" fontStyle="italic" fontWeight={700} fontSize={110} fill={C.ink} opacity={year}>
          Anno 1518
        </text>
      </Layer>
      <Dust t={t} id="chrd" opacity={0.3} count={40} />
    </Frame>
  );
};

// 5 ─ Estrasburgo, julho de 1518: panorama com a catedral.
export const SCity: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <>
      <Frame>
        <Skyline cam={{ x: lerp(-70, 70, k), y: lerp(30, -10, k), zoom: lerp(1.02, 1.14, k) }} t={t} id="city" />
        <LightRays t={t} id="cityr" x={150} y={700} angle={-60} opacity={0.1} />
        <Dust t={t} id="cityd" opacity={0.25} count={40} />
      </Frame>
      <Cue at={2.8}>
        <ChapterLabel text="Estrasburgo" sub="julho de 1518" />
      </Cue>
    </>
  );
};

// 6 ─ Frau Troffea começa a dançar sozinha (dia nublado).
export const STroffea: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(0.6, 0.1, k), y: 1.5, z: lerp(3, 4.6, k) });
  return (
    <Frame>
      <Street cam={cam} m={overcast} t={t} id="trof" seed="d" lanterns={0}>
        {[{ X: -2.6, Z: 30 }, { X: 2.2, Z: 26 }].map((p, i) => (
          <Placed key={i} cam={cam} X={p.X} Z={p.Z}>
            <Figure kind={i ? "woman" : "man"} action="watch" t={t} facing={i ? -1 : 1} rimOpacity={0.2} />
          </Placed>
        ))}
        <ContactShadow cam={cam} X={0.2} Z={9.5} />
        <Placed cam={cam} X={0.2} Z={9.5}>
          <Figure kind="woman" action="dance" t={t} phase={7} energy={0.95} rim={C.rimCold} rimOpacity={0.6} />
        </Placed>
      </Street>
      <LightRays t={t} id="trofr" x={300} y={-50} angle={-18} opacity={0.18} />
      <Fog t={t} id="troff" horizonY={cam.horizonY} density={0.5} color={C.fogWarm} />
      <Dust t={t} id="trofd" opacity={0.45} />
    </Frame>
  );
};

// 7 ─ "Ninguém entendeu": moradores observam com estranhamento.
export const SOnlookers: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(-0.9, 0.7, k), y: 1.55, z: lerp(0, 0.6, k) });
  const watchers: Array<{ X: number; Z: number; kind: "man" | "woman"; action: "watch" | "handMouth" | "stand"; facing: 1 | -1 }> = [
    { X: -2.7, Z: 7, kind: "woman", action: "handMouth", facing: 1 },
    { X: 2.8, Z: 8.5, kind: "man", action: "stand", facing: -1 },
    { X: -1.25, Z: 2.9, kind: "man", action: "watch", facing: 1 },
    { X: 1.05, Z: 2.5, kind: "woman", action: "watch", facing: -1 },
  ];
  return (
    <Frame>
      <Street cam={cam} m={{ ...overcast, light: 0.62 }} t={t} id="onl" seed="e" lanterns={0}>
        <ContactShadow cam={cam} X={0.1} Z={9} />
        <Placed cam={cam} X={0.1} Z={9}>
          <Figure kind="woman" action="dance" t={t + 3} phase={7} energy={1} rim={C.rimCold} rimOpacity={0.6} />
        </Placed>
        {watchers.map((w, i) => (
          <Placed key={i} cam={cam} X={w.X} Z={w.Z}>
            <Figure kind={w.kind} action={w.action} t={t} phase={i * 1.3} facing={w.facing} rimOpacity={0.35} />
          </Placed>
        ))}
      </Street>
      <Fog t={t} id="onlf" horizonY={cam.horizonY} density={0.5} color={C.fogWarm} />
      <Dust t={t} id="onld" opacity={0.4} />
    </Frame>
  );
};

// 8 ─ "Nos dias seguintes": dias passam e outros começam a dançar.
const spreadCrowd = crowd("spread", 12, 7, 22, 2.6);
export const SSpread: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(0.4, -0.3, k), y: 2.3, z: lerp(-1, 2.5, k), horizonY: 930 });
  // ciclo de dias: luz oscila entre dia nublado e anoitecer
  const cyc = 0.5 + 0.5 * Math.cos((t / d) * Math.PI * 3);
  const m: Mood = { light: lerp(0.18, 0.72, cyc), dusk: (1 - cyc) * 0.7, fog: 0.6, windows: (1 - cyc) * 0.5 };
  const thresholds = [0, 2.4, 2.4, 3.3, 3.3, 4.3, 4.3, 4.3, 5.4, 5.4, 5.6, 5.8];
  const order = [...spreadCrowd].sort((a, b) => a.order - b.order);
  const visible = (mb: CrowdMember) => {
    const idx = order.indexOf(mb);
    return span(t, thresholds[idx], thresholds[idx] + 0.6);
  };
  return (
    <Frame>
      <Street cam={cam} m={m} t={t} id="spr" seed="f" lanterns={1 - cyc}>
        <People cam={cam} list={spreadCrowd} t={t} visible={visible} rimOpacity={0.55} />
      </Street>
      <Fog t={t} id="sprf" horizonY={cam.horizonY} density={0.6} color={C.fogWarm} />
      <Dust t={t} id="sprd" opacity={0.35} />
    </Frame>
  );
};

// 9 ─ "Saiu completamente do controle": câmera na mão, dança frenética.
const chaosCrowd = crowd("chaos", 26, 2.6, 16, 3);
export const SChaos: React.FC<SceneProps> = ({ t }) => {
  const shake = (a: number, f: number) => Math.sin(t * f) * a + Math.sin(t * f * 2.3 + 1) * a * 0.4;
  const hit = span(t, 2.0, 2.4);
  const cam = makeCam({ x: shake(0.18, 5), y: 1.5 + shake(0.08, 7), z: lerp(-0.5, 1, t / 3) + hit * 0.6 });
  return (
    <Frame rotate={-3 + shake(1.2, 3)} zoom={1.08}>
      <Street cam={cam} m={{ light: 0.05, fog: 0.6, windows: 0.6 }} t={t} id="chaos" seed="g" lanterns={1.4}>
        <People cam={cam} list={chaosCrowd} t={t} action="frantic" rimOpacity={0.75} />
      </Street>
      <Fog t={t} id="chaosf" horizonY={cam.horizonY} density={0.55} color={C.fogWarm} />
      <Dust t={t} id="chaosd" opacity={0.6} count={110} />
    </Frame>
  );
};

// 10 ─ "Dezenas e possivelmente centenas": grua revela a multidão.
const bigCrowd = crowd("big", 120, 5, 48, 3.1);
export const SCrowd: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: 0, y: lerp(1.8, 8.5, k), z: lerp(-1, -4, k), horizonY: lerp(960, 620, k) });
  // "dezenas" (~1,8 s) → "centenas" (~4 s): a multidão cresce
  const shown = (mb: CrowdMember) => {
    const th = mb.order < 0.3 ? 0 : mb.order < 0.6 ? 1.6 : 3.8;
    return span(t, th, th + 0.9);
  };
  return (
    <Frame>
      <Street cam={cam} m={{ light: 0.5, fog: 0.65, windows: 0.2 }} t={t} id="crowd" seed="h" lanterns={0.4}>
        <People cam={cam} list={bigCrowd} t={t} visible={shown} rimOpacity={0.45} />
      </Street>
      <LightRays t={t} id="crowdr" x={200} y={-80} angle={-15} opacity={0.14} />
      <Fog t={t} id="crowdf" horizonY={cam.horizonY} density={0.55} color={C.fogWarm} />
      <Dust t={t} id="crowdd" opacity={0.4} />
    </Frame>
  );
};

// 11 ─ "Por horas... incapazes de descansar": exaustão ao entardecer.
const tiredCrowd = crowd("tired", 16, 4, 20, 2.8);
export const SExhaust: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const late = span(t, 2.5, d);
  const cam = makeCam({ x: lerp(1.6, -1.2, k), y: 1.25, z: lerp(0.5, 2.8, ease(span(t, 4.5, d))) });
  const m: Mood = { light: lerp(0.45, 0.12, late), dusk: lerp(0.9, 0.4, late), fog: 0.6, windows: late * 0.5 };
  return (
    <Frame>
      <Street cam={cam} m={m} t={t} id="tired" seed="i" lanterns={late}>
        <People cam={cam} list={tiredCrowd} t={t} action="dance" mixExhausted={0.75} rimOpacity={0.6} rim={C.rim} />
      </Street>
      <LightRays t={t} id="tiredr" x={-60} y={600} angle={-55} length={2400} opacity={0.16 * (1 - late)} color={C.lantern} />
      <Fog t={t} id="tiredf" horizonY={cam.horizonY} density={0.6} color={C.fogWarm} />
      <Dust t={t} id="tiredd" opacity={0.5} />
    </Frame>
  );
};

// 12 ─ Autoridades e médicos buscam uma explicação.
export const SCouncil: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const shake = t > 5.4;
  return (
    <>
      <Frame>
        <Chamber
          cam={{ x: lerp(40, -40, k), y: lerp(40, 0, k), zoom: lerp(1, 1.16, k) }}
          t={t}
          id="council"
          people={[
            { x: 250, y: 1560, s: 2.7, action: shake ? "headshake" : "stand", facing: 1 },
            { x: 560, y: 1530, s: 2.9, action: shake ? "headshake" : "handMouth", facing: -1, phase: 2 },
            { x: 840, y: 1565, s: 2.6, action: shake ? "headshake" : "watch", facing: -1, phase: 4 },
          ]}
        />
        <Dust t={t} id="councild" opacity={0.4} count={50} />
      </Frame>
      <Cue at={0.3}>
        <ChapterLabel text="As autoridades" sub="médicos e conselho da cidade" outAt={d - 0.6} />
      </Cue>
    </>
  );
};

// 13 ─ "Decisão ainda mais estranha": documento e selo de cera.
export const SDecree: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const stampAt = 3.5;
  const drop = span(t, stampAt - 0.5, stampAt);
  const after = t > stampAt;
  const sealScale = after ? 1 + 0.04 * Math.exp(-(t - stampAt) * 8) : lerp(1.9, 1, drop * drop);
  const shake = after ? Math.exp(-(t - stampAt) * 10) * 10 * Math.sin(t * 60) : 0;
  return (
    <Frame>
      <Layer cam={{ x: lerp(-30, 20, k) + shake, y: lerp(-40, 40, k), zoom: lerp(1.05, 1.22, k) }} depth={1}>
        <ParchmentBase id="decree" dark={0.05} />
        <Handwriting id="dec1" x={150} y={420} width={780} lines={11} lineGap={64} progress={span(t, 0, 3.2)} />
        <g transform={`translate(700,1330) scale(${sealScale})`} opacity={lerp(0.15, 1, drop)}>
          <circle r={130} fill={C.wax} />
          <circle r={104} fill="none" stroke={C.ink} strokeOpacity={0.5} strokeWidth={6} />
          <circle r={88} fill="none" stroke="#000" strokeOpacity={0.3} strokeWidth={3} />
          <path d="M-40,30 L0,-50 L40,30 Z M-24,20 L24,20" fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={8} />
          <ellipse cx={-40} cy={-50} rx={40} ry={20} fill="#fff" opacity={0.12} />
        </g>
        {!after ? <ellipse cx={720} cy={1360} rx={150 * (2 - drop)} ry={60 * (2 - drop)} fill="#000" opacity={0.3 * drop} /> : null}
      </Layer>
    </Frame>
  );
};

// 14 ─ "Em vez de proibir... precisavam continuar dançando".
const allowedCrowd = crowd("allowed", 9, 8, 20, 2.6);
export const SAllowed: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(-1.5, 0.9, k), y: 1.6, z: lerp(-0.5, 1.4, k) });
  return (
    <Frame>
      <Street cam={cam} m={{ light: 0.3, dusk: 0.7, fog: 0.6, windows: 0.4 }} t={t} id="allow" seed="j" lanterns={0.8}>
        <People cam={cam} list={allowedCrowd} t={t} rimOpacity={0.55} />
        {[{ X: -2.2, Z: 3.6, a: "stand" as const }, { X: -1.3, Z: 4.4, a: "watch" as const }].map((p, i) => (
          <Placed key={i} cam={cam} X={p.X} Z={p.Z}>
            <Figure kind="robe" action={p.a} t={t} phase={i * 2} facing={1} rimOpacity={0.5} />
          </Placed>
        ))}
      </Street>
      <Fog t={t} id="allowf" horizonY={cam.horizonY} density={0.6} color={C.fogWarm} />
      <Dust t={t} id="allowd" opacity={0.4} />
    </Frame>
  );
};

/** Palco de madeira e cercado preparados para os dançarinos. */
const Stage: React.FC<{ cam: Cam; t: number; fence: number; torches: number; id: string }> = ({ cam, t, fence, torches, id }) => {
  const z0 = 15;
  const z1 = 18;
  const top = 1.0;
  const wood = C.wood;
  const posts: number[] = [];
  for (let z = 5; z <= 15; z += 1.25) posts.push(z);
  const torchPos = [
    { X: -2.7, Z: 6 },
    { X: 2.7, Z: 6 },
    { X: -2.7, Z: 14 },
    { X: 2.7, Z: 14 },
  ];
  return (
    <g>
      {/* plataforma */}
      <polygon points={poly(cam, [[-2.4, top, z0], [2.4, top, z0], [2.4, top, z1], [-2.4, top, z1]])} fill={C.woodDark} />
      <polygon points={poly(cam, [[-2.4, 0, z0], [2.4, 0, z0], [2.4, top, z0], [-2.4, top, z0]])} fill={wood} />
      <g stroke="#000" strokeOpacity={0.5} strokeWidth={2}>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} {...(() => { const a = project(cam, -2.4, top * f, z0); const b = project(cam, 2.4, top * f, z0); return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }; })()} />
        ))}
      </g>
      {/* cercado */}
      <g opacity={fence}>
        {[-2.6, 2.6].map((X) => (
          <g key={X}>
            <polygon points={poly(cam, [[X, 0.95, 5], [X, 1.05, 5], [X, 1.05, 15], [X, 0.95, 15]])} fill={C.woodDark} />
            {posts.map((z) => (
              <polygon key={z} points={poly(cam, [[X, 0, z - 0.06], [X, 1.15, z - 0.06], [X, 1.15, z + 0.06], [X, 0, z + 0.06]])} fill={C.woodDark} />
            ))}
          </g>
        ))}
      </g>
      {/* tochas */}
      {torchPos.map((p, i) => (
        <g key={i} opacity={torches}>
          <polygon points={poly(cam, [[p.X - 0.04, 0, p.Z], [p.X + 0.04, 0, p.Z], [p.X + 0.04, 2.1, p.Z], [p.X - 0.04, 2.1, p.Z]])} fill={C.timber} />
          <Lantern cam={cam} X={p.X} Y={2.25} Z={p.Z} t={t} id={`${id}-t${i}`} intensity={1.2 * torches} />
        </g>
      ))}
      {/* músicos sobre o palco */}
      {[
        { X: -1.3, a: "drum" as const, k: "man" as const },
        { X: 0.1, a: "fife" as const, k: "man" as const },
        { X: 1.4, a: "fiddle" as const, k: "man" as const },
      ].map((mu, i) => (
        <Placed key={i} cam={cam} X={mu.X} Y={top} Z={16.2}>
          <Figure kind={mu.k} action={mu.a} t={t} phase={i} facing={i === 2 ? -1 : 1} rimOpacity={0.6} />
        </Placed>
      ))}
    </g>
  );
};

// 15 ─ Músicos contratados e espaços preparados.
const stageCrowd = crowd("stage", 14, 6, 13.5, 2.3);
export const SMusicians: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(0.8, -0.2, k), y: lerp(4.2, 1.9, k), z: lerp(-3, 1.5, k), horizonY: lerp(820, 940, k) });
  const fence = span(t, 1.9, 3.0);
  return (
    <Frame>
      <Street cam={cam} m={{ light: 0.06, fog: 0.6, windows: 0.5 }} t={t} id="mus" seed="k" lanterns={0.5}>
        <Stage cam={cam} t={t} fence={fence} torches={1} id="mus" />
        <People cam={cam} list={stageCrowd} t={t} rimOpacity={0.7} />
      </Street>
      <Fog t={t} id="musf" horizonY={cam.horizonY} density={0.5} color={C.fogWarm} />
      <Dust t={t} id="musd" opacity={0.5} />
    </Frame>
  );
};

// 16 ─ "Isso não resolveu o problema": mesmo espaço, frio e esvaziado de esperança.
export const SFailure: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(-1.6, -1.2, k), y: 1.0, z: lerp(2.5, 3.6, k), focal: 1300 });
  return (
    <>
      <Frame>
        <Street cam={cam} m={{ light: 0.2, fog: 0.9, windows: 0.1 }} t={t} id="fail" seed="k" lanterns={0.2}>
          <Stage cam={cam} t={t} fence={1} torches={0.35} id="fail" />
          <People cam={cam} list={stageCrowd} t={t} mixExhausted={0.6} rimOpacity={0.35} rim={C.rimCold} />
        </Street>
        <Fog t={t} id="failf" horizonY={cam.horizonY} density={0.75} />
      </Frame>
      <div style={{ position: "absolute", inset: 0, background: "rgba(20, 32, 44, 0.35)", mixBlendMode: "multiply" }} />
    </>
  );
};

// 17 ─ "Até hoje, pesquisadores discutem": manuscritos e livros antigos.
export const SScholars: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <Frame>
      <StudyDesk cam={{ x: lerp(60, 20, k), y: lerp(-80, 120, k), zoom: lerp(1.0, 1.25, k) }} t={t} id="study" />
      <Dust t={t} id="studyd" opacity={0.45} count={60} />
    </Frame>
  );
};

// 18 ─ Hipótese 1: histeria coletiva (estresse, fome, dificuldades).
export const SHyp1: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <>
      <Frame>
        <HungerTable cam={{ x: lerp(-30, 30, k), y: lerp(-40, 80, k), zoom: lerp(1.02, 1.16, k) }} t={t} id="hunger" />
        <Dust t={t} id="hungerd" opacity={0.35} count={50} />
      </Frame>
      <Cue at={0.2}>
        <HypothesisCard
          index="Hipótese 1"
          title="Histeria coletiva"
          tags={[
            { text: "estresse extremo", at: 4.8 },
            { text: "fome", at: 6.2 },
            { text: "dificuldades", at: 7.1 },
          ]}
        />
      </Cue>
    </>
  );
};

// 19 ─ Hipótese 2: fungo que podia contaminar o centeio (com limitações).
export const SHyp2: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <>
      <Frame>
        <RyeField cam={{ x: lerp(-40, 60, k), y: lerp(60, -60, k), zoom: lerp(1.0, 1.2, k) }} t={t} id="rye" ergot={span(t, 2.4, 4.6)} />
        <Dust t={t} id="ryed" opacity={0.4} count={60} />
      </Frame>
      <Cue at={0.2}>
        <HypothesisCard
          index="Hipótese 2"
          title="Fungo no centeio"
          tags={[{ text: "intoxicação", at: 1.3 }]}
          caveat={{ text: "Explicação com limitações", at: 5.2 }}
        />
      </Cue>
    </>
  );
};

/** Rua vazia, sem pessoas. `ghost` desenha uma silhueta distante que se dissolve. */
const EmptyStreet: React.FC<{ t: number; cam: Cam; id: string; seed: string; fog: number; ghost?: number }> = ({ t, cam, id, seed, fog, ghost = 0 }) => (
  <Frame>
    <Street cam={cam} m={{ light: 0.04, fog: 0.85, windows: 0.12 }} t={t} id={id} seed={seed} lanterns={1}>
      {ghost > 0.01 ? (
        <g opacity={ghost}>
          <Placed cam={cam} X={0} Z={30}>
            <Figure kind="woman" action="dance" t={t} energy={0.6} rimOpacity={0.4} rim={C.rimCold} />
          </Placed>
        </g>
      ) : null}
    </Street>
    <Fog t={t} id={`${id}f`} horizonY={cam.horizonY} density={fog} />
    <Fog t={t + 40} id={`${id}f2`} horizonY={cam.horizonY + 250} density={fog * 0.7} />
    <Dust t={t} id={`${id}d`} opacity={0.3} />
  </Frame>
);

// 20 ─ "Ninguém sabe com absoluta certeza": a névoa toma a rua vazia.
export const SUnknown: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(0.4, -0.2, k), y: 1.7, z: lerp(4, 0.5, k) });
  return <EmptyStreet t={t} cam={cam} id="unk" seed="m" fog={lerp(0.7, 1.3, k)} />;
};

// 21 ─ Recapitulação: título sobre Estrasburgo à noite.
export const SRecapTitle: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <>
      <Frame>
        <Skyline cam={{ x: lerp(50, -50, k), y: 0, zoom: lerp(1.15, 1.0, k) }} t={t} id="recap" night />
        <Dust t={t} id="recapd" opacity={0.25} count={40} />
      </Frame>
      <Cue at={1.9}>
        <TitleCard kicker="A EPIDEMIA DE" title="DANÇA" year="1518" delay={41} />
      </Cue>
    </>
  );
};

// 22 ─ "Uma cidade": aproximação da catedral.
export const SRecapCity: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  return (
    <Frame>
      <Skyline cam={{ x: lerp(80, 120, k), y: lerp(-180, -240, k), zoom: lerp(1.45, 1.6, k) }} t={t} id="rcity" night />
    </Frame>
  );
};

// 23 ─ "Centenas de pessoas": multidão vista do alto, à luz de tochas.
const nightCrowd = crowd("night", 110, 3, 40, 3.1);
export const SRecapCrowd: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(-0.5, 0.5, k), y: 6.5, z: lerp(-3, -2, k), horizonY: 700 });
  return (
    <Frame>
      <Street cam={cam} m={{ light: 0.04, fog: 0.7, windows: 0.6 }} t={t} id="ncrowd" seed="n" lanterns={1.3}>
        <People cam={cam} list={nightCrowd} t={t} rimOpacity={0.7} />
      </Street>
      <Fog t={t} id="ncrowdf" horizonY={cam.horizonY} density={0.5} color={C.fogWarm} />
    </Frame>
  );
};

// 24 ─ "Um mistério que atravessou cinco séculos": rua vazia, eco da dançarina.
export const SMystery: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: 0, y: 1.3, z: lerp(-2, 1.5, k) });
  const ghost = 0.55 * span(t, 0.2, 1.2) * (1 - span(t, 2.2, d));
  return <EmptyStreet t={t} cam={cam} id="mys" seed="a" fog={1} ghost={ghost} />;
};

// 25 ─ Pergunta final: a rua vazia permanece; fade para o preto.
export const SQuestion: React.FC<SceneProps> = ({ t, d }) => {
  const k = ease(t / d);
  const cam = makeCam({ x: lerp(-0.8, 0.8, k), y: 1.9, z: lerp(1.5, 3.5, k), horizonY: 1000 });
  const out = span(t, d - 1.4, d);
  return (
    <>
      <EmptyStreet t={t} cam={cam} id="q" seed="b" fog={1.1} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: out }} />
    </>
  );
};

export const SCENE_SIZE = { W, H };

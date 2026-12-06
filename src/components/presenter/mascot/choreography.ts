/**
 * Coreografia do mascote: transforma cues (pose, expressão, olhar, deslocamento)
 * e o envelope da narração no estado do rig em cada frame.
 *
 * Camadas, da base para o topo:
 * 1. Pose e expressão dos cues, misturadas com mola (overshoot natural).
 * 2. Movimento próprio de cada pose (aceno, pisada, balançar a cabeça…).
 * 3. Camadas contínuas: respiração, transferência de peso, micro-balanço,
 *    piscadas e micro-olhares — o mascote nunca fica parado.
 * 4. Fala: lip-sync pelo volume, gestos de mão e acenos de cabeça nos acentos.
 * 5. Mira: o braço aponta para o alvo do olhar (IK de direção).
 * 6. Movimento secundário: borla (pêndulo) e capelo respondem ao corpo.
 *
 * Tudo é função pura do frame (renderização paralela do Remotion).
 */
import { random, spring } from "remotion";
import { BRAND } from "../../../config/brand";
import { THEME } from "../../../config/theme";
import type {
  MascotCue,
  MascotFace,
  MascotLook,
  MascotMove,
  MascotPose,
  MascotSymbol,
  NarrationEnvelope,
} from "../../../types/script";
import {
  FACES,
  POSES,
  REACTIONS,
  mixFace,
  mixPose,
  poseDynamics,
  type ArmPose,
  type FaceState,
  type PoseDelta,
  type RigPose,
} from "./library";
import { clamp, lerp, pulse, smoothstep, wobble, type Vec2 } from "./rigMath";

export type Placement = {
  centerX: number;
  groundY: number;
  /** px por unidade do rig. */
  scale: number;
  moveOffset: number;
  targets: Record<Exclude<MascotLook, "viewer">, Vec2>;
};

type Key<T> = { frame: number; value: T };

type Accent = {
  frame: number;
  strength: number;
  arm: -1 | 1;
  amp: number;
  kind: number;
};

export type Choreography = {
  fps: number;
  poses: Key<MascotPose>[];
  poseStarts: RigPose[];
  faces: Key<MascotFace>[];
  faceStarts: FaceState[];
  looks: Key<MascotLook>[];
  moves: Key<MascotMove>[];
  moveStarts: number[];
  symbols: Key<MascotSymbol>[];
  blinks: number[];
  speech?: { level: number[]; bright: number[] };
  accents: Accent[];
};

export type ArmState = ArmPose & { handScale: number };

export type RigState = {
  /** Centro (no chão) do mascote, em px. */
  x: number;
  groundY: number;
  scale: number;
  pose: RigPose;
  armL: ArmState;
  armR: ArmState;
  face: FaceState;
  /** Forma dos olhos: 0 = normais, 1 = ><. */
  chevron: number;
  /** Abertura final da boca (expressão + fala), 0..1+. */
  mouth: number;
  gaze: Vec2;
  /** Ângulo da borla em relação à vertical da tela, em graus. */
  tassel: number;
  capTilt: number;
  capLift: number;
  symbol?: { kind: MascotSymbol; t: number };
};

const M = THEME.motion.mascot;
const SETTLE_FRAMES = 75;

const springAt = (
  frames: number,
  fps: number,
  config: { damping: number; mass: number; stiffness: number },
) => {
  if (frames <= 0) return 0;
  if (frames > SETTLE_FRAMES) return 1;
  return spring({ frame: frames, fps, config });
};

/** Último índice com frame <= f (busca binária). */
const indexAt = <T>(keys: Key<T>[], f: number) => {
  let lo = 0;
  let hi = keys.length - 1;
  let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (keys[mid].frame <= f) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
};

/** Quanto cada pose deixa as mãos "falarem" com a narração. */
const TALK_WEIGHT: Partial<Record<MascotPose, number>> = {
  talk: 1,
  idle: 0.55,
  nod: 0.8,
  present: 0.45,
  point: 0.25,
  count: 0.2,
  "finger-up": 0.2,
  "calm-down": 0.15,
  shrug: 0.2,
};

const moveX = (m: MascotMove, offset: number) =>
  m === "left" ? -offset : m === "right" ? offset : 0;

/** Monta as trilhas a partir dos cues (tempos em segundos). */
export const buildChoreography = (
  cues: MascotCue[],
  fps: number,
  moveOffset: number,
  envelope?: NarrationEnvelope,
): Choreography => {
  const sorted = [...cues].sort((a, b) => a.at - b.at);
  const poses: Key<MascotPose>[] = [{ frame: 0, value: "talk" }];
  const faces: Key<MascotFace>[] = [{ frame: 0, value: "neutral" }];
  const looks: Key<MascotLook>[] = [{ frame: 0, value: "viewer" }];
  const moves: Key<MascotMove>[] = [{ frame: 0, value: "center" }];
  const symbols: Key<MascotSymbol>[] = [];
  const put = <T>(track: Key<T>[], frame: number, value: T) => {
    if (track.length && track[track.length - 1].frame === frame) {
      track[track.length - 1] = { frame, value };
    } else track.push({ frame, value });
  };
  for (const cue of sorted) {
    const frame = Math.max(0, Math.round(cue.at * fps));
    const legacy = cue.reaction ? REACTIONS[cue.reaction] : undefined;
    const pose = cue.pose ?? legacy?.pose;
    const faceName = cue.face ?? legacy?.face;
    const look = cue.look ?? legacy?.look;
    const symbol = cue.symbol ?? legacy?.symbol;
    if (pose) put(poses, frame, pose);
    if (faceName) put(faces, frame, faceName);
    if (look) put(looks, frame, look);
    if (cue.move) put(moves, frame, cue.move);
    if (symbol) put(symbols, frame, symbol);
  }

  // Pose/expressão "de partida" de cada cue (onde a mistura anterior parou).
  const poseStarts: RigPose[] = [POSES[poses[0].value]];
  for (let i = 1; i < poses.length; i++) {
    const p = springAt(poses[i].frame - poses[i - 1].frame, fps, M.poseSpring);
    poseStarts.push(mixPose(poseStarts[i - 1], POSES[poses[i - 1].value], p));
  }
  const faceStarts: FaceState[] = [FACES[faces[0].value]];
  for (let i = 1; i < faces.length; i++) {
    const p = springAt(faces[i].frame - faces[i - 1].frame, fps, M.faceSpring);
    faceStarts.push(mixFace(faceStarts[i - 1], FACES[faces[i - 1].value], p));
  }
  const walk = Math.round(M.walkSeconds * fps);
  const moveStarts: number[] = [0];
  for (let i = 1; i < moves.length; i++) {
    const t = smoothstep((moves[i].frame - moves[i - 1].frame) / walk);
    moveStarts.push(
      lerp(moveStarts[i - 1], moveX(moves[i - 1].value, moveOffset), t),
    );
  }

  // Piscada extra logo após cada troca de expressão (natural e esconde a troca).
  const blinks = faces
    .slice(1)
    .filter((f, i) => f.value !== faces[i].value)
    .map((f) => f.frame + 1);

  // Acentos da fala: picos de volume espaçados (sílabas tônicas).
  const accents: Accent[] = [];
  let speech: Choreography["speech"];
  if (envelope) {
    const level = envelope.level.map((v) => v / 100);
    const bright = envelope.bright.map((v) => v / 100);
    speech = { level, bright };
    const sm = level.map(
      (_, i) => ((level[i - 1] ?? 0) + 2 * level[i] + (level[i + 1] ?? 0)) / 4,
    );
    let last = -100;
    let lastArm: -1 | 1 = 1;
    let streak = 0;
    for (let f = 3; f < sm.length - 3; f++) {
      const v = sm[f];
      if (v < 0.52 || f - last < 8) continue;
      let peak = true;
      for (let k = 1; k <= 3; k++) {
        if (sm[f - k] > v || sm[f + k] > v) peak = false;
      }
      if (!peak) continue;
      const n = accents.length;
      let arm: -1 | 1 = random(`acc-arm-${n}`) < 0.5 ? -1 : 1;
      if (arm === lastArm && ++streak >= 2) {
        arm = arm === 1 ? -1 : 1;
        streak = 0;
      } else if (arm !== lastArm) streak = 0;
      lastArm = arm;
      accents.push({
        frame: f - 2,
        strength: v,
        arm,
        amp: 9 + 13 * random(`acc-amp-${n}`),
        kind: random(`acc-kind-${n}`),
      });
      last = f;
    }
  }

  return {
    fps,
    poses,
    poseStarts,
    faces,
    faceStarts,
    looks,
    moves,
    moveStarts,
    symbols,
    blinks,
    speech,
    accents,
  };
};

const addArm = (a: ArmPose, ds = 0, de = 0, dw = 0): ArmPose => ({
  ...a,
  s: a.s + ds,
  e: a.e + de,
  w: a.w + dw,
});

/** Envelope suavizado da fala no frame (0..1). */
const speechAt = (c: Choreography, f: number) => {
  if (!c.speech) return { level: 0, bright: 0 };
  const l = c.speech.level;
  const at = (i: number) => l[Math.min(l.length - 1, Math.max(0, i))] ?? 0;
  // Ataque rápido, soltura de ~2 frames: a boca fecha entre sílabas.
  const level = Math.max(at(f), 0.6 * at(f - 1), 0.3 * at(f - 2));
  const bright = c.speech.bright[Math.min(c.speech.bright.length - 1, f)] ?? 0;
  return { level, bright };
};

const accentPulse = (a: Accent, f: number) => pulse(f - a.frame, 4, 11);

/** Acentos ativos perto do frame. */
const accentsAt = (c: Choreography, f: number) => {
  const out: Accent[] = [];
  // busca linear limitada pelo fim da janela (lista ordenada)
  let lo = 0;
  let hi = c.accents.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (c.accents[mid].frame < f - 16) lo = mid + 1;
    else hi = mid - 1;
  }
  for (let i = lo; i < c.accents.length && c.accents[i].frame <= f; i++) {
    out.push(c.accents[i]);
  }
  return out;
};

type Body = {
  pose: RigPose;
  delta: PoseDelta;
  x: number;
  walking: number;
  walkPhase: number;
  poseIndex: number;
  poseProgress: number;
};

/** Corpo (sem rosto): usado também no histórico da borla/capelo. */
const bodyAt = (c: Choreography, f: number, place: Placement): Body => {
  const { fps } = c;
  const t = f / fps;
  const i = indexAt(c.poses, f);
  const key = c.poses[i];
  const progress = springAt(f - key.frame, fps, M.poseSpring);
  const pose = mixPose(c.poseStarts[i], POSES[key.value], progress);

  // Movimento próprio da pose atual (entra suave) + resto da anterior.
  const local = (f - key.frame) / fps;
  const cur = poseDynamics(key.value, local);
  const rampIn = clamp((f - key.frame) / 4);
  const prev =
    i > 0
      ? poseDynamics(c.poses[i - 1].value, (f - c.poses[i - 1].frame) / fps)
      : {};
  const fadeOut = 1 - clamp(progress);
  const delta: PoseDelta = {};
  const keys = new Set([...Object.keys(cur), ...Object.keys(prev)]) as Set<
    keyof PoseDelta
  >;
  for (const k of keys) {
    delta[k] = (cur[k] ?? 0) * rampIn + (prev[k] ?? 0) * fadeOut;
  }

  // Deslocamento lateral (anda até o ponto).
  const mi = indexAt(c.moves, f);
  const walkFrames = Math.round(M.walkSeconds * fps);
  const mp = (f - c.moves[mi].frame) / walkFrames;
  const target = moveX(c.moves[mi].value, place.moveOffset);
  const x0 = c.moveStarts[mi];
  const x = place.centerX + lerp(x0, target, smoothstep(mp));
  const walking = mp > 0 && mp < 1 && Math.abs(target - x0) > 1 ? 1 : 0;
  const traveled = Math.abs(lerp(x0, target, smoothstep(mp)) - x0);
  const walkPhase = (traveled / 62) * Math.PI;

  // Camadas contínuas (respiração, peso, balanço).
  const breath = Math.sin((t / M.breathSeconds) * Math.PI * 2);
  pose.crouch += -0.012 * breath;
  pose.lift += 0.5 * breath;
  pose.roll += 1.5 * wobble(t * 1.05, 1);
  pose.yaw += 2.4 * wobble(t * 0.62, 2);
  pose.lean += 1.8 * wobble(t * 0.8, 3);
  pose.pitch += 1.2 * wobble(t * 0.9, 9);
  const weight = wobble(t * 0.55, 4);
  pose.legL += Math.max(0, 1.2 * weight);
  pose.legR += Math.max(0, -1.2 * weight);

  // Caminhada.
  if (walking) {
    pose.legL += 8 * Math.max(0, Math.sin(walkPhase));
    pose.legR += 8 * Math.max(0, -Math.sin(walkPhase));
    pose.lift += 3 * Math.abs(Math.sin(walkPhase));
    pose.roll += 4 * Math.sin(walkPhase);
  }

  // Fala: acenos de cabeça nos acentos.
  for (const a of accentsAt(c, f)) {
    const p = accentPulse(a, f);
    pose.pitch += 3.8 * a.strength * p;
    pose.yaw += 2.2 * a.arm * p;
  }

  pose.yaw += delta.yaw ?? 0;
  pose.pitch += delta.pitch ?? 0;
  pose.roll += delta.roll ?? 0;
  pose.lift += delta.lift ?? 0;
  pose.crouch += delta.crouch ?? 0;
  pose.legL += delta.legL ?? 0;
  pose.legR += delta.legR ?? 0;

  return {
    pose,
    delta,
    x,
    walking,
    walkPhase,
    poseIndex: i,
    poseProgress: progress,
  };
};

/** Alvo do olhar em px (ou undefined para o público). */
const lookTarget = (look: MascotLook, place: Placement) =>
  look === "viewer" ? undefined : place.targets[look];

/** Giro de cabeça/olhos para um alvo, visto da cabeça do mascote. */
const lookOffsets = (
  look: MascotLook,
  head: Vec2,
  place: Placement,
): { yaw: number; pitch: number; gaze: Vec2 } => {
  const T = lookTarget(look, place);
  if (!T) return { yaw: 0, pitch: 0, gaze: { x: 0, y: 0 } };
  const dx = T.x - head.x;
  const dy = T.y - head.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  return {
    yaw: clamp(dx / 14, -12, 12),
    pitch: clamp(dy / 60, -6, 4),
    gaze: { x: (6 * dx) / len, y: (4.5 * dy) / len },
  };
};

const BLINK_PERIOD = 3.3;
const blinkAt = (c: Choreography, f: number) => {
  const { fps } = c;
  const k = Math.floor(f / fps / BLINK_PERIOD);
  let amount = 0;
  for (const kk of [k - 1, k, k + 1]) {
    const jitter =
      M.blinkEvery[0] +
      random(`blink-${kk}`) * (M.blinkEvery[1] - M.blinkEvery[0]);
    const center = Math.round((kk * BLINK_PERIOD + jitter * 0.4) * fps);
    amount = Math.max(amount, pulse(f - center, 2, M.blinkFrames - 2));
    // piscada dupla ocasional
    if (random(`blink2-${kk}`) > 0.75) {
      amount = Math.max(amount, pulse(f - center - 7, 2, M.blinkFrames - 2));
    }
  }
  for (const b of c.blinks) {
    if (Math.abs(f - b) < M.blinkFrames + 2)
      amount = Math.max(amount, pulse(f - b + 2, 2, M.blinkFrames - 2));
  }
  return amount;
};

const SACCADE = 1.25;
const saccadeAt = (c: Choreography, f: number): Vec2 => {
  const t = f / c.fps;
  const k = Math.floor(t / SACCADE);
  const at = (kk: number) => ({
    x: (random(`sx-${kk}`) - 0.5) * 4,
    y: (random(`sy-${kk}`) - 0.5) * 2.4,
  });
  const a = at(k - 1);
  const b = at(k);
  const p = smoothstep((t - k * SACCADE) / 0.1);
  return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) };
};

/** Simula um oscilador amortecido a partir do repouso, dirigido por `drive`. */
const oscillator = (
  frames: number,
  drive: (k: number) => number,
  omega: number,
  damping: number,
) => {
  let x = 0;
  let v = 0;
  for (let k = 0; k < frames; k++) {
    const a = -omega * omega * x - damping * v + drive(k);
    v += a;
    x += v;
  }
  return x;
};

const HISTORY = 34;

/** Estado completo do rig no frame `f`. */
export const evaluateRig = (
  c: Choreography,
  f: number,
  place: Placement,
): RigState => {
  const { fps } = c;
  const rig = BRAND.rig;
  const body = bodyAt(c, f, place);
  const pose = body.pose;
  const s = place.scale;
  const headY =
    place.groundY - (rig.leg.height + rig.body.height * 0.6 + pose.lift) * s;
  const head = { x: body.x, y: headY };

  // Olhar: mistura entre o alvo anterior e o atual.
  const li = indexAt(c.looks, f);
  const lookNow = lookOffsets(c.looks[li].value, head, place);
  const lookPrev =
    li > 0 ? lookOffsets(c.looks[li - 1].value, head, place) : lookNow;
  const lp = smoothstep((f - c.looks[li].frame) / 10);
  const look = {
    yaw: lerp(lookPrev.yaw, lookNow.yaw, lp),
    pitch: lerp(lookPrev.pitch, lookNow.pitch, lp),
    gaze: {
      x: lerp(lookPrev.gaze.x, lookNow.gaze.x, lp),
      y: lerp(lookPrev.gaze.y, lookNow.gaze.y, lp),
    },
  };
  pose.yaw += look.yaw;
  pose.pitch += look.pitch;

  // Braços: pose + movimento próprio + gestos da fala.
  const d = body.delta;
  let armL = addArm(
    pose.armL,
    (d.lS ?? 0) + 0,
    (d.lE ?? 0) + (d.sE ?? 0),
    d.lW ?? 0,
  );
  let armR = addArm(
    pose.armR,
    (d.rS ?? 0) + 0,
    (d.rE ?? 0) + (d.sE ?? 0),
    d.rW ?? 0,
  );
  const t = f / fps;
  armL = addArm(
    armL,
    2.5 * wobble(t * 1.3, 5),
    4 * wobble(t * 1.5, 7),
    5 * wobble(t * 1.1, 11),
  );
  armR = addArm(
    armR,
    2.5 * wobble(t * 1.2, 6),
    4 * wobble(t * 1.4, 8),
    5 * wobble(t * 1.2, 12),
  );

  const pi = body.poseIndex;
  const curPose = c.poses[pi].value;
  const prevPose = pi > 0 ? c.poses[pi - 1].value : curPose;
  const tw = lerp(
    TALK_WEIGHT[prevPose] ?? 0.12,
    TALK_WEIGHT[curPose] ?? 0.12,
    clamp(body.poseProgress),
  );
  const speech = speechAt(c, f);
  let browFlash = 0;
  for (const a of accentsAt(c, f)) {
    const p = accentPulse(a, f) * tw;
    if (a.strength > 0.72) browFlash = Math.max(browFlash, accentPulse(a, f));
    if (a.kind < 0.5) {
      if (a.arm === -1)
        armL = addArm(armL, a.amp * 0.3 * p, a.amp * p, a.amp * 0.5 * p);
      else armR = addArm(armR, a.amp * 0.3 * p, a.amp * p, a.amp * 0.5 * p);
    } else if (a.kind < 0.8) {
      armL = addArm(armL, a.amp * 0.55 * p, a.amp * 0.3 * p, 0);
      armR = addArm(armR, a.amp * 0.55 * p, a.amp * 0.3 * p, 0);
      armL.open = Math.max(armL.open, p);
      armR.open = Math.max(armR.open, p);
    } else if (a.arm === -1) {
      armL = addArm(armL, a.amp * 0.7 * p, -a.amp * 0.4 * p, -a.amp * 0.5 * p);
    } else {
      armR = addArm(armR, a.amp * 0.7 * p, -a.amp * 0.4 * p, -a.amp * 0.5 * p);
    }
  }

  // Mira: o braço do lado do alvo aponta para ele.
  const aimW = lerp(
    prevPose === "point" ? 1 : 0,
    curPose === "point" ? 1 : 0,
    clamp(body.poseProgress),
  );
  let handScaleL = 1;
  let handScaleR = 1;
  if (aimW > 0.001) {
    const lookKey = c.looks[li].value;
    const T = lookTarget(lookKey, place);
    const shoulderY =
      place.groundY - (rig.leg.height + rig.arm.shoulderY + pose.lift) * s;
    // Aponta com o braço do lado do alvo (em relação ao centro do corpo).
    const side: -1 | 1 = T && T.x < body.x ? -1 : 1;
    let aim: ArmPose;
    if (!T) {
      aim = { s: 55, e: 60, w: -10, open: 0, point: 1, fist: 0 };
      if (side === 1) handScaleR = lerp(1, 1.12, aimW);
      else handScaleL = lerp(1, 1.12, aimW);
    } else {
      const S = { x: body.x + side * (rig.body.width / 2) * s, y: shoulderY };
      const dx = T.x - S.x;
      const dy = T.y - S.y;
      // 0 = baixo, 90 = para fora, 180 = cima; acima e "para dentro" vira >180.
      let a = (Math.atan2(side * dx, dy) * 180) / Math.PI;
      if (a < -90) a += 360;
      // Ombro mira o alvo; cotovelo levemente dobrado (gesto contido).
      aim = {
        s: clamp(a - 6, 20, 160),
        e: 14,
        w: 4,
        open: 0,
        point: 1,
        fist: 0,
      };
    }
    // pequena "estocada" ao apontar
    const jab =
      7 * pulse(f - c.poses[pi].frame, 5, 10) * (curPose === "point" ? 1 : 0);
    aim = { ...aim, e: aim.e - jab };
    const mix = (p: ArmPose): ArmPose => ({
      s: lerp(p.s, aim.s, aimW),
      e: lerp(p.e, aim.e, aimW),
      w: lerp(p.w, aim.w, aimW),
      open: lerp(p.open, aim.open, aimW),
      point: lerp(p.point, aim.point, aimW),
      fist: lerp(p.fist, aim.fist, aimW),
    });
    if (side === 1) armR = mix(armR);
    else armL = mix(armL);
  }

  // Rosto.
  const fi = indexAt(c.faces, f);
  const fp = springAt(f - c.faces[fi].frame, fps, M.faceSpring);
  const face = mixFace(c.faceStarts[fi], FACES[c.faces[fi].value], fp);
  const blink = blinkAt(c, f);
  face.eyeOpenL *= 1 - 0.93 * blink;
  face.eyeOpenR *= 1 - 0.93 * blink;
  face.browRaiseL += 2.6 * browFlash * tw + 1.2 * browFlash;
  face.browRaiseR += 2.6 * browFlash * tw + 1.2 * browFlash;
  const sac = saccadeAt(c, f);
  const gaze = {
    x: clamp(look.gaze.x + face.gazeX + sac.x, -7, 7),
    y: clamp(look.gaze.y + face.gazeY + sac.y, -6, 5),
  };
  const talk = Math.pow(clamp((speech.level - 0.1) / 0.55), 0.85);
  const mouth = face.mouthOpen + talk * (1 - 0.45 * face.mouthOpen);
  face.mouthWidth *= 1 + 0.22 * (speech.bright - 0.35) * talk;
  face.mouthRound = clamp(face.mouthRound + (1 - speech.bright) * 0.35 * talk);

  // Movimento secundário: borla (pêndulo) e capelo.
  const topX = (k: number) => {
    const b = bodyAt(c, k, place);
    const h = rig.body.height + rig.leg.height;
    return (
      b.x + (b.pose.lean + Math.sin((b.pose.roll * Math.PI) / 180) * h) * s
    );
  };
  const xs: number[] = [];
  for (let k = f - HISTORY - 1; k <= f + 1; k++) {
    xs.push(topX(Math.max(0, k)));
  }
  const acc = (arr: number[], k: number) =>
    arr[k + 1] - 2 * arr[k] + arr[k - 1];
  const tasselRad = oscillator(
    HISTORY,
    (k) => (-acc(xs, k + 1) / 38) * 1.5,
    (Math.PI * 2 * 1.25) / fps,
    0.11,
  );
  // Símbolo acima da cabeça.
  let symbol: RigState["symbol"];
  if (c.symbols.length) {
    const si = indexAt(c.symbols, f);
    const sk = c.symbols[si];
    const st = (f - sk.frame) / fps;
    if (sk.frame <= f && st < M.symbolSeconds)
      symbol = { kind: sk.value, t: st };
  }

  return {
    x: body.x,
    groundY: place.groundY,
    scale: s,
    pose,
    armL: { ...armL, handScale: handScaleL },
    armR: { ...armR, handScale: handScaleR },
    face,
    chevron: face.chevron,
    mouth,
    gaze,
    // Borla: balanço secundário sutil, sem atravessar o corpo.
    tassel: clamp((tasselRad * 180) / Math.PI, -22, 22),
    // Capelo preso rigidamente à cabeça (sem deslocamento próprio).
    capTilt: 0,
    capLift: 0,
    symbol,
  };
};

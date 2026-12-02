import { HORROR } from "../../../config/horrorTheme";
import { BUILD_HUMAN, Human, type Face } from "../../../horror/characters/Human";
import {
  P096_STAND_HIDE,
  PH_HIDE,
  PH_HIDE_RADIO,
  PH_STAND,
  blendPose,
  fear,
  idle,
  offsetPose,
  run096,
  sob,
} from "../../../horror/characters/poses";
import { Scp096 } from "../../../horror/characters/Scp096";
import { ease, flicker, lerp, lerp3, noise1, ramp, smooth, track, type Vec3 } from "../../../horror/lib/anim";
import { AmbientCold, Dust } from "../../../horror/stage/atmosphere";
import { SecurityRoom } from "../../../horror/stage/sets";
import { cam, handheld, impactShake, useShot } from "../../../horror/shot";
import { headWorld, Moving096, Place, ShotFrame } from "../../../horror/ShotFrame";
import { B } from "../beats";
import { Debris } from "./act3";

const C = HORROR.colors;

const HIDE_AT: Vec3 = [0, 0, -1.72];
const DOOR_X = 0.6;
const scared: Face = { eyes: 1.35, look: [0, 0.1], brows: 1, mouth: 0.5 };

/** Luz ambiente mínima do escuro (para ler as formas). */
const DarkFill: React.FC<{ red?: number }> = ({ red = 0.6 }) => (
  <>
    <AmbientCold k={1.4} />
    <pointLight position={[DOOR_X, 0.3, 1.6]} color={C.emergency} intensity={14 * red} distance={8} decay={1.4} />
    <pointLight position={[-1.2, 2.6, -0.2]} color={C.darkFill} intensity={9} distance={7} decay={1.5} />
  </>
);

/** "Eu me tranquei numa sala de segurança," — de costas contra a porta. */
export const S34Lock: React.FC = () => {
  const { t } = useShot();
  const pose = fear(offsetPose(PH_STAND, { hips: [0, -0.04, 0], spine: [-0.1, 0, 0], neck: [0.15, noise1(t * 1.4, 2) * 0.5, 0], handL: [0.06, 0.12, -0.17], handR: [-0.06, 0.12, -0.17] }), t, 1.6);
  return (
    <ShotFrame camera={handheld(cam([-0.4, 1.45, 0.3], [DOOR_X, 1.35, 1.9], 42), t, 1.2)} fog="deep">
      <DarkFill red={0.3} />
      <SecurityRoom t={t} lights={1} />
      <Place at={[DOOR_X, 0, 1.95]} yaw={Math.PI}>
        <Human pose={pose} face={scared} />
      </Place>
    </ShotFrame>
  );
};

/** "…desliguei as luzes," — a mão no interruptor; escuridão. */
export const S35Switch: React.FC = () => {
  const { t, at } = useShot();
  const off = t >= at(B.desliguei + 0.45);
  const reach = ease.out(ramp(t, 0, at(B.desliguei + 0.4)));
  const pose = fear(
    offsetPose(PH_STAND, { handR: [lerp(-0.3, -0.28, reach), lerp(0.85, 1.28, reach), lerp(0, 0.42, reach)], elbowR: [-1, -0.4, 0], palmR: [0, 0, 1], neck: [0, -0.4, 0] }),
    t,
    1.2,
  );
  return (
    <ShotFrame camera={handheld(cam([0.75, 1.42, 1.25], [DOOR_X + 0.72, 1.28, 2.18], 40), t, 0.9)} fog="deep">
      <DarkFill red={0.4} />
      <SecurityRoom t={t} lights={off ? 0 : 1} />
      <Place at={[DOOR_X + 0.95, 0, 1.75]} yaw={Math.PI * 0.5 + 0.3}>
        <Human pose={pose} face={scared} />
      </Place>
    </ShotFrame>
  );
};

const crouch = offsetPose(PH_HIDE, { hips: [0, 0.3, 0], hipsRot: [0.5, 0, 0], footL: [0, 0, -0.1], footR: [0, 0, -0.1] });

/** "…me escondi debaixo da mesa e fiquei esperando." */
export const S36Hide: React.FC = () => {
  const { t } = useShot();
  const k = ease.inOut(ramp(t, 0.1, 1.6));
  const pose = fear(blendPose(crouch, PH_HIDE, k), t, 1.3);
  const at: Vec3 = lerp3([0.25, 0, -0.5], HIDE_AT, k);
  return (
    <ShotFrame camera={handheld(cam([1.15, 0.42, 0.4], [0.1, 0.45, -1.5], 46), t, 0.8)} fog="dark">
      <DarkFill />
      <SecurityRoom t={t} lights={0} gapLevel={0.7} />
      <Place at={at} yaw={0}>
        <Human pose={pose} face={scared} />
      </Place>
    </ShotFrame>
  );
};

/** "Então, ouvi os gritos, um após o outro, até que tudo ficou em silêncio." */
export const S37Screams: React.FC = () => {
  const { t, at, d } = useShot();
  const screams = [at(B.gritos + 1.0), at(B.gritos + 1.75), at(B.gritos + 2.5), at(B.gritosAte)];
  const flinch = screams.reduce((a, s) => a + Math.max(0, 1 - Math.abs(t - s - 0.08) / 0.18), 0);
  const quiet = smooth(t, at(B.silencio - 0.2), at(B.silencio + 0.5));
  const pose = fear(offsetPose(PH_HIDE, { neck: [0.12 * flinch, 0.15 * flinch, 0], head: [0.1 * flinch, 0, 0], hips: [0, 0, -0.02 * flinch] }), t, 1.4 - quiet * 0.8);
  const head = headWorld(pose, BUILD_HUMAN, HIDE_AT, 0, 0.12);
  const k = ease.sine(t / d);
  const gap = 0.5 + 0.5 * flicker(t, 21, 10, 0.4) * (1 - quiet);
  return (
    <ShotFrame camera={handheld(cam([head[0] + 0.25, head[1] + 0.02, head[2] + lerp(0.75, 0.55, k)], head, 34), t, 0.5)} fog="dark">
      <DarkFill red={gap} />
      <SecurityRoom t={t} lights={0} gapLevel={gap} />
      <Place at={HIDE_AT} yaw={0}>
        <Human pose={pose} face={{ ...scared, eyes: 1.35 - flinch * 0.9 }} />
      </Place>
    </ShotFrame>
  );
};

/** "Eu pensei que ele tinha ido embora, mas então," — silêncio; olhar para a porta. */
export const S38Peek: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.inOut(t / d);
  const pose = fear(offsetPose(PH_HIDE, { neck: [-0.15 * k, 0.1, 0], head: [-0.1 * k, 0, 0] }), t, 0.8);
  return (
    <ShotFrame camera={handheld(cam([-0.3, 0.55, -1.1], [DOOR_X, 0.75, 2.2], 44), t, 0.4)} fog="dark">
      <DarkFill />
      <SecurityRoom t={t} lights={0} gapLevel={0.6} />
      <Place at={HIDE_AT} yaw={0}>
        <Human pose={pose} face={scared} />
      </Place>
    </ShotFrame>
  );
};

/** "…ouvi passos do outro lado da porta." — sombras de pés na fresta. */
export const S39Steps: React.FC = () => {
  const { t, at } = useShot();
  const s1 = at(B.passos);
  const step = (k: number) => ease.out(ramp(t, s1 + k * 0.62, s1 + k * 0.62 + 0.2));
  const feet = t < s1 ? [] : [lerp(-0.6, -0.12, step(0)) + step(2) * 0.08, lerp(-0.75, 0.1, step(1)) + step(2) * 0.02];
  return (
    <ShotFrame camera={handheld(cam([DOOR_X - 0.15, 0.16, 1.05], [DOOR_X, 0.03, 2.25], 38), t, 0.3)} fog="dark">
      <DarkFill />
      <SecurityRoom t={t} lights={0} gapLevel={0.9} feet={feet} />
    </ShotFrame>
  );
};

/** "A maçaneta começou a girar." */
export const S40Handle: React.FC = () => {
  const { t, at } = useShot();
  const handle = ease.inOut(ramp(t, at(B.macaneta + 0.45), at(B.girar + 0.5))) * 0.85 + noise1(t * 20, 3) * 0.01;
  return (
    <ShotFrame camera={handheld(cam([0.02, 1.05, 1.62], [DOOR_X - 0.33, 0.99, 2.12], 34), t, 0.3)} fog="dark">
      <DarkFill />
      <pointLight position={[0.0, 1.0, 1.7]} color={C.emergency} intensity={0.6} distance={1.5} />
      <SecurityRoom t={t} lights={0} gapLevel={0.8} handle={handle} />
    </ShotFrame>
  );
};

/** "Eu tentei chamar a equipe de segurança, o rádio só transmitia estática," */
export const S41Radio: React.FC = () => {
  const { t } = useShot();
  const pose = fear(PH_HIDE_RADIO, t, 1.5);
  const head = headWorld(pose, BUILD_HUMAN, HIDE_AT, 0, 0.1);
  const led = 0.5 + 0.5 * Math.abs(noise1(t * 25, 1));
  return (
    <ShotFrame camera={handheld(cam([head[0] - 0.35, head[1] + 0.02, head[2] + 0.6], [head[0] - 0.05, head[1] - 0.04, head[2]], 36), t, 0.6)} fog="dark">
      <DarkFill />
      <SecurityRoom t={t} lights={0} gapLevel={0.6} />
      <pointLight position={[head[0] - 0.1, head[1] - 0.05, head[2] + 0.2]} color={C.standbyLed} intensity={0.35 * led} distance={0.8} />
      <Place at={HIDE_AT} yaw={0}>
        <Human pose={pose} face={{ ...scared, mouth: 0.4 + led * 0.3 }} prop="radio" />
      </Place>
    </ShotFrame>
  );
};

const BANGS = [B.portaEntortar + 0.3, B.portaEntortar + 1.0, B.portaEntortar + 1.62, B.voz + 0.3, B.voz + 1.0, B.alvoLocalizado + 0.9];

const dentAt = (g: number) => BANGS.reduce((acc, b, i) => acc + ease.outExpo(ramp(g, b, b + 0.12)) * (0.12 + i * 0.025), 0);

/** "…a porta começou a entortar e uma voz no sistema anunciou," */
export const S42Bend: React.FC = () => {
  const { t, g, at } = useShot();
  const hits = BANGS.map(at);
  const alarm = g > B.voz ? 1 : 0;
  return (
    <ShotFrame camera={impactShake(handheld(cam([-0.15, 0.55, -1.05], [DOOR_X, 1.1, 2.2], 44), t, 0.6), t, hits, 1.2)} fog="dark" red={alarm * 0.2}>
      <DarkFill red={0.6 + alarm * 0.4} />
      <SecurityRoom t={t} lights={0} gapLevel={0.8} dent={Math.min(1, dentAt(g))} dentAt={[0.05, 1.1]} alarm={alarm} speaker={alarm} />
      <Place at={HIDE_AT} yaw={0}>
        <Human pose={fear(PH_HIDE, t, 1.6)} face={scared} />
      </Place>
      <Dust t={t} center={[DOOR_X, 1.5, 1.6]} size={[2, 2.5, 1.5]} count={180} fall={0.3} />
    </ShotFrame>
  );
};

/** "…alvo localizado." — o alto-falante vermelho. */
export const S42bSpeaker: React.FC = () => {
  const { t, g, at } = useShot();
  return (
    <ShotFrame camera={impactShake(handheld(cam([1.45, 2.35, 1.2], [1.9, 2.8, 1.9], 34), t, 0.4), t, BANGS.map(at), 0.8)} fog="dark" red={0.2}>
      <DarkFill red={1} />
      <SecurityRoom t={t} lights={0} gapLevel={0.8} dent={Math.min(1, dentAt(g))} alarm={1} speaker={1} />
    </ShotFrame>
  );
};

/** "A porta explodiu para dentro," */
export const S43Blast: React.FC = () => {
  const { t, at } = useShot();
  const b = at(B.explodiu + 0.4);
  const blast = ease.out(ramp(t, b, b + 0.4));
  const flash = Math.max(0, 1 - Math.abs(t - b) / 0.1) * 0.55;
  return (
    <ShotFrame camera={impactShake(handheld(cam([-0.2, 0.55, -1.05], [DOOR_X, 1.1, 2.2], 46), t, 1), t, [b], 2.2)} fog="alarm" red={0.25} flash={flash}>
      <DarkFill red={1} />
      <SecurityRoom t={t} lights={0} gapLevel={1} dent={1} blast={blast} alarm={1} />
      <Debris t={t} t0={b} origin={[DOOR_X, 1.2, 2.1]} dir={[0, 0.25, -1]} count={34} />
      <Dust t={t} center={[DOOR_X, 1.3, 1.2]} size={[3, 2.6, 2.4]} count={300} fall={0.2} opacity={0.6} />
      <Place at={HIDE_AT} yaw={0}>
        <Human pose={fear(offsetPose(PH_HIDE, { neck: [0.2, 0, 0], head: [0.2, 0, 0] }), t, 1.8)} face={{ ...scared, eyes: 0.6 }} />
      </Place>
    </ShotFrame>
  );
};

const OUT_AT: Vec3 = [DOOR_X, 0, 3.35];

/** "…eu vi aquela coisa parada no corredor, o rosto escondido pelas mãos, chorando," */
export const S44Standing: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const pose = sob(idle(P096_STAND_HIDE, t), t, 1.2);
  return (
    <ShotFrame camera={handheld(cam(lerp3([-0.25, 0.5, -1.0], [-0.05, 0.55, -0.45], k), [DOOR_X, 1.7, 3.2], lerp(50, 42, k)), t, 0.5)} fog="alarm" red={0.2}>
      <DarkFill red={1} />
      <SecurityRoom t={t} lights={0} gapLevel={1} blast={1} alarm={1} />
      <pointLight position={[DOOR_X + 0.4, 2.6, 4.6]} color={C.emergency} intensity={HORROR.light.emergency * 1.4} distance={8} decay={1.4} />
      <pointLight position={[DOOR_X - 0.5, 1.2, 1.4]} color={C.emergency} intensity={5} distance={4} />
      <Place at={OUT_AT} yaw={Math.PI}>
        <Scp096 pose={pose} />
      </Place>
      <Dust t={t} center={[DOOR_X, 1.4, 2]} size={[2.5, 2.6, 3]} count={240} opacity={0.5} />
    </ShotFrame>
  );
};

/** "…ele tinha encontrado todos os outros, e agora tinha encontrado a mim." */
export const S45Enters: React.FC = () => {
  const { t, at } = useShot();
  const lunge = at(B.aMim + 0.05);
  const z = track(t, [
    [0, 3.35],
    [at(B.agora), 2.0, "inOut"],
    [lunge, 1.5],
  ]);
  const duck = smooth(t, 0.2, at(B.agora));
  const base = offsetPose(sob(idle(P096_STAND_HIDE, t), t, 0.8), { spine: [0.35 * duck, 0, 0], chest: [0.25 * duck, 0, 0], hips: [0, -0.18 * duck, 0], head: [0.15 * duck, 0, 0] });
  const state = (tt: number) => {
    if (tt < lunge) return { at: [DOOR_X, 0, z] as Vec3, yaw: Math.PI, pose: base };
    const k = tt - lunge;
    return { at: [DOOR_X, 0, 1.5 - k * 14] as Vec3, yaw: Math.PI, pose: run096(tt) };
  };
  const cut = t > lunge + 0.25;
  return (
    <ShotFrame camera={impactShake(handheld(cam([-0.05, 0.55, -0.45], [DOOR_X, 1.6, 2.2], 46), t, 0.7), t, [lunge], 1.5)} fog="alarm" red={0.2} fade={cut ? 1 : 0}>
      <DarkFill red={1} />
      <SecurityRoom t={t} lights={0} gapLevel={1} blast={1} alarm={1} />
      <pointLight position={[DOOR_X + 0.4, 2.6, 4.6]} color={C.emergency} intensity={HORROR.light.emergency * 1.4} distance={8} decay={1.4} />
      <pointLight position={[DOOR_X - 0.5, 1.2, 1.4]} color={C.emergency} intensity={5} distance={4} />
      <Moving096 t={t} state={state} samples={t > lunge ? 3 : 0} />
    </ShotFrame>
  );
};

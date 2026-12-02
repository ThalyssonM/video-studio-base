import { HORROR } from "../../../config/horrorTheme";
import { GUARD_LOOK, Human, SURVIVOR_LOOK, type Face } from "../../../horror/characters/Human";
import { P096_STAND, P096_STAND_HIDE, PH_AIM, PH_HIDE, PH_SIT_DESK, fear, idle, offsetPose, run096, sob } from "../../../horror/characters/poses";
import { Scp096 } from "../../../horror/characters/Scp096";
import { ease, lerp, lerp3, noise1, ramp, smooth, type Vec3 } from "../../../horror/lib/anim";
import { planeGeometry } from "../../../horror/lib/geometry";
import { stdMat } from "../../../horror/lib/materials";
import { groupPhotoTexture } from "../../../horror/lib/textures";
import { AmbientCold, Beam, Dust, Fluorescent } from "../../../horror/stage/atmosphere";
import { Corridor, MonitorRoom, SecurityRoom } from "../../../horror/stage/sets";
import { cam, handheld, impactShake, useShot } from "../../../horror/shot";
import { Moving096, Place, ShotFrame } from "../../../horror/ShotFrame";
import { B } from "../beats";
import { CellAtmos, SURVIVOR_AT, SURVIVOR_YAW } from "./common";

const C = HORROR.colors;
const MO = HORROR.motion;

/** Lanterna de um membro da equipe de contenção (luz + feixe visível). */
const Flashlight: React.FC<{ at: Vec3; target: Vec3; k?: number }> = ({ at, target, k = 1 }) => {
  const dx = target[0] - at[0];
  const dy = target[1] - at[1];
  const dz = target[2] - at[2];
  const len = Math.hypot(dx, dy, dz);
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(Math.hypot(dx, dz), -dy);
  return (
    <>
      <spotLight position={at} target-position={target} angle={0.3} penumbra={0.6} color={C.flashlight} intensity={HORROR.light.flashlight * k} distance={30} decay={1.3} />
      <group position={at} rotation={[0, yaw, 0]}>
        <group rotation={[pitch, 0, 0]}>
          <Beam at={[0, 0, 0]} length={Math.min(len, 14)} rTop={0.05} rBottom={1.6} color={C.flashlight} opacity={0.05 * k} />
        </group>
      </group>
    </>
  );
};

/** "Eu sobrevivi porque a equipe de contenção conseguiu atraí-lo para longe," */
export const S46Lured: React.FC = () => {
  const { t, at } = useShot();
  const go = at(B.atrailo);
  const state = (tt: number) => {
    if (tt < go) return { at: [0.2, 0, -7] as Vec3, yaw: Math.PI, pose: sob(idle(P096_STAND_HIDE, tt), tt, 0.6) };
    const k = tt - go;
    return { at: [0.2, 0, -7 - k * k * 6 - k * 4] as Vec3, yaw: Math.PI, pose: run096(tt, Math.min(1, k * 2)) };
  };
  const sweep = Math.sin(t * 1.3) * 0.8;
  return (
    <ShotFrame camera={handheld(cam([-0.5, 0.45, 0], [0.2, 1.5, -12], 44), t, 0.5)} fog="cold">
      <AmbientCold k={0.4} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={40} lit={[]} lights={0.05} flickerDensity={0.4} seed={21} />
      </group>
      {[-0.7, 0.6].map((x, i) => (
        <group key={x}>
          <Place at={[x, 0, -26 - i]} yaw={0}>
            <Human pose={offsetPose(PH_AIM, { neck: [0, 0.2, 0] })} look={GUARD_LOOK} prop="flashlight" />
          </Place>
          <Flashlight at={[x - 0.1, 1.4, -25.2 - i]} target={[sweep * (i ? -1 : 1), 0.8, -6]} k={0.9} />
        </group>
      ))}
      <Moving096 t={t} state={state} samples={t > go ? 3 : 0} />
      <Dust t={t} center={[0, 1.5, -14]} size={[3, 3, 18]} count={300} />
    </ShotFrame>
  );
};

/** "…quando me encontraram eu estava coberto de sangue, não era meu." */
export const S47Blood: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const pose = fear(offsetPose(PH_HIDE, { spine: [-0.3, 0, 0], chest: [-0.15, 0, 0], neck: [0.1, 0, 0], head: [-0.05, 0.15, 0], handL: [0.18, 0.4, 0.4], handR: [-0.22, 0.12, 0.35] }), t, 0.4);
  const face: Face = { eyes: 1.15, look: [0.2, -0.1], brows: 0.6, mouth: 0.25 };
  const beamX = Math.sin(t * 0.9) * 0.4;
  return (
    <ShotFrame camera={handheld(cam(lerp3([0.95, 1.05, 0.3], [0.55, 0.85, -0.6], k), [-1.6, 0.6, -0.3], lerp(46, 38, k)), t, 0.5)} fog="dark">
      <AmbientCold k={0.35} />
      <SecurityRoom t={t} lights={0} gapLevel={0.2} gapColor={C.flashlight} blast={1} dent={1} />
      <Flashlight at={[DOOR_POS[0] + 0.2, 1.6, 3.2]} target={[-1.65 + beamX, 0.6, -0.3]} k={1.2} />
      <pointLight position={[-0.9, 1.5, 0.4]} color={C.coldFillSoft} intensity={6} distance={4} decay={1.5} />
      <Place at={[-1.85, 0, -0.3]} yaw={Math.PI / 2}>
        <Human pose={pose} face={face} look={{ ...SURVIVOR_LOOK, blood: 1 }} />
      </Place>
    </ShotFrame>
  );
};
const DOOR_POS: Vec3 = [0.6, 0, 2.2];

/** "Desde aquela noite, eu nunca mais olhei para uma fotografia sem conferir o rosto das pessoas." */
export const S48Photo: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const trem = (s: number) => noise1(t * 9, s) * 0.006;
  // foto segura diante do peito (mundo), mãos nas bordas
  const photoAt: Vec3 = [0, 1.02 + trem(1), -1.28];
  const pose = fear(
    offsetPose(PH_SIT_DESK, {
      spine: [0.05, 0, 0],
      neck: [0.3, 0, 0],
      head: [0.2, 0, 0],
      handL: [0.14, 0.97, 0.42],
      handR: [-0.14, 0.97, 0.42],
      palmL: [-1, 0, 0],
      palmR: [1, 0, 0],
      elbowL: [0.6, -1, 0],
      elbowR: [-0.6, -1, 0],
      curl: 0.7,
    }),
    t,
    0.35,
  );
  return (
    <ShotFrame camera={handheld(cam(lerp3([0.3, 1.5, -0.55], [0.18, 1.32, -0.82], k), [photoAt[0], photoAt[1], photoAt[2] - 0.02], lerp(40, 30, k)), t, 0.35)} fog="deep">
      <AmbientCold k={0.3} />
      <MonitorRoom t={t} roomLight={0} />
      {/* luminária de mesa (única luz quente) */}
      <pointLight position={[-0.45, 1.25, -1.45]} color={C.deskLamp} intensity={2.6} distance={3} decay={1.6} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={{ eyes: 1.05, look: [0, -0.6], brows: 0.5, mouth: 0 }} />
      </Place>
      <mesh position={[photoAt[0] + trem(2), photoAt[1], photoAt[2]]} rotation={[-1.0, Math.PI, 0]} geometry={planeGeometry(0.2, 0.15)} material={stdMat("#ffffff", { map: groupPhotoTexture(), roughness: 0.5, side: 2 })} />
    </ShotFrame>
  );
};

/** "Porque eu sei que existe uma coisa lá fora, que não quer dominar o mundo," — a cela vazia. */
export const S49EmptyCell: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  return (
    <ShotFrame camera={handheld(cam(lerp3([1.6, 1.4, 2.0], [0.3, 1.0, 0.4], k), [-1.7, 0.5, -1.7], 50), t, 0.4)} fog="cell">
      <CellAtmos t={t} breach={1} swing={0.18} />
    </ShotFrame>
  );
};

/** "…não quer destruir a humanidade, ela só quer que você veja o rosto dela," */
export const S50Lower: React.FC = () => {
  const { t, d, at } = useShot();
  const k = ease.sine(t / d);
  const lower = smooth(t, at(B.vejaRosto - 0.2), at(B.depois - 0.1));
  const pose = offsetPose(sob(idle(P096_STAND_HIDE, t), t, 0.8 * (1 - lower)), {
    faceL: -0.75 * lower,
    faceR: -0.75 * lower,
    neck: [-0.15 * lower, 0, 0],
    head: [-0.25 * lower, 0, 0],
  });
  return (
    <ShotFrame camera={handheld(cam([0.1, 1.5, lerp(0, -5.5, k)], [0, 1.9, -16], 32), t, 0.4)} fog="deep">
      <AmbientCold k={0.25} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={24} lit={[]} lights={0} seed={22} />
      </group>
      {/* contraluz: única luz acesa, atrás da criatura */}
      <Fluorescent at={[0, 3.24, -18.2]} level={0.9 + noise1(t * 8, 2) * 0.1} light intensity={HORROR.light.fluorescent * 1.3} />
      <Beam at={[0, 3.2, -18.2]} length={3.2} rBottom={1.3} opacity={0.06} />
      <Place at={[0, 0, -16]} yaw={0}>
        <Scp096 pose={pose} />
      </Place>
      <Dust t={t} center={[0, 1.6, -15]} size={[3, 3, 6]} count={240} opacity={0.45} />
    </ShotFrame>
  );
};

/** "…e depois ela não vai parar até você morrer." — investida final, corte para o preto. */
export const S51Final: React.FC = () => {
  const { t, at } = useShot();
  const go = at(B.naoVaiParar - 0.6);
  const end = at(B.morrer + 0.12);
  const state = (tt: number) => {
    if (tt < go) return { at: [0, 0, -16] as Vec3, yaw: 0, pose: offsetPose(P096_STAND, { neck: [0.25, 0, 0], head: [0.2, 0, 0] }) };
    const k = tt - go;
    return { at: [0, 0, -16 + k * MO.run096Speed * 0.9] as Vec3, yaw: 0, pose: run096(tt) };
  };
  const black = t > end;
  const z = state(t).at[2];
  const near = smooth(z, -6, -1);
  return (
    <ShotFrame camera={impactShake(handheld(cam([0.05, 1.2, 0], [0, 1.6, -10], 40 + near * 10), t, 0.6 + near * 2), t, [go, go + 0.4, go + 0.8, go + 1.2], 0.8)} fog="alarm" red={0.25} fade={black ? 1 : ramp(t, 0, 0.4) * 0} blurY={near * 2}>
      <AmbientCold k={0.3} red={1} />
      <group position={[0, 0, 3]}>
        <Corridor t={t} length={26} lit={[]} lights={0.05} alarm={1} seed={23} />
      </group>
      <Moving096 t={t} state={state} samples={t > go ? 4 : 0} opacity={0.3} />
      <pointLight position={[0, 2.6, z - 1.5]} color={C.emergency} intensity={25} distance={7} />
    </ShotFrame>
  );
};

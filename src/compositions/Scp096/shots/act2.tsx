import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { HORROR } from "../../../config/horrorTheme";
import { BUILD_HUMAN, Human, NEUTRAL_FACE, type Face } from "../../../horror/characters/Human";
import { P096_SIT_HIDE, P096_STAND_HIDE, PH_SIT_DESK, PH_SIT_RECOIL, blendPose, fear, idle, offsetPose, sob } from "../../../horror/characters/poses";
import { Scp096 } from "../../../horror/characters/Scp096";
import { ease, lerp, lerp3, noise1, ramp, smooth, track, type Vec3 } from "../../../horror/lib/anim";
import { boxGeometry, planeGeometry } from "../../../horror/lib/geometry";
import { glowMat, stdMat } from "../../../horror/lib/materials";
import { censoredPhotoTexture, metalTexture } from "../../../horror/lib/textures";
import { AmbientCold } from "../../../horror/stage/atmosphere";
import { CCTV_LOOK, FeedScreen, type ScreenLook } from "../../../horror/stage/FeedScreen";
import { Cell, MonitorRoom } from "../../../horror/stage/sets";
import { Stage } from "../../../horror/stage/Stage";
import { cam, handheld, useShot } from "../../../horror/shot";
import { headWorld, Place, ShotFrame } from "../../../horror/ShotFrame";
import { B } from "../beats";
import { MainFeedFor as MainFeed, PhotoFeed } from "./feeds";
import { CellFeed, FacePhotoScene, SIT_AT, SIT_YAW, SURVIVOR_AT, SURVIVOR_YAW } from "./common";

const C = HORROR.colors;

// geometria do terminal da foto (espelha MonitorRoom)
const PHOTO_SCREEN_POS = new THREE.Vector3(0.62, 0.98, -1.555);
const PHOTO_SCREEN_ROT = new THREE.Euler(-0.15, -0.35, 0);
const photoView = (dist: number, offX = 0, offY = 0): { pos: Vec3; target: Vec3 } => {
  const n = new THREE.Vector3(offX, offY, 1).applyEuler(PHOTO_SCREEN_ROT);
  const p = PHOTO_SCREEN_POS.clone().add(n.multiplyScalar(dist));
  return { pos: [p.x, p.y, p.z], target: [PHOTO_SCREEN_POS.x, PHOTO_SCREEN_POS.y, PHOTO_SCREEN_POS.z] };
};

const survivorHead = (pose: Parameters<typeof headWorld>[0]) => headWorld(pose, BUILD_HUMAN, SURVIVOR_AT, SURVIVOR_YAW, 0.12);

/** "A regra era simples, nunca olhe para o rosto dele." */
export const S11Rule: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const camera = handheld(cam(lerp3([0.5, 1.5, -0.2], [0.32, 1.36, -0.78], k), [0, 1.18, -2.0], 40), t, 0.5);
  const pose = idle(PH_SIT_DESK, t);
  return (
    <ShotFrame camera={camera} fog="deep">
      <AmbientCold k={0.6} />
      <MonitorRoom t={t} roomLight={0.35} mainScreen={<MainFeed t={t} />} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} />
      </Place>
    </ShotFrame>
  );
};

/** "Não importava se fosse uma fotografia," — foto de arquivo censurada. */
export const S12aPhotoFile: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const camera = cam(lerp3([-0.9, 1.5, -1.15], [-0.95, 1.3, -1.3], k), [-1.0, 0.77, -1.5], 40, 0.1);
  return (
    <ShotFrame camera={handheld(camera, t, 0.3)} fog="deep">
      <AmbientCold k={0.6} />
      <MonitorRoom t={t} roomLight={0.2} />
      <mesh position={[-1.0, 0.781, -1.5]} rotation={[-Math.PI / 2, 0, 0.12]} geometry={planeGeometry(0.21, 0.28)} material={stdMat("#ffffff", { map: censoredPhotoTexture(), roughness: 0.4 })} castShadow receiveShadow />
      <mesh position={[-1.0, 0.779, -1.47]} rotation={[-Math.PI / 2, 0, 0.05]} geometry={planeGeometry(0.32, 0.42)} material={stdMat(C.folder, { roughness: 0.9 })} />
      <pointLight position={[-0.7, 1.5, -1.2]} color={C.fluorescentWarm} intensity={1.8} distance={3} decay={1.6} />
    </ShotFrame>
  );
};

/** "…uma gravação," — reprodução granulada de uma gravação antiga. */
export const S12bRecording: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const pose = sob(idle(P096_STAND_HIDE, t), t, 0.7);
  const look: Partial<ScreenLook> = { noise: 0.22, distort: 0.25 + 0.4 * Math.max(0, noise1(t * 6, 2)), mono: 0.95, brightness: 1.35 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Stage camera={cam([0.06, 0.02, lerp(0.78, 0.62, k)], [0, 0, 0], 40, 0.03)} fog={{ color: "#000", near: 5, far: 9 }}>
        <ambientLight intensity={0.3} />
        <mesh position={[0, 0, -0.06]} geometry={boxGeometry(0.72, 0.56, 0.1)} material={stdMat(C.plasticDark, { roughness: 0.5 })} />
        <FeedScreen w={0.62} h={0.46} camera={{ pos: [1.2, 3.4, 2.2], target: [-1.2, 1.4, -1.2], fov: 58 }} look={{ ...CCTV_LOOK, ...look }} time={t} fog={HORROR.fog.cell}>
          <CellFeed t={t} pose={pose} at={[-1.6, 0, -1.4]} yaw={0.7} />
        </FeedScreen>
        {Math.floor(t * 2) % 2 === 0 ? (
          <mesh position={[0.25, 0.18, 0.003]} geometry={planeGeometry(0.022, 0.022)} material={glowMat(C.emergency, 2.5)} />
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

/** "…um reflexo." — o vulto pálido refletido numa poça no piso da cela. */
export const S12cReflection: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.sine(t / d);
  const pose = sob(idle(P096_SIT_HIDE, t), t, 0.6);
  const puddle: Vec3 = [0.5, 0, 0.5];
  const floorGeo = (() => {
    const s = new THREE.Shape();
    s.moveTo(-2.5, -2.5);
    s.lineTo(2.5, -2.5);
    s.lineTo(2.5, 2.5);
    s.lineTo(-2.5, 2.5);
    const h = new THREE.Path();
    h.absellipse(puddle[0], -puddle[2], 0.75, 0.55, 0, Math.PI * 2, false, 0);
    s.holes.push(h);
    return new THREE.ShapeGeometry(s, 24);
  })();
  const camera = cam(lerp3([1.35, 0.42, 1.35], [1.25, 0.36, 1.2], k), [puddle[0], 0, puddle[2]], 38);
  return (
    <ShotFrame camera={handheld(camera, t, 0.3)} fog="cell">
      <AmbientCold k={0.5} />
      <Cell t={t} floor={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} geometry={floorGeo} material={stdMat("#ffffff", { map: metalTexture(97, C.metalDark, [3, 3]), roughness: 0.7, metalness: 0.35 })} receiveShadow />
      {/* mundo espelhado sob a poça */}
      <group scale={[1, -1, 1]}>
        <Place at={SIT_AT} yaw={SIT_YAW}>
          <Scp096 pose={pose} />
        </Place>
        <pointLight position={[0, 4.6, 0]} intensity={30} color={C.fluorescentWarm} distance={10} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[puddle[0], 0.004, puddle[2]]} scale={[0.75, 0.55, 1]} material={stdMat(C.puddle, { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.45 })}>
        <circleGeometry args={[1, 28]} />
      </mesh>
      <mesh position={[0, -0.6, 0]} geometry={boxGeometry(5, 0.02, 5)} material={stdMat(C.underVoid)} />
    </ShotFrame>
  );
};

/** "Se você visse o rosto do SCP-096, … ele viria atrás de você." */
export const S13PushFeed: React.FC = () => {
  const { t, d, at } = useShot();
  const k = ease.inOut(Math.min(1, t / (d - 0.4)));
  // na pausa da narração, o choro para e a cabeça se ergue um pouco
  const still = smooth(t, at(B.pausaRosto - 0.3), at(B.pausaRosto + 0.6));
  const pose = offsetPose(sob(idle(P096_SIT_HIDE, t), t, 0.6 * (1 - still)), { neck: [-0.18 * still, 0.12 * still, 0], head: [-0.1 * still, 0, 0] });
  const glitch = Math.max(0, 1 - Math.abs(t - at(B.vinaAtras + 0.15)) / 0.3);
  const camera = cam(lerp3([0.6, 1.4, 0.0], [0.04, 1.19, -1.45], k), [0, 1.18, -2.0], lerp(42, 30, k));
  return (
    <ShotFrame camera={handheld(camera, t, 0.3)} fog="deep">
      <AmbientCold k={0.4} />
      <MonitorRoom t={t} roomLight={0.15} mainScreen={<MainFeed t={t} pose={pose} look={{ distort: glitch * 1.4, staticAmt: glitch * 0.5 }} />} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={idle(PH_SIT_DESK, t)} />
      </Place>
    </ShotFrame>
  );
};

const tiredFace: Face = { ...NEUTRAL_FACE, eyes: 0.8, look: [0, -0.2] };

/** "Naquela noite, eu estava monitorando as câmeras quando uma imagem apareceu…" */
export const S14Night: React.FC = () => {
  const { t, d, at } = useShot();
  const pop = smooth(t, at(B.apareceu), at(B.apareceu + 0.25));
  const turn = smooth(t, at(B.apareceu + 0.2), at(B.apareceu + 1.0));
  const pose = offsetPose(idle(PH_SIT_DESK, t), { head: [0.05, -0.5 * turn, 0], neck: [0, -0.15 * turn, 0], spine: [0.05, 0, 0] });
  const head = survivorHead(pose);
  const k = ease.sine(t / d);
  const camera = cam(lerp3([-0.45, 1.4, -1.78], [-0.3, 1.33, -1.6], k), [head[0], head[1] - 0.12, head[2]], 38);
  return (
    <ShotFrame camera={handheld(camera, t, 0.4)} fog="deep">
      <AmbientCold k={0.35} />
      <MonitorRoom t={t} roomLight={0} mainScreen={<MainFeed t={t} />} photoScreen={<PhotoFeed t={t} reveal={0} power={pop} />} />
      <pointLight position={[0.55, 1.05, -1.4]} color={C.photoLight} intensity={2.2 * pop} distance={2.2} decay={1.8} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={{ ...tiredFace, eyes: 0.8 + 0.4 * turn, look: [-0.6 * turn, -0.2] }} />
      </Place>
    </ShotFrame>
  );
};

/** Terminal: a imagem carrega de cima para baixo (tensão crescente). */
const PhotoClose: React.FC<{ reveal: number; dist: number; offX?: number; offY?: number; shake?: number }> = ({ reveal, dist, offX = 0, offY = 0, shake = 0.3 }) => {
  const { t } = useShot();
  const v = photoView(dist, offX, offY);
  return (
    <ShotFrame camera={handheld(cam(v.pos, v.target, 34), t, shake)} fog="deep">
      <AmbientCold k={0.3} />
      <MonitorRoom t={t} roomLight={0} photoScreen={<PhotoFeed t={t} reveal={reveal} />} />
    </ShotFrame>
  );
};

/** "Um técnico havia deixado uma fotografia aberta no terminal," */
export const S15Terminal: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.inOut(t / d);
  return <PhotoClose reveal={lerp(0.04, 0.4, ease.linear(t / d))} dist={lerp(0.95, 0.72, k)} offX={0.12} offY={0.05} />;
};

/** "e nela," — o sobrevivente se inclina para a tela. */
export const S16Lean: React.FC = () => {
  const { t, d } = useShot();
  const k = ease.inOut(t / d);
  const pose = offsetPose(PH_SIT_DESK, { spine: [0.12 * k, 0, 0], neck: [0, -0.2, 0], head: [0.05, -0.55, 0] });
  const head = survivorHead(pose);
  const v = photoView(0.25, 0.05, 0.1);
  return (
    <ShotFrame camera={handheld(cam([v.pos[0] - 0.02, head[1] + 0.02, v.pos[2]], head, 34), t, 0.4)} fog="dark">
      <AmbientCold k={0.3} />
      <MonitorRoom t={t} roomLight={0} photoScreen={<PhotoFeed t={t} reveal={0.45} />} />
      <pointLight position={[0.55, 1.0, -1.42]} color={C.photoLight} intensity={1.6} distance={2} decay={1.8} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={{ ...NEUTRAL_FACE, eyes: 1.1, brows: 0.4, look: [-0.5, -0.2] }} />
      </Place>
    </ShotFrame>
  );
};

/** "…o rosto do SCP-096." — revelação breve e perturbadora. */
export const S17Reveal: React.FC = () => {
  const { t, at } = useShot();
  const reveal = track(t, [
    [0, 0.45],
    [at(B.scp096b + 0.05), 1, "inOut"],
  ]);
  const dist = track(t, [
    [0, 0.62],
    [at(B.scp096b), 0.5],
    [at(B.pausaRevelacao + 0.4), 0.36, "out"],
  ]);
  return <PhotoClose reveal={reveal} dist={dist} offX={0.02} offY={0.02} shake={0.5} />;
};

const frozenFace: Face = { eyes: 1.45, look: [-0.55, -0.15], brows: 1, mouth: 0.35 };

/** Rosto do sobrevivente paralisado, luz da tela tremulando. */
const FrozenSurvivor: React.FC<{ flashAt?: number }> = ({ flashAt }) => {
  const { t, d, at } = useShot();
  const pose = fear(offsetPose(PH_SIT_DESK, { spine: [0.1, 0, 0], neck: [0, -0.2, 0], head: [0.05, -0.55, 0] }), t, 0.5);
  const head = survivorHead(pose);
  const k = ease.sine(t / d);
  const v = photoView(0.2, 0.1, 0.12);
  const camPos: Vec3 = lerp3([v.pos[0] - 0.08, head[1] + 0.03, v.pos[2] + 0.05], [lerp(v.pos[0], head[0], 0.35), head[1] + 0.02, lerp(v.pos[2], head[2], 0.35)], k);
  const flick = 1.2 + noise1(t * 18, 4) * 0.5;
  const showFlash = flashAt !== undefined && t >= at(flashAt) && t < at(flashAt) + 0.1;
  if (showFlash) return <FacePhotoFlash />;
  return (
    <ShotFrame camera={handheld(cam(camPos, head, 32), t, 0.35)} fog="dark">
      <AmbientCold k={0.25} />
      <MonitorRoom t={t} roomLight={0} photoScreen={<PhotoFeed t={t} reveal={1} />} />
      <pointLight position={[0.55, 1.0, -1.42]} color={C.photoLightBright} intensity={flick} distance={2} decay={1.8} />
      <Place at={SURVIVOR_AT} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={frozenFace} />
      </Place>
    </ShotFrame>
  );
};

/** Inserção subliminar (3 quadros) do rosto. */
export const FacePhotoFlash: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Stage camera={cam([0, -0.03, 0.62], [0, -0.03, 0], 30, -0.05)} fog={{ color: "#000", near: 4, far: 8 }} exposure={1.25}>
      <FacePhotoScene />
    </Stage>
  </AbsoluteFill>
);

/** "Eu não consegui desviar os olhos a tempo," */
export const S18Frozen: React.FC = () => <FrozenSurvivor />;

/** "…foi só um segundo, um maldito segundo," (com o rosto em 3 quadros) */
export const S19Second: React.FC = () => <FrozenSurvivor flashAt={B.maldito} />;

/** "…mas eu vi." — recuo involuntário na cadeira. */
export const S20Recoil: React.FC = () => {
  const { t } = useShot();
  const k = ease.outExpo(ramp(t, 0.05, 0.45));
  const recoil = { ...PH_SIT_RECOIL, handL: [0.16, 1.18, 0.28] as Vec3, handR: [-0.16, 1.12, 0.3] as Vec3, palmL: [0, 0, 1] as Vec3, palmR: [0, 0, 1] as Vec3, elbowL: [0.6, -1, 0] as Vec3, elbowR: [-0.6, -1, 0] as Vec3 };
  const pose = fear(blendPose(offsetPose(PH_SIT_DESK, { head: [0.05, -0.5, 0] }), recoil, k), t, 1);
  return (
    <ShotFrame camera={handheld(cam([0.95, 1.32, -1.75], [0, 1.15, -0.85], 40), t, 0.8)} fog="deep">
      <AmbientCold k={0.35} />
      <MonitorRoom t={t} roomLight={0} mainScreen={<MainFeed t={t} />} photoScreen={<PhotoFeed t={t} reveal={1} />} />
      <pointLight position={[0.55, 1.0, -1.42]} color={C.photoLightBright} intensity={1.4} distance={2.4} decay={1.8} />
      <Place at={[SURVIVOR_AT[0], 0, SURVIVOR_AT[2] + 0.06 * k]} yaw={SURVIVOR_YAW}>
        <Human pose={pose} face={{ ...frozenFace, mouth: 0.6 }} />
      </Place>
    </ShotFrame>
  );
};

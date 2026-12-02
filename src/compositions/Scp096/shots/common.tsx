import { HORROR } from "../../../config/horrorTheme";
import { Head096, Scp096 } from "../../../horror/characters/Scp096";
import { P096_SIT_HIDE, idle, sob } from "../../../horror/characters/poses";
import type { Vec3 } from "../../../horror/lib/anim";
import { stdMat } from "../../../horror/lib/materials";
import { concreteTexture, paleSkinTexture } from "../../../horror/lib/textures";
import { planeGeometry } from "../../../horror/lib/geometry";
import type { Pose } from "../../../horror/rig/skeleton";
import { AmbientCold, Beam, Dust } from "../../../horror/stage/atmosphere";
import { Cell } from "../../../horror/stage/sets";
import { Place } from "../../../horror/ShotFrame";
import type { CameraSpec } from "../../../horror/stage/Stage";

const C = HORROR.colors;

/** Posições fixas da produção (cela e sala de monitoramento). */
export const SIT_AT: Vec3 = [-1.55, 0, -1.6];
export const SIT_YAW = 0.75;
export const SURVIVOR_AT: Vec3 = [0, 0, -0.85];
export const SURVIVOR_YAW = Math.PI;

/** Câmera de vigilância da cela (canto superior da porta). */
export const CCTV_CAM: CameraSpec = { pos: [2.15, 4.55, 2.15], target: [-1.3, 0.5, -1.4], fov: 64 };

/** Conteúdo da câmera da cela (usado dentro de <FeedScreen />). */
export const CellFeed: React.FC<{ t: number; pose?: Pose; sobAmt?: number; alarm?: number; at?: Vec3; yaw?: number }> = ({
  t,
  pose,
  sobAmt = 0.5,
  alarm = 0,
  at = SIT_AT,
  yaw = SIT_YAW,
}) => (
  <>
    <AmbientCold k={0.7} red={alarm} />
    <Cell t={t} alarm={alarm} shadows={false} />
    <Place at={at} yaw={yaw}>
      <Scp096 pose={pose ?? sob(idle(P096_SIT_HIDE, t), t, sobAmt)} />
    </Place>
  </>
);

/** Atmosfera padrão dentro da cela. */
export const CellAtmos: React.FC<{ t: number; alarm?: number; breach?: number; swing?: number; light?: number }> = ({
  t,
  alarm = 0,
  breach = 0,
  swing = 0,
  light = 1,
}) => (
  <>
    <AmbientCold k={0.5} red={alarm} />
    <Cell t={t} alarm={alarm} breach={breach} swing={swing} light={light} />
    <Beam at={[0, 4.78, 0]} length={4.8} rTop={0.2} rBottom={2.4} opacity={0.045 * light * (1 - alarm * 0.8)} color={C.fluorescentWarm} />
    <Dust t={t} center={[0, 2.4, 0]} size={[4.5, 4.6, 4.5]} count={320} opacity={0.35} />
  </>
);

/**
 * A fotografia: o rosto do SCP-096 iluminado por flash, como num registro de
 * expedição. Estática (é uma foto) — só a câmera do plano se move.
 */
export const FacePhotoScene: React.FC = () => {
  const skin = stdMat("#ffffff", { map: paleSkinTexture(), roughness: 0.6 });
  return (
    <>
      <ambientLight intensity={0.12} color={C.photoAmbient} />
      {/* luz dura de cima e de lado: sombras fundas nas órbitas e maçãs */}
      <spotLight position={[0.45, 0.75, 0.75]} target-position={[0, -0.02, 0]} angle={0.5} penumbra={0.4} intensity={9} color={C.photoKey} distance={4} decay={1.5} />
      <pointLight position={[-0.5, -0.1, 0.6]} intensity={0.5} color={C.photoFill} distance={3} />
      <pointLight position={[-0.4, 0.5, -0.5]} intensity={1.4} color={C.photoRim} distance={3} />
      <mesh position={[0, 0, -0.9]} geometry={planeGeometry(4, 4)} material={stdMat("#ffffff", { map: concreteTexture(66, C.photoWall, [1, 1]), roughness: 0.95 })} />
      <group position={[0, -0.21, 0]} rotation={[0.08, -0.12, 0.05]}>
        <Head096 jaw={0.22} skin={skin} />
      </group>
      {/* ombros e pescoço magros */}
      <group position={[0, -0.24, -0.02]}>
        <mesh position={[0, -0.06, 0]} scale={[0.04, 0.12, 0.04]} material={skin}>
          <cylinderGeometry args={[1, 1.1, 1, 7]} />
        </mesh>
        <mesh position={[0, -0.27, -0.02]} scale={[0.36, 0.22, 0.14]} material={skin}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      </group>
    </>
  );
};

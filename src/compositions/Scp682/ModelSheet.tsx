import { AbsoluteFill, Composition } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { ramp } from "../../cinematic/core/anim";
import { CameraRig, Stage, useShotTime } from "../../cinematic/core/stage";
import { Scp682 } from "../../cinematic/creature/Scp682";
import { Human } from "../../cinematic/people/Human";
import { aiming, idle, shouting, walk } from "../../cinematic/people/poses";

/**
 * Folha de modelo (revisão): giro de câmera em volta do SCP-682 com os
 * parâmetros de animação variando ao longo do tempo.
 */
const Sheet: React.FC = () => {
  const { t } = useShotTime(0);
  const close = t >= 12;
  const a = close ? (t - 12) * 0.6 - 0.2 : t * 0.5 + 0.6;
  const r = close ? 3.2 : 9;
  return (
    <AbsoluteFill style={{ background: CINEMATIC.colors.void }}>
      <Stage fogFar={60}>
        <CameraRig
          position={
            t >= 16
              ? [1.6, 2.5, 7.2]
              : close
                ? [Math.sin(a) * r, 2.4, 4.5 + Math.cos(a) * r]
                : [Math.sin(a) * r, 3.2, Math.cos(a) * r]
          }
          target={close ? [0, 2.0, 4.0] : [0, 1.4, 0.5]}
          fov={50}
          time={t}
          handheld={0}
        />
        <hemisphereLight
          args={[CINEMATIC.colors.sheetSky, CINEMATIC.colors.sheetGround, 0.9]}
        />
        <directionalLight
          position={[4, 8, 5]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight
          position={[-4, 2, 4]}
          color={CINEMATIC.colors.acid}
          intensity={20}
          distance={12}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color={CINEMATIC.colors.concreteDark} />
        </mesh>
        <Scp682
          time={t}
          travel={t * 1.6}
          walk={ramp(t, 2, 3)}
          jaw={
            ramp(t, 4, 5) -
            ramp(t, 6, 7) +
            ramp(t, 13, 14) -
            ramp(t, 15, 16) +
            ramp(t, 16, 17) * 0.12
          }
          plates={ramp(t, 7, 10)}
          wounds={1 - ramp(t, 0, 4)}
          smile={ramp(t, 10, 11) - ramp(t, 12, 12.1) + ramp(t, 16, 17)}
          headLift={close ? 0.5 : ramp(t, 3, 5) * 0.6}
          dripping={1}
          eyeLight
        />
      </Stage>
    </AbsoluteFill>
  );
};

export const Scp682ModelSheet: React.FC = () => (
  <Composition
    id="SCP682-ModelSheet"
    component={Sheet}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 18}
  />
);

/** Elenco: narrador, Daruoxx e segurança (corpo inteiro e rosto). */
const Cast: React.FC = () => {
  const { t } = useShotTime(0);
  const face = t >= 3;
  const fear = face ? Math.min(1, (t - 3) / 1.5) : 0;
  return (
    <AbsoluteFill style={{ background: CINEMATIC.colors.void }}>
      <Stage fogFar={60}>
        <CameraRig
          position={face ? [0.45, 1.66, 1.25] : [0.4, 1.3, 4.6]}
          target={face ? [0, 1.64, 0] : [0, 0.95, 0]}
          fov={face ? 30 : 42}
          time={t}
          handheld={0}
        />
        <hemisphereLight
          args={[CINEMATIC.colors.sheetSky, CINEMATIC.colors.sheetGround, 0.8]}
        />
        <directionalLight position={[2, 4, 5]} intensity={2.4} castShadow />
        <pointLight
          position={[-2, 2, 1]}
          color={CINEMATIC.colors.emergency}
          intensity={6}
          distance={8}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color={CINEMATIC.colors.concreteDark} />
        </mesh>
        <Human
          outfit="narrator"
          pose={face ? idle(t, 0.5) : walk(t * 0.9)}
          position={[face ? 5 : -0.75, 0, 0]}
          expression={{ fear }}
        />
        <Human
          outfit="daruoxx"
          pose={face ? shouting(t) : idle(t)}
          position={[0, 0, 0]}
          expression={{ fear, mouth: face ? 0.8 : 0 }}
        />
        <Human
          outfit="guard"
          pose={aiming(t, 0)}
          position={[face ? -5 : 0.8, 0, -0.4]}
          rotationY={-0.4}
        />
      </Stage>
    </AbsoluteFill>
  );
};

export const Scp682CastSheet: React.FC = () => (
  <Composition
    id="SCP682-CastSheet"
    component={Cast}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 6}
  />
);

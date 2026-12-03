import { AbsoluteFill, Composition, Sequence } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { VIDEO } from "../../config/video";
import { secondsToFrames } from "../../lib/time";
import type { Vec3 } from "../../cinematic/core/anim";
import { setInspectView } from "../../cinematic/core/stage";
import cues from "./cues.json";
import { SHOT_COMPONENTS } from "./shots";

/**
 * Inspeção de um plano (controle de qualidade, não entra no filme): mostra o
 * plano `shot` no instante `at` (s, relógio da narração) a partir de uma câmera
 * livre, para conferir interseções, apoio no chão e continuidade.
 *
 *   npx remotion still SCP682-Inspect out/inspect.png --gl=swangle \
 *     --props='{"shot":"passed","at":93.6,"position":[4,1.5,-6],"target":[0,0.8,-8.5]}'
 */
export type InspectProps = {
  shot: string;
  at: number;
  position: Vec3;
  target: Vec3;
  fov?: number;
  light?: number;
};

const Inspect: React.FC<InspectProps> = ({
  shot,
  at,
  position,
  target,
  fov = 50,
  light = 1.2,
}) => {
  setInspectView({ position, target, fov, light });
  const entry = cues.shots.find(([id]) => id === shot);
  const Shot = SHOT_COMPONENTS[shot];
  if (!entry || !Shot) return null;
  const from = entry[1] as number;
  const to = entry[2] as number;
  const fps = VIDEO.fps;
  const length = secondsToFrames(to, fps) - secondsToFrames(from, fps);
  const local = Math.min(length - 1, Math.round((at - from) * fps));
  return (
    <AbsoluteFill style={{ background: CINEMATIC.colors.void }}>
      <Sequence from={-local} durationInFrames={length}>
        <Shot start={from} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Scp682Inspect: React.FC = () => (
  <Composition
    id="SCP682-Inspect"
    component={Inspect}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={1}
    defaultProps={{
      shot: "plates",
      at: 64,
      position: [6, 4, 12] as Vec3,
      target: [0.5, 1, 7] as Vec3,
      fov: 50,
      light: 1.2,
    }}
  />
);

import React from "react";
import { DOC_LOOK, MOODS } from "../../config";
import { keys, spline3, type Vec3 } from "../../lib/anim";
import { FogBanks } from "../../models/Sets";
import { deckY, Ship } from "../../models/Ship";
import { Afloat } from "../../models/ShipAfloat";
import { CameraRig } from "../../world/CameraRig";
import { Environment } from "../../world/Environment";
import { Ocean } from "../../world/Ocean";
import type { SeaState } from "../../world/waves";
import { useShotClock, type ShotProps } from "./common";

export const GHOST_SEA: SeaState = { amp: 0.45, speed: 0.8, choppy: 0.5 };

/** Navio fantasma: velas rasgadas, leme girando sozinho, porta batendo. */
export const GhostShip: React.FC<{ t: number; heading?: number; pos?: Vec3; damp?: number }> = ({
  t,
  heading = 0.25,
  pos = [0, 0, 0],
  damp = 1,
}) => (
  <Afloat position={pos} heading={heading + Math.sin(t * 0.15) * 0.06} time={t} sea={GHOST_SEA} damp={damp}>
    <Ship
      time={t}
      sails="ghost"
      lifeboat={false}
      wind={0.4}
      wheelAngle={Math.sin(t * 0.6) * 1.4}
      doorOpen={0.35 + Math.sin(t * 1.1) * 0.3}
    />
  </Afloat>
);

/** 1A — a câmera atravessa a neblina e encontra o navio à deriva. */
export const S1Approach: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.fogDawn;
  const fogFar = keys(f, [
    { f: 0, v: 70 },
    { f: 110, v: 170 },
    { f: 200, v: 230 },
  ]);
  const cam = spline3(f, [
    { f: 0, v: [-75, 2.4, 52] },
    { f: 70, v: [-48, 3.2, 34] },
    { f: 130, v: [-24, 9, 26] },
    { f: 210, v: [8, 24, 34] },
  ]);
  const target = spline3(f, [
    { f: 0, v: [0, 6, 0] },
    { f: 120, v: [0, 7, 0] },
    { f: 210, v: [2, 8, 0] },
  ]);
  return (
    <>
      <Environment mood={{ ...mood, fogFar }} sunDir={[-0.6, 0.45, -0.5]} focus={[0, 0, 0]} shadowRadius={26} />
      <CameraRig position={cam} target={target} fov={DOC_LOOK.cameraFov} roll={Math.sin(f * 0.02) * 0.015} />
      <Ocean time={t} sea={GHOST_SEA} color={mood.water} deepColor={mood.waterDeep} center={[cam[0] * 0.6, cam[2] * 0.6]} />
      <GhostShip t={t} />
      <FogBanks time={t} count={18} radius={90} opacity={0.3} color="#cdd6da" />
    </>
  );
};

/** 1B — deslizando pelo convés vazio até o leme que gira sozinho. */
export const S1Deck: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.fogDawn;
  const d = deckY(0) - 0.5;
  const cam = spline3(f, [
    { f: 0, v: [10, d + 2.6, -2.4] },
    { f: 50, v: [3.5, d + 3.6, -2.7] },
    { f: 100, v: [-3.5, d + 5.0, -2.6] },
  ]);
  const target: Vec3 = spline3(f, [
    { f: 0, v: [0, d + 1.2, 0] },
    { f: 50, v: [-6, d + 1.3, 0] },
    { f: 100, v: [-13.2, d + 1.3, 0] },
  ]);
  return (
    <>
      <Environment mood={{ ...mood, fogNear: 14, fogFar: 130 }} sunDir={[-0.6, 0.45, -0.5]} focus={[-4, 2, 0]} shadowRadius={16} />
      <CameraRig position={cam} target={target} fov={46} roll={Math.sin(f * 0.05) * 0.02} />
      <Ocean time={t} sea={GHOST_SEA} color={mood.water} deepColor={mood.waterDeep} />
      <GhostShip t={t} heading={0} damp={0.6} />
      <FogBanks time={t} count={12} radius={60} opacity={0.25} color="#cdd6da" seed={9} />
    </>
  );
};

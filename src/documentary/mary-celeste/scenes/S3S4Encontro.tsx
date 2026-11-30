import React from "react";
import { MOODS } from "../../config";
import { CAST } from "../../cast";
import { keys, range, spline3, walkPath, type Vec3 } from "../../lib/anim";
import {
  Character,
  climbPose,
  idlePose,
  locomotion,
  pointArm,
  rowPose,
  withPose,
} from "../../models/Character";
import { Rowboat } from "../../models/Rowboat";
import { CabinInterior, FogBanks } from "../../models/Sets";
import { deckY, Ship } from "../../models/Ship";
import { Afloat } from "../../models/ShipAfloat";
import { CameraRig } from "../../world/CameraRig";
import { Environment } from "../../world/Environment";
import { Ocean } from "../../world/Ocean";
import type { SeaState } from "../../world/waves";
import { GhostShip } from "./S1Gancho";
import { useShotClock, type ShotProps } from "./common";

const SEA: SeaState = { amp: 0.5, speed: 0.9, choppy: 0.6 };
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** 3A — o vigia do Dei Gratia aponta para o navio vagando no horizonte. */
export const S3Sighting: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.openSea;
  const dg: Vec3 = [-20 + f * 0.07, 0, 0];
  const mc: Vec3 = [110, 0, -75];
  const lookLocal: Vec3 = [10.5, deckY(10.5), -2.0];
  const L: Vec3 = [dg[0] + lookLocal[0], lookLocal[1] - 0.5, lookLocal[2]];
  const u = norm([mc[0] - L[0], 0, mc[2] - L[2]]);
  const side: Vec3 = [-u[2], 0, u[0]];
  const heading = Math.atan2(u[0], u[2]);
  const pointT = range(f, 20, 34);
  const cam: Vec3 = [
    L[0] - u[0] * 3.4 + side[0] * 1.1 - range(f, 0, 60) * u[0] * 0.8,
    L[1] + 2.2,
    L[2] - u[2] * 3.4 + side[2] * 1.1 - range(f, 0, 60) * u[2] * 0.8,
  ];
  const tgtNear: Vec3 = [L[0] + u[0] * 12, L[1] + 1.2, L[2] + u[2] * 12];
  const z = range(f, 55, 125);
  const target: Vec3 = [
    tgtNear[0] + (mc[0] - tgtNear[0]) * z,
    tgtNear[1] + (6 - tgtNear[1]) * z,
    tgtNear[2] + (mc[2] - tgtNear[2]) * z,
  ];
  const fov = keys(f, [
    { f: 0, v: 50 },
    { f: 55, v: 46 },
    { f: 125, v: 14 },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[0.4, 0.55, 0.6]} focus={[dg[0] + 6, 2, 0]} shadowRadius={22} />
      <CameraRig position={cam} target={target} fov={fov} />
      <Ocean time={t} sea={SEA} color={mood.water} deepColor={mood.waterDeep} center={[dg[0] + 30, -20]} size={320} />
      <Afloat position={dg} time={t} sea={SEA} damp={0.6}>
        <Ship time={t} variant="deiGratia" sails="set" wind={1}>
          <Character
            position={lookLocal}
            heading={heading}
            pose={withPose(idlePose(f, 1), { ...pointArm, headX: -0.1, spine: 0.08 }, pointT)}
            look={CAST.lookout}
          />
          <Character position={[7.8, deckY(7.8), 1.8]} heading={Math.PI / 2} pose={idlePose(f, 2)} look={CAST.boarder1} />
          <Character position={[-12.8, deckY(-12.8), 0]} heading={Math.PI / 2} pose={idlePose(f, 3)} look={CAST.boarder2} />
        </Ship>
      </Afloat>
      <GhostShip t={t} pos={mc} heading={0.9} />
    </>
  );
};

/** 3B — dois homens remam até o navio e sobem a bordo. */
export const S3Boarding: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.openSea;
  const boatZ = keys(f, [
    { f: 0, v: 24 },
    { f: 52, v: 6.4 },
  ]);
  const boatX = -3.2;
  const rowing = f < 50;
  const climbY = keys(f, [
    { f: 50, v: 0.15 },
    { f: 82, v: 1.75 },
  ]);
  const climbZ = keys(f, [
    { f: 46, v: 6.2 },
    { f: 54, v: 4.45 },
  ]);
  const cam = spline3(f, [
    { f: 0, v: [-13, 1.3, 22] },
    { f: 50, v: [-10.5, 1.6, 13.5] },
    { f: 90, v: [-8.5, 2.6, 11] },
  ]);
  const target = spline3(f, [
    { f: 0, v: [boatX, 1, 18] },
    { f: 50, v: [boatX, 1.4, 7] },
    { f: 90, v: [boatX, 2.6, 4.5] },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[0.4, 0.55, 0.6]} focus={[-3, 1, 6]} shadowRadius={16} />
      <CameraRig position={cam} target={target} fov={44} />
      <Ocean time={t} sea={SEA} color={mood.water} deepColor={mood.waterDeep} />
      <GhostShip t={t} heading={0} damp={0.3} />
      {/* escada de corda */}
      {[-0.3, 0.3].map((dx) => (
        <mesh key={dx} position={[boatX + dx, 1.0, 4.12]}>
          <cylinderGeometry args={[0.02, 0.02, 2.4, 3]} />
          <meshStandardMaterial color="#3a2e22" />
        </mesh>
      ))}
      <Afloat position={[boatX, 0, boatZ]} heading={Math.PI / 2} time={t} sea={SEA} length={4.6} beam={1.7} sink={0.1}>
        <Rowboat oars rowPhase={rowing ? f : 0} color="#b9ae95">
          <Character position={[0.6, 0, 0]} heading={-Math.PI / 2} pose={rowing ? rowPose(f) : withPose(rowPose(0), { spine: 0, headX: -0.4 })} look={CAST.boarder2} />
          {f < 46 ? (
            <Character position={[-0.6, 0, 0]} heading={-Math.PI / 2} pose={rowPose(f + 2)} look={CAST.boarder1} />
          ) : null}
        </Rowboat>
      </Afloat>
      {f >= 46 ? (
        <Character position={[boatX, climbY, climbZ]} heading={Math.PI} pose={climbPose(f)} look={CAST.boarder1} />
      ) : null}
    </>
  );
};

/** 4A — no convés deserto; um deles abre a porta da cabine. */
export const S4Deck: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.openSea;
  const d = deckY(0) - 0.5;
  const b1 = walkPath(f, [
    { f: 0, p: [3.5, deckY(3.5), 2.7] },
    { f: 36, p: [-4.35, deckY(-4.3), 1.0], face: -Math.PI / 2 },
    { f: 80, p: [-4.35, deckY(-4.3), 1.0], face: -Math.PI / 2 },
  ]);
  const b2 = walkPath(f, [
    { f: 0, p: [6, deckY(6), -2.3] },
    { f: 50, p: [-1.5, deckY(-1.5), -2.2] },
    { f: 80, p: [-1.5, deckY(-1.5), -2.2], face: -2.2 },
  ]);
  const open = range(f, 40, 58);
  const p1 = withPose(locomotion(b1.dist, b1.speed, f, 1), { rShoulder: [-1.3, -0.1], rElbow: -0.2 }, range(f, 34, 42) * (1 - range(f, 58, 66)));
  const p2 = withPose(locomotion(b2.dist, b2.speed, f, 2), { headY: Math.sin(f * 0.08) * 0.8, headX: -0.2 });
  const cam = spline3(f, [
    { f: 0, v: [-8.6, d + 1.7, 3.2] },
    { f: 70, v: [-7.4, d + 1.8, 3.1] },
  ]);
  const target = spline3(f, [
    { f: 0, v: [2.5, d + 1.4, 1.5] },
    { f: 40, v: [-2, d + 1.3, 1.2] },
    { f: 70, v: [-4.8, d + 1.2, 0.9] },
  ]);
  return (
    <>
      <Environment mood={{ ...mood, fogNear: 30, fogFar: 200 }} sunDir={[0.5, 0.55, 0.45]} focus={[-1, 2, 0]} shadowRadius={14} />
      <CameraRig position={cam} target={target} fov={48} roll={Math.sin(f * 0.04) * 0.015} />
      <Ocean time={t} sea={SEA} color={mood.water} deepColor={mood.waterDeep} />
      <Afloat position={[0, 0, 0]} time={t} sea={SEA} damp={0.5}>
        <Ship time={t} sails="ghost" wind={0.4} lifeboat={false} doorOpen={open} wheelAngle={Math.sin(t * 0.6) * 1.4}>
          <Character position={b1.pos} heading={b1.heading} pose={p1} look={CAST.boarder1} />
          <Character position={b2.pos} heading={b2.heading} pose={p2} look={CAST.boarder2} />
        </Ship>
      </Afloat>
      <FogBanks time={t} count={8} radius={80} opacity={0.2} color="#dfe6e9" />
    </>
  );
};

/** 4B — dentro da cabine: mantimentos, baús, roupas. Tudo no lugar. */
export const S4Cabin: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.interior;
  const b1 = walkPath(f, [
    { f: 0, p: [1.9, 0.05, 2.9] },
    { f: 60, p: [0.1, 0.05, 0.4], face: Math.PI },
    { f: 140, p: [0.1, 0.05, 0.4], face: Math.PI },
  ]);
  const look = keys(f, [
    { f: 60, v: 0 },
    { f: 80, v: -1.0 },
    { f: 105, v: -1.0 },
    { f: 125, v: 1.0 },
  ]);
  const pose = withPose(locomotion(b1.dist, b1.speed, f, 1), {
    rShoulder: [-1.2, -0.15],
    rElbow: -0.6,
    headY: look,
    spineTwist: look * 0.3,
  });
  const cam = spline3(f, [
    { f: 0, v: [2.6, 1.8, 4.0] },
    { f: 80, v: [1.0, 1.65, 3.6] },
    { f: 140, v: [-0.9, 1.55, 3.3] },
  ]);
  const target = spline3(f, [
    { f: 0, v: [1.2, 1.2, 1.0] },
    { f: 80, v: [-0.4, 1.0, -0.6] },
    { f: 140, v: [-1.2, 0.9, 0.4] },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[0.4, 0.7, 1]} focus={[0, 0.5, 0]} shadowRadius={6} />
      <spotLight position={[2.5, 2.2, 4.5]} angle={0.7} penumbra={0.8} intensity={22} distance={14} color="#dfe8f0" castShadow target-position={[0, 0, 0]} />
      <CameraRig position={cam} target={target} fov={50} roll={Math.sin(f * 0.05) * 0.01} />
      <CabinInterior time={t} />
      <Character position={b1.pos} heading={b1.heading} pose={pose} look={CAST.boarder1} holding="lantern" />
    </>
  );
};

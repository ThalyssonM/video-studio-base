import React from "react";
import { MOODS } from "../../config";
import { CAST } from "../../cast";
import { keys, range, spline3, walkPath, type Vec3 } from "../../lib/anim";
import { blendPose, Character, climbPose, crouchPose, idlePose, locomotion, withPose } from "../../models/Character";
import { CabinInterior, FloodedHold } from "../../models/Sets";
import { deckY, Ship, SHIP } from "../../models/Ship";
import { Afloat } from "../../models/ShipAfloat";
import { CameraRig } from "../../world/CameraRig";
import { Environment } from "../../world/Environment";
import { Ocean } from "../../world/Ocean";
import type { SeaState } from "../../world/waves";
import { useShotClock, type ShotProps } from "./common";

const SEA: SeaState = { amp: 0.5, speed: 0.9, choppy: 0.6 };

const DeckSet: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const mood = MOODS.openSea;
  return (
    <>
      <Ocean time={t} sea={SEA} color={mood.water} deepColor={mood.waterDeep} />
      <Afloat position={[0, 0, 0]} time={t} sea={SEA} damp={0.45}>
        <Ship time={t} sails="ghost" wind={0.4} lifeboat={false} doorOpen={1} pumpDismantled wheelAngle={Math.sin(t * 0.6) * 1.4}>
          {children}
        </Ship>
      </Afloat>
    </>
  );
};

/** 5A — o bote sumiu: calços vazios e cabos soltos sobre a escotilha. */
export const S5Lifeboat: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const d = deckY(0) - 0.5;
  const hx = SHIP.hatch.x;
  const b2 = walkPath(f, [
    { f: 0, p: [5.5, deckY(5.5), 2.9] },
    { f: 34, p: [hx + 0.3, deckY(hx), 2.25], face: Math.PI },
    { f: 90, p: [hx + 0.3, deckY(hx), 2.25], face: Math.PI },
  ]);
  const crouch = range(f, 34, 46);
  const pose = blendPose(locomotion(b2.dist, b2.speed, f, 2), crouchPose(f), crouch);
  const cam = spline3(f, [
    { f: 0, v: [6.5, d + 1.5, 4.6] },
    { f: 80, v: [4.4, d + 1.6, 3.3] },
  ]);
  const target: Vec3 = [hx, d + 0.7, 0.2];
  return (
    <>
      <Environment mood={MOODS.openSea} sunDir={[0.5, 0.6, 0.45]} focus={[hx, 2, 0]} shadowRadius={9} />
      <CameraRig position={cam} target={target} fov={46} />
      <DeckSet t={t}>
        <Character position={b2.pos} heading={b2.heading} pose={pose} look={CAST.boarder2} />
      </DeckSet>
    </>
  );
};

/** 5B — o estojo do sextante e a caixa do cronômetro estão vazios. */
export const S5Instruments: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const open = range(f, 8, 32);
  const reach = range(f, 0, 10) * (1 - range(f, 34, 46));
  const pose = withPose(idlePose(f, 1), {
    spine: 0.35,
    headX: 0.45,
    lShoulder: [-1.0, 0.2],
    lElbow: -0.5,
    rShoulder: [-1.2, -0.1],
    rElbow: -0.3,
  }, 0.4 + reach * 0.6);
  const cam = spline3(f, [
    { f: 0, v: [2.4, 1.9, 0.5] },
    { f: 70, v: [2.1, 1.75, 0.1] },
  ]);
  return (
    <>
      <Environment mood={MOODS.interior} sunDir={[0.4, 0.7, 1]} focus={[0.8, 0.8, -1.3]} shadowRadius={4} />
      <pointLight position={[0.4, 1.6, -0.6]} intensity={6} distance={6} color="#ffb766" />
      <spotLight position={[2.5, 2.2, 3]} angle={0.6} penumbra={0.8} intensity={16} distance={12} color="#dfe8f0" />
      <CameraRig position={cam} target={[0.7, 0.95, -1.3]} fov={44} />
      <CabinInterior time={t} caseOpen={open} />
      <Character position={[0.25, 0.05, -0.75]} heading={Math.PI - 0.7} pose={pose} look={CAST.boarder1} />
    </>
  );
};

/** 5C — no porão, cerca de um metro de água entre os barris. */
export const S5Hold: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const y = keys(f, [
    { f: 0, v: 3.3 },
    { f: 48, v: 0.15 },
  ]);
  const x = 2.6 - 0.25 * ((y / 0.5) * 0.5 - 2) * 0.4;
  const pose = f < 48 ? climbPose(-f) : withPose(idlePose(f, 3), { rShoulder: [-1.3, -0.1], rElbow: -0.6, headX: 0.3 });
  const cam = spline3(f, [
    { f: 0, v: [-4.5, 2.4, 3.6] },
    { f: 60, v: [-3.2, 1.9, 3.0] },
  ]);
  return (
    <>
      <Environment mood={MOODS.interior} sunDir={[0.2, 1, 0.05]} focus={[2, 0, 0]} shadowRadius={8} />
      <spotLight position={[2, 9, 0]} angle={0.28} penumbra={0.6} intensity={140} distance={20} color="#fff0d2" castShadow />
      <pointLight position={[x + 0.3, y + 1.3, 0.3]} intensity={8} distance={8} color="#ffb766" />
      <CameraRig position={cam} target={[1.8, 1.3, 0]} fov={52} />
      <FloodedHold time={t} waterColor="#2f4a44" />
      <Character position={[x - 0.35, y, 0]} heading={Math.PI / 2} pose={pose} look={CAST.boarder2} holding={f >= 48 ? "lantern" : "none"} />
    </>
  );
};

/** 5D — uma das bombas, desmontada no convés. */
export const S5Pump: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const d = deckY(0) - 0.5;
  const p = SHIP.pump;
  const a = 0.5 + f * 0.012;
  const cam: Vec3 = [p.x + Math.cos(a) * 3.2, d + 1.5 - f * 0.004, p.z + Math.sin(a) * 3.2];
  return (
    <>
      <Environment mood={MOODS.openSea} sunDir={[0.5, 0.6, 0.45]} focus={[p.x, 2, p.z]} shadowRadius={7} />
      <CameraRig position={cam} target={[p.x, d + 0.35, p.z]} fov={44} />
      <DeckSet t={t}>
        <Character position={[p.x - 0.9, deckY(p.x), p.z + 0.8]} heading={2.2} pose={crouchPose(f)} look={CAST.boarder1} />
      </DeckSet>
    </>
  );
};

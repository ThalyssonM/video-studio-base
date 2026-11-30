import React from "react";
import { MOODS } from "../../config";
import { CAST } from "../../cast";
import { clamp, keys, noise1, range, spline3, walkPath, type Vec3 } from "../../lib/anim";
import {
  alarmPose,
  blendPose,
  Character,
  climbPose,
  idlePose,
  locomotion,
  pointArm,
  rowPose,
  sitPose,
  withPose,
  type Look,
} from "../../models/Character";
import { Rowboat } from "../../models/Rowboat";
import { FogBanks, Splash, TropicalReef } from "../../models/Sets";
import { deckY, Ship, SHIP } from "../../models/Ship";
import { Afloat } from "../../models/ShipAfloat";
import { CameraRig } from "../../world/CameraRig";
import { Environment } from "../../world/Environment";
import { Ocean } from "../../world/Ocean";
import type { SeaState } from "../../world/waves";
import { GhostShip } from "./S1Gancho";
import { useShotClock, type ShotProps } from "./common";

const STORM: SeaState = { amp: 0.85, speed: 1.1, choppy: 0.8 };

/** As 10 pessoas a bordo (capitão, esposa, filha e 7 tripulantes). */
const PEOPLE: Look[] = [CAST.wife, CAST.child, ...CAST.crew, CAST.captain];

/** Lugares no bote (coordenadas locais do bote). */
const SEATS: Vec3[] = [
  [-1.5, 0, 0.35],
  [-1.5, 0, -0.35],
  [-0.9, 0, 0.4],
  [-0.9, 0, -0.4],
  [-0.3, 0, 0.42],
  [-0.3, 0, -0.42],
  [0.35, 0, 0.42],
  [0.35, 0, -0.42],
  [1.0, 0, 0],
  [1.6, 0, 0],
];

const Lifeboat10: React.FC<{ f: number; seated: number; rowing?: boolean }> = ({ f, seated, rowing = false }) => (
  <Rowboat oars={rowing} rowPhase={rowing ? f : undefined} color="#e9e1cf">
    {PEOPLE.slice(0, seated).map((look, i) => {
      const s = SEATS[i];
      const rower = rowing && (i === 6 || i === 7);
      return (
        <Character
          key={i}
          position={[s[0], s[1], s[2]]}
          heading={rower ? -Math.PI / 2 : Math.PI / 2 + (i % 2 ? 0.3 : -0.3)}
          pose={rower ? rowPose(f + i) : withPose(sitPose(f + i * 7), { headY: Math.sin(f * 0.03 + i) * 0.4 })}
          look={look}
        />
      );
    })}
  </Rowboat>
);

/** 6A — (hipótese) o capitão mede a água no porão e se alarma. */
export const S6Captain: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.stormDusk;
  const d = deckY(0) - 0.5;
  const p = SHIP.pump;
  const lift = range(f, 0, 26);
  const read = range(f, 26, 34);
  const alarm = range(f, 40, 50);
  const base = withPose(idlePose(f, 1), {
    rShoulder: [-0.3 - lift * 1.6, -0.1],
    rElbow: -0.2 - lift * 0.9,
    spine: 0.25 - lift * 0.2,
    headX: 0.3 * read - 0.2 * lift,
  });
  const pose = blendPose(base, withPose(base, alarmPose(f)), alarm);
  const cam = spline3(f, [
    { f: 0, v: [p.x + 2.6, d + 1.9, p.z + 2.6] },
    { f: 70, v: [p.x + 1.7, d + 1.75, p.z + 2.0] },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[-0.3, 0.5, 0.7]} focus={[p.x, 2, p.z]} shadowRadius={8} />
      <CameraRig position={cam} target={[p.x + 0.4, d + 1.55, p.z]} fov={44} roll={Math.sin(f * 0.06) * 0.03} />
      <Ocean time={t} sea={STORM} color={mood.water} deepColor={mood.waterDeep} />
      <Afloat position={[0, 0, 0]} time={t} sea={STORM} damp={0.4}>
        <Ship time={t} sails="set" wind={0.8} lanternOn>
          <Character position={[p.x + 0.6, deckY(p.x), p.z]} heading={-Math.PI / 2 - 0.4} pose={pose} look={CAST.captain} holding={alarm < 0.5 ? "rod" : "none"} />
        </Ship>
      </Afloat>
    </>
  );
};

/** 6B — todos correm para o bote ao lado do navio. */
export const S6Abandon: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.stormDusk;
  const d = deckY(0) - 0.5;
  const starts: Vec3[] = [
    [-3.5, 0, 2.4],
    [-3.0, 0, 2.9],
    [6.0, 0, 1.4],
    [5.5, 0, -1.0],
    [9.5, 0, 1.0],
    [-12.5, 0, 0.5],
    [3.4, 0, 2.6],
    [7.5, 0, -2.0],
    [-1.5, 0, 0.6],
    [-1.0, 0, 2.2],
  ];
  const railX = [-1.6, -1.2, 0.0, 0.4, 0.8, -0.8, 1.2, 1.6, -0.4, -2.0];
  let seated = 0;
  const people = PEOPLE.map((look, i) => {
    const isCaptain = i === PEOPLE.length - 1;
    const isChild = i === 1;
    const t0 = isCaptain ? 34 : i * 3.2;
    const runEnd = t0 + 24;
    const climbEnd = runEnd + 12;
    if (f >= climbEnd) {
      seated++;
      return null;
    }
    const s = starts[i];
    const rail: Vec3 = [railX[i], deckY(railX[i]), -3.2];
    const w = walkPath(f, [
      { f: t0, p: [s[0], deckY(s[0]), s[2]] },
      { f: runEnd, p: rail, face: Math.PI },
    ]);
    const run = isChild ? 0.3 : 0.9;
    let pose = locomotion(w.dist * (isChild ? 1.8 : 1), w.speed * (isChild ? 1.8 : 1), f, i, run);
    let pos = w.pos;
    if (isCaptain && f < t0) pose = withPose(idlePose(f, 9), { ...pointArm, rShoulder: [-1.6, -0.9] });
    if (f > runEnd) {
      const k = clamp((f - runEnd) / 12);
      pose = climbPose(-f * 1.5);
      pos = [rail[0], rail[1] + 0.2 - k * 2.4, -4.25];
      return <Character key={i} position={pos} heading={0} pose={pose} look={look} />;
    }
    return <Character key={i} position={pos} heading={w.heading} pose={pose} look={look} />;
  });
  const cam = spline3(f, [
    { f: 0, v: [-6, d + 10, 8] },
    { f: 70, v: [-4.5, d + 9, 6.5] },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[-0.3, 0.5, 0.7]} focus={[0, 2, -1]} shadowRadius={16} />
      <CameraRig position={cam} target={[0.3, d - 0.5, -3.8]} fov={48} />
      <Ocean time={t} sea={STORM} color={mood.water} deepColor={mood.waterDeep} />
      <Afloat position={[0, 0, 0]} time={t} sea={STORM} damp={0.4}>
        <Ship time={t} sails="set" wind={0.8} lifeboat={false} lanternOn>
          {people}
          <group position={[-0.2, 0.25, -5.4]}>
            <Lifeboat10 f={f} seated={seated} />
          </group>
        </Ship>
      </Afloat>
    </>
  );
};

/** 6C — o bote se afasta; o navio continua flutuando. */
export const S6Away: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.stormDusk;
  const boatZ = keys(f, [
    { f: 0, v: -7 },
    { f: 80, v: -19 },
  ], );
  const shipX = -f * 0.06;
  const cam = spline3(f, [
    { f: 0, v: [7, 3.2, -27] },
    { f: 80, v: [5, 3.6, -31] },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[0.4, 0.5, -0.7]} focus={[0, 2, -10]} shadowRadius={22} />
      <CameraRig position={cam} target={[-0.5, 3.0, -10]} fov={44} roll={Math.sin(f * 0.05) * 0.02} />
      <Ocean time={t} sea={STORM} color={mood.water} deepColor={mood.waterDeep} center={[0, -15]} />
      <Afloat position={[shipX, 0, 0]} heading={0.1} time={t} sea={STORM}>
        <Ship time={t} sails="set" wind={0.7} lifeboat={false} lanternOn />
      </Afloat>
      <Afloat position={[0.5, 0, boatZ]} heading={Math.PI / 2} time={t} sea={STORM} length={4.6} beam={1.7} sink={0.1}>
        <Lifeboat10 f={f} seated={10} rowing />
      </Afloat>
    </>
  );
};

/** 6D — vista aérea: o bote desaparece na neblina. */
export const S6Vanish: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.stormDusk;
  const boatZ = -20 - f * 0.12;
  const fogFar = keys(f, [
    { f: 0, v: 220 },
    { f: 40, v: 170 },
    { f: 78, v: 30 },
  ]);
  const cam = spline3(f, [
    { f: 0, v: [14, 30, -6] },
    { f: 80, v: [10, 36, -14] },
  ]);
  return (
    <>
      <Environment mood={{ ...mood, fogNear: 6, fogFar }} sunDir={[-0.3, 0.5, 0.7]} focus={[0, 0, boatZ]} shadowRadius={14} />
      <CameraRig position={cam} target={[0, 0, boatZ - 4]} fov={40} />
      <Ocean time={t} sea={STORM} color={mood.water} deepColor={mood.waterDeep} center={[0, boatZ]} />
      <Afloat position={[0.5, 0, boatZ]} heading={Math.PI / 2} time={t} sea={STORM} length={4.6} beam={1.7} sink={0.1}>
        <Lifeboat10 f={f + 80} seated={10} rowing />
      </Afloat>
      <FogBanks time={t} count={10} radius={45} y={0.5} opacity={0.3} color="#9aa5ad" center={[0, 0, boatZ - 30]} seed={4} />
    </>
  );
};

/** 7A — Haiti, 1885: o navio é lançado contra o recife. */
export const S7Reef: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.tropical;
  const sea: SeaState = { amp: 0.35, speed: 1, choppy: 0.5 };
  const IMPACT = 74;
  const start: Vec3 = [-44, 0, -21];
  const hit: Vec3 = [-4, 0, -1.6];
  const heading = Math.atan2(-(hit[2] - start[2]), hit[0] - start[0]);
  const dir: Vec3 = [Math.cos(heading), 0, -Math.sin(heading)];
  const pre = clamp(f / IMPACT);
  const slide = f > IMPACT ? 2.4 * (1 - Math.exp(-(f - IMPACT) / 6)) : 0;
  const pos: Vec3 =
    f <= IMPACT
      ? [start[0] + (hit[0] - start[0]) * pre, 0, start[2] + (hit[2] - start[2]) * pre]
      : [hit[0] + dir[0] * slide, 0, hit[2] + dir[2] * slide];
  const jolt = f > IMPACT ? Math.exp(-(f - IMPACT) / 8) * Math.sin((f - IMPACT) * 0.9) : 0;
  const settle = range(f, IMPACT, IMPACT + 40);
  const shake = f > IMPACT ? Math.exp(-(f - IMPACT) / 10) * 0.35 : 0;
  const cam0 = spline3(f, [
    { f: 0, v: [-52, 6, 22] },
    { f: IMPACT, v: [-26, 8, 34] },
    { f: 185, v: [-18, 13, 42] },
  ]);
  const cam: Vec3 = [cam0[0] + noise1(f * 0.7, 1) * shake, cam0[1] + noise1(f * 0.7, 2) * shake, cam0[2]];
  const target: Vec3 = [pos[0] + dir[0] * 4, 4.5, pos[2] + dir[2] * 4];
  const bow: Vec3 = [hit[0] + dir[0] * 14, 1, hit[2] + dir[2] * 14];
  const helmsman = withPose(idlePose(f, 5), { lShoulder: [-1.3, 0.2], rShoulder: [-1.3, -0.2], lElbow: -0.5, rElbow: -0.5, spine: 0.1 - jolt * 0.4 });
  return (
    <>
      <Environment mood={mood} sunDir={[-0.5, 0.6, 0.5]} focus={[pos[0], 2, pos[2]]} shadowRadius={22} />
      <CameraRig position={cam} target={target} fov={46} roll={noise1(f * 0.9, 3) * shake * 0.05} />
      <Ocean time={t} sea={sea} color={mood.water} deepColor={mood.waterDeep} center={[-8, 0]} size={300} />
      <TropicalReef time={t} />
      <Afloat
        position={pos}
        heading={heading + settle * 0.12}
        time={t}
        sea={sea}
        damp={1 - settle * 0.85}
        sink={0.5 - settle * 0.5}
        extraPitch={settle * 0.09 + jolt * 0.05}
        extraRoll={settle * 0.2 + jolt * 0.06}
      >
        <Ship time={t} sails="set" wind={1 - settle * 0.6} wheelAngle={f > IMPACT ? Math.sin((f - IMPACT) * 0.4) * Math.exp(-(f - IMPACT) / 20) * 2 : -0.2}>
          <Character position={[SHIP.wheelX + 0.9, deckY(SHIP.wheelX + 0.9), 0]} heading={Math.PI / 2} pose={helmsman} look={CAST.crew[4]} />
        </Ship>
      </Afloat>
      <Splash t={(f - IMPACT) / 30} origin={bow} count={46} power={1.1} seed={3} />
      <Splash t={(f - IMPACT - 4) / 30} origin={[bow[0] - dir[0] * 6, 0.5, bow[2] - dir[2] * 6 + 3]} count={24} power={0.8} seed={8} />
    </>
  );
};

/** 7B — de volta a 1872: o navio fantasma some na neblina. */
export const S7Epilogue: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.fogDawn;
  const cam = spline3(f, [
    { f: 0, v: [-16, 3.5, 16] },
    { f: 140, v: [-52, 20, 58] },
  ]);
  const fogFar = keys(f, [
    { f: 0, v: 200 },
    { f: 140, v: 95 },
  ]);
  return (
    <>
      <Environment mood={{ ...mood, fogFar }} sunDir={[-0.6, 0.45, -0.5]} focus={[0, 0, 0]} shadowRadius={26} />
      <CameraRig position={cam} target={[2, 8, 0]} fov={42} />
      <Ocean time={t} sea={{ amp: 0.45, speed: 0.8, choppy: 0.5 }} color={mood.water} deepColor={mood.waterDeep} center={[-20, 20]} />
      <GhostShip t={t} pos={[f * 0.03, 0, 0]} />
      <FogBanks time={t} count={18} radius={90} opacity={0.3} color="#cdd6da" />
    </>
  );
};

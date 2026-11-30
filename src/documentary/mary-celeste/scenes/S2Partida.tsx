import React from "react";
import { MOODS } from "../../config";
import { clamp, keys, range, spline3, walkPath, type Vec3 } from "../../lib/anim";
import { CAST } from "../../cast";
import {
  Character,
  climbPose,
  crouchPose,
  idlePose,
  locomotion,
  pointArm,
  pullRopePose,
  pushPose,
  waveArm,
  withPose,
} from "../../models/Character";
import { Harbor } from "../../models/Sets";
import { Barrel, deckY, Ship } from "../../models/Ship";
import { Afloat } from "../../models/ShipAfloat";
import { CameraRig } from "../../world/CameraRig";
import { Environment } from "../../world/Environment";
import { Ocean } from "../../world/Ocean";
import type { SeaState } from "../../world/waves";
import { useShotClock, type ShotProps } from "./common";

const HARBOR_SEA: SeaState = { amp: 0.12, speed: 0.7, choppy: 0.2 };
const DOCK_Y = 1.45;

/** Barril deitado rolando (eixo Z) a partir da distância percorrida. */
const RollingBarrel: React.FC<{ pos: Vec3; dist: number }> = ({ pos, dist }) => (
  <group position={[pos[0], pos[1] + 0.36, pos[2]]} rotation={[0, 0, -dist / 0.36]}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      <Barrel position={[0, -0.45, 0]} />
    </group>
  </group>
);

const HarborWorld: React.FC<{ t: number; unfurl: number; children?: React.ReactNode; hatchOpen?: number }> = ({
  t,
  unfurl,
  children,
  hatchOpen = 1,
}) => {
  const mood = MOODS.harbor;
  return (
    <>
      <Ocean time={t} sea={HARBOR_SEA} color={mood.water} deepColor={mood.waterDeep} segments={60} />
      <Harbor time={t} />
      <Afloat position={[0, 0, 0]} time={t} sea={HARBOR_SEA} damp={0.5}>
        <Ship time={t} sails="set" unfurl={unfurl} wind={0.5} hatchOpen={hatchOpen} lifeboat>
          {children}
        </Ship>
      </Afloat>
      {/* prancha de embarque */}
      <mesh castShadow receiveShadow position={[-0.6, 1.75, 5.2]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.1, 0.12, 3.4]} />
        <meshStandardMaterial color="#7a5a3a" flatShading />
      </mesh>
    </>
  );
};

/** 2A — no cais, marinheiros rolam barris de álcool até a prancha. */
export const S2Dock: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.harbor;
  const z1 = 9.2;
  const z2 = 10.6;
  const a = walkPath(f, [
    { f: 0, p: [-15, DOCK_Y, z1] },
    { f: 150, p: [-2.4, DOCK_Y, z1] },
  ]);
  const b = walkPath(f, [
    { f: 0, p: [-21, DOCK_Y, z2] },
    { f: 160, p: [-7, DOCK_Y, z2] },
  ]);
  const barrelA: Vec3 = [a.pos[0] + 0.85, DOCK_Y, z1];
  const barrelB: Vec3 = [b.pos[0] + 0.85, DOCK_Y, z2];
  // barril descendo para o porão pela escotilha (talha)
  const hang = keys(f, [
    { f: 0, v: 3.2 },
    { f: 150, v: -0.8 },
  ]);
  const cam = spline3(f, [
    { f: 0, v: [-19, 2.5, 15.5] },
    { f: 90, v: [-12, 3.0, 15.2] },
    { f: 168, v: [-6.5, 4.2, 15.6] },
  ]);
  const target: Vec3 = [a.pos[0] + 2.5, 2.4 + range(f, 60, 168) * 1.5, 7];
  return (
    <>
      <Environment mood={mood} sunDir={[-0.7, 0.42, 0.55]} focus={[-6, 2, 8]} shadowRadius={22} />
      <CameraRig position={cam} target={target} fov={44} />
      <HarborWorld t={t} unfurl={0}>
        {/* marinheiro no convés baixando um barril pela escotilha */}
        <Character position={[1.5, deckY(1.5), -1.9]} heading={0} pose={pullRopePose(f)} look={CAST.crew[3]} />
        <group position={[1.5, deckY(1.5) + hang, 0]}>
          <Barrel position={[0, 0, 0]} />
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 4.8, 3]} />
            <meshStandardMaterial color="#3a2e22" />
          </mesh>
        </group>
        <Character position={[3.5, deckY(3.5), 2.4]} heading={-1.2} pose={crouchPose(f)} look={CAST.crew[4]} />
      </HarborWorld>
      <Character position={a.pos} heading={Math.PI / 2} pose={pushPose(a.dist)} look={CAST.crew[0]} />
      <RollingBarrel pos={barrelA} dist={a.dist} />
      <Character position={b.pos} heading={Math.PI / 2} pose={pushPose(b.dist + 0.6)} look={CAST.crew[1]} />
      <RollingBarrel pos={barrelB} dist={b.dist} />
      {/* marinheiro subindo a prancha com um barril no ombro */}
      {(() => {
        const c = walkPath(f, [
          { f: 0, p: [-0.6, DOCK_Y, 8.5] },
          { f: 30, p: [-0.6, DOCK_Y, 7] },
          { f: 100, p: [-0.6, 2.2, 3.4] },
          { f: 170, p: [-0.6, 2.2, 3.4] },
        ]);
        return (
          <group>
            <Character position={c.pos} heading={c.heading} pose={withPose(locomotion(c.dist, c.speed, f), { lShoulder: [-2.6, 0.3], lElbow: -1.4 })} look={CAST.crew[2]} />
            <group position={[c.pos[0] + 0.25, c.pos[1] + 1.75, c.pos[2]]} rotation={[0, 0, Math.PI / 2]}>
              <Barrel position={[0, -0.45, 0]} scale={0.8} />
            </group>
          </group>
        );
      })()}
    </>
  );
};

/** 2B — capitão, esposa, filha e sete tripulantes; as velas se abrem. */
export const S2Family: React.FC<ShotProps> = ({ from }) => {
  const { f, t } = useShotClock(from);
  const mood = MOODS.harbor;
  const unfurl = range(f, 70, 140);
  const cap = walkPath(f, [
    { f: 0, p: [0.2, deckY(0), 2.6] },
    { f: 70, p: [-3.2, deckY(-3), 1.9], face: Math.PI / 2 },
    { f: 160, p: [-3.2, deckY(-3), 1.9], face: Math.PI / 2 },
  ]);
  const wife = walkPath(f, [
    { f: 0, p: [1.6, deckY(1.6), 3.0] },
    { f: 80, p: [-2.2, deckY(-2.2), 2.6], face: -Math.PI / 2 },
    { f: 160, p: [-2.2, deckY(-2.2), 2.6], face: -Math.PI / 2 },
  ]);
  const kid = walkPath(f, [
    { f: 0, p: [1.9, deckY(1.9), 3.45] },
    { f: 84, p: [-1.8, deckY(-1.8), 3.1] },
    { f: 160, p: [-1.8, deckY(-1.8), 3.1] },
  ]);
  const capPose = (() => {
    const base = locomotion(cap.dist, cap.speed, f, 1);
    if (f > 80 && f < 130) return withPose(base, waveArm(f), range(f, 80, 90) * (1 - range(f, 120, 130)));
    if (f >= 130) return withPose(base, pointArm, range(f, 130, 140));
    return base;
  })();
  const wifePose = withPose(locomotion(wife.dist, wife.speed, f, 2), { lShoulder: [-0.3, 0.45], lElbow: -0.2 });
  const kidPose = withPose(locomotion(kid.dist * 1.6, kid.speed * 1.6, f, 3), { rShoulder: [-0.4, -0.9], rElbow: -0.1 });
  const cam = spline3(f, [
    { f: 0, v: [-5.5, 3.9, 6.2] },
    { f: 70, v: [-7.5, 5.2, 8.5] },
    { f: 160, v: [-20, 13, 22] },
  ]);
  const target = spline3(f, [
    { f: 0, v: [-0.5, 3.1, 2.6] },
    { f: 70, v: [-2.4, 3.4, 2.3] },
    { f: 160, v: [2, 8.5, 0] },
  ]);
  const climbY = keys(f, [
    { f: 0, v: 0 },
    { f: 160, v: 6 },
  ]);
  return (
    <>
      <Environment mood={mood} sunDir={[-0.7, 0.42, 0.55]} focus={[-1, 2, 2]} shadowRadius={18} />
      <CameraRig position={cam} target={target} fov={44} />
      <HarborWorld t={t} unfurl={unfurl} hatchOpen={0}>
        <Character position={cap.pos} heading={cap.heading} pose={capPose} look={CAST.captain} />
        <Character position={wife.pos} heading={wife.heading} pose={wifePose} look={CAST.wife} />
        <Character position={kid.pos} heading={kid.heading} pose={kidPose} look={CAST.child} />
        {/* sete tripulantes */}
        <Character position={[5.6, deckY(5.6), 1.3]} heading={Math.PI / 2} pose={pullRopePose(f)} look={CAST.crew[0]} />
        <Character position={[5.6, deckY(5.6), -1.3]} heading={Math.PI / 2} pose={pullRopePose(f + 8)} look={CAST.crew[1]} />
        <Character position={[6.5 - 0.9, deckY(6) + 1.2 + clamp(climbY, 0, 6), 3.1]} heading={Math.PI / 2 + 0.3} pose={climbPose(f)} look={CAST.crew[2]} />
        <Character position={[10.5, deckY(10.5), 1.4]} heading={-2.4} pose={crouchPose(f)} look={CAST.crew[3]} />
        <Character position={[-13.6, deckY(-13.6), 0]} heading={Math.PI / 2} pose={idlePose(f, 4)} look={CAST.crew[4]} />
        <Character position={[1.5, deckY(1.5), -2.2]} heading={0.2} pose={pullRopePose(f + 3)} look={CAST.crew[5]} />
        {(() => {
          const w = walkPath(f, [
            { f: 0, p: [9, deckY(9), -2.4] },
            { f: 120, p: [3, deckY(3), -2.6] },
          ]);
          return <Character position={w.pos} heading={w.heading} pose={locomotion(w.dist, w.speed, f, 6)} look={CAST.crew[6]} />;
        })()}
      </HarborWorld>
    </>
  );
};

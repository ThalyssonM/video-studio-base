import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MASCOT } from "../../config/mascot";
import { THEME } from "../../config/theme";
import type { MascotExpression, MascotPose } from "./pose";

/**
 * Mascote professor da LPV em 3D (docs/MASCOTE.md), montado com primitivas
 * de arestas arredondadas a partir da referência oficial
 * (references/mascote/professor.png). Todo movimento é de corpo rígido.
 *
 * AGUARDANDO APROVAÇÃO: usado apenas na composição MascotModelSheet e na
 * prévia de layout; não integrar ao pipeline de produções.
 */

const C = THEME.colors;
const { cube, eyes, cap, tassel, arm, leg, foot } = MASCOT;
const deg = THREE.MathUtils.degToRad;

type Materials = {
  body: THREE.Material;
  cap: THREE.Material;
  tassel: THREE.Material;
  ring: THREE.Material;
  eyes: THREE.Material;
};

const useMaterials = (): Materials =>
  useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({
        color: C.mascotBody,
        roughness: MASCOT.material.roughness,
      }),
      cap: new THREE.MeshStandardMaterial({
        color: C.mascotCap,
        roughness: MASCOT.material.capRoughness,
      }),
      tassel: new THREE.MeshStandardMaterial({
        color: C.mascotTassel,
        roughness: MASCOT.material.tasselRoughness,
        metalness: MASCOT.material.tasselMetalness,
      }),
      ring: new THREE.MeshStandardMaterial({
        color: C.mascotTasselRing,
        roughness: 0.4,
        metalness: 0.5,
      }),
      // Olhos impressos: cor chapada, sem sombreamento.
      eyes: new THREE.MeshBasicMaterial({ color: C.mascotEyes }),
    }),
    [],
  );

/** Geometrias compartilhadas (criadas uma vez por instância). */
const useGeometries = () =>
  useMemo(() => {
    const legHeight = cube.bottom - foot.height + 0.06;
    const strokeLength = Math.hypot(eyes.width, eyes.height / 2) + eyes.stroke;
    return {
      cube: new RoundedBoxGeometry(
        cube.width,
        cube.height,
        cube.depth,
        4,
        cube.bevel,
      ),
      // Bloco achatado com a face larga voltada para a frente, como na referência.
      arm: new RoundedBoxGeometry(
        arm.width,
        arm.length,
        arm.thickness,
        3,
        0.035,
      ),
      legHeight,
      leg: new RoundedBoxGeometry(leg.width, legHeight, leg.depth, 3, 0.03),
      foot: new RoundedBoxGeometry(
        leg.width,
        foot.height,
        leg.depth + foot.forward,
        3,
        0.035,
      ),
      // Calota: tronco de pirâmide quadrado (cilindro de 4 lados girado 45°).
      skull: new THREE.CylinderGeometry(
        cap.skullTop / Math.SQRT2,
        cap.skullBottom / Math.SQRT2,
        cap.skullHeight,
        4,
        1,
      ),
      board: new RoundedBoxGeometry(
        cap.board,
        cap.boardThickness,
        cap.board,
        2,
        0.012,
      ),
      button: new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16),
      cord: new THREE.CylinderGeometry(
        tassel.cordRadius,
        tassel.cordRadius,
        1,
        8,
      ),
      ring: new THREE.CylinderGeometry(
        tassel.ringRadius,
        tassel.ringRadius,
        tassel.ringHeight,
        16,
      ),
      tassel: new THREE.CylinderGeometry(
        tassel.topRadius,
        tassel.bottomRadius,
        tassel.length,
        14,
      ),
      strokeLength,
      stroke: new RoundedBoxGeometry(
        strokeLength,
        eyes.stroke,
        0.012,
        2,
        eyes.stroke / 2 - 0.001,
      ),
      blink: new RoundedBoxGeometry(
        eyes.width * 1.05,
        eyes.stroke,
        0.012,
        2,
        eyes.stroke / 2 - 0.001,
      ),
      ringEye: new THREE.TorusGeometry(
        eyes.ringRadius,
        eyes.stroke / 2,
        10,
        40,
      ),
      dot: new THREE.CylinderGeometry(
        eyes.dotRadius,
        eyes.dotRadius,
        0.012,
        28,
      ),
    };
  }, []);

type Geometries = ReturnType<typeof useGeometries>;

/** Um olho. `side` = -1 à esquerda do espectador (`>`), +1 à direita (`<`). */
const Eye: React.FC<{
  side: -1 | 1;
  expression: MascotExpression;
  g: Geometries;
  m: Materials;
}> = ({ side, expression, g, m }) => {
  if (expression === "blink") {
    return <mesh geometry={g.blink} material={m.eyes} />;
  }
  if (expression === "surprised") {
    return <mesh geometry={g.ringEye} material={m.eyes} />;
  }
  if (expression === "attentive") {
    return (
      <mesh geometry={g.dot} material={m.eyes} rotation={[Math.PI / 2, 0, 0]} />
    );
  }
  // Padrão `> <`: o vértice aponta para o centro do rosto.
  const angle = Math.atan2(eyes.height / 2, eyes.width);
  const dir = -side; // `>` (side -1) abre para a esquerda, vértice à direita
  return (
    <group>
      {[1, -1].map((up) => (
        <mesh
          key={up}
          geometry={g.stroke}
          material={m.eyes}
          position={[0, (up * eyes.height) / 4, 0]}
          rotation={[0, 0, -dir * up * angle]}
        />
      ))}
    </group>
  );
};

const Arm: React.FC<{
  side: -1 | 1;
  pose: MascotPose["armR"];
  g: Geometries;
  m: Materials;
}> = ({ side, pose, g, m }) => {
  const x = side * (cube.width / 2 + arm.gap + arm.width / 2);
  const y = cube.height - arm.shoulderFromTop;
  return (
    <group position={[x, y, 0]} rotation={[0, 0, deg(side * pose.raise)]}>
      <group rotation={[deg(-pose.swing), 0, 0]}>
        <group rotation={[0, deg(pose.twist), 0]}>
          <mesh
            geometry={g.arm}
            material={m.body}
            position={[0, -arm.length / 2 + 0.06, 0]}
          />
        </group>
      </group>
    </group>
  );
};

const Leg: React.FC<{
  side: -1 | 1;
  swing: number;
  g: Geometries;
  m: Materials;
}> = ({ side, swing, g, m }) => (
  <group
    position={[(side * leg.spacing) / 2, cube.bottom, leg.offsetZ]}
    rotation={[deg(-swing), 0, 0]}
  >
    <mesh
      geometry={g.leg}
      material={m.body}
      position={[0, -g.legHeight / 2 + 0.06, 0]}
    />
    <mesh
      geometry={g.foot}
      material={m.body}
      position={[0, -cube.bottom + foot.height / 2, foot.forward / 2]}
    />
  </group>
);

/** Capelo: calota, placa, botão, cordão e borla (com balanço). */
const Cap: React.FC<{ swing: number; g: Geometries; m: Materials }> = ({
  swing,
  g,
  m,
}) => {
  const boardTop = cap.boardThickness / 2;
  const edgeX = cap.board / 2 - 0.02;
  const cordLen = Math.hypot(edgeX, tassel.anchorZ);
  const cordAngle = Math.atan2(tassel.anchorZ, edgeX);
  return (
    <group position={[0, cube.height - cap.skullInset, 0]}>
      <mesh
        geometry={g.skull}
        material={m.cap}
        position={[0, cap.skullHeight / 2, 0]}
        rotation={[0, Math.PI / 4, 0]}
      />
      <group
        position={[0, cap.skullHeight + cap.boardThickness / 2 - 0.01, 0]}
        rotation={[deg(cap.boardPitch), deg(cap.boardYaw), deg(cap.boardRoll)]}
      >
        <mesh geometry={g.board} material={m.cap} />
        <mesh
          geometry={g.button}
          material={m.cap}
          position={[0, boardTop + 0.01, 0]}
        />
        {/* Cordão sobre a placa, do botão até a borda */}
        <mesh
          geometry={g.cord}
          material={m.tassel}
          position={[edgeX / 2, boardTop, tassel.anchorZ / 2]}
          rotation={[0, -cordAngle, Math.PI / 2]}
          scale={[1, cordLen, 1]}
        />
        {/* Parte pendurada: balança em torno da borda */}
        <group
          position={[edgeX + 0.02, boardTop, tassel.anchorZ]}
          rotation={[0, 0, deg(swing)]}
        >
          <mesh
            geometry={g.cord}
            material={m.tassel}
            position={[0, -tassel.cordLength / 2, 0]}
            scale={[1, tassel.cordLength, 1]}
          />
          <mesh
            geometry={g.ring}
            material={m.ring}
            position={[0, -tassel.cordLength - tassel.ringHeight / 2, 0]}
          />
          <mesh
            geometry={g.tassel}
            material={m.tassel}
            position={[
              0,
              -tassel.cordLength - tassel.ringHeight - tassel.length / 2,
              0,
            ]}
          />
        </group>
      </group>
    </group>
  );
};

type Props = {
  pose: MascotPose;
  expression?: MascotExpression;
};

export const MascotModel: React.FC<Props> = ({
  pose,
  expression = "default",
}) => {
  const m = useMaterials();
  const g = useGeometries();
  const eyeY = cube.height - eyes.fromTop;
  const eyeZ = cube.depth / 2 + 0.002;

  return (
    <group position={[pose.x, pose.y, pose.z]} rotation={[0, deg(pose.yaw), 0]}>
      <Leg side={-1} swing={pose.legR.swing} g={g} m={m} />
      <Leg side={1} swing={pose.legL.swing} g={g} m={m} />

      {/* Cabeça-corpo: inclina sobre as pernas */}
      <group
        position={[0, cube.bottom, 0]}
        rotation={[deg(pose.bodyPitch), 0, deg(pose.bodyRoll)]}
      >
        <mesh
          geometry={g.cube}
          material={m.body}
          position={[0, cube.height / 2, 0]}
        />
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[eyes.offsetX + (side * eyes.spacing) / 2, eyeY, eyeZ]}
          >
            <Eye side={side} expression={expression} g={g} m={m} />
          </group>
        ))}
        <Arm side={-1} pose={pose.armR} g={g} m={m} />
        <Arm side={1} pose={pose.armL} g={g} m={m} />
        <Cap swing={pose.tassel} g={g} m={m} />
      </group>
    </group>
  );
};

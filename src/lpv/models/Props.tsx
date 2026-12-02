/**
 * Objetos de cena lowpoly: lanterna (com luz real), fuzil, rádio, prancheta.
 * Todos no espaço da mão do personagem (a mão aponta para −Y).
 */
import { LPV } from "../../config/lpvTheme";
import { AimedSpot, Halo, VolumeCone } from "../fx/Lights";

const P = LPV.people;
const PAL = LPV.palette;

/** Lanterna apontando para −Y local. `beam` desenha o cone volumétrico. */
export const Flashlight: React.FC<{
  on?: boolean;
  intensity?: number;
  beam?: number;
  castShadow?: boolean;
  angle?: number;
}> = ({
  on = true,
  intensity = 15,
  beam = 0.12,
  castShadow = false,
  angle = 0.32,
}) => (
  <group>
    <mesh position={[0, -0.06, 0]}>
      <cylinderGeometry args={[0.018, 0.016, 0.2, 7]} />
      <meshStandardMaterial color={P.weapon} roughness={0.5} flatShading />
    </mesh>
    <mesh position={[0, -0.17, 0]}>
      <cylinderGeometry args={[0.028, 0.02, 0.05, 8]} />
      <meshStandardMaterial color={P.weapon} roughness={0.45} flatShading />
    </mesh>
    {on ? (
      <>
        <mesh position={[0, -0.196, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.024, 10]} />
          <meshBasicMaterial color="#fff6e6" toneMapped={false} side={2} />
        </mesh>
        <Halo
          position={[0, -0.21, 0]}
          color={PAL.flashlight}
          size={0.22}
          opacity={0.6}
        />
        <AimedSpot
          position={[0, -0.2, 0]}
          target={[0, -6, 0]}
          color={PAL.flashlight}
          intensity={intensity}
          angle={angle}
          penumbra={0.55}
          castShadow={castShadow}
        />
        <group position={[0, -0.2, 0]}>
          <VolumeCone
            radius={1.0}
            length={4.5}
            color={PAL.flashlight}
            intensity={beam}
          />
        </group>
      </>
    ) : null}
  </group>
);

/** Fuzil compacto; cano ao longo de −Y local (empunhado pela mão direita). */
export const Rifle: React.FC<{
  light?: boolean;
  beam?: number;
  intensity?: number;
}> = ({ light = false, beam = 0.1, intensity = 18 }) => (
  <group rotation={[0, 0, 0]}>
    {/* corpo */}
    <mesh position={[0, -0.12, 0.04]}>
      <boxGeometry args={[0.05, 0.42, 0.085]} />
      <meshStandardMaterial
        color={P.weapon}
        roughness={0.5}
        metalness={0.3}
        flatShading
      />
    </mesh>
    {/* cano */}
    <mesh position={[0, -0.43, 0.06]}>
      <cylinderGeometry args={[0.012, 0.012, 0.26, 6]} />
      <meshStandardMaterial
        color={P.weapon}
        roughness={0.4}
        metalness={0.5}
        flatShading
      />
    </mesh>
    {/* coronha */}
    <mesh position={[0, 0.15, 0.03]}>
      <boxGeometry args={[0.045, 0.2, 0.11]} />
      <meshStandardMaterial color={P.weapon} roughness={0.6} flatShading />
    </mesh>
    {/* carregador */}
    <mesh position={[0, -0.12, -0.04]} rotation={[0.25, 0, 0]}>
      <boxGeometry args={[0.035, 0.07, 0.14]} />
      <meshStandardMaterial color={P.weapon} roughness={0.6} flatShading />
    </mesh>
    {/* empunhadura */}
    <mesh position={[0, 0.0, -0.02]} rotation={[-0.3, 0, 0]}>
      <boxGeometry args={[0.03, 0.04, 0.1]} />
      <meshStandardMaterial color={P.weapon} roughness={0.6} flatShading />
    </mesh>
    {light ? (
      <group position={[0, -0.38, 0.11]}>
        <Flashlight intensity={intensity} beam={beam} angle={0.36} />
      </group>
    ) : null}
  </group>
);

/** Rádio portátil com antena e LED. `led` 0..1. */
export const Radio: React.FC<{ led?: number }> = ({ led = 0 }) => (
  <group rotation={[Math.PI, 0, 0]}>
    <mesh position={[0, 0.0, 0]}>
      <boxGeometry args={[0.06, 0.13, 0.035]} />
      <meshStandardMaterial color={P.radio} roughness={0.55} flatShading />
    </mesh>
    <mesh position={[0.018, 0.12, 0]}>
      <cylinderGeometry args={[0.006, 0.008, 0.12, 5]} />
      <meshStandardMaterial color={P.radio} roughness={0.5} />
    </mesh>
    <mesh position={[-0.015, 0.05, 0.019]}>
      <boxGeometry args={[0.008, 0.008, 0.004]} />
      <meshBasicMaterial
        color={led > 0.5 ? "#ff3020" : "#3a0a08"}
        toneMapped={false}
      />
    </mesh>
    <mesh position={[0, -0.02, 0.019]}>
      <boxGeometry args={[0.04, 0.05, 0.003]} />
      <meshStandardMaterial color="#202426" roughness={0.9} />
    </mesh>
  </group>
);

/** Prancheta com folha. */
export const Clipboard: React.FC = () => (
  <group position={[0, -0.12, 0.03]} rotation={[0.1, 0, 0]}>
    <mesh>
      <boxGeometry args={[0.23, 0.31, 0.008]} />
      <meshStandardMaterial color="#3b3328" roughness={0.8} flatShading />
    </mesh>
    <mesh position={[0, -0.01, 0.006]}>
      <boxGeometry args={[0.2, 0.26, 0.002]} />
      <meshStandardMaterial color="#cfd2c8" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.14, 0.008]}>
      <boxGeometry args={[0.08, 0.025, 0.012]} />
      <meshStandardMaterial color={PAL.metal} roughness={0.4} metalness={0.5} />
    </mesh>
  </group>
);

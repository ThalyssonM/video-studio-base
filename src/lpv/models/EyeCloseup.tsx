/**
 * Close extremo de um olho humano (escala ampliada: raio do globo = 1).
 * Usado nos momentos de "não posso piscar": pálpebras, cílios, veias que
 * aparecem com a irritação, lágrimas que se formam e escorrem.
 * Frente para +Z; o olho fica centrado na origem.
 */
import { useMemo } from "react";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector3,
} from "three";
import { LPV } from "../../config/lpvTheme";
import { fbm3, noise3 } from "../lib/random";
import { gauss, mixHex, paint, shape, smoothstep } from "../lib/geometry";
import { MAT } from "./materials";

const P = LPV.people;

export type EyeCloseupProps = {
  skin: string;
  iris: string;
  brow: string;
  /** Lado do nariz: −1 (olho direito do personagem visto de frente) ou 1. */
  side?: 1 | -1;
  blink?: number;
  /** Arregalado 0..1. */
  wide?: number;
  bloodshot?: number;
  /** Progresso das lágrimas 0..1 (forma, enche e escorre). */
  tears?: number;
  /** Olhar (rad). */
  look?: [number, number];
};

const buildSkin = (
  skinHex: string,
  browHex: string,
  side: number,
): BufferGeometry => {
  const g = shape(new PlaneGeometry(10, 8, 40, 32), {
    jitter: 0.05,
    seed: 3,
    deform: (p) => {
      const x = p.x;
      const y = p.y;
      let z = -0.06 * x * x - 0.02 * y * y + 0.6;
      const eye = Math.hypot(x / 1.35, (y - 0.05) / 0.85);
      z -= 1.4 * smoothstep(0.98, 0.7, eye); // abertura (escondida pelas pálpebras)
      z += 0.45 * gauss(Math.hypot((x + 0.1) / 2.4, (y - 1.75) / 0.55)); // arcada
      z -= 0.25 * gauss(Math.hypot(x / 1.7, (y - 1.15) / 0.3)); // vinco da pálpebra
      z += 0.3 * gauss(Math.hypot((x - 0.3) / 2.2, (y + 2.2) / 0.9)); // maçã do rosto
      z -= 0.15 * gauss(Math.hypot(x / 1.4, (y + 1.1) / 0.35)); // olheira
      z += 1.3 * smoothstep(2.2, 4.5, side * -x) * smoothstep(-3, 1.5, y); // lateral do nariz
      p.z = z;
    },
  });
  return paint(g, ({ source }) => {
    const x = source.x;
    const y = source.y;
    const n = fbm3(x * 0.9, y * 0.9, 4, 3);
    const c = new Color(skinHex).multiplyScalar(0.86 + n * 0.28);
    // poros/manchas sutis
    c.multiplyScalar(0.94 + noise3(x * 6, y * 6, 1) * 0.1);
    // sombra do vinco e olheira
    const crease = gauss(Math.hypot(x / 1.6, (y - 1.15) / 0.25));
    c.lerp(new Color(skinHex).multiplyScalar(0.45), crease * 0.6);
    const under = gauss(Math.hypot(x / 1.3, (y + 1.05) / 0.4));
    c.lerp(new Color("#4a3038"), under * 0.35);
    // borda interna da abertura (canto escuro)
    const eye = Math.hypot(x / 1.35, (y - 0.05) / 0.85);
    if (eye < 1.15) c.lerp(new Color("#3a1f1c"), 0.6);
    // sobrancelha: fios em arco
    const arc =
      1.95 + 0.25 * Math.cos((x + 0.4) * 0.55) - 0.15 * x * side * -0.1;
    const inBrow =
      Math.abs(y - arc) < 0.32 - Math.abs(x) * 0.03 && x > -2.6 && x < 2.9;
    if (inBrow) {
      const hair = noise3(x * 3 + y * 6, y * 2, 3);
      c.lerp(new Color(browHex), 0.55 + hair * 0.45);
    }
    return c;
  });
};

/** Mantém só as faces aprovadas por `keep` (para camadas sobrepostas). */
const filterFaces = (
  g: BufferGeometry,
  keep: (s: Vector3) => boolean,
): BufferGeometry => {
  const pos = g.getAttribute("position");
  const out: number[] = [];
  const v = new Vector3();
  for (let f = 0; f < pos.count / 3; f++) {
    v.set(0, 0, 0);
    for (let k = 0; k < 3; k++)
      v.add(new Vector3().fromBufferAttribute(pos, f * 3 + k));
    if (!keep(v.normalize())) continue;
    for (let k = 0; k < 3; k++)
      out.push(pos.getX(f * 3 + k), pos.getY(f * 3 + k), pos.getZ(f * 3 + k));
  }
  const r = new BufferGeometry();
  r.setAttribute("position", new Float32BufferAttribute(out, 3));
  r.computeVertexNormals();
  return r;
};

const angleFromFront = (s: Vector3) =>
  Math.acos(Math.max(-1, Math.min(1, s.z)));
const isVein = (s: Vector3) => {
  const ridge = Math.abs(noise3(s.x * 5, s.y * 5, s.z * 5) - 0.5);
  return angleFromFront(s) > 0.56 && ridge < 0.055;
};

const buildEyeball = (irisHex: string): BufferGeometry => {
  const g = shape(new IcosahedronGeometry(1, 14), { jitter: 0.004, seed: 9 });
  const fwd = new Vector3(0, 0, 1);
  return paint(g, ({ source }) => {
    const s = source.clone().normalize();
    const ang = Math.acos(Math.max(-1, Math.min(1, s.dot(fwd))));
    if (ang < 0.2) return new Color(P.pupil);
    if (ang < 0.5) {
      const radial = noise3(Math.atan2(s.y, s.x) * 4, ang * 9, 2);
      const c = mixHex(irisHex, "#000000", 0.25 + radial * 0.35);
      if (ang > 0.44) c.multiplyScalar(0.5); // anel externo escuro
      if (ang < 0.26) c.lerp(new Color("#c58a4a"), 0.25); // colarinho dourado
      return c;
    }
    const base = mixHex(P.eyeWhite, "#c9b7a6", smoothstep(0.8, 1.6, ang));
    return base;
  });
};

const caches = new Map<
  string,
  {
    skin: BufferGeometry;
    ball: BufferGeometry;
    veins: BufferGeometry;
    sclera: BufferGeometry;
  }
>();
const getGeometry = (
  skin: string,
  iris: string,
  brow: string,
  side: number,
) => {
  const key = `${skin}|${iris}|${brow}|${side}`;
  let g = caches.get(key);
  if (!g) {
    const ball = buildEyeball(iris);
    g = {
      skin: buildSkin(skin, brow, side),
      ball,
      veins: filterFaces(new IcosahedronGeometry(1.006, 14), isVein),
      sclera: filterFaces(
        new IcosahedronGeometry(1.003, 14),
        (s) => angleFromFront(s) > 0.53,
      ),
    };
    caches.set(key, g);
  }
  return g;
};

const LASHES = Array.from({ length: 26 }, (_, i) => -1.2 + (i / 25) * 2.4);

export const EyeCloseup: React.FC<EyeCloseupProps> = ({
  skin,
  iris,
  brow,
  side = 1,
  blink = 0,
  wide = 0,
  bloodshot = 0,
  tears = 0,
  look = [0, 0],
}) => {
  const g = getGeometry(skin, iris, brow, side);
  const lidMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color(skin),
        roughness: 0.55,
        flatShading: true,
      }),
    [skin],
  );
  const veinMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: P.blood,
        roughness: 0.3,
        flatShading: true,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  const scleraMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#c96a62",
        roughness: 0.3,
        flatShading: true,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  const rim = new Color(skin).lerp(
    new Color("#b04a44"),
    0.15 + bloodshot * 0.55,
  );
  lidMaterial.color.copy(rim);
  veinMaterial.opacity = Math.min(1, 0.15 + bloodshot * 0.95);
  scleraMaterial.opacity = bloodshot * 0.38;

  const open = -0.5 - wide * 0.3;
  const upper = open + (1.62 - open) * blink;
  const lower = -(Math.PI - 0.62) + blink * 0.25;
  // lágrimas: menisco cresce, gota desce pelo rosto
  const meniscus = smoothstep(0.0, 0.3, tears);
  const drop1 = smoothstep(0.3, 0.85, tears);
  const drop2 = smoothstep(0.55, 1.0, tears);

  return (
    <group position={[0, 0, 0]} rotation={[0, 0, 0]}>
      <mesh
        geometry={g.skin}
        material={MAT.skin}
        position={[0, 0, 0.05]}
        receiveShadow
        castShadow
      />
      <group position={[0, 0.05, -0.35]}>
        <group rotation={[look[1], look[0], 0]}>
          <mesh geometry={g.ball} material={MAT.wet} />
          <mesh geometry={g.sclera} material={scleraMaterial} />
          <mesh geometry={g.veins} material={veinMaterial} />
          {/* córnea: reflexo brilhante */}
          <mesh scale={1.025}>
            <sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, 0.62]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.04}
              metalness={0}
              transparent
              opacity={0.12}
            />
          </mesh>
          <mesh position={[0.18, 0.22, 1.03]}>
            <circleGeometry args={[0.07, 7]} />
            <meshBasicMaterial color="#e9f6ff" toneMapped={false} />
          </mesh>
        </group>
        {/* pálpebra superior + cílios */}
        <group rotation={[upper, 0, 0]}>
          <mesh material={lidMaterial} castShadow>
            <sphereGeometry
              args={[1.07, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
          </mesh>
          {LASHES.map((a) => (
            <mesh
              key={a}
              position={[Math.sin(a) * 1.08, 0, Math.cos(a) * 1.08]}
              rotation={[1.05 + 0.2 * Math.cos(a), a, 0, "YXZ"]}
            >
              <coneGeometry args={[0.011, 0.26 * Math.cos(a * 0.7), 3]} />
              <meshBasicMaterial color={brow} />
            </mesh>
          ))}
        </group>
        {/* pálpebra inferior */}
        <group rotation={[lower, 0, 0]}>
          <mesh material={lidMaterial} castShadow>
            <sphereGeometry
              args={[1.05, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
          </mesh>
        </group>
        {/* lágrima acumulando no canto externo da pálpebra inferior */}
        {meniscus > 0 ? (
          <mesh
            position={[0.62, -0.5, 0.86]}
            scale={[0.16 * meniscus, 0.09 * meniscus, 0.1 * meniscus]}
          >
            <icosahedronGeometry args={[1, 1]} />
            <primitive object={MAT.tear} attach="material" />
          </mesh>
        ) : null}
      </group>
      {/* gotas escorrendo */}
      {[drop1, drop2].map((d, i) =>
        d > 0 && d < 1 ? (
          <group
            key={i}
            position={[0.62 - i * 1.1, -0.6 - d * 3.2, 0.62 - d * 0.3]}
          >
            <mesh scale={[0.11, 0.17, 0.08]}>
              <icosahedronGeometry args={[1, 1]} />
              <primitive object={MAT.tear} attach="material" />
            </mesh>
            <mesh position={[0, d * 1.6, -0.02]} scale={[0.04, d * 3.2, 0.02]}>
              <boxGeometry args={[1, 1, 1]} />
              <primitive object={MAT.tear} attach="material" />
            </mesh>
          </group>
        ) : null,
      )}
      {/* rastro molhado que fica */}
      {drop1 > 0.2 ? (
        <mesh
          position={[0.62, -0.6 - Math.min(drop1, 0.99) * 1.6, 0.55]}
          scale={[0.05, Math.min(drop1, 0.99) * 3.2, 0.02]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={P.tear}
            roughness={0.02}
            transparent
            opacity={0.35}
          />
        </mesh>
      ) : null}
    </group>
  );
};

export const warmEye = (
  skin: string,
  iris: string,
  brow: string,
  side: number,
) => getGeometry(skin, iris, brow, side);

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { CINEMATIC } from "../../config/theme";
import { STAGE } from "../../config/layout";
import { easeOut, flicker } from "../core/anim";
import { grimeTexture, hazardTexture } from "../core/textures";
import { Beacon, Beam, Bubbles, Dust, Glow, Smoke, Sparks } from "../fx/Fx";

/**
 * Câmara de contenção do SCP-682: tanque de ácido com frente de vidro,
 * passarelas, tubulações e, em frente ao vidro, a linha de consoles de
 * observação. Origem no centro do tanque, chão em y = 0.
 */

const C = CINEMATIC.colors;
const CH = STAGE.chamber;
const TW = CH.tank.width;
const TD = CH.tank.depth;
const TH = CH.tank.height;

export type MonitorMode =
  | "graph"
  | "static"
  | "cctv"
  | "bars"
  | "alert"
  | "off";

/** Tela de monitor com conteúdo desenhado a cada quadro (sem texto). */
export const Monitor: React.FC<{
  time: number;
  mode: MonitorMode;
  /** 0..1: nível do ácido mostrado no gráfico. */
  level?: number;
  position: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  size?: readonly [number, number];
  seed?: string;
  glow?: number;
}> = ({
  time,
  mode,
  level = 1,
  position,
  rotation = [0, 0, 0],
  size = [0.62, 0.4],
  seed = "mon",
  glow = 1,
}) => {
  const { canvas, tex } = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 192;
    cv.height = 120;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: cv, tex: t };
  }, []);
  useLayoutEffect(() => {
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    const w = canvas.width;
    const h = canvas.height;
    const green = C.monitor;
    ctx.fillStyle = mode === "alert" ? C.screenAlertBg : C.screenBg;
    ctx.fillRect(0, 0, w, h);
    if (mode === "off") {
      ctx.fillStyle = C.screenOff;
      ctx.fillRect(0, 0, w, h);
    } else if (mode === "static") {
      const img = ctx.createImageData(w, h);
      const step = Math.floor(time * 30);
      for (let i = 0; i < w * h; i++) {
        const v = random(`${seed}-st-${(i * 7 + step * 131) % 9973}`) * 200;
        img.data[i * 4] = v * 0.8;
        img.data[i * 4 + 1] = v;
        img.data[i * 4 + 2] = v * 0.85;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    } else {
      // grade
      ctx.strokeStyle = "rgba(71,255,143,0.12)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      if (mode === "graph" || mode === "alert") {
        ctx.strokeStyle = mode === "alert" ? C.emergency : green;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const k = x / w;
          const v = k < 0.75 ? 0.25 : 0.25 + (1 - level) * (k - 0.75) * 2.6;
          const y =
            h *
            (v +
              Math.sin(x * 0.4 + time * 6) * 0.015 +
              random(`${seed}-g-${x}`) * 0.02);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // barra vertical de nível
        ctx.fillStyle = mode === "alert" ? C.emergency : green;
        ctx.fillRect(w - 18, h * (1 - level * 0.9), 10, h * level * 0.9);
      }
      if (mode === "bars") {
        ctx.fillStyle = green;
        for (let i = 0; i < 9; i++) {
          const v = 0.3 + 0.6 * Math.abs(Math.sin(time * (0.7 + i * 0.3) + i));
          ctx.fillRect(10 + i * 19, h - v * h * 0.85, 12, v * h * 0.85);
        }
      }
      if (mode === "cctv") {
        // vista esquemática de corredor (linhas de fuga) com vulto escuro
        ctx.strokeStyle = "rgba(160,200,180,0.6)";
        ctx.lineWidth = 1.5;
        const cx = w / 2;
        const cy = h * 0.45;
        [
          [0, 0],
          [w, 0],
          [0, h],
          [w, h],
        ].forEach(([x, y]) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(cx + (x - cx) * 0.2, cy + (y - cy) * 0.2);
          ctx.stroke();
        });
        ctx.strokeRect(cx - w * 0.1, cy - h * 0.1, w * 0.2, h * 0.2);
        ctx.fillStyle = "rgba(10,14,12,0.85)";
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.sin(time * 0.5) * 10,
          cy + 18,
          30,
          12,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.fillStyle = `rgba(255,40,20,${0.5 + 0.5 * Math.sin(time * 4)})`;
        ctx.fillRect(w - 16, 6, 8, 8);
        // ruído de linhas
        for (let i = 0; i < 4; i++) {
          const y = (random(`${seed}-l-${Math.floor(time * 12)}-${i}`) * h) | 0;
          ctx.fillStyle = "rgba(200,230,210,0.12)";
          ctx.fillRect(0, y, w, 2);
        }
      }
      if (mode === "alert") {
        const on = Math.sin(time * 9) > 0;
        ctx.strokeStyle = on ? C.emergency : C.screenAlertDim;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
    }
    // linhas de varredura
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    tex.needsUpdate = true;
  });
  const tint = mode === "alert" ? C.emergency : C.monitor;
  return (
    <group
      position={position as [number, number, number]}
      rotation={rotation as [number, number, number]}
    >
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[size[0] + 0.06, size[1] + 0.06, 0.06]} />
        <meshStandardMaterial color={C.bezel} roughness={0.6} />
      </mesh>
      <mesh>
        <planeGeometry args={[size[0], size[1]]} />
        <meshBasicMaterial
          map={tex}
          toneMapped={false}
          color={new THREE.Color(1, 1, 1).multiplyScalar(glow)}
        />
      </mesh>
      {mode !== "off" ? (
        <pointLight
          position={[0, 0, 0.35]}
          color={tint}
          intensity={1.2 * glow}
          distance={2.2}
          decay={2}
        />
      ) : null}
    </group>
  );
};

/** Superfície do ácido: malha facetada com ondas, emissiva. */
const AcidSurface: React.FC<{
  time: number;
  level: number;
  agitation: number;
}> = ({ time, level, agitation }) => {
  const geo = useMemo(
    () => new THREE.PlaneGeometry(TW - 0.3, TD - 0.3, 28, 16).toNonIndexed(),
    [],
  );
  const base = useMemo(
    () => Float32Array.from(geo.attributes.position.array as Float32Array),
    [geo],
  );
  useLayoutEffect(() => {
    const a = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < a.length / 3; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      a[i * 3 + 2] =
        (Math.sin(x * 1.3 + time * 1.6) * 0.06 +
          Math.sin(y * 1.9 - time * 1.2) * 0.05 +
          Math.sin((x + y) * 3.1 + time * 3) * 0.03) *
        (0.6 + agitation * 2.5);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh
      geometry={geo}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, level, 0]}
    >
      <meshStandardMaterial
        color={C.acidSurface}
        emissive={C.acidDeep}
        emissiveIntensity={1.2}
        roughness={0.15}
        metalness={0.2}
        transparent
        opacity={0.82}
        flatShading
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

type ChamberProps = {
  time: number;
  /** Nível do ácido (y). */
  acid?: number;
  /** Agitação da superfície (0..1). */
  agitation?: number;
  /** Alarme (0..1): giroflex e luz vermelha. */
  alarm?: number;
  /** Destruição (0..1): vidro estilhaçado, destroços, fumaça. */
  destroyed?: number;
  /** Luzes gerais (0..1). */
  power?: number;
  /** Nível mostrado nos monitores (0..1). */
  readout?: number;
  monitorMode?: MonitorMode;
  /** Instante (s) em que o vidro do tanque é estilhaçado. */
  glassBreakAt?: number;
};

type KnockId = keyof typeof CH.breach.knocked;

/**
 * Posição de um console/cadeira: no lugar original ou arremessado para fora do
 * caminho da criatura (k 0 → 1), com um pequeno salto e balanço no trajeto.
 */
const knockedPose = (
  id: string,
  home: readonly [number, number, number],
  k: number,
): {
  position: [number, number, number];
  rotation: [number, number, number];
} => {
  const target =
    id in CH.breach.knocked ? CH.breach.knocked[id as KnockId] : undefined;
  if (!target || k <= 0)
    return { position: [home[0], home[1], home[2]], rotation: [0, 0, 0] };
  const hop = Math.sin(k * Math.PI) * 0.35;
  const wobble = Math.sin(k * Math.PI) * 0.25;
  return {
    position: [
      home[0] + (target.pos[0] - home[0]) * k,
      hop,
      home[2] + (target.pos[2] - home[2]) * k,
    ],
    rotation: [wobble * 0.6, target.yaw * k, wobble * Math.sign(target.yaw)],
  };
};

type Debris = {
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number, number];
};

/**
 * Entulho determinístico: sorteia peças na área, descarta as que caem nas
 * áreas livres ou encostam em outra peça e apoia cada uma no piso pela
 * quina mais baixa (nada flutua nem atravessa o chão).
 */
const layoutDebris = (): Debris[] => {
  const D = STAGE.chamber.debris;
  const out: (Debris & { r: number })[] = [];
  const hitsRect = (x: number, z: number, r: number) =>
    D.clearRects.some(
      (c) =>
        x + r > c.x[0] && x - r < c.x[1] && z + r > c.z[0] && z - r < c.z[1],
    );
  const hitsCircle = (x: number, z: number, r: number) =>
    D.clearCircles.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < r + cr);
  const corner = new THREE.Vector3();
  const euler = new THREE.Euler();
  for (let i = 0; i < D.count; i++) {
    for (let k = 0; k < 60; k++) {
      const key = `db-${i}-${k}`;
      const size: [number, number, number] = [
        0.3 + random(`${key}-a`) * 0.9,
        0.2 + random(`${key}-b`) * 0.5,
        0.3 + random(`${key}-c`) * 0.8,
      ];
      const x = D.area.x[0] + random(`${key}-x`) * (D.area.x[1] - D.area.x[0]);
      const z = D.area.z[0] + random(`${key}-z`) * (D.area.z[1] - D.area.z[0]);
      const r = Math.hypot(size[0], size[2]) / 2;
      if (hitsRect(x, z, r) || hitsCircle(x, z, r)) continue;
      if (
        out.some(
          (o) => Math.hypot(o.position[0] - x, o.position[2] - z) < o.r + r,
        )
      )
        continue;
      const rotation: [number, number, number] = [
        (random(`${key}-tx`) - 0.5) * 2 * D.tilt,
        random(`${key}-yaw`) * Math.PI,
        (random(`${key}-tz`) - 0.5) * 2 * D.tilt,
      ];
      euler.set(...rotation);
      let low = Infinity;
      for (const sx of [-0.5, 0.5])
        for (const sy of [-0.5, 0.5])
          for (const sz of [-0.5, 0.5]) {
            corner
              .set(sx * size[0], sy * size[1], sz * size[2])
              .applyEuler(euler);
            low = Math.min(low, corner.y);
          }
      out.push({ position: [x, -low - D.sink, z], rotation, size, r });
      break;
    }
  }
  return out.map(({ position, rotation, size }) => ({
    position,
    rotation,
    size,
  }));
};
export const CHAMBER_DEBRIS = layoutDebris();

export const Chamber: React.FC<ChamberProps> = ({
  time,
  acid = CH.acidFull,
  agitation = 0,
  alarm = 0,
  destroyed = 0,
  power = 1,
  readout = 1,
  monitorMode,
  glassBreakAt,
}) => {
  const M = useMemo(
    () => ({
      concrete: new THREE.MeshStandardMaterial({
        color: C.concrete,
        map: grimeTexture(),
        roughness: 0.95,
        flatShading: true,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: C.concreteDark,
        map: grimeTexture(),
        roughness: 1,
        flatShading: true,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: C.metal,
        roughness: 0.5,
        metalness: 0.6,
        flatShading: true,
      }),
      metalDark: new THREE.MeshStandardMaterial({
        color: C.metalDark,
        roughness: 0.6,
        metalness: 0.5,
        flatShading: true,
      }),
      pipe: new THREE.MeshStandardMaterial({
        color: C.pipe,
        roughness: 0.4,
        metalness: 0.6,
        flatShading: true,
      }),
      rust: new THREE.MeshStandardMaterial({
        color: C.rust,
        roughness: 0.9,
        flatShading: true,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: C.glass,
        roughness: 0.04,
        metalness: 0.9,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      acidVol: new THREE.MeshBasicMaterial({
        color: C.acidDeep,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      hazard: (() => {
        const t = hazardTexture().clone();
        t.needsUpdate = true;
        t.repeat.set(14, 1);
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
      })(),
      floor: new THREE.MeshStandardMaterial({
        color: C.chamberFloor,
        map: grimeTexture(),
        roughness: 0.85,
        metalness: 0.2,
      }),
    }),
    [],
  );
  const acidH = Math.max(0.05, acid);
  const broken =
    destroyed > 0.5 || (glassBreakAt !== undefined && time >= glassBreakAt);
  // rombo aberto pela criatura (só quando o vidro estoura pela saída dela)
  const breached = broken && glassBreakAt !== undefined;
  const knock = breached
    ? easeOut(
        Math.min(
          1,
          Math.max(0, time - (glassBreakAt as number) - 0.05) /
            CH.breach.knockSeconds,
        ),
      )
    : 0;
  const inBreach = (x: number) =>
    breached && x > CH.breach.x[0] && x < CH.breach.x[1];
  const mode: MonitorMode = monitorMode ?? (alarm > 0.5 ? "alert" : "graph");
  const lamp = (i: number) =>
    flicker(time, `ch-${i}`, 0.04 + alarm * 0.2 + destroyed * 0.5, 9) *
    power *
    (1 - alarm * 0.6);
  return (
    <group>
      {/* sala */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 2]}
        material={M.floor}
        receiveShadow
      >
        <planeGeometry args={[CH.width, CH.depth]} />
      </mesh>
      <mesh position={[0, CH.height / 2, 2]}>
        <boxGeometry args={[CH.width, CH.height, CH.depth]} />
        <meshStandardMaterial
          color={C.concreteDark}
          map={grimeTexture()}
          side={THREE.BackSide}
          roughness={1}
        />
      </mesh>
      {/* pilares da sala */}
      {[-1, 1].map((s) =>
        [-8, -1, 6, 13].map((z) => (
          <mesh
            key={`col-${s}-${z}`}
            position={[s * (CH.width / 2 - 0.5), CH.height / 2, z]}
            material={M.metal}
            castShadow
          >
            <boxGeometry args={[0.8, CH.height, 0.8]} />
          </mesh>
        )),
      )}

      {/* tanque: paredes de concreto (fundo e laterais) */}
      <mesh
        position={[0, TH / 2, -TD / 2 - 0.4]}
        material={M.concrete}
        receiveShadow
      >
        <boxGeometry args={[TW + 1.6, TH, 0.8]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={`tw-${s}`}
          position={[s * (TW / 2 + 0.4), TH / 2, 0]}
          material={M.concrete}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[0.8, TH, TD + 1.6]} />
        </mesh>
      ))}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        material={M.rust}
      >
        <planeGeometry args={[TW, TD]} />
      </mesh>
      {/* borda com listras */}
      <mesh position={[0, TH + 0.1, TD / 2 + 0.2]} material={M.hazard}>
        <boxGeometry args={[TW + 1.6, 0.2, 0.4]} />
      </mesh>
      {/* marcas de nível na parede interna (traços, sem números) */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={`mk-${i}`}
          position={[-TW / 2 + 0.02, 0.5 + i * 0.5, -TD / 2 + 1]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <planeGeometry args={[i % 2 ? 0.4 : 0.9, 0.05]} />
          <meshBasicMaterial color={i % 2 ? C.levelMarkDim : C.levelMark} />
        </mesh>
      ))}

      {/* frente de vidro com montantes */}
      {!broken ? (
        <mesh position={[0, TH / 2, TD / 2]} material={M.glass}>
          <planeGeometry args={[TW, TH]} />
        </mesh>
      ) : (
        <group>
          {Array.from({ length: 16 }, (_, i) => {
            const x = -TW / 2 + (i + 0.5) * (TW / 16);
            const h = 0.4 + random(`shard-${i}`) * 1.4;
            if (inBreach(x)) return null;
            return (
              <mesh
                key={`sh-${i}`}
                position={[x, h / 2, TD / 2]}
                rotation={[0, 0, (random(`shr-${i}`) - 0.5) * 0.6]}
                material={M.glass}
              >
                <coneGeometry args={[0.45, h, 3]} />
              </mesh>
            );
          })}
        </group>
      )}
      {glassBreakAt !== undefined ? (
        <group>
          <Sparks
            time={time}
            at={glassBreakAt}
            origin={[1.5, 1.8, TD / 2]}
            dir={[0, 0.3, 1]}
            count={120}
            speed={8}
            color={C.glassSpark}
            life={1.4}
            seed="glass"
          />
          <Sparks
            time={time}
            at={glassBreakAt + 0.05}
            origin={[3, 1.0, TD / 2]}
            dir={[0.3, 0.1, 1]}
            count={80}
            speed={6}
            color={C.glassSparkDim}
            life={1.2}
            seed="glass2"
          />
        </group>
      ) : null}
      {broken && destroyed < 0.5 ? (
        <group>
          {Array.from({ length: 26 }, (_, i) => (
            <mesh
              key={`gf-${i}`}
              position={[
                (random(`gf-x-${i}`) - 0.3) * 9,
                0.02,
                TD / 2 + 0.3 + random(`gf-z-${i}`) * 3.5,
              ]}
              rotation={[-Math.PI / 2, 0, random(`gf-r-${i}`) * 6]}
              material={M.glass}
            >
              <circleGeometry args={[0.12 + random(`gf-s-${i}`) * 0.25, 3]} />
            </mesh>
          ))}
        </group>
      ) : null}
      {[-7, -3.5, 0, 3.5, 7].map((x) =>
        inBreach(x) ? (
          // montante arrancado: sobra um toco torto no alto
          <mesh
            key={`mul-${x}`}
            position={[x + 0.12, TH - 1.05, TD / 2 + 0.05]}
            rotation={[0.12, 0, -0.18]}
            material={M.metalDark}
            castShadow
          >
            <boxGeometry args={[0.25, 2.1, 0.3]} />
          </mesh>
        ) : (
          <mesh
            key={`mul-${x}`}
            position={[x, TH / 2, TD / 2 + 0.05]}
            material={M.metalDark}
            castShadow
          >
            <boxGeometry args={[0.25, TH, 0.3]} />
          </mesh>
        ),
      )}
      {breached ? (
        // pedaço do montante caído fora do caminho da criatura
        <mesh
          position={[
            CH.breach.fallenMullion.x,
            0.13,
            CH.breach.fallenMullion.z,
          ]}
          rotation={[Math.PI / 2, 0, CH.breach.fallenMullion.yaw]}
          material={M.metalDark}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.25, 2.3, 0.26]} />
        </mesh>
      ) : null}
      <mesh position={[0, TH - 0.1, TD / 2 + 0.05]} material={M.metalDark}>
        <boxGeometry args={[TW + 0.5, 0.3, 0.35]} />
      </mesh>
      {(breached
        ? [
            [-TW / 2 - 0.25, CH.breach.x[0]],
            [CH.breach.x[1], TW / 2 + 0.25],
          ]
        : [[-TW / 2 - 0.25, TW / 2 + 0.25]]
      ).map(([a, b]) => (
        <mesh
          key={`base-${a}`}
          position={[(a + b) / 2, 0.15, TD / 2 + 0.05]}
          material={M.metalDark}
        >
          <boxGeometry args={[b - a, 0.3, 0.35]} />
        </mesh>
      ))}

      {/* ácido: volume + superfície + brilho */}
      {acidH > 0.1 ? (
        <mesh position={[0, acidH / 2, 0]} material={M.acidVol}>
          <boxGeometry args={[TW - 0.1, acidH, TD - 0.1]} />
        </mesh>
      ) : null}
      <AcidSurface time={time} level={acidH} agitation={agitation} />
      <pointLight
        position={[-3.5, Math.max(0.4, acidH - 0.6), 0]}
        color={C.acid}
        intensity={CINEMATIC.light.acid}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[3.5, Math.max(0.4, acidH - 0.6), 0]}
        color={C.acid}
        intensity={CINEMATIC.light.acid}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[0, acidH + 1.5, TD / 2 + 3]}
        color={C.acid}
        intensity={CINEMATIC.light.acid * 0.6}
        distance={12}
        decay={2}
      />
      <Bubbles
        time={time}
        center={[0, acidH / 2, 0]}
        size={[TW - 1, acidH, TD - 1]}
        surface={acidH}
        intensity={0.5 + agitation * 0.5}
      />
      <Smoke
        time={time}
        center={[0, acidH + 0.6, 0]}
        spread={[TW - 2, 0.5, TD - 2]}
        count={12}
        color={C.acidVapor}
        opacity={0.16 + agitation * 0.1}
        scale={4}
        rise={0.12}
        seed="acid-vapor"
      />

      {/* passarela sobre o tanque */}
      <group position={[0, 8, 1]}>
        <mesh material={M.metalDark} castShadow>
          <boxGeometry args={[CH.width - 2, 0.15, 1.6]} />
        </mesh>
        {[-0.8, 0.8].map((z) => (
          <mesh key={`rail-${z}`} position={[0, 0.55, z]} material={M.metal}>
            <boxGeometry args={[CH.width - 2, 0.06, 0.06]} />
          </mesh>
        ))}
      </group>
      {/* tubulações grossas descendo para o tanque */}
      {[-5, -2.5, 2.5, 5].map((x, i) => (
        <group key={`tp-${x}`}>
          <mesh position={[x, 10, -TD / 2 + 0.6]} material={M.pipe} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 8, 8]} />
          </mesh>
          <mesh position={[x, TH + 0.5, -TD / 2 + 0.6]} material={M.metal}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 8]} />
          </mesh>
          {/* correntes de contenção */}
          {i % 2 === 0 ? (
            <mesh
              position={[x * 0.6, TH * 0.55, -TD / 2 + 1.2]}
              rotation={[0.4, 0, 0.2]}
              material={M.metalDark}
            >
              <cylinderGeometry args={[0.07, 0.07, TH * 0.9, 5]} />
            </mesh>
          ) : null}
        </group>
      ))}

      {/* luzes altas da câmara */}
      {[-6, 0, 6].map((x, i) => {
        const l = lamp(i);
        return (
          <group key={`hl-${x}`} position={[x, CH.height - 1.2, 2]}>
            <mesh>
              <boxGeometry args={[1.2, 0.2, 0.5]} />
              <meshBasicMaterial
                color={new THREE.Color(C.fluorescentWarm).multiplyScalar(
                  0.1 + l,
                )}
                toneMapped={false}
              />
            </mesh>
            {l > 0.05 ? (
              <Beam
                position={[0, -0.1, 0]}
                length={CH.height - 1.5}
                radius={2.8}
                opacity={0.05 * l}
                color={C.fluorescentWarm}
              />
            ) : null}
            {i !== 1 && l > 0.05 ? (
              <spotLight
                position={[0, -0.2, 0]}
                angle={0.6}
                penumbra={0.7}
                intensity={CINEMATIC.light.fluorescent * 14 * l}
                distance={30}
                color={C.fluorescentWarm}
                castShadow={i === 0}
                shadow-mapSize={[1024, 1024]}
                target-position={[x * 0.6, 0, 0]}
              />
            ) : null}
          </group>
        );
      })}
      <hemisphereLight
        args={[C.chamberSky, C.nearBlack, CINEMATIC.light.hemisphere * power]}
      />

      {/* giroflex da câmara */}
      {[
        [-TW / 2 - 0.4, TH + 0.6, TD / 2 + 0.5],
        [TW / 2 + 0.4, TH + 0.6, TD / 2 + 0.5],
        [0, CH.height - 0.6, 9],
      ].map((p, i) => (
        <Beacon
          key={`cb-${i}`}
          time={time}
          position={p as [number, number, number]}
          on={alarm}
          light={i !== 2}
          phase={i * 0.3}
        />
      ))}

      {/* consoles de observação */}
      <group position={[0, 0, CH.consoleZ]}>
        {[-4.2, -1.4, 1.4, 4.2].map((x, i) => (
          <group
            key={`con-${x}`}
            {...knockedPose(`console-${i}`, [x, 0, 0], knock)}
          >
            <mesh
              position={[0, 0.45, 0]}
              material={M.metalDark}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[2.4, 0.9, 0.9]} />
            </mesh>
            <mesh
              position={[0, 0.95, 0.1]}
              rotation={[-0.5, 0, 0]}
              material={M.metal}
            >
              <boxGeometry args={[2.3, 0.08, 0.7]} />
            </mesh>
            {/* botões luminosos */}
            {Array.from({ length: 6 }, (_, k) => (
              <mesh
                key={k}
                position={[-0.9 + k * 0.36, 1.0, 0.0]}
                rotation={[-0.5, 0, 0]}
              >
                <boxGeometry args={[0.08, 0.03, 0.06]} />
                <meshBasicMaterial
                  color={
                    alarm > 0.5 && (k + Math.floor(time * 4)) % 2
                      ? C.emergency
                      : random(`btn-${i}-${k}`) > 0.6
                        ? C.acid
                        : C.buttonOff
                  }
                  toneMapped={false}
                />
              </mesh>
            ))}
            <Monitor
              time={time}
              mode={
                destroyed > 0.5 || (knock > 0 && (i === 1 || i === 2))
                  ? i % 2
                    ? "static"
                    : "off"
                  : i === 1
                    ? mode
                    : i === 2
                      ? "bars"
                      : i === 0
                        ? "cctv"
                        : mode === "alert"
                          ? "alert"
                          : "bars"
              }
              level={readout}
              position={[-0.5, 1.45, -0.25]}
              rotation={[-0.08, 0, 0]}
              seed={`m-${i}`}
            />
            <Monitor
              time={time}
              mode={
                destroyed > 0.5 || (knock > 0 && (i === 1 || i === 2))
                  ? "off"
                  : i === 1
                    ? "bars"
                    : mode
              }
              level={readout}
              position={[0.5, 1.45, -0.25]}
              rotation={[-0.08, 0, 0]}
              seed={`m2-${i}`}
            />
          </group>
        ))}
        {/* curto-circuito nos consoles arremessados */}
        {breached
          ? (["console-1", "console-2"] as const).map((id, n) =>
              [0.5, 1.7, 3.1].map((dt, j) => (
                <Sparks
                  key={`ks-${id}-${j}`}
                  time={time}
                  at={(glassBreakAt as number) + dt + n * 0.2}
                  origin={[
                    CH.breach.knocked[id].pos[0],
                    1.2,
                    CH.breach.knocked[id].pos[2],
                  ]}
                  dir={[n ? 0.4 : -0.4, 0.8, 0.3]}
                  count={j === 0 ? 50 : 18}
                  speed={j === 0 ? 4 : 2.5}
                  seed={`knock-${id}-${j}`}
                />
              )),
            )
          : null}
        {/* cadeiras */}
        {[-4.2, 1.4].map((x) => (
          <group
            key={`chair-${x}`}
            {...knockedPose(`chair-${x}`, [x, 0, 1.0], knock)}
          >
            <mesh position={[0, 0.48, 0]} material={M.metalDark}>
              <boxGeometry args={[0.5, 0.08, 0.5]} />
            </mesh>
            <mesh position={[0, 0.85, 0.24]} material={M.metalDark}>
              <boxGeometry args={[0.48, 0.65, 0.06]} />
            </mesh>
            <mesh position={[0, 0.24, 0]} material={M.metal}>
              <cylinderGeometry args={[0.04, 0.04, 0.48, 6]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* destruição */}
      {destroyed > 0 ? (
        <group>
          {CHAMBER_DEBRIS.map((d, i) => (
            <mesh
              key={`deb-${i}`}
              position={d.position}
              rotation={d.rotation}
              material={i % 3 ? M.concrete : M.metalDark}
              castShadow
            >
              <boxGeometry args={d.size} />
            </mesh>
          ))}
          <Smoke
            time={time}
            center={[0, 2, TD / 2 + 2]}
            spread={[16, 3, 6]}
            count={18}
            color={C.smoke}
            opacity={0.28 * destroyed}
            scale={5}
            rise={0.2}
            seed="ruin"
          />
          <Dust
            time={time}
            center={[0, 3, 6]}
            size={[18, 6, 10]}
            count={300}
            rise={-0.05}
            opacity={0.6}
            seed="ash"
          />
          {[-3, 2.5].map((x, i) => (
            <Glow
              key={i}
              position={[x, 0.6 + Math.sin(time * 20 + i) * 0.05, TD / 2 + 1]}
              color={C.spark}
              size={0.6 + Math.abs(Math.sin(time * 13 + i)) * 0.5}
              opacity={0.6}
            />
          ))}
        </group>
      ) : null}
      <Dust
        time={time}
        center={[0, 6, 2]}
        size={[20, 10, 16]}
        count={260}
        opacity={0.35}
      />
    </group>
  );
};

/** Sala de segurança pequena com parede de monitores (revisão das câmeras). */
export const SecurityOffice: React.FC<{
  time: number;
  /** Conteúdo de cada um dos 9 monitores. */
  screens: readonly MonitorMode[];
  /** Brilho geral das telas. */
  glow?: number;
  lamp?: number;
  /** Posição z da cadeira (puxada até a mesa quando há alguém sentado). */
  chairZ?: number;
}> = ({
  time,
  screens,
  glow = 1,
  lamp = 0.3,
  chairZ = STAGE.securityOffice.chairZ,
}) => {
  const O = STAGE.securityOffice;
  const M = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({
        color: C.concreteDark,
        map: grimeTexture(),
        roughness: 1,
        side: THREE.BackSide,
      }),
      desk: new THREE.MeshStandardMaterial({
        color: C.metalDark,
        roughness: 0.6,
        metalness: 0.4,
        flatShading: true,
      }),
    }),
    [],
  );
  const fl = flicker(time, "office", 0.08, 7) * lamp;
  return (
    <group>
      <mesh position={[0, O.height / 2, 0]} material={M.wall}>
        <boxGeometry args={[O.width, O.height, O.depth]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[O.width, O.depth]} />
        <meshStandardMaterial color={C.officeFloor} roughness={0.9} />
      </mesh>
      {/* mesa */}
      <mesh
        position={[0, 0.75, -O.depth / 2 + 0.9]}
        material={M.desk}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[3.6, 0.08, 1.1]} />
      </mesh>
      <mesh position={[0, 0.37, -O.depth / 2 + 0.5]} material={M.desk}>
        <boxGeometry args={[3.6, 0.74, 0.2]} />
      </mesh>
      {/* teclado */}
      <mesh position={[0, 0.8, -O.depth / 2 + 1.1]} material={M.desk}>
        <boxGeometry args={[0.6, 0.03, 0.2]} />
      </mesh>
      {/* parede de monitores 3x3 */}
      {screens.slice(0, 9).map((mode, i) => {
        const col = (i % 3) - 1;
        const row = Math.floor(i / 3);
        return (
          <Monitor
            key={`sm-${i}`}
            time={time}
            mode={mode}
            position={[col * 1.0, 2.25 - row * 0.62, -O.depth / 2 + 0.12]}
            size={[0.92, 0.56]}
            seed={`sec-${i}`}
            glow={glow}
          />
        );
      })}
      {/* cadeira */}
      <group position={[0, 0, chairZ]}>
        <mesh position={[0, 0.5, 0]} material={M.desk}>
          <boxGeometry args={[0.55, 0.08, 0.55]} />
        </mesh>
        <mesh position={[0, 0.95, 0.26]} material={M.desk}>
          <boxGeometry args={[0.5, 0.8, 0.07]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} material={M.desk}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        </mesh>
      </group>
      {/* luminária de mesa fraca */}
      <pointLight
        position={[1.4, 1.5, -O.depth / 2 + 1.2]}
        color={C.fluorescentWarm}
        intensity={2.5 * fl}
        distance={5}
      />
      <hemisphereLight args={[C.officeSky, C.nearBlack, 0.15]} />
    </group>
  );
};

import { useMemo } from "react";
import * as THREE from "three";
import { HORROR_THEME } from "../../../config/theme";
import { Box, Cyl, type Mat, type V3 } from "./primitives";

const C = HORROR_THEME.colors;

export type Opening = { a: number; b: number; y0: number; y1: number };

/**
 * Parede com vãos (portas/janelas). axis "x": ocupa x∈[from,to] em z=at;
 * axis "z": ocupa z∈[from,to] em x=at.
 */
export const Wall: React.FC<{
  axis: "x" | "z";
  from: number;
  to: number;
  at: number;
  h: number;
  t?: number;
  openings?: Opening[];
  m: Mat;
  baseboard?: boolean;
}> = ({ axis, from, to, at, h, t = 0.12, openings = [], m, baseboard = true }) => {
  const pieces = useMemo(() => {
    const out: { c: number; len: number; y0: number; y1: number }[] = [];
    const ops = [...openings].sort((p, q) => p.a - q.a);
    let cursor = from;
    for (const o of ops) {
      if (o.a > cursor) out.push({ c: (cursor + o.a) / 2, len: o.a - cursor, y0: 0, y1: h });
      if (o.y0 > 0) out.push({ c: (o.a + o.b) / 2, len: o.b - o.a, y0: 0, y1: o.y0 });
      if (o.y1 < h) out.push({ c: (o.a + o.b) / 2, len: o.b - o.a, y0: o.y1, y1: h });
      cursor = o.b;
    }
    if (cursor < to) out.push({ c: (cursor + to) / 2, len: to - cursor, y0: 0, y1: h });
    return out;
  }, [from, to, h, openings]);

  return (
    <group>
      {pieces.map((pc, i) => {
        const pos: V3 =
          axis === "x" ? [pc.c, (pc.y0 + pc.y1) / 2, at] : [at, (pc.y0 + pc.y1) / 2, pc.c];
        const size: V3 =
          axis === "x" ? [pc.len, pc.y1 - pc.y0, t] : [t, pc.y1 - pc.y0, pc.len];
        return <Box key={i} p={pos} s={size} m={m} />;
      })}
      {baseboard
        ? pieces
            .filter((pc) => pc.y0 === 0)
            .map((pc, i) => {
              const pos: V3 = axis === "x" ? [pc.c, 0.05, at] : [at, 0.05, pc.c];
              const size: V3 = axis === "x" ? [pc.len, 0.1, t + 0.03] : [t + 0.03, 0.1, pc.len];
              return <Box key={`b${i}`} p={pos} s={size} m={{ c: C.woodDark }} cast={false} />;
            })
        : null}
    </group>
  );
};

/**
 * Porta com batente. Fica no plano local x (largura) / y (altura), espessura em z.
 * `open` em radianos gira a folha em torno da dobradiça (x = -w/2).
 */
export const Door: React.FC<{
  p: V3;
  yaw?: number;
  w?: number;
  h?: number;
  open?: number;
  color?: string;
  peephole?: boolean;
  /** Pequeno deslocamento (batidas). */
  shake?: number;
}> = ({ p, yaw = 0, w = 0.9, h = 2.08, open = 0, color = C.wood, peephole = false, shake = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {/* batente */}
    <Box p={[-w / 2 - 0.04, h / 2, 0]} s={[0.08, h + 0.04, 0.16]} m={{ c: C.woodDark }} />
    <Box p={[w / 2 + 0.04, h / 2, 0]} s={[0.08, h + 0.04, 0.16]} m={{ c: C.woodDark }} />
    <Box p={[0, h + 0.04, 0]} s={[w + 0.16, 0.08, 0.16]} m={{ c: C.woodDark }} />
    <group position={[-w / 2, 0, shake]} rotation={[0, open, 0]}>
      <Box p={[w / 2, h / 2, 0]} s={[w - 0.01, h - 0.01, 0.05]} m={{ c: color, rough: 0.7 }} />
      {/* almofadas da porta */}
      <Box p={[w / 2, h * 0.72, 0.03]} s={[w * 0.66, h * 0.32, 0.012]} m={{ c: color, rough: 0.75 }} />
      <Box p={[w / 2, h * 0.28, 0.03]} s={[w * 0.66, h * 0.32, 0.012]} m={{ c: color, rough: 0.75 }} />
      <Box p={[w / 2, h * 0.72, -0.03]} s={[w * 0.66, h * 0.32, 0.012]} m={{ c: color, rough: 0.75 }} />
      <Box p={[w / 2, h * 0.28, -0.03]} s={[w * 0.66, h * 0.32, 0.012]} m={{ c: color, rough: 0.75 }} />
      {/* maçaneta dos dois lados */}
      <Cyl p={[w - 0.09, 1.0, 0.05]} r={[Math.PI / 2, 0, 0]} rt={0.025} rb={0.025} h={0.05} m={{ c: C.metal, metal: 0.8, rough: 0.35 }} />
      <Cyl p={[w - 0.09, 1.0, -0.05]} r={[Math.PI / 2, 0, 0]} rt={0.025} rb={0.025} h={0.05} m={{ c: C.metal, metal: 0.8, rough: 0.35 }} />
      {peephole ? (
        <>
          <Cyl p={[w / 2, 1.55, 0]} r={[Math.PI / 2, 0, 0]} rt={0.018} rb={0.018} h={0.07} m={{ c: C.metal, metal: 0.8, rough: 0.3 }} />
          <mesh position={[w / 2, 1.55, 0.0352]}>
            <circleGeometry args={[0.009, 10]} />
            <meshBasicMaterial color="#cfd8e6" toneMapped={false} />
          </mesh>
          <mesh position={[w / 2, 1.55, -0.0352]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.009, 10]} />
            <meshBasicMaterial color="#cfd8e6" toneMapped={false} />
          </mesh>
        </>
      ) : null}
    </group>
  </group>
);

/** Janela com moldura, vidro escuro e persiana (lâminas giráveis). */
export const WindowBlinds: React.FC<{
  p: V3;
  yaw?: number;
  w: number;
  h: number;
  slatAngle?: number;
  glass?: string;
  slats?: boolean;
}> = ({ p, yaw = 0, w, h, slatAngle = 0.7, glass = C.glass, slats = true }) => {
  const n = Math.round(h / 0.07);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, -h / 2 - 0.03, 0.04]} s={[w + 0.14, 0.05, 0.2]} m={{ c: C.woodDark }} />
      <Box p={[0, h / 2 + 0.02, 0]} s={[w + 0.1, 0.05, 0.14]} m={{ c: C.woodDark }} />
      <Box p={[-w / 2 - 0.03, 0, 0]} s={[0.05, h, 0.14]} m={{ c: C.woodDark }} />
      <Box p={[w / 2 + 0.03, 0, 0]} s={[0.05, h, 0.14]} m={{ c: C.woodDark }} />
      <Box p={[0, 0, 0]} s={[0.03, h, 0.06]} m={{ c: C.woodDark }} />
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color={glass} roughness={0.15} metalness={0.4} transparent opacity={0.35} />
      </mesh>
      {slats
        ? Array.from({ length: n }, (_, i) => (
            <Box
              key={i}
              p={[0, -h / 2 + (i + 0.5) * (h / n), 0.07]}
              r={[slatAngle, 0, 0]}
              s={[w, 0.006, 0.055]}
              m={{ c: "#8b8f96", rough: 0.6 }}
            />
          ))
        : null}
    </group>
  );
};

/** Quadro na parede (retângulo + "imagem" escura). */
export const Frame: React.FC<{ p: V3; yaw?: number; w: number; h: number; tone?: string }> = ({
  p,
  yaw = 0,
  w,
  h,
  tone = "#2a2f38",
}) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box s={[w, h, 0.03]} m={{ c: "#15171b" }} cast={false} />
    <Box p={[0, 0, 0.017]} s={[w * 0.84, h * 0.84, 0.004]} m={{ c: tone, rough: 0.5 }} cast={false} />
  </group>
);

/** Relógio de parede com ponteiros (horas em ponto flutuante). */
export const WallClock: React.FC<{
  p: V3;
  yaw?: number;
  hours: number;
  r?: number;
  /** 0..1: ponteiro dos minutos girando rápido demais vira um disco borrado. */
  blur?: number;
}> = ({ p, yaw = 0, hours, r = 0.17, blur = 0 }) => {
  const hAng = -((hours % 12) / 12) * Math.PI * 2;
  const mAng = -((hours % 1) * Math.PI * 2);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Cyl r={[Math.PI / 2, 0, 0]} rt={r} rb={r} h={0.04} seg={16} m={{ c: "#1a1c20" }} />
      <Cyl p={[0, 0, 0.021]} r={[Math.PI / 2, 0, 0]} rt={r * 0.9} rb={r * 0.9} h={0.004} seg={16} m={{ c: "#cfcabf", rough: 0.6 }} cast={false} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <Box
            key={i}
            p={[Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.025]}
            r={[0, 0, -a]}
            s={[0.008, i % 3 === 0 ? 0.03 : 0.015, 0.003]}
            m={{ c: "#202226" }}
            cast={false}
          />
        );
      })}
      <group position={[0, 0, 0.03]} rotation={[0, 0, hAng]}>
        <Box p={[0, r * 0.25, 0]} s={[0.012, r * 0.5, 0.004]} m={{ c: "#111214" }} cast={false} />
      </group>
      <group position={[0, 0, 0.034]} rotation={[0, 0, mAng]}>
        <Box p={[0, r * 0.36, 0]} s={[0.008, r * 0.72, 0.004]} m={{ c: "#111214", opacity: 1 - blur * 0.85 }} cast={false} />
      </group>
      {blur > 0.01 ? (
        <mesh position={[0, 0, 0.032]}>
          <circleGeometry args={[r * 0.72, 24]} />
          <meshStandardMaterial color="#111214" transparent opacity={0.22 * blur} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Prisma triangular (telhados). Comprimento ao longo de z. */
export const Gable: React.FC<{ p: V3; w: number; h: number; len: number; m: Mat; yaw?: number }> = ({
  p,
  w,
  h,
  len,
  m,
  yaw = 0,
}) => {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, h);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    return g;
  }, [w, h, len]);
  return (
    <mesh geometry={geo} position={p} rotation={[0, yaw, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={m.c} roughness={m.rough ?? 0.9} flatShading />
    </mesh>
  );
};

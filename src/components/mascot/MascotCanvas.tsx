import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { MASCOT, type MascotViewName } from "../../config/mascot";
import { MascotModel } from "./MascotModel";
import type { MascotExpression, MascotPose } from "./pose";

/** Enquadramento: centro e altura visível, em unidades de L. */
export type MascotFraming = {
  centerY: number;
  visibleHeight: number;
  /** Largura mínima visível; em canvas estreitos, afasta a câmera. */
  visibleWidth?: number;
};

/** Personagem inteiro, com pequena folga em cima e embaixo. */
export const FULL_BODY: MascotFraming = {
  centerY: MASCOT.totalHeight / 2,
  visibleHeight: MASCOT.totalHeight * 1.12,
  visibleWidth: 1.9,
};

/** Corpo inteiro com espaço para braços erguidos e pulinhos. */
export const ACTION_FRAMING: MascotFraming = {
  centerY: MASCOT.totalHeight / 2 + 0.12,
  visibleHeight: MASCOT.totalHeight * 1.4,
  visibleWidth: 2.05,
};

/**
 * Mesmo enquadramento da imagem de referência (474×474): o cubo ocupa ~41% da
 * altura e o seu centro fica no meio da imagem.
 */
export const REFERENCE_FRAMING: MascotFraming = {
  centerY: MASCOT.cube.bottom + MASCOT.cube.height * 0.55,
  visibleHeight: MASCOT.cube.height / 0.41,
};

/** Rosto em primeiro plano (folha de expressões). */
export const FACE_CLOSEUP: MascotFraming = {
  centerY: MASCOT.cube.bottom + MASCOT.cube.height * 0.62,
  visibleHeight: MASCOT.cube.height * 1.05,
  visibleWidth: MASCOT.cube.width * 1.35,
};

type Props = {
  width: number;
  height: number;
  pose: MascotPose;
  expression?: MascotExpression;
  /** Ângulo de câmera nomeado (MASCOT.views) ou valores próprios, em graus. */
  view?: MascotViewName | { yaw: number; elevation: number };
  framing?: MascotFraming;
  /** Sombra de contato suave no chão. */
  shadow?: boolean;
  /** Cor de fundo; omitido = transparente (sobreposição em cenas 2D). */
  background?: string;
};

const deg = THREE.MathUtils.degToRad;

/** Posiciona a câmera e a luz principal acompanhando o ângulo de vista. */
const CameraRig: React.FC<{
  yaw: number;
  elevation: number;
  framing: MascotFraming;
  aspect: number;
}> = ({ yaw, elevation, framing, aspect }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const fov = MASCOT.camera.fov;
    const visibleHeight = Math.max(
      framing.visibleHeight,
      (framing.visibleWidth ?? 0) / aspect,
    );
    const distance = visibleHeight / 2 / Math.tan(deg(fov) / 2);
    const el = deg(elevation);
    const a = deg(yaw);
    camera.fov = fov;
    camera.aspect = aspect;
    camera.near = 0.1;
    camera.far = 100;
    camera.position.set(
      Math.sin(a) * Math.cos(el) * distance,
      framing.centerY + Math.sin(el) * distance,
      Math.cos(a) * Math.cos(el) * distance,
    );
    camera.lookAt(0, framing.centerY, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Sombra de contato: textura radial gerada uma vez. */
const ContactShadow: React.FC = () => {
  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      g.addColorStop(0, "rgba(0,0,0,0.55)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.05]}>
      <planeGeometry args={[1.5, 1.0]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
};

/**
 * Canvas 3D do mascote, com câmera e luz de estúdio iguais às da referência
 * (luz principal à frente e à esquerda do espectador, preenchimento suave).
 * A iluminação gira junto com a câmera para que todas as vistas fiquem legíveis.
 */
export const MascotCanvas: React.FC<Props> = ({
  width,
  height,
  pose,
  expression = "default",
  view = "reference",
  framing = FULL_BODY,
  shadow = false,
  background,
}) => {
  const v = typeof view === "string" ? MASCOT.views[view] : view;
  const a = deg(v.yaw);
  const [kx, ky, kz] = MASCOT.light.keyPosition;
  // Gira a posição da luz principal junto com a câmera (em torno do eixo y).
  const key: [number, number, number] = [
    kx * Math.cos(a) + kz * Math.sin(a),
    ky,
    -kx * Math.sin(a) + kz * Math.cos(a),
  ];
  const rim: [number, number, number] = [-key[0] * 0.6, 3, -key[2] * 0.8];

  return (
    <ThreeCanvas
      width={width}
      height={height}
      flat
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      style={{ background: background ?? "transparent" }}
    >
      <CameraRig
        yaw={v.yaw}
        elevation={v.elevation}
        framing={framing}
        aspect={width / height}
      />
      <hemisphereLight
        args={[
          MASCOT.light.fillSky,
          MASCOT.light.fillGround,
          MASCOT.light.fillIntensity,
        ]}
      />
      <directionalLight position={key} intensity={MASCOT.light.keyIntensity} />
      <directionalLight position={rim} intensity={MASCOT.light.rimIntensity} />
      {shadow ? <ContactShadow /> : null}
      <MascotModel pose={pose} expression={expression} />
    </ThreeCanvas>
  );
};

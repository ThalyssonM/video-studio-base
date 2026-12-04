import { AbsoluteFill } from "remotion";
import { TUTORIAL_LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import { SAFE_ZONE, VIDEO } from "../../config/video";

const Band: React.FC<{
  top: number;
  bottom: number;
  label: string;
  left?: number;
  width?: number;
}> = ({ top, bottom, label, left = 0, width = VIDEO.width }) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      width,
      height: bottom - top,
      border: `3px dashed ${THEME.colors.guide}`,
      backgroundColor: THEME.colors.guideFill,
      boxSizing: "border-box",
    }}
  >
    <span
      style={{
        position: "absolute",
        right: THEME.spacing.xs,
        top: THEME.spacing.xs,
        padding: `2px ${THEME.spacing.xs}px`,
        backgroundColor: THEME.colors.guide,
        color: THEME.colors.background,
        fontFamily: THEME.fonts.mono,
        fontSize: THEME.fontSizes.windowTitle * 0.8,
        fontWeight: THEME.fontWeights.bold,
      }}
    >
      {label} · {top}–{bottom}
    </span>
  </div>
);

/** Guias de revisão do layout de tutorial (não vão ao ar). */
export const LayoutGuides: React.FC = () => {
  const L = TUTORIAL_LAYOUT;
  const m = L.mascot;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Zonas cobertas pelos apps */}
      {[
        { top: 0, left: 0, width: VIDEO.width, height: SAFE_ZONE.top },
        {
          top: VIDEO.height - SAFE_ZONE.bottom,
          left: 0,
          width: VIDEO.width,
          height: SAFE_ZONE.bottom,
        },
        {
          top: 0,
          left: VIDEO.width - SAFE_ZONE.right,
          width: SAFE_ZONE.right,
          height: VIDEO.height,
        },
      ].map((z, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            ...z,
            backgroundColor: THEME.colors.unsafeZone,
          }}
        />
      ))}
      <Band
        top={L.header.top}
        bottom={L.header.bottom}
        label="cabeçalho"
        left={L.stage.left}
        width={L.stage.width}
      />
      <Band
        top={L.stage.top}
        bottom={L.stage.bottom}
        label="palco da tela"
        left={L.stage.left}
        width={L.stage.width}
      />
      <Band
        top={L.caption.top}
        bottom={L.caption.bottom}
        label="legenda"
        left={L.stage.left}
        width={L.stage.width}
      />
      <Band
        top={m.base.top}
        bottom={m.base.bottom}
        label="mascote"
        left={m.base.centerX - m.canvas.width / 2}
        width={m.canvas.width}
      />
    </AbsoluteFill>
  );
};

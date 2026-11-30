import { AbsoluteFill } from "remotion";
import { SAFE_ZONE } from "../../config/video";

const zoneStyle: React.CSSProperties = {
  position: "absolute",
  backgroundColor: "rgba(255, 0, 80, 0.25)",
  border: "2px dashed rgba(255, 0, 80, 0.8)",
  boxSizing: "border-box",
};

/**
 * Sobreposição de revisão: destaca em vermelho as regiões cobertas
 * pela interface dos aplicativos. Ative com `showSafeZones: true` no roteiro
 * e desative antes de renderizar a versão final.
 */
export const SafeZoneGuides: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          ...zoneStyle,
          top: 0,
          left: 0,
          right: 0,
          height: SAFE_ZONE.top,
        }}
      />
      <div
        style={{
          ...zoneStyle,
          bottom: 0,
          left: 0,
          right: 0,
          height: SAFE_ZONE.bottom,
        }}
      />
      <div
        style={{
          ...zoneStyle,
          top: SAFE_ZONE.top,
          bottom: SAFE_ZONE.bottom,
          left: 0,
          width: SAFE_ZONE.left,
        }}
      />
      <div
        style={{
          ...zoneStyle,
          top: SAFE_ZONE.top,
          bottom: SAFE_ZONE.bottom,
          right: 0,
          width: SAFE_ZONE.right,
        }}
      />
    </AbsoluteFill>
  );
};

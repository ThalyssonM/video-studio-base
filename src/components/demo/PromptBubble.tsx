import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";
import { useSceneDuration } from "../../lib/scene";

/** Ícone próprio: brilho de 4 pontas. */
const Spark: React.FC = () => (
  <svg width={44} height={44} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
    <path
      d="M22 2 C24 15 29 20 42 22 C29 24 24 29 22 42 C20 29 15 24 2 22 C15 20 20 15 22 2 Z"
      fill={THEME.colors.orange}
    />
  </svg>
);

/** Balão de prompt com o texto sendo digitado. */
export const PromptBubble: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const enter = useSpringIn(4, THEME.motion.springPop);
  const typingFrames = Math.max(1, durationInFrames * 0.6);
  const typed = Math.min(
    text.length,
    Math.ceil(((frame - 8) / typingFrames) * text.length),
  );

  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
      <div
        style={{
          width: "100%",
          transform: `scale(${0.9 + 0.1 * enter})`,
          opacity: enter,
          display: "flex",
          gap: THEME.spacing.md,
          alignItems: "flex-start",
          padding: THEME.spacing.lg,
          borderRadius: THEME.radii.md,
          backgroundColor: "#FFFFFF",
          boxShadow: THEME.shadows.soft,
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.windowBody,
          fontWeight: THEME.fontWeights.bold,
          lineHeight: THEME.lineHeights.normal,
          color: THEME.colors.surfaceText,
        }}
      >
        <Spark />
        <span>
          {text.slice(0, Math.max(0, typed))}
          {typed < text.length ? (
            <span style={{ color: THEME.colors.orange }}>▍</span>
          ) : null}
        </span>
      </div>
    </div>
  );
};

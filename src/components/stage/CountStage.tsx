import { interpolate, useCurrentFrame } from "remotion";
import { LAYOUT } from "../../config/layout";
import { THEME } from "../../config/theme";
import type { StageDemo } from "../../types/script";
import {
  BigText,
  Chip,
  Flash,
  Stage,
  impactShake,
  useAtFrame,
} from "./primitives";
import { TrophyIcon } from "./TrophyIcon";

type Props = Extract<StageDemo, { kind: "count" }>;
const { width: W, height: H } = LAYOUT.stage;

/** Número gigante que entra com impacto, onda de choque e ícones acendendo. */
export const CountStage: React.FC<Props> = ({ value, at, label, chips }) => {
  const frame = useCurrentFrame();
  const impact = useAtFrame(at);
  const n = Number.parseInt(value, 10);
  const icons = Number.isFinite(n) && n <= 12 ? n : 0;
  const ring = interpolate(frame - impact, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Stage
      shakeX={impactShake(frame, impact, 22)}
      overlay={
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: THEME.spacing.md,
            }}
          >
            <BigText
              text={value}
              at={at}
              size={THEME.stage.bigNumber * 1.15}
              color={THEME.colors.orange}
              style={{ textShadow: `0 0 60px ${THEME.colors.orange}88` }}
            />
            {label ? (
              <BigText
                text={label}
                at={at + 0.25}
                size={64}
                style={{ textAlign: "left" }}
              />
            ) : null}
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 40,
              display: "flex",
              justifyContent: "center",
              gap: THEME.spacing.sm,
            }}
          >
            {(chips ?? []).map((c, i) => (
              <Chip key={i} chip={c} size={38} />
            ))}
          </div>
          <Flash atFrame={impact} color={THEME.colors.orange} />
        </>
      }
    >
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: W / 2 - 400 * ring,
            top: 190 - 400 * ring,
            width: 800 * ring,
            height: 800 * ring,
            borderRadius: "50%",
            border: `6px solid ${THEME.colors.orange}`,
            opacity: 1 - ring,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: H - 190,
          display: "flex",
          justifyContent: "center",
          gap: 18,
        }}
      >
        {Array.from({ length: icons }, (_, i) => {
          const lit = frame >= impact + 6 + i * 3;
          return (
            <div
              key={i}
              style={{
                opacity: lit ? 1 : 0.18,
                filter: lit ? "none" : "grayscale(1)",
                transform: `scale(${lit ? 1 : 0.85})`,
              }}
            >
              <TrophyIcon size={60} id={`c${i}`} />
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

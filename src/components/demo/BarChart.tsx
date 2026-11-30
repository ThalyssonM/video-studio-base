import { THEME } from "../../config/theme";
import { useSpringIn } from "../../lib/motion";
import { useReveal } from "./useReveal";

type Bar = { label: string; value: number };

const BarColumn: React.FC<{
  bar: Bar;
  max: number;
  delay: number;
  color: string;
}> = ({ bar, max, delay, color }) => {
  const grow = useSpringIn(delay);
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: THEME.spacing.xs,
      }}
    >
      <div
        style={{
          fontSize: 28,
          fontWeight: THEME.fontWeights.bold,
          opacity: grow,
        }}
      >
        {bar.value.toLocaleString("pt-BR")}
      </div>
      <div
        style={{
          flex: 1,
          width: "100%",
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        <div
          style={{
            width: "100%",
            height: `${(bar.value / max) * 100 * grow}%`,
            borderRadius: `${THEME.radii.sm}px ${THEME.radii.sm}px 4px 4px`,
            backgroundColor: color,
          }}
        />
      </div>
      <div style={{ fontSize: 26, fontWeight: THEME.fontWeights.bold }}>
        {bar.label}
      </div>
    </div>
  );
};

/** Gráfico de barras com crescimento em sequência. */
export const BarChart: React.FC<{ bars: Bar[]; unit?: string }> = ({
  bars,
  unit,
}) => {
  const starts = useReveal(bars.length);
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: THEME.spacing.sm,
        fontFamily: THEME.fonts.body,
        color: THEME.colors.surfaceText,
      }}
    >
      <div style={{ flex: 1, display: "flex", gap: THEME.spacing.md }}>
        {bars.map((bar, i) => (
          <BarColumn
            key={bar.label}
            bar={bar}
            max={max}
            delay={starts[i]}
            color={THEME.colors.chart[i % THEME.colors.chart.length]}
          />
        ))}
      </div>
      {unit ? (
        <div
          style={{
            fontSize: 26,
            color: THEME.colors.surfaceTextMuted,
            textAlign: "center",
          }}
        >
          {unit}
        </div>
      ) : null}
    </div>
  );
};

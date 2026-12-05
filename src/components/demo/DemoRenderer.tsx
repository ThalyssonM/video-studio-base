import type { DemoContent } from "../../types/script";
import { BarChart } from "./BarChart";
import { Checklist } from "./Checklist";
import { LineChart } from "./LineChart";
import { PromptBubble } from "./PromptBubble";
import { RivalryRenderer } from "./rivalry";
import { Terminal } from "./Terminal";

/** Seleciona o componente de demonstração pelo tipo de conteúdo. */
export const DemoRenderer: React.FC<{ demo: DemoContent }> = ({ demo }) => {
  switch (demo.kind) {
    case "terminal":
      return <Terminal lines={demo.lines} />;
    case "prompt":
      return <PromptBubble text={demo.text} />;
    case "checklist":
      return <Checklist items={demo.items} />;
    case "bars":
      return <BarChart bars={demo.bars} unit={demo.unit} />;
    case "line":
      return (
        <LineChart
          points={demo.points}
          highlight={demo.highlight}
          unit={demo.unit}
        />
      );
    default:
      return <RivalryRenderer demo={demo} />;
  }
};

import type { DemoContent } from "../../types/script";
import { BarChart } from "./BarChart";
import { Checklist } from "./Checklist";
import { LineChart } from "./LineChart";
import { PromptBubble } from "./PromptBubble";
import { Terminal } from "./Terminal";
import { CalendarStage } from "../stage/CalendarStage";
import { CountStage } from "../stage/CountStage";
import { DelaysStage } from "../stage/DelaysStage";
import { EnvelopeStage } from "../stage/EnvelopeStage";
import { MapStage } from "../stage/MapStage";
import { MysteryStage } from "../stage/MysteryStage";
import { NomineesStage } from "../stage/NomineesStage";
import { QuoteStage } from "../stage/QuoteStage";
import { ScoreStage } from "../stage/ScoreStage";
import { TrophyStage } from "../stage/TrophyStage";
import { VersusStage } from "../stage/VersusStage";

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
    case "trophy":
      return <TrophyStage {...demo} />;
    case "count":
      return <CountStage {...demo} />;
    case "nominees":
      return <NomineesStage {...demo} />;
    case "mystery":
      return <MysteryStage {...demo} />;
    case "calendar":
      return <CalendarStage {...demo} />;
    case "delays":
      return <DelaysStage {...demo} />;
    case "envelope":
      return <EnvelopeStage {...demo} />;
    case "map":
      return <MapStage {...demo} />;
    case "quote":
      return <QuoteStage {...demo} />;
    case "score":
      return <ScoreStage {...demo} />;
    case "versus":
      return <VersusStage {...demo} />;
  }
};

import type { DemoContent } from "../../types/script";
import { BarChart } from "./BarChart";
import { CardStack } from "./CardStack";
import { ChatFeed } from "./ChatFeed";
import { Checklist } from "./Checklist";
import { CompareSides } from "./CompareSides";
import { LineChart } from "./LineChart";
import { OutrageMeter } from "./OutrageMeter";
import { PollQuestion } from "./PollQuestion";
import { PriceCounter } from "./PriceCounter";
import { PromptBubble } from "./PromptBubble";
import { QuoteCard } from "./QuoteCard";
import { RemovalList } from "./RemovalList";
import { StreamScreen } from "./StreamScreen";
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
          trend={demo.trend}
        />
      );
    case "price":
      return <PriceCounter {...demo} />;
    case "stream":
      return <StreamScreen {...demo} />;
    case "chat":
      return <ChatFeed messages={demo.messages} typing={demo.typing} />;
    case "quote":
      return <QuoteCard {...demo} />;
    case "compare":
      return <CompareSides {...demo} />;
    case "meter":
      return <OutrageMeter {...demo} />;
    case "cards":
      return <CardStack items={demo.items} />;
    case "removal":
      return <RemovalList {...demo} />;
    case "poll":
      return <PollQuestion {...demo} />;
  }
};

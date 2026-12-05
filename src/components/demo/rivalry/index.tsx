import type { RivalryDemo } from "../../../types/script";
import { Collateral } from "./Collateral";
import { FluteScene } from "./FluteScene";
import { Flowers } from "./Flowers";
import { FpsMeter } from "./FpsMeter";
import { Masterpiece } from "./Masterpiece";
import { Mission } from "./Mission";
import { Poll } from "./Poll";
import { Remaster } from "./Remaster";
import { ReviewProfile } from "./ReviewProfile";
import { Scoreboard } from "./Scoreboard";
import { ScoreDrop } from "./ScoreDrop";
import { Verdict } from "./Verdict";
import { Versus } from "./Versus";
import { Warboard } from "./Warboard";

/** Seleciona a demonstração de rivalidade/avaliações pelo tipo. */
export const RivalryRenderer: React.FC<{ demo: RivalryDemo }> = ({ demo }) => {
  switch (demo.kind) {
    case "versus":
      return <Versus {...demo} />;
    case "scoreboard":
      return <Scoreboard {...demo} />;
    case "scoreDrop":
      return <ScoreDrop {...demo} />;
    case "profile":
      return <ReviewProfile {...demo} />;
    case "mission":
      return <Mission {...demo} />;
    case "collateral":
      return <Collateral {...demo} />;
    case "flute":
      return <FluteScene {...demo} />;
    case "masterpiece":
      return <Masterpiece {...demo} />;
    case "remaster":
      return <Remaster {...demo} />;
    case "fps":
      return <FpsMeter {...demo} />;
    case "flowers":
      return <Flowers {...demo} />;
    case "warboard":
      return <Warboard {...demo} />;
    case "verdict":
      return <Verdict {...demo} />;
    case "poll":
      return <Poll {...demo} />;
  }
};

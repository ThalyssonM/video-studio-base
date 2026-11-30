import { MATERIALS } from "./config";
import type { Look } from "./models/Character";

const C = MATERIALS.clothes;
const sk = MATERIALS.skin;
const hr = MATERIALS.hair;

/** Elenco do episódio. Mesmas roupas em todas as cenas (continuidade). */
export const CAST = {
  captain: {
    skin: sk[0],
    hair: hr[1],
    shirt: "#d9d2c0",
    pants: C.captainPants,
    coat: C.captainCoat,
    hat: "captain",
    beard: true,
  },
  wife: {
    skin: sk[0],
    hair: hr[0],
    shirt: C.wifeDress,
    pants: C.wifeDress,
    dress: C.wifeDress,
    hat: "bonnet",
    hatColor: "#e9dfc9",
  },
  child: {
    skin: sk[0],
    hair: hr[1],
    shirt: C.childDress,
    pants: C.childDress,
    dress: C.childDress,
    child: true,
    scale: 0.52,
  },
  crew: [0, 1, 2, 3, 4, 5, 6].map(
    (i): Look => ({
      skin: sk[i % sk.length],
      hair: hr[(i + 1) % hr.length],
      shirt: C.sailorShirts[i % C.sailorShirts.length],
      pants: C.sailorPants[i % C.sailorPants.length],
      hat: i % 3 === 2 ? "none" : "cap",
      hatColor: i % 2 ? "#3b4652" : C.cap,
      beard: i % 3 === 0,
    }),
  ),
  /** Marinheiros do Dei Gratia (grupo de abordagem e vigia). */
  boarder1: {
    skin: sk[1],
    hair: hr[0],
    shirt: "#5f7d8e",
    pants: "#2f343a",
    coat: "#3b2f25",
    hat: "cap",
    hatColor: "#2b2a28",
    beard: true,
  },
  boarder2: {
    skin: sk[0],
    hair: hr[2],
    shirt: "#c7b48f",
    pants: "#3b3a36",
    hat: "cap",
    hatColor: "#55402c",
  },
  lookout: {
    skin: sk[2],
    hair: hr[3],
    shirt: "#9c4f3c",
    pants: "#2f3a46",
    hat: "cap",
  },
} satisfies Record<string, Look | Look[]>;

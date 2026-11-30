import type React from "react";
import type { ShotProps } from "./scenes/common";
import { S1Approach, S1Deck } from "./scenes/S1Gancho";
import { S2Dock, S2Family } from "./scenes/S2Partida";
import { S3Boarding, S3Sighting, S4Cabin, S4Deck } from "./scenes/S3S4Encontro";
import { S5Hold, S5Instruments, S5Lifeboat, S5Pump } from "./scenes/S5Pistas";
import { S6Abandon, S6Away, S6Captain, S6Vanish, S7Epilogue, S7Reef } from "./scenes/S6S7Final";
import { phraseStart, segStart } from "./timing";

const FLASHBACK = "saturate(0.55) contrast(1.05) brightness(1.08) sepia(0.12)";
const PAST = "sepia(0.18) saturate(1.05)";

export type ShotDef = {
  id: string;
  start: number;
  component: React.FC<ShotProps>;
  /** fusão de entrada (frames) sobre o plano anterior */
  fadeIn?: number;
  dipIn?: number;
  dipOut?: number;
  /** correção de cor CSS (ex.: flashback) */
  grade?: string;
};

/** Decupagem: cada plano começa ancorado numa frase da narração. */
export const SHOTS: ShotDef[] = [
  { id: "1A-aproximacao", start: 0, component: S1Approach, dipIn: 18 },
  { id: "1B-convés-vazio", start: phraseStart("s1-gancho", 2) - 4, component: S1Deck },
  { id: "2A-cais", start: segStart("s2-partida"), component: S2Dock, fadeIn: 12, grade: PAST },
  { id: "2B-familia", start: phraseStart("s2-partida", 1) - 6, component: S2Family, grade: PAST },
  { id: "3A-avistamento", start: segStart("s3-encontro"), component: S3Sighting, fadeIn: 12 },
  { id: "3B-abordagem", start: phraseStart("s3-encontro", 1) - 4, component: S3Boarding },
  { id: "4A-convés", start: segStart("s4-cabine"), component: S4Deck },
  { id: "4B-cabine", start: phraseStart("s4-cabine", 1) + 8, component: S4Cabin },
  { id: "5A-bote-sumiu", start: segStart("s5-pistas"), component: S5Lifeboat },
  { id: "5B-instrumentos", start: phraseStart("s5-pistas", 0) + 70, component: S5Instruments },
  { id: "5C-porao", start: phraseStart("s5-pistas", 1), component: S5Hold },
  { id: "5D-bomba", start: phraseStart("s5-pistas", 1) + 57, component: S5Pump },
  { id: "6A-capitao", start: segStart("s6-hipotese"), component: S6Captain, fadeIn: 10, grade: FLASHBACK },
  { id: "6B-abandono", start: phraseStart("s6-hipotese", 0) + 70, component: S6Abandon, grade: FLASHBACK },
  { id: "6C-afastando", start: phraseStart("s6-hipotese", 1), component: S6Away, grade: FLASHBACK },
  { id: "6D-neblina", start: phraseStart("s6-hipotese", 2), component: S6Vanish, grade: FLASHBACK, dipOut: 12 },
  { id: "7A-recife", start: segStart("s7-final"), component: S7Reef, dipIn: 12 },
  { id: "7B-epilogo", start: phraseStart("s7-final", 1), component: S7Epilogue, fadeIn: 14 },
];

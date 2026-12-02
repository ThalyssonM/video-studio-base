import { B } from "./beats";
import * as A1 from "./shots/act1";
import * as A2 from "./shots/act2";
import * as A3 from "./shots/act3";
import * as A4 from "./shots/act4";
import * as A5 from "./shots/act5";

/**
 * Decupagem: cada tomada com início/fim no tempo da narração.
 * Cortes secos por padrão; o fim de uma tomada é o início da seguinte.
 */
export type ShotDef = { id: string; start: number; end: number; Comp: React.FC };

export const SHOTS: ShotDef[] = [
  { id: "s01", start: B.hookStart, end: B.euVi, Comp: A1.S01Silhouette },
  { id: "s02", start: B.euVi, end: B.eEleVeio, Comp: A1.S02SurvivorEyes },
  { id: "s03", start: B.eEleVeio, end: B.euTrabalho, Comp: A1.S03Charge },
  { id: "s04", start: B.euTrabalho, end: B.criaturas - 0.1, Comp: A1.S04Walk },
  { id: "s05", start: B.criaturas - 0.1, end: B.experimentos - 0.3, Comp: A1.S05Doors },
  { id: "s05b", start: B.experimentos - 0.3, end: B.masNada, Comp: A1.S05bDentedDoor },
  { id: "s06", start: B.masNada, end: B.chamavamos, Comp: A1.S06CellDoor },
  { id: "s07", start: B.chamavamos, end: B.ficavaSentado, Comp: A1.S07CellWide },
  { id: "s08", start: B.ficavaSentado, end: B.quase3Metros, Comp: A1.S08CellFloor },
  { id: "s09", start: B.quase3Metros, end: B.bracos, Comp: A1.S09Height },
  { id: "s10", start: B.bracos, end: B.regra, Comp: A1.S10Hands },
  { id: "s11", start: B.regra, end: B.fotografia - 1.2, Comp: A2.S11Rule },
  { id: "s12a", start: B.fotografia - 1.2, end: B.gravacao - 0.08, Comp: A2.S12aPhotoFile },
  { id: "s12b", start: B.gravacao - 0.08, end: B.reflexo - 0.05, Comp: A2.S12bRecording },
  { id: "s12c", start: B.reflexo - 0.05, end: B.seVoceVisse, Comp: A2.S12cReflection },
  { id: "s13", start: B.seVoceVisse, end: B.naquelaNoite, Comp: A2.S13PushFeed },
  { id: "s14", start: B.naquelaNoite, end: B.umTecnico, Comp: A2.S14Night },
  { id: "s15", start: B.umTecnico, end: B.eNela, Comp: A2.S15Terminal },
  { id: "s16", start: B.eNela, end: B.oRosto, Comp: A2.S16Lean },
  { id: "s17", start: B.oRosto, end: B.pausaRevelacao + 0.4, Comp: A2.S17Reveal },
  { id: "s18", start: B.pausaRevelacao + 0.4, end: B.umSegundo, Comp: A2.S18Frozen },
  { id: "s19", start: B.umSegundo, end: B.masEuVi, Comp: A2.S19Second },
  { id: "s20", start: B.masEuVi, end: B.primeiro, Comp: A2.S20Recoil },
  { id: "s21", start: B.primeiro, end: B.gritou - 0.25, Comp: A3.S21Crying },
  { id: "s22", start: B.gritou - 0.25, end: B.somHorrivel + 0.5, Comp: A3.S22Scream },
  { id: "s23a", start: B.somHorrivel + 0.5, end: B.parecia, Comp: A3.S23aClutch },
  { id: "s23b", start: B.parecia, end: B.rasgando + 0.3, Comp: A3.S23bMaw },
  { id: "s23c", start: B.rasgando + 0.3, end: B.alarme, Comp: A3.S23cDesk },
  { id: "s24", start: B.alarme, end: B.portas, Comp: A3.S24Alarm },
  { id: "s25", start: B.portas, end: B.levantou, Comp: A3.S25BlastDoor },
  { id: "s26", start: B.levantou, end: B.correr, Comp: A3.S26LiftHead },
  { id: "s27", start: B.correr, end: B.naoAnimal, Comp: A3.S27Breach },
  { id: "s28a", start: B.naoAnimal, end: B.naoPessoa, Comp: A3.S28aChaseFront },
  { id: "s28b", start: B.naoPessoa, end: B.atravessou, Comp: A3.S28bChaseSide },
  { id: "s29", start: B.atravessou, end: B.paredes, Comp: A3.S29Traverse },
  { id: "s30", start: B.paredes, end: B.portasAco, Comp: A3.S30Tremble },
  { id: "s31", start: B.portasAco, end: B.guardas, Comp: A3.S31DoorBend },
  { id: "s32", start: B.guardas, end: B.passou, Comp: A3.S32Guards },
  { id: "s33", start: B.passou, end: B.tranquei, Comp: A3.S33Through },
  { id: "s34", start: B.tranquei, end: B.desliguei, Comp: A4.S34Lock },
  { id: "s35", start: B.desliguei, end: B.escondi, Comp: A4.S35Switch },
  { id: "s36", start: B.escondi, end: B.gritos, Comp: A4.S36Hide },
  { id: "s37", start: B.gritos, end: B.penseiQue, Comp: A4.S37Screams },
  { id: "s38", start: B.penseiQue, end: B.passos - 0.4, Comp: A4.S38Peek },
  { id: "s39", start: B.passos - 0.4, end: B.macaneta, Comp: A4.S39Steps },
  { id: "s40", start: B.macaneta, end: B.tenteiChamar, Comp: A4.S40Handle },
  { id: "s41", start: B.tenteiChamar, end: B.portaEntortar, Comp: A4.S41Radio },
  { id: "s42", start: B.portaEntortar, end: B.alvoLocalizado - 0.25, Comp: A4.S42Bend },
  { id: "s42b", start: B.alvoLocalizado - 0.25, end: B.explodiu, Comp: A4.S42bSpeaker },
  { id: "s43", start: B.explodiu, end: B.euViAquela, Comp: A4.S43Blast },
  { id: "s44", start: B.euViAquela, end: B.encontradoTodos, Comp: A4.S44Standing },
  { id: "s45", start: B.encontradoTodos, end: B.sobrevivi, Comp: A4.S45Enters },
  { id: "s46", start: B.sobrevivi, end: B.quandoMe, Comp: A5.S46Lured },
  { id: "s47", start: B.quandoMe, end: B.desde, Comp: A5.S47Blood },
  { id: "s48", start: B.desde, end: B.porque, Comp: A5.S48Photo },
  { id: "s49", start: B.porque, end: B.destruir - 0.4, Comp: A5.S49EmptyCell },
  { id: "s50", start: B.destruir - 0.4, end: B.depois, Comp: A5.S50Lower },
  { id: "s51", start: B.depois, end: B.end, Comp: A5.S51Final },
];

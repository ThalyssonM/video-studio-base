import type React from "react";
import * as S from "./scenes";
import type { SceneProps } from "./types";

/**
 * Decupagem: cada cena começa numa frase/pausa da narração
 * (tempos em segundos, medidos na transcrição do áudio final).
 */
export const SCENES: Array<{ id: string; start: number; C: React.FC<SceneProps> }> = [
  { id: "gancho-1518", start: 0, C: S.SHook },
  { id: "imagine-uma-cidade", start: 3.6, C: S.SLone },
  { id: "nao-era-festa", start: 10.75, C: S.SFeet },
  { id: "entrou-para-historia", start: 14.0, C: S.SChronicle },
  { id: "estrasburgo-julho-1518", start: 17.5, C: S.SCity },
  { id: "frau-troffea", start: 23.35, C: S.STroffea },
  { id: "ninguem-entendeu", start: 26.2, C: S.SOnlookers },
  { id: "dias-seguintes", start: 29.0, C: S.SSpread },
  { id: "fora-de-controle", start: 35.8, C: S.SChaos },
  { id: "centenas-de-pessoas", start: 38.85, C: S.SCrowd },
  { id: "exaustao", start: 46.85, C: S.SExhaust },
  { id: "autoridades-medicos", start: 56.3, C: S.SCouncil },
  { id: "decisao-estranha", start: 64.5, C: S.SDecree },
  { id: "continuar-dancando", start: 69.0, C: S.SAllowed },
  { id: "musicos-e-espacos", start: 77.15, C: S.SMusicians },
  { id: "nao-resolveu", start: 84.05, C: S.SFailure },
  { id: "pesquisadores", start: 86.15, C: S.SScholars },
  { id: "hipotese-histeria", start: 91.35, C: S.SHyp1 },
  { id: "hipotese-centeio", start: 101.0, C: S.SHyp2 },
  { id: "ninguem-sabe", start: 109.45, C: S.SUnknown },
  { id: "recap-titulo", start: 114.25, C: S.SRecapTitle },
  { id: "recap-cidade", start: 120.45, C: S.SRecapCity },
  { id: "recap-centenas", start: 121.6, C: S.SRecapCrowd },
  { id: "misterio", start: 123.65, C: S.SMystery },
  { id: "pergunta-final", start: 127.2, C: S.SQuestion },
];

/** Duração total: fim da narração (137,4 s) + respiro para o fade final. */
export const TOTAL_SECONDS = 139;

/** Intervalos em que a cartela de título substitui a legenda (mesmas palavras). */
export const CAPTIONS_HIDDEN: Array<[number, number]> = [
  [0, 3.5],
  [116.55, 120.45],
];

export const NARRATION = "productions/epidemia-danca-1518/narracao.mp3";
export const SOUNDTRACK = "productions/epidemia-danca-1518/trilha-e-ambiente.wav";

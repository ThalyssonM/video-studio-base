/**
 * Lista de planos do relato SCP-173, cortada nos tempos da narração
 * (transcrição com tempo por palavra; ver narration.ts).
 */
import { sequence } from "../engine/shot";
import { act1 } from "./act1";
import { act2 } from "./act2";
import { act3 } from "./act3";

/** Duração total do áudio (s). */
export const NARRATION_SECONDS = 155.25;

/** Instantes de corte (s). Cada plano vai de um corte ao próximo. */
const CUTS = [
  0,
  2.65,
  5.3,
  6.35,
  9.93,
  14.25,
  21.35,
  23.62,
  27.47,
  30.15,
  32.3,
  33.0,
  33.4,
  34.75,
  38.22,
  41.4,
  45.9,
  49.4,
  51.4,
  54.25,
  56.95,
  59.5,
  61.5,
  63.78,
  64.62,
  67.9,
  70.4,
  71.75,
  73.42,
  77.2,
  80.95,
  84.0,
  86.12,
  88.12,
  90.15,
  95.65,
  98.8,
  101.4,
  104.7,
  107.05,
  109.0,
  111.15,
  113.78,
  117.55,
  123.82,
  128.5,
  131.32,
  132.75,
  135.25,
  139.65,
  147.45,
  153.95,
  NARRATION_SECONDS + 0.1,
];

export const SHOTS = sequence(CUTS, [...act1, ...act2, ...act3]);

export const shotAt = (seconds: number) =>
  SHOTS.find((s) => seconds >= s.start && seconds < s.end) ??
  SHOTS[SHOTS.length - 1];

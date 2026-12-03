import type { ShotProps } from "./shared";
import * as A1 from "./shots/Act1";
import * as A2 from "./shots/Act2";
import * as A3 from "./shots/Act3";
import * as A4 from "./shots/Act4";

/**
 * Decupagem do SCP-939. Tempos em segundos, casados com a transcrição
 * (palavra a palavra) da narração original, que não é alterada.
 */
export type ShotSpec = { id: string; start: number; end: number; Component: React.FC<ShotProps> };

export const NARRATION_SECONDS = 163.71;
/** Cauda em preto após a última palavra (respiração da criatura). */
export const TOTAL_SECONDS = 166;

export const SHOTS: ShotSpec[] = [
  { id: "cold-open", start: 0, end: 2.4, Component: A1.ColdOpen },
  { id: "narrator-dark", start: 2.4, end: 7.25, Component: A1.NarratorDark },
  { id: "lights-on", start: 7.25, end: 9.8, Component: A1.LightsOn },
  { id: "walk-in", start: 9.8, end: 14.3, Component: A1.WalkIn },
  { id: "blast-door", start: 14.3, end: 20.6, Component: A1.BlastDoorOpen },
  { id: "cell-glimpse", start: 20.6, end: 26.4, Component: A1.CellGlimpse },
  { id: "briefing", start: 26.4, end: 33.9, Component: A1.Briefing },
  { id: "wing-walk", start: 33.9, end: 36.4, Component: A1.WingWalk },
  { id: "lamps-hum", start: 36.4, end: 38.2, Component: A1.LampsHum },
  { id: "door-locked", start: 38.2, end: 40.2, Component: A1.DoorLocked },
  { id: "sensor-check", start: 40.2, end: 43.95, Component: A1.SensorCheck },
  { id: "voice-heard", start: 43.95, end: 46.45, Component: A2.VoiceHeard },
  { id: "empty-pov", start: 46.45, end: 48.6, Component: A2.EmptyCorridorPOV },
  { id: "darwalks-step", start: 48.6, end: 56.3, Component: A2.DarwalksStep },
  { id: "own-voice", start: 56.3, end: 62.9, Component: A2.OwnVoice },
  { id: "side-by-side", start: 62.9, end: 65.6, Component: A2.SideBySide },
  { id: "empty-room", start: 65.6, end: 67.65, Component: A2.EmptyRoom },
  { id: "radio-call", start: 67.65, end: 72.95, Component: A2.RadioCall },
  { id: "alarm", start: 72.95, end: 76.05, Component: A2.AlarmBreach },
  { id: "lights-out", start: 76.05, end: 79.95, Component: A2.LightsOut },
  { id: "run-front", start: 79.95, end: 86.75, Component: A3.RunFront },
  { id: "run-side", start: 86.75, end: 90.0, Component: A3.RunSide },
  { id: "claws", start: 90.0, end: 92.5, Component: A3.ClawsScrape },
  { id: "many-voices", start: 92.5, end: 96.6, Component: A3.ManyVoices },
  { id: "head-close", start: 96.6, end: 99.3, Component: A3.HeadCloseUp },
  { id: "exit-reach", start: 99.3, end: 103.8, Component: A3.ExitReach },
  { id: "exit-hold", start: 103.8, end: 107.2, Component: A3.ExitHold },
  { id: "voice-beyond", start: 107.2, end: 113.25, Component: A3.VoiceBeyond },
  { id: "darwalks-look", start: 113.25, end: 120.9, Component: A3.DarwalksLook },
  { id: "let-go", start: 120.9, end: 125.0, Component: A3.LetGo },
  { id: "the-taking", start: 125.0, end: 127.6, Component: A3.TheTaking },
  { id: "door-slam", start: 127.6, end: 128.85, Component: A3.DoorSlam },
  { id: "found-alone", start: 128.85, end: 133.4, Component: A4.FoundAlone },
  { id: "report", start: 133.4, end: 140.65, Component: A4.ReportRoom },
  { id: "confession", start: 140.65, end: 144.8, Component: A4.Confession },
  { id: "final-window", start: 144.8, end: 151.95, Component: A4.FinalWindow },
  { id: "outro", start: 151.95, end: 166, Component: A4.Outro },
];

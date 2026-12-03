import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { HORROR_THEME } from "../../config/theme";
import { ShotFrame, type Enter } from "./shots/common";
import {
  AppStoreShot,
  BlackScreenShot,
  DeleteAndOffShot,
  HookPhoneShot,
  NotificationsShot,
  PinchShot,
  PolicePhoneShot,
} from "./shots/phoneShots";
import {
  ApproachShot,
  BedroomRealShot,
  DayToNightShot,
  DoormatShot,
  DrawerShot,
  EpilogueDayShot,
  FinalPhotoShot,
  HallwayPhotoShot,
  HandShot,
  HousePhotoShot,
  KitchenLapseShot,
  KitchenPhotoShot,
  KnockShot,
  Lapse72Shot,
  LivingLapseShot,
  LivingPhotoShot,
  NextPhotoShot,
  PeepholeShot,
  PoliceDismissShot,
  PoliceWideShot,
  PresenceShot,
  ReliefShot,
  RevealShot,
  SleepShot,
  StreetPhotoShot,
  WakeShot,
} from "./shots/realShots";
import { CUT_TO_BLACK, CUT_TO_BLACK_SECONDS, DURATION_FRAMES, sec } from "./timing";
import { FilmGrain, Vignette } from "./ui/Overlays";

const M = HORROR_THEME.motion;

export const AUDIO = {
  narration: "productions/scp-1471-malo/narracao.mp3",
  bed: "productions/scp-1471-malo/ambiencia-efeitos.mp3",
};

type ShotRender = React.FC<{ t0: number; dur: number }>;

type Shot = {
  /** Início em segundos (na linha do tempo da narração). */
  at: number;
  Render: ShotRender;
  enter: Enter;
  /** Fim explícito (padrão: início do próximo plano). */
  end?: number;
  /** Fade para o preto no fim do plano (quadros). */
  fadeOut?: number;
};

const OfficersView: ShotRender = (p) => <PolicePhoneShot {...p} officersView />;
const HolderView: ShotRender = (p) => <PolicePhoneShot {...p} officersView={false} />;

/**
 * Decupagem. Cada plano acompanha um trecho da narração (ver cues.json);
 * os tempos são os das frases, não do texto na tela (não há texto na tela).
 */
const SHOTS: Shot[] = [
  { at: 0, Render: HookPhoneShot, enter: "cut" }, // foto do quarto chega
  { at: 2.9, Render: BedroomRealShot, enter: "fade" }, // "…tirada naquele exato momento"
  { at: 5.45, Render: AppStoreShot, enter: "fade" }, // MalO, instalação
  { at: 14.7, Render: DayToNightShot, enter: "fade" }, // "algumas horas depois"
  { at: 16.55, Render: NotificationsShot, enter: "fade" }, // imagens de lugares conhecidos
  { at: 22.85, Render: StreetPhotoShot, enter: "fade" }, // 1ª: a rua
  { at: 26.6, Render: HousePhotoShot, enter: "swipe" }, // 2ª: entrando em casa
  { at: 30.2, Render: HallwayPhotoShot, enter: "swipe" }, // 3ª: alguém atrás
  { at: 33.1, Render: RevealShot, enter: "fade" }, // a figura de crânio canino
  { at: 37.8, Render: PinchShot, enter: "fade" }, // "pensei que fosse montagem"
  { at: 39.5, Render: DeleteAndOffShot, enter: "fade" }, // apaga, desliga
  { at: 42.05, Render: SleepShot, enter: "fade" }, // tenta dormir
  { at: 43.25, Render: WakeShot, enter: "fade" }, // acorda
  { at: 44.35, Render: NextPhotoShot, enter: "fade" }, // a foto seguinte
  { at: 46.15, Render: KitchenLapseShot, enter: "fade" }, // 24 h
  { at: 47.8, Render: KitchenPhotoShot, enter: "cut" },
  { at: 50.0, Render: LivingLapseShot, enter: "fade" }, // 48 h
  { at: 51.35, Render: LivingPhotoShot, enter: "cut" },
  { at: 53.4, Render: Lapse72Shot, enter: "fade" }, // 72 h
  { at: 55.4, Render: PresenceShot, enter: "fade" }, // sem olhar para o celular
  { at: 58.65, Render: PoliceWideShot, enter: "fade" }, // delegacia
  { at: 60.15, Render: HolderView, enter: "fade" }, // mostrei as imagens
  { at: 61.4, Render: OfficersView, enter: "fade" }, // ninguém viu nada
  { at: 62.7, Render: PoliceDismissShot, enter: "fade" }, // precisava descansar
  { at: 64.8, Render: DrawerShot, enter: "fade" }, // escondi os aparelhos
  { at: 67.65, Render: ReliefShot, enter: "fade" }, // achei que tinha acabado
  { at: 70.5, Render: KnockShot, enter: "fade" }, // três batidas
  { at: 71.95, Render: ApproachShot, enter: "fade" }, // aproxima-se da porta
  { at: 73.6, Render: PeepholeShot, enter: "fade" }, // ninguém
  { at: 77.95, Render: DoormatShot, enter: "fade" }, // o celular no chão
  { at: 80.75, Render: FinalPhotoShot, enter: "cut" }, // a última foto
  { at: 86.5, Render: HandShot, enter: "fade", end: 88.95, fadeOut: 14 }, // "dizer adeus"
  { at: 89.25, Render: EpilogueDayShot, enter: "fade" }, // nunca mais instalei
  { at: 91.7, Render: BlackScreenShot, enter: "fade", end: CUT_TO_BLACK_SECONDS }, // o reflexo
];

const enterFramesOf = (e: Enter) => (e === "fade" ? M.crossfadeFrames : e === "swipe" ? M.swipeFrames : 0);

export const Scp1471MaloVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((shot, i) => {
        const next = SHOTS[i + 1];
        const from = sec(shot.at);
        const endAt = sec(shot.end ?? next?.at ?? CUT_TO_BLACK_SECONDS);
        // O plano continua sob a entrada do próximo (fusão/deslize).
        const overlap = shot.end === undefined && next ? enterFramesOf(next.enter) : 0;
        const dur = endAt - from + overlap;
        const { Render } = shot;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={Render.displayName ?? Render.name}>
            <ShotFrame
              dur={dur}
              enter={shot.enter}
              enterFrames={enterFramesOf(shot.enter)}
              exitSwipeFrames={next?.enter === "swipe" ? overlap : 0}
              fadeOutFrames={shot.fadeOut}
            >
              <Render t0={shot.at} dur={dur} />
            </ShotFrame>
          </Sequence>
        );
      })}

      <Sequence durationInFrames={CUT_TO_BLACK} name="Grão e vinheta">
        <Vignette />
        <FilmGrain />
      </Sequence>

      <Audio src={staticFile(AUDIO.narration)} volume={1} />
      <Audio src={staticFile(AUDIO.bed)} volume={1} />
      <Sequence from={CUT_TO_BLACK} durationInFrames={DURATION_FRAMES - CUT_TO_BLACK} name="Preto">
        <AbsoluteFill style={{ backgroundColor: "#000" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

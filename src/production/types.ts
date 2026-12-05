import type {
  BulletsSceneSpec,
  Caption,
  ExplainerSceneSpec,
  MediaSceneSpec,
  MusicTrack,
  SoundEffect,
  TitleSceneSpec,
} from "../types/script";

type VisualOf<T> = Omit<T, "id" | "durationInSeconds" | "narration">;

/** Campos do template explainer preenchidos automaticamente pelo roteiro. */
type ExplainerVisual = Omit<
  VisualOf<ExplainerSceneSpec>,
  "phrase" | "phraseSeconds" | "phraseWords" | "previousGesture" | "stepTotal"
>;

/** Recurso visual de um segmento: um dos tipos de cena existentes. */
export type SegmentVisual =
  | VisualOf<TitleSceneSpec>
  | VisualOf<MediaSceneSpec>
  | VisualOf<BulletsSceneSpec>
  | ExplainerVisual;

/** Um trecho do roteiro = uma cena do vídeo. */
export type Segment = {
  /** Texto falado; também gera as legendas da cena. */
  text: string;
  visual: SegmentVisual;
  /** Duração fixa. Se omitida: duração da narração ou estimativa pelo texto. */
  durationInSeconds?: number;
  /** Arquivo de narração da cena (relativo a `public/`). */
  narration?: string;
  /** Efeito sonoro tocado no início da cena (relativo a `public/`). */
  sfx?: string;
  /**
   * Transcrição palavra a palavra deste trecho, em ms desde o início da
   * narração única (`Production.narration`). Sincroniza a frase karaokê.
   */
  words?: Caption[];
};

/** Conteúdo de `productions/<slug>/production.json`. */
export type Production = {
  title: string;
  /** Assunto do vídeo (documentação; não aparece na tela). */
  topic: string;
  /** Fontes consultadas para o conteúdo (documentação). */
  sources?: string[];
  hook: Segment;
  body: Segment[];
  outro: Segment;
  music?: MusicTrack;
  /**
   * Narração única do vídeo inteiro (relativa a `public/`), usada como linha do
   * tempo: começa no frame 0 e não é cortada nem acelerada. Com ela, todo
   * segmento precisa de `durationInSeconds` (medido na transcrição) e a soma das
   * durações deve cobrir o áudio.
   */
  narration?: string;
  /** Efeitos sonoros em instantes exatos (segundos desde o início do vídeo). */
  soundEffects?: SoundEffect[];
  /** Gerar legendas a partir do texto dos segmentos. Padrão: true. */
  captions?: boolean;
  /** Mostrar guias de zona segura (revisão). Padrão: false. */
  showSafeZones?: boolean;
};

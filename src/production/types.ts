import type {
  BulletsSceneSpec,
  ExplainerSceneSpec,
  MediaSceneSpec,
  MusicTrack,
  TitleSceneSpec,
} from "../types/script";

type VisualOf<T> = Omit<T, "id" | "durationInSeconds" | "narration">;

/** Campos do template explainer preenchidos automaticamente pelo roteiro. */
type ExplainerVisual = Omit<
  VisualOf<ExplainerSceneSpec>,
  "phrase" | "phraseSeconds" | "stepTotal"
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
  /** Efeitos sonoros em instantes da cena (`atSeconds` desde o início da cena). */
  effects?: { src: string; atSeconds: number; volume?: number }[];
  /**
   * Tempos de cada palavra de `text` ([início, fim] em segundos desde o início
   * da cena), vindos de uma transcrição da narração. Sincroniza a frase cinética
   * e define a duração da fala.
   */
  words?: [number, number][];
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
   * Narração única do vídeo inteiro (relativo a `public/`), tocada desde o
   * início sem cortes. Use com `durationInSeconds` e `words` em cada segmento.
   */
  narration?: { src: string; volume?: number };
  /** Gerar legendas a partir do texto dos segmentos. Padrão: true. */
  captions?: boolean;
  /** Mostrar guias de zona segura (revisão). Padrão: false. */
  showSafeZones?: boolean;
};

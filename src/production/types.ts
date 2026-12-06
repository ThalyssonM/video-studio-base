import type {
  AudioClip,
  BulletsSceneSpec,
  ExplainerSceneSpec,
  LpvSceneSpec,
  MediaSceneSpec,
  MusicTrack,
  SoundEffect,
  TitleSceneSpec,
} from "../types/script";

type VisualOf<T> = Omit<T, "id" | "durationInSeconds" | "narration">;

/** Campos do template explainer preenchidos automaticamente pelo roteiro. */
type ExplainerVisual = Omit<
  VisualOf<ExplainerSceneSpec>,
  "phrase" | "phraseSeconds" | "stepTotal"
>;

/** Campos do template LPV preenchidos automaticamente pela produção. */
type LpvVisual = Omit<
  VisualOf<LpvSceneSpec>,
  "startSeconds" | "videoSeconds" | "globalMascot"
>;

/** Recurso visual de um segmento: um dos tipos de cena existentes. */
export type SegmentVisual =
  | VisualOf<TitleSceneSpec>
  | VisualOf<MediaSceneSpec>
  | VisualOf<BulletsSceneSpec>
  | ExplainerVisual
  | LpvVisual;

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
   * Com `narration` única na produção: momento da narração (segundos)
   * em que a cena começa. A duração vai até o início da próxima cena.
   */
  startAtSeconds?: number;
};

/** Conteúdo de `productions/<slug>/production.json`. */
export type Production = {
  title: string;
  /** Assunto do vídeo (documentação; não aparece na tela). */
  topic: string;
  /** Fontes consultadas para o conteúdo (documentação). */
  sources?: string[];
  /** Origem das imagens usadas (documentação; os selos na tela indicam o tipo). */
  imageCredits?: string;
  hook: Segment;
  body: Segment[];
  outro: Segment;
  music?: MusicTrack;
  /**
   * Narração única do vídeo inteiro (linha do tempo). Exige `startAtSeconds`
   * em todos os segmentos; a narração nunca é cortada nem alterada.
   */
  narration?: AudioClip;
  /** Segundos de vídeo após o fim da narração (leitura da pergunta final). */
  tailSeconds?: number;
  /**
   * Envelope da narração para o lip-sync do mascote (relativo a public/),
   * gerado por `node scripts/narration-envelope.mjs <narracao.mp3>`.
   */
  lipSync?: string;
  /**
   * Desenhar o capelo do mascote nesta produção (rígido na cabeça).
   * Padrão: versão oficial sem capelo; ligar só a pedido do usuário.
   */
  mascotCap?: boolean;
  /** Efeitos sonoros extras em segundos absolutos. */
  soundEffects?: SoundEffect[];
  /** Gerar legendas a partir do texto dos segmentos. Padrão: true. */
  captions?: boolean;
  /** Mostrar guias de zona segura (revisão). Padrão: false. */
  showSafeZones?: boolean;
};

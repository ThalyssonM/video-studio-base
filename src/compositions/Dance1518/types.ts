export type CaptionWord = {
  text: string;
  start: number;
  end: number;
  /** 0 normal, 1 destaque secundário (amarelo envelhecido), 2 destaque principal (laranja). */
  level: 0 | 1 | 2 | number;
};

export type CaptionChunk = { words: CaptionWord[] };

/** Props comuns das cenas: tempo local e duração, em segundos. */
export type SceneProps = { t: number; d: number };

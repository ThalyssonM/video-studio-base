import data from "../../../public/productions/mary-celeste/timing.json";

/** Tempos da narração (gerados por tools/gerar_narracao.py) convertidos em frames. */
export const FPS = 30;
export const TIMING = data;
export const TOTAL_FRAMES = Math.ceil(data.duration * FPS);

const seg = (id: string) => {
  const s = data.segments.find((x) => x.id === id);
  if (!s) throw new Error(`Segmento ${id} não existe em timing.json`);
  return s;
};
/** Frame inicial de um segmento. */
export const segStart = (id: string) => Math.round(seg(id).start * FPS);
export const segEnd = (id: string) => Math.round(seg(id).end * FPS);
/** Frame em que começa a frase i do segmento. */
export const phraseStart = (id: string, i: number) => Math.round(seg(id).phrases[i].start * FPS);
export const phraseEnd = (id: string, i: number) => Math.round(seg(id).phrases[i].end * FPS);
export const allPhrases = () => data.segments.flatMap((s) => s.phrases);

/** Converte as frases cronometradas da narração em blocos de legenda com tempo por palavra. */
export type TimedPhrase = { text: string; start: number; end: number };
export type CaptionWord = { text: string; start: number; end: number };
export type CaptionChunk = { words: CaptionWord[]; start: number; end: number };

const weight = (w: string) => {
  const letters = w.replace(/[^\p{L}\p{N}]/gu, "").length;
  // dígitos são falados por extenso (mais longos)
  const digits = (w.match(/\d/g) ?? []).length;
  const pause = /[.,:;!?…]$/.test(w) ? 2.5 : 0;
  return Math.max(1.5, letters + digits * 2.5) + pause;
};

export const buildCaptionChunks = (phrases: TimedPhrase[], maxWords: number): CaptionChunk[] => {
  const chunks: CaptionChunk[] = [];
  for (const p of phrases) {
    const words = p.text.split(/\s+/).filter(Boolean);
    const total = words.reduce((s, w) => s + weight(w), 0);
    let t = p.start;
    const timed: CaptionWord[] = words.map((w) => {
      const d = ((p.end - p.start) * weight(w)) / total;
      const out = { text: w, start: t, end: t + d };
      t += d;
      return out;
    });
    // quebra em blocos curtos, preferindo cortar após pontuação
    let cur: CaptionWord[] = [];
    timed.forEach((w, i) => {
      cur.push(w);
      const punct = /[,.:;!?…]$/.test(w.text);
      const last = i === timed.length - 1;
      const remaining = timed.length - 1 - i;
      if (last || cur.length >= maxWords || (punct && cur.length >= 2 && remaining >= 2)) {
        chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
        cur = [];
      }
    });
  }
  // estende cada bloco até o próximo (sem buracos curtos)
  for (let i = 0; i < chunks.length - 1; i++) {
    const gap = chunks[i + 1].start - chunks[i].end;
    if (gap < 0.6) chunks[i].end = chunks[i + 1].start;
    else chunks[i].end += 0.3;
  }
  return chunks;
};

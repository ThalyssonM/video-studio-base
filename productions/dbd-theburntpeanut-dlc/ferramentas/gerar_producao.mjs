// Gera productions/<slug>/production.json a partir da transcrição (tempos absolutos).
import { readFileSync, writeFileSync } from "node:fs";
const [transcricao, saida] = process.argv.slice(2);
const FPS = 30;
const snap = (s) => Math.round(s * FPS) / FPS;
const words = JSON.parse(readFileSync(transcricao, "utf8")).flatMap((s) =>
  s.words.map((w) => ({ text: w.w, s: w.s, e: w.e })),
);
// Correções de grafia (o tempo continua o da transcrição).
for (const w of words) {
  if (w.text === "Behavior") w.text = "Behaviour";
}
// Início de "A repercussão": o silêncio medido (ffmpeg silencedetect) vai de
// 57,85 s a 58,13 s; o Whisper colou a palavra na pausa.
{ const w = words.find((x) => x.text === "A" && Math.abs(x.s - 57.82) < 0.01); w.s = 58.13; }
// "The Burnt Peanut." vira um nome só.
const iThe = words.findIndex((w, i) => w.text === "The" && words[i + 1]?.text === "Burnt");
words.splice(iThe, 3, { text: "TheBurntPeanut.", s: words[iThe].s, e: words[iThe + 2].e });

const AUDIO_END = 90.122;
const SLUG = "dbd-theburntpeanut-dlc";
const DIR = `productions/${SLUG}/`;

// Cortes nas pausas reais da fala (segundos absolutos, alinhados a frames).
const cuts = [0, 5.1, 10.3, 18.8, 31.07, 37.33, 39.7, 48.7, 57.93, 62.87, 72.03, 77.63, 91.6].map(snap);

/** Cena: visual com tempos ABSOLUTOS (`at` em segundos do vídeo) → convertidos para a cena. */
const scenes = [
  { keywords: ["300", "dólares", "graça"], visual: {
      type: "explainer", windowTitle: "Conteúdo liberado na live", expression: "surprised", gesture: "point", camera: "zoom-in",
      demo: { kind: "price", label: "Valor estimado do conteúdo", currency: "US$", value: 300, suffix: "+", countAt: 0.9, countSeconds: 1.3,
        items: [{ text: "Todos os sobreviventes", at: 2.84 }, { text: "Todos os assassinos", at: 3.42 }, { text: "Moeda do jogo", at: 3.9 }],
        stamp: { text: "DE GRAÇA", at: 4.44 } } } },
  { keywords: ["oficial", "revoltados."], visual: {
      type: "explainer", windowTitle: "Comunidade de Dead by Daylight", expression: "thinking", gesture: "idle", camera: "pan-left",
      demo: { kind: "meter", label: "Revolta dos jogadores", from: 8, to: 86, fillAt: 6.9, fillSeconds: 2.6,
        reactions: [{ text: "😡", at: 5.9 }, { text: "sério?!", at: 6.6 }, { text: "👎", at: 7.3 }, { text: "e quem paga?", at: 7.9 }, { text: "🤬", at: 8.6 }, { text: "absurdo", at: 9.2 }] } } },
  { step: { number: 1, label: "o presente" }, keywords: ["Halloween,", "DLCs", "pagos"], visual: {
      type: "explainer", windowTitle: "Live de Halloween", expression: "happy", gesture: "point", camera: "zoom-out",
      demo: { kind: "stream", title: "Primeira live dele no jogo 🎃", channel: { text: "TheBurntPeanut", at: 17.14 },
        unlocks: [{ text: "Personagens", at: 13.74 }, { text: "DLCs", at: 14.78 }, { text: "Conteúdos pagos", at: 15.82 }] } } },
  { step: { number: 2, label: "a resposta" }, keywords: ["explodir", "privilégio", "devolver"], visual: {
      type: "explainer", windowTitle: "Chat da live · reconstituição", expression: "thinking", gesture: "idle", camera: "pan-right",
      demo: { kind: "chat", messages: [
        { author: "Espectador", text: "Liberaram tudo?! 😳", at: 19.3 },
        { author: "Espectadora", text: "Isso tudo é DLC paga…", at: 20.4 },
        { author: "Espectador", text: "Eu tive que comprar 💸", at: 21.5 },
        { author: "TheBurntPeanut", role: "streamer", text: "Privilégio de streamer 😅", at: 25.94 },
        { author: "TheBurntPeanut", role: "streamer", text: "Se quiserem, eu devolvo tudo", at: 28.42 } ],
        typing: { author: "Conta oficial", at: 29.92 } } } },
  { step: { number: 2, label: "a resposta" }, keywords: ["heat.", "keep.", "pressão.", "tudo."], visual: {
      type: "explainer", windowTitle: "Resposta da conta oficial", expression: "surprised", gesture: "point", camera: "zoom-in",
      demo: { kind: "quote", author: "Dead by Daylight", source: "Conta oficial · chat da live na Twitch",
        parts: [{ text: "We can take the heat.", at: 31.2 }, { text: "They are yours to keep.", at: 32.44 }],
        translation: { text: "A gente aguenta a pressão. Pode ficar com tudo.", at: 33.92 } } } },
  { step: { number: 3, label: "a revolta" }, keywords: ["confusão."], visual: {
      type: "explainer", windowTitle: "Chat da live · reconstituição", expression: "surprised", gesture: "idle", camera: "pan-left",
      demo: { kind: "chat", messages: [
        { author: "Espectador", text: "Como assim?! 😡", at: 37.45 },
        { author: "Espectadora", text: "E a gente paga tudo 💸", at: 37.95 },
        { author: "Espectador", text: "Privilégio mesmo, né?", at: 38.45 },
        { author: "Espectadora", text: "Desinstalando… 👋", at: 38.95 } ] } } },
  { step: { number: 3, label: "a revolta" }, keywords: ["graça,", "pagar"], visual: {
      type: "explainer", windowTitle: "Dois pesos, duas medidas?", expression: "thinking", gesture: "point", camera: "zoom-out",
      demo: { kind: "compare",
        left: { label: "Streamer", value: "US$ 0", caption: "Recebeu tudo de graça", at: 41.94 },
        right: { label: "Quem compra", value: "Paga", caption: "por cada DLC", at: 45.02 },
        chips: { text: "DLC 💳", at: 46.02, count: 6 } } } },
  { step: { number: 3, label: "a revolta" }, keywords: ["ofensivas", "inclusão."], visual: {
      type: "explainer", windowTitle: "O que a comunidade criticou", expression: "thinking", gesture: "idle", camera: "pan-right",
      demo: { kind: "cards", items: [
        { tag: "Crítica", icon: "💬", text: "Declarações ofensivas atribuídas ao streamer", at: 51.02 },
        { tag: "Acusação", icon: "⚖️", text: "Empresa ignorando os próprios valores de inclusão", at: 54.06 } ] } } },
  { step: { number: 3, label: "a revolta" }, keywords: ["desculpas."], visual: {
      type: "explainer", windowTitle: "Repercussão", expression: "surprised", gesture: "idle", camera: "zoom-in",
      demo: { kind: "meter", label: "Repercussão", from: 62, to: 100, fillAt: 58.2, fillSeconds: 1.6,
        reactions: [{ text: "😡", at: 58.3 }, { text: "📢", at: 58.9 }, { text: "🔥", at: 59.5 }, { text: "#boicote?", at: 60.1 }],
        stamp: { text: "PEDIDO DE DESCULPAS", at: 61.54 } } } },
  { step: { number: 4, label: "a retirada" }, keywords: ["reviravolta.", "retirou", "regras"], visual: {
      type: "explainer", windowTitle: "Conta do streamer", expression: "surprised", gesture: "point", camera: "pan-left",
      demo: { kind: "removal", title: "Conteúdos presenteados", items: ["Todos os sobreviventes", "Todos os assassinos", "Moeda do jogo"],
        intro: { text: "↻ Reviravolta", at: 63.88 }, removeAt: 65.8, stamp: "RETIRADO",
        note: { text: "📜 Novas regras para presentear criadores", at: 68.94 } } } },
  { step: { number: 5, label: "o saldo" }, keywords: ["divulgação", "confiança"], visual: {
      type: "explainer", windowTitle: "Confiança da comunidade", expression: "thinking", gesture: "idle", camera: "zoom-out",
      demo: { kind: "line", points: [90, 94, 76, 58, 41, 30], highlight: "crise de confiança", trend: "down", unit: "representação ilustrativa" } } },
  { keywords: ["privilégio", "injusto", "criador", "Comenta"], visual: {
      type: "explainer", windowTitle: "Agora é com você", expression: "happy", gesture: "point", camera: "zoom-in",
      demo: { kind: "poll", question: { text: "Streamer ganhando tudo de graça é…", at: 79.3 },
        options: [{ icon: "😠", text: "Privilégio injusto", at: 83.84 }, { icon: "🎥", text: "Parte de ser criador", at: 85.72 }],
        cta: { text: "Comenta aí o seu lado!", at: 88.04 } } } },
];
if (scenes.length !== cuts.length - 1) throw new Error(`cenas ${scenes.length} × cortes ${cuts.length - 1}`);

// Converte todo campo numérico "at"/"countAt"/"fillAt"/"removeAt" para o tempo da cena.
const TIME_KEYS = new Set(["at", "countAt", "fillAt", "removeAt"]);
const localize = (v, start) => {
  if (Array.isArray(v)) return v.map((x) => localize(x, start));
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, TIME_KEYS.has(k) && typeof x === "number" ? +(x - start).toFixed(3) : localize(x, start)]));
  return v;
};

const segments = scenes.map((sc, i) => {
  const [a, b] = [cuts[i], cuts[i + 1]];
  const ws = words.filter((w) => w.s >= a - 0.001 && w.s < b);
  for (const w of ws) if (w.e > b + 0.05) throw new Error(`palavra "${w.text}" cruza o corte ${b}`);
  const visual = localize({ ...sc.visual, ...(sc.step ? { step: sc.step } : {}), keywords: sc.keywords }, a);
  // Checagem: todo instante precisa cair dentro da cena.
  JSON.stringify(visual, (k, v) => { if (TIME_KEYS.has(k) && typeof v === "number" && (v < 0 || v > b - a)) throw new Error(`cena ${i + 1}: ${k}=${v} fora de 0..${(b - a).toFixed(2)}`); return v; });
  for (const kw of sc.keywords) if (!ws.some((w) => w.text === kw)) throw new Error(`cena ${i + 1}: palavra-chave "${kw}" não está na fala`);
  return {
    text: ws.map((w) => w.text).join(" "),
    durationInSeconds: +(b - a).toFixed(4),
    words: ws.map((w) => ({ text: w.text, startMs: Math.round(w.s * 1000), endMs: Math.round(w.e * 1000) })),
    visual,
  };
});
const allText = segments.flatMap((s) => s.words).length;
if (allText !== words.length) throw new Error(`palavras usadas ${allText} de ${words.length}`);
if (cuts.at(-1) < AUDIO_END) throw new Error("o vídeo termina antes da narração");

// Efeitos sonoros discretos (segundos absolutos).
const sfx = [];
const add = (src, atSeconds, volume) => sfx.push({ src, atSeconds: +atSeconds.toFixed(3), volume });
for (const c of cuts.slice(1, -1)) add(`productions/${SLUG}/sfx/whoosh.wav`, c - 0.18, 0.12);
for (const t of [2.84, 3.42, 3.9, 13.74, 14.78, 15.82, 46.02, 51.02, 54.06, 83.84, 85.72]) add("sfx/pop.wav", t, 0.12);
for (const t of [4.44, 61.54, 66.55]) add(`productions/${SLUG}/sfx/stamp.wav`, t, 0.2);
for (const t of [25.94, 28.42, 31.2]) add(`productions/${SLUG}/sfx/ding.wav`, t, 0.14);
add(`productions/${SLUG}/sfx/ding.wav`, 88.04, 0.16);

const production = {
  title: "Dead by Daylight, TheBurntPeanut e o conteúdo grátis na live",
  topic: "LPV: polêmica do conteúdo pago de Dead by Daylight liberado de graça ao streamer TheBurntPeanut numa live de Halloween; resposta da conta oficial, revolta, pedido de desculpas e retirada dos itens.",
  sources: [
    "https://www.videogameschronicle.com/news/dead-by-daylight-studio-apologises-for-gifting-offensive-streamer-dlc-and-telling-them-we-can-take-the-heat/",
    "https://www.thegamer.com/dead-by-daylight-theburntpeanut-gifted-all-content-free/",
    "https://kotaku.com/dead-by-daylight-faces-backlash-on-all-sides-after-apologizing-for-gifting-theburntpeanut-all-content-2000752335",
    "https://www.dexerto.com/gaming/dead-by-daylight-removes-theburntpeanuts-free-dlc-following-backlash-3424207/",
    "https://lastwordongaming.com/2026/11/03/dead-by-daylight-removes-content-backlash/",
  ],
  narration: `productions/${SLUG}/narracao.mp3`,
  music: { src: `productions/${SLUG}/trilha.mp3`, volume: 0.03, duckedVolume: 0.016, fadeSeconds: 1.5, loop: false },
  soundEffects: sfx,
  captions: false,
  showSafeZones: false,
  hook: segments[0],
  body: segments.slice(1, -1),
  outro: segments.at(-1),
};
writeFileSync(saida, JSON.stringify(production, null, 2) + "\n");
console.log(segments.map((s, i) => `${String(i + 1).padStart(2)} ${cuts[i].toFixed(2)}–${cuts[i + 1].toFixed(2)} (${s.durationInSeconds.toFixed(2)}s) ${s.text}`).join("\n"));
console.log("total", cuts.at(-1), "s; sfx", sfx.length);

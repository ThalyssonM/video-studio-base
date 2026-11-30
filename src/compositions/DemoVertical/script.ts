import type { VideoScript } from "../../types/script";

/**
 * Roteiro de demonstração: valida o formato vertical, as zonas seguras,
 * os três tipos de cena, movimentos de câmera, legendas e efeitos sonoros.
 * Não é um vídeo final — serve como referência para novos roteiros.
 */
export const demoScript: VideoScript = {
  title: "Demonstração do formato vertical",
  showSafeZones: true,
  transitionSeconds: 0.3,
  scenes: [
    {
      id: "abertura",
      type: "title",
      durationInSeconds: 3,
      kicker: "DEMO",
      title: "Estúdio de Shorts sobre IA",
      subtitle: "Formato vertical 1080×1920 a 30 FPS",
    },
    {
      id: "imagem-zoom",
      type: "media",
      durationInSeconds: 4,
      media: { kind: "image", src: "demo/neural-network.svg" },
      camera: "zoom-in",
      headline: "Imagens com movimento de câmera",
    },
    {
      id: "lista",
      type: "bullets",
      durationInSeconds: 4,
      title: "Cada vídeo é um roteiro",
      items: ["Cenas tipadas", "Narração e trilha", "Legendas sincronizadas"],
    },
    {
      id: "imagem-pan",
      type: "media",
      durationInSeconds: 3,
      media: { kind: "image", src: "demo/neural-network.svg" },
      camera: "pan-up",
    },
  ],
  captions: [
    { text: "Este é o estúdio de vídeos curtos", startMs: 300, endMs: 2800 },
    { text: "Imagens ganham zoom suave", startMs: 3000, endMs: 6800 },
    { text: "Listas entram passo a passo", startMs: 7000, endMs: 10800 },
    { text: "E a câmera também faz pan", startMs: 11000, endMs: 13800 },
  ],
  soundEffects: [
    { src: "sfx/pop.wav", atSeconds: 3, volume: 0.6 },
    { src: "sfx/pop.wav", atSeconds: 7, volume: 0.6 },
    { src: "sfx/pop.wav", atSeconds: 11, volume: 0.6 },
  ],
};

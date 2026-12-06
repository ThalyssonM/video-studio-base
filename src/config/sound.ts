/**
 * Efeitos sonoros padrão das cenas LPV e volumes da mixagem.
 * STYLE_GUIDE.md §8: efeitos discretos, trilha muito baixa, voz em primeiro plano.
 * Caminhos relativos a public/.
 */
export const SOUND = {
  sfx: {
    sceneChange: { src: "sfx/lpv/whoosh.wav", volume: 0.22 },
    cut: { src: "sfx/lpv/whoosh.wav", volume: 0.14 },
    headline: { src: "sfx/lpv/pop.wav", volume: 0.12 },
    stamp: { src: "sfx/lpv/hit.wav", volume: 0.38 },
    reveal: { src: "sfx/lpv/reveal.wav", volume: 0.2 },
    listItem: { src: "sfx/lpv/tick.wav", volume: 0.22 },
    glitch: { src: "sfx/lpv/glitch.wav", volume: 0.16 },
    meter: { src: "sfx/lpv/fail.wav", volume: 0.16 },
    versus: { src: "sfx/lpv/hit.wav", volume: 0.26 },
    question: { src: "sfx/lpv/ding.wav", volume: 0.26 },
    riser: { src: "sfx/lpv/riser.wav", volume: 0.16 },
    // Cartões novos
    rosterItem: { src: "sfx/lpv/pop.wav", volume: 0.2 },
    quote: { src: "sfx/lpv/reveal.wav", volume: 0.16 },
    strike: { src: "sfx/lpv/whoosh.wav", volume: 0.2 },
    replacement: { src: "sfx/lpv/ding.wav", volume: 0.18 },
    arrow: { src: "sfx/lpv/whoosh.wav", volume: 0.16 },
    focus: { src: "sfx/lpv/tick.wav", volume: 0.16 },
    comment: { src: "sfx/lpv/pop.wav", volume: 0.2 },
    // Virada de revelação: subida antes do clarão e impacto no clarão
    burstRise: { src: "sfx/lpv/riser.wav", volume: 0.16 },
    burstHit: { src: "sfx/lpv/reveal.wav", volume: 0.24 },
    // Reações do mascote (sempre mais baixas que a voz)
    mascotExclaim: { src: "sfx/lpv/pop.wav", volume: 0.13 },
    mascotQuestion: { src: "sfx/lpv/tick.wav", volume: 0.12 },
    mascotStomp: { src: "sfx/lpv/hit.wav", volume: 0.1 },
  },
  /** Narração sempre em volume cheio. */
  narrationVolume: 1,
} as const;

export type SfxName = keyof typeof SOUND.sfx;

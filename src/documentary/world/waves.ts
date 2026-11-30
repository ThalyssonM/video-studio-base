/** Função de ondas compartilhada (superfície do mar e flutuação dos objetos). */
export type SeaState = { amp: number; speed: number; choppy: number };

export const CALM: SeaState = { amp: 0.35, speed: 1, choppy: 0.4 };

/** Altura da água em (x, z) no tempo t (segundos). */
export const waveHeight = (x: number, z: number, t: number, s: SeaState) => {
  const a = s.amp;
  const v = s.speed;
  return (
    a * 0.55 * Math.sin(x * 0.11 + z * 0.05 + t * 0.9 * v) +
    a * 0.35 * Math.sin(x * -0.07 + z * 0.13 + t * 1.25 * v + 1.3) +
    a * 0.22 * s.choppy * Math.sin(x * 0.31 + z * 0.27 + t * 2.1 * v + 0.4) +
    a * 0.15 * s.choppy * Math.sin(x * -0.23 + z * 0.41 + t * 2.7 * v + 2.1)
  );
};

/** Movimento de flutuação de um casco: altura, arfagem (pitch) e balanço (roll). */
export const floatMotion = (
  x: number,
  z: number,
  t: number,
  s: SeaState,
  length = 24,
  beam = 7,
) => {
  const h = waveHeight(x, z, t, s);
  const hf = waveHeight(x + length / 2, z, t, s);
  const hb = waveHeight(x - length / 2, z, t, s);
  const hl = waveHeight(x, z + beam / 2, t, s);
  const hr = waveHeight(x, z - beam / 2, t, s);
  return {
    y: h * 0.7,
    pitch: Math.atan2(hf - hb, length) * 0.9,
    roll: Math.atan2(hl - hr, beam) * 0.8,
  };
};

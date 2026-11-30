/** Conversões de tempo usadas pela montagem. Remotion trabalha em frames. */

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(0, Math.round(seconds * fps));

export const msToFrames = (ms: number, fps: number): number =>
  secondsToFrames(ms / 1000, fps);

export const framesToMs = (frames: number, fps: number): number =>
  (frames / fps) * 1000;

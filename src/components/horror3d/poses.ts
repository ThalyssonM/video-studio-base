import { BASE_POSE, type Expression, NEUTRAL, type Pose } from "./Researcher";
import { lerp, noise1 } from "./util";

/** Mistura duas poses (t=0 → a, t=1 → b). */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = { ...a } as Record<string, unknown>;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    const va = a[k];
    const vb = b[k];
    if (Array.isArray(va) && Array.isArray(vb)) {
      out[k] = [lerp(va[0], vb[0], t), lerp(va[1], vb[1], t)];
    } else {
      out[k] = lerp(va as number, vb as number, t);
    }
  });
  return out as Pose;
};

export const withPose = (p: Partial<Pose>, base: Pose = BASE_POSE): Pose => ({
  ...base,
  ...p,
});

/** Parado, respirando (ombros sobem/descem levemente). */
export const idle = (t: number, seed = 0, tension = 0): Pose => {
  const br = Math.sin(t * (1.6 + tension * 2.2) + seed);
  return withPose({
    bob: br * 0.004,
    torsoPitch: 0.03 + br * 0.012 + tension * 0.05,
    headPitch: noise1(t * 0.3, seed) * 0.04,
    headYaw: noise1(t * 0.2, seed + 3) * 0.05,
    lShoulder: [-0.02 + tension * -0.15, 0.08 + br * 0.01],
    rShoulder: [-0.02 + tension * -0.15, -0.08 - br * 0.01],
    lElbow: -0.18 - tension * 0.5,
    rElbow: -0.18 - tension * 0.5,
    lKnee: tension * 0.15,
    rKnee: tension * 0.15,
    lHip: -tension * 0.08,
    rHip: -tension * 0.08,
  });
};

/** Caminhada. `phase` em ciclos (aumenta com o tempo). `cautious` encolhe a postura. */
export const walk = (phase: number, cautious = 0): Pose => {
  const p = phase * Math.PI * 2;
  const s = Math.sin(p);
  const amp = 0.42 - cautious * 0.12;
  return withPose({
    bob: Math.abs(Math.cos(p)) * 0.025 - 0.015,
    torsoPitch: 0.05 + cautious * 0.12,
    torsoYaw: s * 0.06,
    lHip: -s * amp,
    rHip: s * amp,
    lKnee: Math.max(0, Math.sin(p + Math.PI * 0.5)) * 0.7,
    rKnee: Math.max(0, Math.sin(p - Math.PI * 0.5)) * 0.7,
    lShoulder: [s * 0.32 - cautious * 0.2, 0.09],
    rShoulder: [-s * 0.32 - cautious * 0.2, -0.09],
    lElbow: -0.25 - cautious * 0.4,
    rElbow: -0.25 - cautious * 0.4,
    headPitch: -0.02,
  });
};

/** Corrida em pânico. */
export const run = (phase: number): Pose => {
  const p = phase * Math.PI * 2;
  const s = Math.sin(p);
  return withPose({
    bob: Math.abs(Math.cos(p)) * 0.07 - 0.05,
    torsoPitch: 0.32,
    torsoYaw: s * 0.12,
    lHip: -s * 0.85 - 0.15,
    rHip: s * 0.85 - 0.15,
    lKnee: 0.25 + Math.max(0, Math.sin(p + Math.PI * 0.6)) * 1.5,
    rKnee: 0.25 + Math.max(0, Math.sin(p - Math.PI * 0.4)) * 1.5,
    lShoulder: [s * 0.9, 0.12],
    rShoulder: [-s * 0.9, -0.12],
    lElbow: -1.3,
    rElbow: -1.3,
    headPitch: -0.25,
  });
};

/** Expressão de medo crescente com respiração ofegante. */
export const scared = (t: number, amount: number, seed = 0): Expression => ({
  ...NEUTRAL,
  fear: amount,
  mouth: amount * (0.35 + 0.25 * Math.max(0, Math.sin(t * 7 + seed))),
  gazeX: noise1(t * 0.8, seed) * 0.4 * amount,
  blink: blinkAt(t, seed),
});

/** Piscadas ocasionais. */
export const blinkAt = (t: number, seed = 0): number => {
  const period = 3.1 + (seed % 3) * 0.7;
  const local = (t + seed * 0.37) % period;
  return local < 0.12 ? Math.sin((local / 0.12) * Math.PI) : 0;
};

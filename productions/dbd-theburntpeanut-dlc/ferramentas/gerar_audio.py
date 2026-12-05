"""Trilha instrumental discreta e efeitos curtos, sintetizados do zero (sem amostras externas).
Uso: python -I gerar_audio.py <pasta_saida> <duracao_s>
"""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000
out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
DUR = float(sys.argv[2])
rng = np.random.default_rng(7)

def lowpass(x, cutoff):
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y

def note(f):
    return 440.0 * 2 ** ((f - 69) / 12)

# ---------- Trilha: 96 bpm, Am – F – C – G, pad + arpejo suave + pulso leve ----------
BPM = 96; beat = 60 / BPM; bar = 4 * beat
n = int(DUR * SR); t = np.arange(n) / SR
mix = np.zeros((n, 2))
CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
nbars = int(np.ceil(DUR / bar))
pad = np.zeros(n)
for b in range(nbars):
    ch = CHORDS[b % 4]; s0 = b * bar
    a, e = int(s0 * SR), min(n, int((s0 + bar + 0.4) * SR))
    tt = t[a:e] - s0
    env = np.interp(tt, [0, 0.35, bar, bar + 0.4], [0, 1, 1, 0])
    for m in ch:
        f = note(m - 12)
        for det in (-0.12, 0.12):
            pad[a:e] += env * (np.sin(2 * np.pi * (f + det) * tt) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt)) / 6
    # baixo
    fb = note(ch[0] - 24)
    pad[a:e] += env * 0.5 * np.sin(2 * np.pi * fb * tt)
arp = np.zeros(n)
for k in range(int(DUR / (beat / 2))):
    s0 = k * beat / 2; b = int(s0 // bar); ch = CHORDS[b % 4]
    m = (ch + [ch[0] + 12])[k % 4] + 12
    a = int(s0 * SR); L = min(n - a, int(0.45 * SR))
    if L <= 0: break
    tt = np.arange(L) / SR; f = note(m)
    arp[a:a + L] += (np.sin(2 * np.pi * f * tt) * 0.6 + 0.25 * np.sin(2 * np.pi * 3 * f * tt)) * np.exp(-tt / 0.12) * np.minimum(tt / 0.004, 1) * (0.9 if k % 2 == 0 else 0.6)
kick = np.zeros(n)
for k in range(int(DUR / beat)):
    if k % 2: continue
    a = int(k * beat * SR); L = min(n - a, int(0.3 * SR))
    if L <= 0: break
    tt = np.arange(L) / SR
    kick[a:a + L] += np.sin(2 * np.pi * (48 + 70 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.11)
hat = np.zeros(n)
noise = rng.standard_normal(int(0.05 * SR))
hp = noise - lowpass(noise, 6000)
for k in range(int(DUR / (beat / 2))):
    if k % 2 == 0: continue
    a = int(k * beat / 2 * SR); L = min(n - a, len(hp))
    if L <= 0: break
    tt = np.arange(L) / SR
    hat[a:a + L] += hp[:L] * np.exp(-tt / 0.015)
song = 0.55 * pad + 0.22 * arp + 0.35 * kick + 0.06 * hat
song *= np.interp(t, [0, 2.0, DUR - 3.0, DUR], [0, 1, 1, 0])
# leve estéreo: arpejo levemente deslocado
mix[:, 0] = song + 0.04 * np.roll(arp, int(0.012 * SR))
mix[:, 1] = song - 0.04 * np.roll(arp, int(0.012 * SR))
mix *= 0.8 / np.abs(mix).max()
sf.write(out_dir / "trilha.wav", mix.astype(np.float32), SR)

# ---------- Efeitos ----------
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    sf.write(out_dir / f"sfx/{name}.wav", np.stack([x, x], 1).astype(np.float32), SR)
(out_dir / "sfx").mkdir(exist_ok=True)

L = int(0.45 * SR); tt = np.arange(L) / SR
w = lowpass(rng.standard_normal(L), 1800)
save("whoosh", w * np.interp(tt, [0, 0.3, 0.45], [0, 1, 0]) ** 2)

L = int(0.35 * SR); tt = np.arange(L) / SR
thump = np.sin(2 * np.pi * (55 + 90 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.09)
click = lowpass(rng.standard_normal(L), 3500) * np.exp(-tt / 0.012)
save("stamp", thump + 0.5 * click)

L = int(0.7 * SR); tt = np.arange(L) / SR
ding = (np.sin(2 * np.pi * 1318.5 * tt) + 0.5 * np.sin(2 * np.pi * 1975.5 * tt) * np.exp(-tt / 0.08)) * np.exp(-tt / 0.22) * np.minimum(tt / 0.003, 1)
save("ding", ding)
print("ok")

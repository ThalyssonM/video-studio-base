"""Trilha discreta + efeitos do vídeo completo, sintetizados do zero (sem amostras externas).

Uso: python -I gerar_trilha.py <tempos.json> <saida.wav>
Depois: ffmpeg -i trilha.wav -c:a libmp3lame -b:a 192k public/lpv-docs/gta6-port-pc/trilha.mp3 (o vídeo usa o mp3).

- Cama grave contínua que muda de acorde a cada cena.
- "Ducking": a cama abaixa enquanto há voz (usa os intervalos de frase de tempos.json).
- Whoosh curto em cada corte de cena e um fechamento suave no final.
Volume conservador: a narração é sempre o elemento dominante.
"""

import json
import sys

import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
tempos = json.load(open(sys.argv[1], encoding="utf-8"))

# Cortes no mesmo arredondamento de frames usado em timing.ts.
starts, at = [], 0
for c in tempos["cenas"]:
    starts.append(at / FPS)
    at += round(c["duracao"] * FPS)
DUR = at / FPS
n = int(round(DUR * SR))
t = np.arange(n) / SR
out = np.zeros((n, 2))
rng = np.random.default_rng(11)


def onepole(x, cutoff):
    """Passa-baixa de 1 polo (aplicado só em trechos curtos)."""
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


# 1) Cama: acordes graves (sem melodia), troca suave a cada cena.
ROOTS = [55.0, 49.0, 43.65, 55.0, 61.74, 49.0, 43.65, 41.2, 46.25, 49.0, 55.0]
bed = np.zeros(n)
for i, s0 in enumerate(starts):
    s1 = starts[i + 1] if i + 1 < len(starts) else DUR
    a, b = int(s0 * SR), int(min(DUR, s1 + 0.6) * SR)
    tt = t[a:b]
    r = ROOTS[i % len(ROOTS)]
    tone = (
        np.sin(2 * np.pi * r * tt)
        + 0.45 * np.sin(2 * np.pi * r * 1.5 * tt + 0.4)
        + 0.22 * np.sin(2 * np.pi * r * 2 * tt * (1 + 0.0015 * np.sin(2 * np.pi * 0.21 * tt)))
    )
    xf = np.interp(tt, [s0, s0 + 0.6, s1, s1 + 0.6], [0, 1, 1, 0])
    bed[a:b] += tone * xf
bed *= np.interp(t, [0, 1.2, DUR - 2.5, DUR], [0, 1, 1, 0])

# Ducking pelas frases reais (com folga para respirar).
voice = np.zeros(n)
for s0, c in zip(starts, tempos["cenas"]):
    for f0, f1 in c["frases"]:
        a = int((s0 + c["audioEm"] + f0 - 0.15) * SR)
        b = int((s0 + c["audioEm"] + f1 + 0.25) * SR)
        voice[max(0, a) : min(n, b)] = 1
k = int(0.12 * SR)
voice = np.convolve(voice, np.ones(k) / k, mode="same")
duck = 1 - 0.55 * voice
out[:, 0] += bed * duck * 0.05
out[:, 1] += bed * duck * 0.05

# 2) Whoosh em cada corte (ruído filtrado que cresce até o corte).
for c in starts[1:]:
    a, b = int((c - 0.5) * SR), int((c + 0.2) * SR)
    seg = onepole(rng.standard_normal(b - a), 2200)
    tt = t[a:b]
    sw = np.interp(tt, [c - 0.5, c - 0.02, c + 0.2], [0, 1, 0]) ** 2
    out[a:b, 0] += seg * sw * 0.10
    out[a:b, 1] += np.roll(seg, int(0.01 * SR)) * sw * 0.10
    # batida grave bem baixa no corte
    d = t[int(c * SR) : int((c + 0.4) * SR)] - c
    thump = np.sin(2 * np.pi * (50 + 40 * np.exp(-d / 0.04)) * d) * np.exp(-d / 0.12)
    out[int(c * SR) : int(c * SR) + len(d)] += (thump * 0.12)[:, None]

# 3) Fechamento: acorde abafado nos 2,5 s finais.
s = DUR - 2.6
m = t >= s
d = t[m] - s
for f in (220.0, 261.6, 329.6):
    out[m] += (np.sin(2 * np.pi * f * d) * np.minimum(d / 0.02, 1) * np.exp(-d / 0.9) * 0.02)[:, None]

out *= np.interp(t, [0, DUR - 0.3, DUR], [1, 1, 0])[:, None]
peak = np.abs(out).max()
if peak > 0.35:
    out *= 0.35 / peak
sf.write(sys.argv[2], out.astype(np.float32), SR)
print("ok", sys.argv[2], f"{DUR:.2f}s", "pico", round(float(np.abs(out).max()), 3))

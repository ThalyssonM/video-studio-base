"""Monta a narração v2 (Gemini TTS, voz Sadaltager) nos 10 s do teste visual.

Uso: python -I montar_narracao_v2.py <Sadaltager.wav> <saida.wav>

- Separa as quatro frases da tomada original pelas pausas medidas;
- encurta a pausa interna da frase 2 ("…do Xbox | foi recompilada…");
- acelera 8% preservando o tom (WSOLA, biblioteca audiotsm);
- posiciona cada frase logo após o corte do seu plano (sem mudar os cortes);
- normaliza (pico -1 dBFS) com compressão leve.
"""

import sys

import numpy as np
import soundfile as sf
from audiotsm import wsola
from audiotsm.io.array import ArrayReader, ArrayWriter

SPEED = 1.08
DUR = 10.0
# Frases na tomada original (s), medidas pelas pausas.
SEGMENTS = [(0.00, 2.72), (3.08, 6.40), (6.70, 8.12), (8.46, 11.14)]
# Pausa interna da frase 2 a encurtar: (início, fim, nova duração).
INNER_PAUSE = (4.70, 4.94, 0.12)
# Início de cada frase no vídeo (s). Cortes: 2,3 / 5,6 / 6,8.
PLACE = [0.10, 2.74, 5.84, 7.28]
FADE = 0.012

x, sr = sf.read(sys.argv[1])
if x.ndim > 1:
    x = x.mean(axis=1)


def cut(a, b):
    return x[int(a * sr) : int(b * sr)]


def fade(seg):
    n = int(FADE * sr)
    seg = seg.copy()
    ramp = np.linspace(0, 1, n)
    seg[:n] *= ramp
    seg[-n:] *= ramp[::-1]
    return seg


def stretch(seg):
    reader = ArrayReader(seg[np.newaxis, :])
    writer = ArrayWriter(channels=1)
    wsola(channels=1, speed=SPEED).run(reader, writer)
    return writer.data[0]


parts = []
for i, (a, b) in enumerate(SEGMENTS):
    if i == 1:
        pa, pb, keep = INNER_PAUSE
        seg = np.concatenate([cut(a, pa), cut(pa, pa + keep), cut(pb, b)])
    else:
        seg = cut(a, b)
    parts.append(fade(stretch(seg)))

out = np.zeros(int(DUR * sr))
for i, (seg, at) in enumerate(zip(parts, PLACE)):
    start = int(at * sr)
    end = start + len(seg)
    print(f"frase {i + 1}: {at:.2f}–{end / sr:.2f} s")
    if i + 1 < len(PLACE) and end > int(PLACE[i + 1] * sr):
        raise SystemExit(f"frase {i + 1} invade a seguinte")
    if end > len(out):
        raise SystemExit("narração passa de 10 s")
    out[start:end] += seg

out /= np.abs(out).max()
drive = 1.3
out = np.tanh(drive * out) / np.tanh(drive) * 10 ** (-1 / 20)
sf.write(sys.argv[2], out.astype(np.float32), sr)
print("ok", sys.argv[2], f"{len(out) / sr:.2f} s")

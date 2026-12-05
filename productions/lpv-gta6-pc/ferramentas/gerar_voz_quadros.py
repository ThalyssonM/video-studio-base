"""Nível da voz por quadro (30 fps), usado para animar a boca do robô.

Uso: python -I gerar_voz_quadros.py NARRACAO SAIDA_JSON [--fps 30] [--referencia -16]
Para cada quadro, RMS da narração em dB, mapeado para 0–1 entre −45 e −15 dB,
depois de levar a narração (só para esta medida) a --referencia LUFS, para que
arquivos gravados mais baixos ou mais altos movam a boca do mesmo jeito.
NARRACAO pode ser WAV ou MP3.
"""

import argparse
import json
import subprocess

import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("narracao")
ap.add_argument("saida")
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--referencia", type=float, default=-16.0)
a = ap.parse_args()

x, sr = sf.read(a.narracao)
if x.ndim > 1:
    x = x.mean(axis=1)
medida = subprocess.run(
    ["ffmpeg", "-hide_banner", "-nostats", "-i", a.narracao, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
    capture_output=True,
    text=True,
).stderr
lufs = float(json.loads(medida[medida.rfind("{") : medida.rfind("}") + 1])["input_i"])
x = x * 10 ** ((a.referencia - lufs) / 20)
hop = sr // a.fps
n = int(np.ceil(len(x) / hop))
x = np.concatenate([x, np.zeros(n * hop - len(x))])
rms = np.sqrt(np.mean(x.reshape(n, hop) ** 2, axis=1) + 1e-12)
nivel = np.clip((20 * np.log10(rms) + 45) / 30, 0, 1)
json.dump([round(float(v), 3) for v in nivel], open(a.saida, "w"))
print(n, "quadros · narração em", lufs, "LUFS")

"""Nível da voz por quadro (30 fps), usado para animar a boca do robô.

Uso: python -I gerar_voz_quadros.py NARRACAO_WAV SAIDA_JSON [--fps 30]
Para cada quadro, RMS da narração em dB, mapeado para 0–1 entre −45 e −15 dB.
"""

import argparse
import json

import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("narracao")
ap.add_argument("saida")
ap.add_argument("--fps", type=int, default=30)
a = ap.parse_args()

x, sr = sf.read(a.narracao)
if x.ndim > 1:
    x = x.mean(axis=1)
hop = sr // a.fps
n = int(np.ceil(len(x) / hop))
x = np.concatenate([x, np.zeros(n * hop - len(x))])
rms = np.sqrt(np.mean(x.reshape(n, hop) ** 2, axis=1) + 1e-12)
nivel = np.clip((20 * np.log10(rms) + 45) / 30, 0, 1)
json.dump([round(float(v), 3) for v in nivel], open(a.saida, "w"))
print(n, "quadros")

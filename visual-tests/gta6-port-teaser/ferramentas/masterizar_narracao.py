"""Normaliza a narração (pico -0,5 dBFS) com saturação suave (tanh) para ganhar presença.
Uso: python -I masterizar_narracao.py <entrada.wav> <saida.wav>"""
import sys
import numpy as np
import soundfile as sf

x, sr = sf.read(sys.argv[1])
x = x / np.abs(x).max()
drive = 1.8
y = np.tanh(drive * x) / np.tanh(drive)
y *= 10 ** (-0.5 / 20)
sf.write(sys.argv[2], y.astype(np.float32), sr)
print("ok", sys.argv[2])

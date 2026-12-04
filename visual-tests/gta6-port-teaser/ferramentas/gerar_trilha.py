"""Trilha + efeitos do teste visual GTA 6 (10 s), sintetizados do zero (sem amostras externas).

Uso: python -I gerar_trilha.py <saida.wav>
Os tempos dos cortes seguem src/visual-tests/gta6-port-teaser/timeline.ts.
"""

import sys

import numpy as np
import soundfile as sf

SR = 48000
DUR = 10.0
CUTS = [2.3, 5.6, 6.8]  # trocas de plano (s)
QUESTION = 6.8  # início da pergunta final
STINGER = 9.15  # fechamento

rng = np.random.default_rng(6)
t = np.arange(int(SR * DUR)) / SR
out = np.zeros((len(t), 2))


def env(start, attack, decay, length=None):
    """Envelope ataque/decaimento exponencial começando em `start` (s)."""
    e = np.zeros_like(t)
    m = t >= start
    tt = t[m] - start
    a = np.clip(tt / max(attack, 1e-4), 0, 1)
    d = np.exp(-np.maximum(tt - attack, 0) / decay)
    e[m] = a * d
    if length is not None:
        e[t > start + length] = 0
    return e


def lowpass(x, cutoff):
    alpha = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def add(sig, gain=1.0, pan=0.0):
    out[:, 0] += sig * gain * (1 - max(pan, 0))
    out[:, 1] += sig * gain * (1 + min(pan, 0))


# 1) Drone grave que cresce até a pergunta e se abre nela.
drone_env = np.interp(t, [0, 0.6, QUESTION, QUESTION + 0.4, DUR - 0.5, DUR], [0, 0.55, 0.8, 1.0, 0.9, 0])
drone = (
    np.sin(2 * np.pi * 55 * t)
    + 0.5 * np.sin(2 * np.pi * 82.4 * t + 0.3)
    + 0.25 * np.sin(2 * np.pi * 110 * t * (1 + 0.002 * np.sin(2 * np.pi * 0.3 * t)))
)
add(drone * drone_env, 0.10)

# 2) Pulso de "relógio" (tensão) a cada 0,5 s até a pergunta.
for k in np.arange(0.0, QUESTION - 0.05, 0.5):
    click = np.sin(2 * np.pi * 1800 * t) * env(k, 0.001, 0.012, 0.08)
    thump = np.sin(2 * np.pi * 70 * t) * env(k, 0.002, 0.06, 0.25)
    add(click, 0.05, pan=0.3 if int(k * 2) % 2 else -0.3)
    add(thump, 0.10)

# 3) Impacto de abertura e impacto da pergunta.
for at, g in [(0.0, 0.55), (QUESTION, 0.45)]:
    sub = np.sin(2 * np.pi * (48 + 60 * env(at, 0.001, 0.05)) * t) * env(at, 0.003, 0.45, 1.6)
    burst = lowpass(rng.standard_normal(len(t)), 1200) * env(at, 0.001, 0.08, 0.5)
    add(sub, g)
    add(burst, g * 0.9)

# 4) Whooshes (ruído filtrado que cresce até cada corte).
for c in CUTS:
    noise = rng.standard_normal(len(t))
    swell = np.interp(t, [c - 0.45, c - 0.02, c + 0.12], [0, 1, 0], left=0, right=0) ** 2
    w = lowpass(noise, 2500) * swell
    add(w, 0.22, pan=-0.2)
    add(np.roll(w, int(0.012 * SR)), 0.22, pan=0.2)

# 5) Stinger final (acorde abafado).
for f in (220, 261.6, 329.6):
    add(np.sin(2 * np.pi * f * t) * env(STINGER, 0.01, 0.5, 0.85), 0.05)
add(lowpass(rng.standard_normal(len(t)), 800) * env(STINGER, 0.001, 0.1, 0.4), 0.25)

# Fade final e normalização conservadora (-6 dBFS de pico): a narração domina.
out *= np.interp(t, [0, DUR - 0.35, DUR], [1, 1, 0])[:, None]
out /= np.abs(out).max() / 0.5
sf.write(sys.argv[1], out.astype(np.float32), SR)
print("ok", sys.argv[1], f"{DUR}s")

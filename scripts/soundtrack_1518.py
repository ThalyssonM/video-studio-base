"""Gera a trilha instrumental + ambiente do vídeo "A Epidemia de Dança de 1518".

Tudo é sintetizado (sem samples externos): drone de suspense, vento, multidão,
passos de dança, sinos, música medieval (pífaro, tambor, rabeca), pulsos e
impactos discretos. A trilha é reduzida automaticamente sob a narração
(ducking) e tem pequenas pausas antes das frases de impacto.

Requer numpy e scipy. Uso: python3 scripts/soundtrack_1518.py <narracao.mp3> <saida.wav>
"""
import subprocess
import sys
import wave

import numpy as np
from scipy.signal import lfilter

SR = 44100
DUR = 139.0
N = int(SR * DUR)
rng = np.random.default_rng(1518)
T = np.arange(N) / SR


def env(points):
    """Envelope linear a partir de [(tempo_s, valor), ...]."""
    xs, ys = zip(*points)
    return np.interp(T, xs, ys)


def lowpass(x, cutoff):
    """Passa-baixas de 1 polo."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    return lfilter([1 - a], [1, -a], x)


def bandpass(x, lo, hi):
    return lowpass(x, hi) - lowpass(x, lo)


def place(buf, start, sig, gain=1.0):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def reverb(x, seconds=2.2, mix=0.3):
    n = int(SR * seconds)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * seconds / 6))
    ir = lowpass(ir, 4000)
    ir /= np.sqrt(np.sum(ir**2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x * (1 - mix) + wet * mix


# ── narração (para ducking) ────────────────────────────────────────────────
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", sys.argv[1], "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
    capture_output=True,
    check=True,
).stdout
voice = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
venv = lowpass(np.abs(voice), 3)
venv = venv / (venv.max() + 1e-9)
speaking = np.clip(venv * 6, 0, 1)
speaking = lowpass(speaking, 1.5)

# ── seções (segundos) ──────────────────────────────────────────────────────
IMPACTS = [17.5, 35.8, 64.5, 109.45, 114.25, 120.45]  # frases de impacto

# Drone de suspense em Ré menor, com batimento lento.
drone = np.zeros(N)
for f, g in [(36.71, 0.5), (73.42, 0.9), (110.0, 0.45), (146.83, 0.3), (174.61, 0.22)]:
    for det in (-0.25, 0.25):
        for h in range(1, 5):
            drone += g / h**1.6 * np.sin(2 * np.pi * (f + det) * h * T + rng.uniform(0, 6))
drone *= 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0) ** 2
# tensão crescente: nota dissonante (Mi bemol) entra no agravamento
tension = np.sin(2 * np.pi * 155.56 * T) * 0.18 + np.sin(2 * np.pi * 77.78 * T) * 0.22
tension *= env([(0, 0), (29, 0), (36, 1), (56, 1), (60, 0.3), (64.5, 0.8), (77, 0.2), (84, 0.6), (91, 0.4), (109, 0.7), (114, 0), (139, 0)])
drone += tension
drone_lvl = env([(0, 0.0), (1.5, 0.8), (17, 0.8), (17.6, 1.0), (29, 0.9), (38, 1.2), (47, 1.0), (56, 0.9), (77, 0.6), (86, 0.9), (109, 1.0), (114, 1.1), (127, 0.9), (136, 0.8), (139, 0)])
for t0 in IMPACTS:  # respiro antes da frase de impacto
    drone_lvl *= 1 - 0.75 * np.exp(-(((T - (t0 - 0.35)) / 0.32) ** 2))
drone = lowpass(drone * drone_lvl, 900)

# Vento (exteriores).
wind = lowpass(np.cumsum(rng.standard_normal(N)) * 0.002, 500)
wind -= lowpass(wind, 40)
wind *= 0.6 + 0.4 * np.sin(2 * np.pi * T / 7 + 1) ** 2
wind *= env([(0, 1), (14, 1), (14.3, 0.3), (17.5, 0.3), (17.8, 1), (56.3, 1), (56.6, 0.2), (69, 0.2), (69.3, 0.8), (86.1, 0.8), (86.4, 0.15), (101, 0.15), (101.3, 1.3), (109.4, 1.3), (110, 1.1), (139, 1)])

# Multidão murmurando (vozes indistintas).
crowd = np.zeros(N)
for v in range(10):
    noise = bandpass(rng.standard_normal(N), 250 + v * 40, 1100 + v * 60)
    syl = lowpass((rng.random(N // 2205 + 2) > 0.45).astype(float).repeat(2205)[:N], 6)
    crowd += noise * syl
crowd *= env([(0, 0), (26.2, 0), (27, 0.35), (29, 0.35), (33, 0.6), (35.8, 1.0), (47, 0.8), (56, 0.5), (56.4, 0), (69, 0), (69.5, 0.5), (77, 0.7), (86, 0.5), (86.3, 0), (121.6, 0), (121.8, 0.8), (123.6, 0.8), (123.9, 0), (139, 0)])

# Passos de dança sobre pedra: densidade acompanha a quantidade de dançarinos.
steps = np.zeros(N)
density = [(3.6, 10.7, 1.4), (10.7, 14, 1.6), (23.3, 29, 1.4), (29, 35.8, 3), (35.8, 38.8, 9), (38.8, 46.8, 7), (46.8, 56.3, 3),
           (69, 77, 3.5), (77, 86, 4), (121.6, 123.6, 7)]
step_ir_n = int(0.09 * SR)
for a, b, rate in density:
    t = a
    while t < b:
        burst = rng.standard_normal(step_ir_n) * np.exp(-np.arange(step_ir_n) / (SR * 0.012))
        burst = lowpass(burst, rng.uniform(900, 1800))
        place(steps, t, burst, rng.uniform(0.25, 0.6))
        t += rng.exponential(1 / rate) + 0.05
steps = reverb(steps, 1.2, 0.25)

# Sino da catedral (Estrasburgo).
bells = np.zeros(N)
def bell(f0, dur=7.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    s = np.zeros(n)
    for r, g, dcy in [(0.5, 0.6, 3.5), (1, 1, 2.2), (1.19, 0.5, 1.6), (1.5, 0.35, 1.2), (2.0, 0.3, 1.0), (2.74, 0.18, 0.7), (3.0, 0.1, 0.5)]:
        s += g * np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt / dcy)
    return s * (1 - np.exp(-tt * 400))
for t0 in (17.7, 20.5):
    place(bells, t0, bell(196.0), 0.5)
place(bells, 114.35, bell(146.8, 8), 0.45)
bells = reverb(bells, 3.5, 0.45)

# Música medieval dos músicos contratados: pífaro + tambor + bordão de rabeca.
music = np.zeros(N)
D = 293.66
scale = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 5 / 3, 16 / 9, 2]
melody = [0, 2, 3, 4, 3, 2, 0, 1, 2, 4, 5, 4, 3, 2, 1, 0, 4, 5, 7, 5, 4, 3, 2, 0]
beat = 0.32
t = 77.15
k = 0
while t < 86.1:
    slow = 1 + 0.6 * max(0.0, (t - 84.0) / 2.1)  # perde o fôlego quando "não resolveu"
    nd = beat * slow * (2 if k % 4 == 3 else 1)
    f = D * scale[melody[k % len(melody)]] * (1 - 0.03 * max(0.0, t - 84.0))
    n = int(nd * SR)
    tt = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt)
    tone = np.sin(2 * np.pi * f * vib * tt) + 0.25 * np.sin(4 * np.pi * f * vib * tt)
    breath = bandpass(rng.standard_normal(n), 1500, 5000) * 0.15
    a = np.minimum(1, tt / 0.02) * np.minimum(1, (nd - tt) / 0.05)
    place(music, t, (tone + breath) * a * 0.35)
    if k % 2 == 0:  # tambor
        m = int(0.25 * SR)
        tm = np.arange(m) / SR
        drum = np.sin(2 * np.pi * (110 * np.exp(-tm * 8) + 60) * tm) * np.exp(-tm * 14)
        drum += lowpass(rng.standard_normal(m), 2500) * np.exp(-tm * 40) * 0.4
        place(music, t, drum * 0.7)
    t += nd
    k += 1
drone_f = np.sin(2 * np.pi * D / 2 * T) + 0.5 * np.sin(2 * np.pi * D * 3 / 4 * T) + 0.3 * np.sin(2 * np.pi * D * T)
music += lowpass(drone_f, 1500) * env([(77, 0), (77.6, 0.12), (84, 0.12), (86.1, 0)])
music = reverb(music, 1.8, 0.35)

# Pulso grave (batimento) durante o agravamento.
pulse = np.zeros(N)
t = 35.8
while t < 56.3:
    m = int(0.35 * SR)
    tm = np.arange(m) / SR
    thump = np.sin(2 * np.pi * 52 * tm) * np.exp(-tm * 11)
    place(pulse, t, thump * 0.9)
    place(pulse, t + 0.22, thump * 0.55)
    t += 1.05 if t < 47 else 1.4

# Impactos discretos e transições (graves + sopro).
fx = np.zeros(N)
def boom(gain=1.0):
    m = int(2.5 * SR)
    tm = np.arange(m) / SR
    return (np.sin(2 * np.pi * (45 + 30 * np.exp(-tm * 5)) * tm) * np.exp(-tm * 2.2) + lowpass(rng.standard_normal(m), 300) * np.exp(-tm * 4) * 0.5) * gain
def whoosh(dur=0.7, gain=1.0):
    m = int(dur * SR)
    tm = np.arange(m) / SR
    shape = np.sin(np.pi * tm / dur) ** 2
    return bandpass(rng.standard_normal(m), 300, 2500) * shape * gain
for t0 in (17.5, 35.8, 64.5, 114.25):
    place(fx, t0 - 0.05, boom(0.8))
place(fx, 42.8, boom(0.55))  # "centenas"
place(fx, 68.0, boom(0.7))   # selo de cera
SCENE_CUTS = [3.6, 10.75, 14.0, 23.35, 26.2, 29.0, 38.85, 46.85, 56.3, 69.0, 77.15, 84.05, 86.15, 91.35, 101.0, 109.45, 120.45, 121.6, 123.65, 127.2]
for t0 in SCENE_CUTS:
    place(fx, t0 - 0.45, whoosh(0.8, 0.18))
fx = reverb(fx, 2.5, 0.3)

# Ambiente interno: chiado de vela e sala (conselho, documento, estudo, mesa).
room = lowpass(rng.standard_normal(N), 200) * 0.3
crackle = (rng.random(N) > 0.99985).astype(float) * rng.uniform(0.2, 1, N)
room += lowpass(crackle, 3000) * 2
room *= env([(0, 0), (14, 0), (14.3, 0.6), (17.4, 0.6), (17.6, 0), (56.3, 0), (56.6, 1), (68.9, 1), (69.2, 0), (86.1, 0), (86.4, 1), (100.9, 1), (101.2, 0), (139, 0)])

# Papel e pena (crônica e documento).
quill = bandpass(rng.standard_normal(N), 2000, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.3 * T) ** 2)
quill *= env([(0, 0), (14, 0), (14.2, 0.25), (17.3, 0.25), (17.5, 0), (64.5, 0), (64.7, 0.25), (67.6, 0.25), (67.8, 0), (139, 0)])


def norm(x, peak):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


mix = (
    norm(drone, 0.22)
    + norm(wind, 0.10)
    + norm(crowd, 0.09)
    + norm(steps, 0.16)
    + norm(bells, 0.22)
    + norm(music, 0.20)
    + norm(pulse, 0.20)
    + norm(fx, 0.25)
    + norm(room, 0.05)
    + norm(quill, 0.03)
)
# Ducking: a trilha cai ~7 dB enquanto a voz está presente.
mix *= 1 - 0.55 * speaking
mix *= env([(0, 0), (0.4, 1), (136.5, 1), (139, 0)])
mix = np.tanh(mix * 1.1) / 1.1

# Estéreo leve (atraso de alguns ms em um canal + diferença de filtro).
right = np.roll(mix, int(0.011 * SR)) * 0.6 + lowpass(mix, 6000) * 0.4
stereo = np.stack([mix, right], axis=1)
stereo = np.clip(stereo, -1, 1)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
print("ok", sys.argv[2])

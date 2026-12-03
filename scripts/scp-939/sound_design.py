#!/usr/bin/env python3
"""
SCP-939 — paisagem sonora (ambiência contínua + efeitos sincronizados).

Gera public/productions/scp-939/soundscape.flac (estéreo, 48 kHz, sem perdas), mixado ABAIXO
da narração original, que não é tocada nem alterada: ela só é lida para calcular
o ducking (sidechain) e medir os níveis.

Níveis-alvo em relação à narração (RMS de fala ≈ -19 dBFS):
  - ambiência contínua: ~ -24 a -28 dB abaixo;
  - efeitos: ~ -8 a -14 dB abaixo;
  - impactos/alarmes: no máximo ~ -5 dB abaixo, por instantes.
Ducking: até 4 dB enquanto há fala (os efeitos nunca são silenciados).

Uso: python3 -I scripts/scp-939/sound_design.py  (requer numpy, scipy e ffmpeg)
Todos os tempos são os da transcrição palavra a palavra da narração.
"""
import os
import subprocess
import sys

import numpy as np
from scipy import signal

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NARRATION = os.path.join(ROOT, "public/productions/scp-939/narracao.mp3")
OUT = os.path.join(ROOT, "public/productions/scp-939/soundscape.flac")
SR = 48000
DUR = 166.0
N = int(SR * DUR)
rng = np.random.default_rng(939)


def db(x):
    return 10 ** (x / 20)


def t_axis(n):
    return np.arange(n) / SR


# ---------------------------------------------------------------- utilidades
def noise(n, color="white"):
    w = rng.standard_normal(n)
    if color == "white":
        return w
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    spec = np.fft.rfft(w)
    if color == "pink":
        spec /= np.sqrt(f)
    elif color == "brown":
        spec /= f
    out = np.fft.irfft(spec, n)
    return out / (np.std(out) + 1e-9)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, fc, order=2):
    sos = signal.butter(order, fc, btype="low", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc, btype="high", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def env_ad(n, a, d, curve=3.0):
    """Envelope ataque/decaimento (segundos)."""
    t = t_axis(n)
    e = np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) / max(d, 1e-4) * curve / 3))
    return e


def rms_norm(x, target_db):
    r = np.sqrt(np.mean(x ** 2)) + 1e-12
    return x / r * db(target_db)


def peak_norm(x, target_db):
    p = np.max(np.abs(x)) + 1e-12
    return x / p * db(target_db)


def make_ir(seconds, damp=3.0, bright=6000, seed=1):
    r = np.random.default_rng(seed)
    n = int(SR * seconds)
    t = t_axis(n)
    ir = r.standard_normal((2, n)) * np.exp(-t * damp)
    ir = np.stack([lp(ch, bright) for ch in ir])
    # reflexões iniciais metálicas
    for k, (dt, g) in enumerate([(0.011, 0.5), (0.023, 0.35), (0.037, 0.3), (0.051, 0.2)]):
        i = int(dt * SR)
        ir[k % 2, i] += g * 4
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))


IR_CORRIDOR = make_ir(2.4, damp=2.4, bright=5000, seed=3)
IR_ROOM = make_ir(0.9, damp=6.0, bright=7000, seed=4)
IR_HUGE = make_ir(4.0, damp=1.5, bright=3500, seed=5)


def reverb(mono, ir, wet):
    """Retorna estéreo (2, n+len(ir)-1) com mistura seca/molhada."""
    dry = np.stack([mono, mono])
    w = np.stack([signal.fftconvolve(mono, ir[0]), signal.fftconvolve(mono, ir[1])])
    out = w * wet
    out[:, : len(mono)] += dry * (1 - wet)
    return out


def spatial(mono, pan=0.0, distance=0.0, ir=IR_CORRIDOR, wet=None):
    """Pan de potência constante, distância = mais grave, mais reverberado, atraso inter-aural."""
    x = mono
    if distance > 0:
        x = lp(x, max(900, 9000 * (1 - distance * 0.85)))
        x = x * db(-distance * 9)
    if wet is None:
        wet = 0.15 + 0.6 * distance
    st = reverb(x, ir, wet) if wet > 0 else np.stack([x, x])
    ang = (pan + 1) * np.pi / 4
    gl, gr = np.cos(ang), np.sin(ang)
    st[0] *= gl * np.sqrt(2)
    st[1] *= gr * np.sqrt(2)
    itd = int(abs(pan) * 0.0006 * SR)
    if itd > 0:
        if pan > 0:
            st[0] = np.concatenate([np.zeros(itd), st[0][:-itd]])
        else:
            st[1] = np.concatenate([np.zeros(itd), st[1][:-itd]])
    return st


MIX = np.zeros((2, N))
BED = np.zeros((2, N))  # ambiência contínua (nível separado)


def place(buf, st, at):
    i = int(at * SR)
    if st.ndim == 1:
        st = np.stack([st, st])
    j = min(N, i + st.shape[1])
    if j <= i or i >= N:
        return
    if i < 0:
        st = st[:, -i:]
        i = 0
        j = min(N, st.shape[1])
    buf[:, i:j] += st[:, : j - i]


def add(st, at, level_db):
    """Efeito no MIX com nível RMS (da parte ativa) em dBFS."""
    m = np.mean(st, axis=0) if st.ndim == 2 else st
    active = np.abs(m) > np.max(np.abs(m)) * 0.05
    r = np.sqrt(np.mean(m[active] ** 2)) + 1e-12 if active.any() else 1
    place(MIX, st / r * db(level_db), at)


def curve(points, n=N):
    """Automação linear por pontos (segundos, valor)."""
    xs = np.array([p[0] for p in points]) * SR
    ys = np.array([p[1] for p in points])
    return np.interp(np.arange(n), xs, ys)


# ------------------------------------------------------- sons sintetizados
def footstep(heavy=0.5, metal=0.6):
    n = int(0.22 * SR)
    thump = lp(noise(n), 180) * env_ad(n, 0.003, 0.05)
    click = bp(noise(n), 1500, 6000) * env_ad(n, 0.001, 0.02) * metal
    ring = np.sin(2 * np.pi * (380 + rng.uniform(-40, 40)) * t_axis(n)) * env_ad(n, 0.001, 0.08) * 0.15 * metal
    return thump * (0.6 + heavy) + click + ring


def steps(times, pan=0.0, distance=0.1, level=-30, heavy=0.5, ir=IR_CORRIDOR):
    for k, tt in enumerate(times):
        s = footstep(heavy) * rng.uniform(0.75, 1.0)
        add(spatial(s, pan + rng.uniform(-0.05, 0.05), distance), tt, level + rng.uniform(-2, 1))


def step_times(t0, t1, rate, jitter=0.02):
    out = []
    t = t0
    while t < t1:
        out.append(t + rng.uniform(-jitter, jitter))
        t += 1 / rate
    return out


def claw_click():
    n = int(0.12 * SR)
    c = hp(noise(n), 2500) * env_ad(n, 0.0005, 0.012)
    tick = np.sin(2 * np.pi * rng.uniform(2200, 3400) * t_axis(n)) * env_ad(n, 0.0005, 0.02) * 0.4
    thud = lp(noise(n), 150) * env_ad(n, 0.002, 0.04) * 0.8
    return c + tick + thud


def scrape(dur=0.5):
    n = int(dur * SR)
    t = t_axis(n)
    x = noise(n)
    x = bp(x, 1800, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 37 * t)))
    for f in (2900, 4300, 5200):
        x += np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 9 * t)) * 0.12
    e = np.minimum(1, t / 0.02) * np.exp(-t / (dur * 0.6))
    return x * e


def breath(dur=1.6, inhale=True, low=300, high=1800):
    n = int(dur * SR)
    t = t_axis(n)
    x = bp(noise(n, "pink"), low, high)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** (1.5 if inhale else 0.8)
    return x * e


def growl(dur=1.5, f0=55, rough=0.6):
    n = int(dur * SR)
    t = t_axis(n)
    fm = f0 * (1 + 0.15 * np.sin(2 * np.pi * 3.3 * t) + 0.1 * noise(n) * 0.2)
    ph = 2 * np.pi * np.cumsum(fm) / SR
    saw = signal.sawtooth(ph) * 0.6 + np.sin(ph * 2.01) * 0.3
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * (11 + 6 * rough) * t))
    rasp = bp(noise(n), 200, 1400) * rough * 0.8
    x = lp(saw * am + rasp * am, 1200)
    e = np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.4).clip(0, 1)
    return x * e


def roar(dur=1.2):
    n = int(dur * SR)
    t = t_axis(n)
    f = 90 + 60 * np.exp(-t * 2)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.05 * np.sin(2 * np.pi * 23 * t))) / SR
    x = signal.sawtooth(ph) + 0.6 * bp(noise(n), 300, 3500)
    x = lp(x, 2500) * (np.minimum(1, t / 0.05) * np.exp(-t / (dur * 0.5)))
    return x


def metal_hit(size=1.0, dur=2.5):
    n = int(dur * SR)
    t = t_axis(n)
    x = lp(noise(n), 400) * np.exp(-t * 10) * 2
    for k, f in enumerate([63, 97, 151, 233, 389, 517]):
        f = f / size * rng.uniform(0.97, 1.03)
        x += np.sin(2 * np.pi * f * t) * np.exp(-t * (2.5 + k * 0.8)) * (0.9 / (k + 1))
    x += bp(noise(n), 2000, 8000) * np.exp(-t * 30) * 0.5
    return x


def clank():
    n = int(0.6 * SR)
    t = t_axis(n)
    x = bp(noise(n), 600, 4000) * np.exp(-t * 25)
    for f in (820, 1340, 2150):
        x += np.sin(2 * np.pi * f * rng.uniform(0.95, 1.05) * t) * np.exp(-t * 12) * 0.3
    return x


def hiss(dur=1.5):
    n = int(dur * SR)
    t = t_axis(n)
    return hp(noise(n), 3000) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5


def motor(dur=1.8, f=48):
    n = int(dur * SR)
    t = t_axis(n)
    x = signal.sawtooth(2 * np.pi * f * t * (1 + 0.1 * t / dur)) * 0.5 + lp(noise(n), 300) * 0.5
    x += bp(noise(n), 900, 2500) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t))
    e = np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.2).clip(0, 1)
    return lp(x, 1800) * e


def click_switch():
    n = int(0.15 * SR)
    return bp(noise(n), 1000, 6000) * env_ad(n, 0.0005, 0.01) + lp(noise(n), 200) * env_ad(n, 0.001, 0.02) * 0.5


def zap(dur=0.35):
    n = int(dur * SR)
    t = t_axis(n)
    x = signal.square(2 * np.pi * 120 * t) * (rng.random(n) > 0.6) + hp(noise(n), 2000) * 0.8
    return x * np.exp(-t * 9)


def bulb_pop():
    n = int(0.5 * SR)
    t = t_axis(n)
    pop = hp(noise(n), 800) * np.exp(-t * 60) * 2
    glass = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 25) for f in rng.uniform(3000, 9000, 6)) * 0.15
    crackle = hp(noise(n), 3000) * (rng.random(n) > 0.97) * np.exp(-t * 6)
    return pop + glass + crackle


def static(dur, density=0.5):
    n = int(dur * SR)
    t = t_axis(n)
    x = bp(noise(n), 400, 5000)
    gate = lp((rng.random(n) < density).astype(float), 40)
    bursts = hp(noise(n), 1500) * (rng.random(n) > 0.995) * 3
    whine = np.sin(2 * np.pi * (1400 + 300 * np.sin(2 * np.pi * 0.7 * t)) * t) * 0.08
    return x * (0.4 + gate) + bursts + whine


def squelch():
    n = int(0.25 * SR)
    t = t_axis(n)
    return bp(noise(n), 500, 4000) * np.exp(-t * 18) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 30) * 0.3


def klaxon(dur):
    n = int(dur * SR)
    t = t_axis(n)
    f = np.where((t % 1.4) < 0.7, 620, 470)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.square(ph) * 0.4 + signal.sawtooth(ph * 2) * 0.2
    x = bp(x, 300, 2500)
    gate = ((t % 0.7) < 0.6).astype(float)
    gate = lp(gate, 60)
    return x * gate


def heartbeat(t0, t1, bpm):
    out = []
    t = t0
    while t < t1:
        out.append(t)
        t += 60 / bpm
    return out


def thump():
    n = int(0.4 * SR)
    t = t_axis(n)
    return np.sin(2 * np.pi * 48 * t * (1 - 0.3 * t)) * np.exp(-t * 14) + lp(noise(n), 90) * np.exp(-t * 20) * 0.5


def sub_hit(dur=3.0):
    n = int(dur * SR)
    t = t_axis(n)
    f = 38 + 30 * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 1.3) + lp(noise(n), 200) * np.exp(-t * 8) * 0.5


def whoosh(dur=0.8):
    n = int(dur * SR)
    t = t_axis(n)
    x = noise(n, "pink")
    out = np.zeros(n)
    for k, fc in enumerate(np.linspace(300, 2500, 8)):
        seg = slice(int(k * n / 8), int((k + 1) * n / 8))
        out[seg] = bp(x, fc * 0.6, fc * 1.4)[seg]
    return lp(x, 1500) * np.sin(np.pi * t / dur) ** 2


def creak(dur=1.5, f0=180):
    n = int(dur * SR)
    t = t_axis(n)
    pulses = np.zeros(n)
    rate = f0 * (1 + 0.3 * np.sin(2 * np.pi * 0.8 * t))
    ph = np.cumsum(rate) / SR
    idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    pulses[idx] = 1
    x = signal.lfilter([1], [1, -0.97], pulses)
    x = bp(x, 400, 3000)
    return x * np.sin(np.pi * t / dur)


# ------------------------------------------------ voz imitada pela criatura
VOWELS = {
    "a": (750, 1250, 2600),
    "e": (450, 1900, 2600),
    "i": (300, 2300, 3000),
    "o": (500, 900, 2500),
    "u": (330, 800, 2300),
}


def mimic(syllables, dur, f0=115, breathy=0.75, seed=0, warp=0.25):
    """
    Voz 'quase humana' SEM palavras: sílabas de vogais com formantes deslizantes,
    altura instável e ruído de sopro. Soa como alguém chamando ao longe, mas errado.
    """
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = t_axis(n)
    # contorno de altura: chamado (sobe) + tremor irregular + "falhas"
    f = f0 * (1 + 0.18 * np.sin(np.pi * t / dur)) * (1 + 0.03 * np.sin(2 * np.pi * 5.3 * t))
    f *= 1 + warp * 0.08 * lp(r.standard_normal(n), 6) * 8
    glitch = (lp(r.standard_normal(n), 3) > 0.025).astype(float)
    f *= 1 + glitch * warp * 0.35
    ph = 2 * np.pi * np.cumsum(f) / SR
    glott = np.maximum(0, np.sin(ph)) ** 6
    glott = hp(glott, 80)
    src = glott * (1 - breathy) + hp(r.standard_normal(n), 300) * breathy * 0.35
    # sequência de vogais / envelope silábico
    seq = [r.choice(list(VOWELS)) for _ in range(syllables)]
    seg = n // syllables
    F = np.zeros((3, n))
    amp = np.zeros(n)
    for k, v in enumerate(seq):
        i0, i1 = k * seg, min(n, (k + 1) * seg)
        F[:, i0:i1] = np.array(VOWELS[v])[:, None]
        L = i1 - i0
        a = np.sin(np.pi * np.linspace(0, 1, L)) ** 0.6
        amp[i0:i1] = a * r.uniform(0.7, 1.0)
    F = np.stack([lp(Fi, 18) for Fi in F])
    out = np.zeros(n)
    hop = 480
    for k, (bw, g) in enumerate([(90, 1.0), (120, 0.6), (180, 0.35)]):
        zi = np.zeros(2)
        y = np.zeros(n)
        for i in range(0, n, hop):
            fc = float(F[k, min(n - 1, i)])
            b, a = signal.iirpeak(fc, fc / bw, fs=SR)
            y[i : i + hop], zi = signal.lfilter(b, a, src[i : i + hop], zi=zi)
        out += y * g
    out *= amp
    # leve modulação em anel: o "errado" da imitação
    out = out * (1 - warp * 0.3) + out * np.sin(2 * np.pi * 47 * t) * warp * 0.3
    return bp(out, 200, 5000)


# ------------------------------------------------------------------ AMBIÊNCIA
def build_bed():
    t = t_axis(N)
    # ventilação: ruído rosa filtrado com respiração lenta
    vent = bp(noise(N, "pink"), 120, 1800, order=3) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t))
    # room tone industrial grave
    tone = lp(noise(N, "brown"), 110, order=3)
    # drone sombrio: senos desafinados + ruído grave, sobe com a tensão
    drone = sum(np.sin(2 * np.pi * f * t + p) for f, p in [(41.2, 0), (41.9, 1), (55.0, 2), (61.7, 0.5)])
    drone += 0.4 * lp(noise(N), 70)
    tension = curve([(0, 0.6), (20, 0.5), (44, 0.7), (73, 1.0), (128, 1.0), (140, 0.7), (151, 1.2), (164, 1.2), (166, 0.3)])
    drone *= tension
    # zumbido fluorescente (60 Hz + harmônicos) só com as luzes acesas
    lights = curve([(0, 0), (7.3, 0), (8.6, 1), (76.2, 1), (76.8, 0), (128.85, 0), (166, 0)])
    hum = sum(np.sin(2 * np.pi * h * 60 * t) / h for h in (1, 2, 3, 4, 6)) * 0.6
    hum += bp(noise(N), 3000, 7000) * 0.15 * (rng.random(N) > 0.5)
    hum *= lights
    room_lamp = curve([(0, 0), (133.4, 0), (133.5, 1), (140.6, 1), (140.7, 0)])
    crt = (np.sin(2 * np.pi * 15734 / 4 * t) * 0.15 + bp(noise(N), 2000, 6000) * 0.3) * room_lamp
    bed = (
        rms_norm(vent, -44) + rms_norm(tone, -46) + rms_norm(drone, -45) + rms_norm(hum, -50) + rms_norm(crt, -54)
    )
    st = np.stack([bed, bed])
    # largura estéreo: ventilação descorrelacionada
    st[0] += rms_norm(bp(noise(N, "pink"), 200, 1500), -50)
    st[1] += rms_norm(bp(noise(N, "pink"), 200, 1500), -50)
    # sons metálicos distantes, aleatórios
    for at in np.arange(3.0, 160, 7.3) + rng.uniform(-2, 2, len(np.arange(3.0, 160, 7.3))):
        if 125 < at < 129 or 151 < at < 152.5:
            continue
        s = clank() if rng.random() < 0.5 else metal_hit(size=rng.uniform(1.5, 3), dur=1.8)
        place(st, spatial(s, rng.uniform(-0.9, 0.9), 0.85, IR_HUGE) * db(-41 + rng.uniform(-3, 2)) / (np.std(s) + 1e-9) * 0.25, at)
    # gotejamento / estalos de tubulação
    for at in np.arange(1.0, 165, 2.9) + rng.uniform(-1, 1, len(np.arange(1.0, 165, 2.9))):
        n = int(0.3 * SR)
        drip = np.sin(2 * np.pi * rng.uniform(1200, 2600) * t_axis(n) * (1 - 0.3 * t_axis(n))) * env_ad(n, 0.001, 0.05)
        place(st, spatial(drip, rng.uniform(-1, 1), 0.6, IR_CORRIDOR) * db(-52), at)
    # silêncio súbito no corte final e no apagão de 163.6
    gate = curve([(0, 1), (151.3, 1), (151.4, 0.15), (152.2, 0.6), (154, 1), (163.5, 1), (163.65, 0.1), (166, 0.1)])
    return st * gate


# ------------------------------------------------------------------- EVENTOS
def build_events():
    # 0.0 — abertura: impacto grave + respiração no escuro
    add(spatial(sub_hit(4), 0, 0.2, IR_HUGE), 0.05, -27)
    add(spatial(breath(2.2) * 0.8, -0.3, 0.6), 0.6, -38)
    add(spatial(claw_click(), -0.2, 0.7), 1.2, -40)
    add(spatial(claw_click(), -0.1, 0.7), 1.55, -41)
    # 2.4–7.2 — respiração tensa do narrador (não verbal) e eco distante
    add(spatial(breath(1.1, low=500, high=2500), 0.05, 0.05, IR_ROOM, 0.1), 2.6, -40)
    add(spatial(breath(1.0, low=500, high=2500), 0.05, 0.05, IR_ROOM, 0.1), 4.4, -41)
    add(spatial(growl(2.0, 42, 0.3), 0.6, 0.9, IR_HUGE), 4.0, -42)
    # 7.35 — luminárias acendendo em sequência (do fundo para perto)
    for i in range(10):
        at = 7.35 + i * 0.14
        dist = 0.8 - i * 0.07
        add(spatial(click_switch(), 0.1, dist), at, -31 - dist * 4)
        add(spatial(zap(0.25) * 0.4, 0.1, dist), at + 0.01, -38 - dist * 4)
    # 9.8–14.3 — caminhada (dois pares de passos)
    steps(step_times(9.85, 14.2, 1.9), -0.25, 0.15, -33)
    steps(step_times(10.1, 14.2, 1.9), 0.25, 0.15, -34)
    # 14.3–17 — chegando à porta; 16.8 bipe de acesso; 17.2–19.4 porta blindada
    steps(step_times(14.35, 16.5, 1.7), 0, 0.2, -34)
    n = int(0.3 * SR)
    beep = np.sin(2 * np.pi * 1320 * t_axis(n)) * env_ad(n, 0.005, 0.12)
    add(spatial(beep, 0.2, 0.2, IR_ROOM), 16.2, -36)
    add(spatial(beep, 0.2, 0.2, IR_ROOM), 16.75, -35)
    add(spatial(clank(), 0, 0.2), 17.15, -28)
    add(spatial(hiss(1.6), 0, 0.25), 17.2, -32)
    add(spatial(motor(2.2, 44), 0, 0.2, IR_CORRIDOR), 17.25, -29)
    add(spatial(metal_hit(1.0, 3.0), 0, 0.3, IR_HUGE), 19.35, -28)
    # 20.6–26.4 — cela: respiração da criatura, garras no concreto, rosnado
    for k, at in enumerate(np.arange(20.7, 26.2, 1.35)):
        add(spatial(breath(1.2, k % 2 == 0, 150, 900), -0.4, 0.45, IR_ROOM), at, -36)
    for at in step_times(20.8, 23.0, 2.2):
        add(spatial(claw_click(), -0.5, 0.45, IR_ROOM), at, -37)
    add(spatial(growl(1.8, 50, 0.7), -0.1, 0.35, IR_ROOM), 24.8, -32)
    # 26.4–33 — interfone: estática baixa
    add(spatial(squelch(), 0.5, 0.2, IR_ROOM), 26.5, -36)
    add(spatial(static(6.4, 0.3) * 0.6, 0.5, 0.25, IR_ROOM), 26.6, -43)
    add(spatial(squelch(), 0.5, 0.2, IR_ROOM), 33.0, -37)
    # 33.9–36.4 — passos cautelosos
    steps(step_times(33.95, 36.3, 1.7), -0.2, 0.25, -35)
    steps(step_times(34.2, 36.3, 1.7), 0.2, 0.25, -36)
    # 38.2 — trava da porta; 40.2 bipes do tablet
    add(spatial(clank(), 0.5, 0.15, IR_CORRIDOR), 38.4, -33)
    for k in range(4):
        n = int(0.12 * SR)
        add(spatial(np.sin(2 * np.pi * (880 + 220 * k) * t_axis(n)) * env_ad(n, 0.003, 0.05), 0.3, 0.1, IR_ROOM), 40.5 + k * 0.18, -40)
    add(spatial(np.sin(2 * np.pi * 1760 * t_axis(int(0.25 * SR))) * env_ad(int(0.25 * SR), 0.005, 0.12), 0.3, 0.1, IR_ROOM), 42.7, -39)
    # 43.95 — param de andar
    steps(step_times(43.95, 44.7, 1.7), 0, 0.2, -34)
    # 46.5 — VOZ IMITADA 1: do fundo do corredor, à esquerda
    add(spatial(mimic(5, 1.9, 128, 0.7, seed=1, warp=0.25), -0.75, 0.75, IR_HUGE), 46.45, -36)
    add(spatial(mimic(3, 1.2, 128, 0.85, seed=11, warp=0.4), -0.85, 0.9, IR_HUGE), 48.35, -42)
    # 49.2–50.6 — Darwalks dá passos; 52.9 o narrador o segura (tecido)
    steps([49.3, 49.85, 50.4], 0.15, 0.1, -34)
    add(spatial(bp(noise(int(0.35 * SR)), 800, 5000) * env_ad(int(0.35 * SR), 0.02, 0.15), 0, 0.05, IR_ROOM), 52.85, -36)
    # 56–63 — tremulação das lâmpadas; VOZ IMITADA 2 (a do narrador), à direita
    for at in (56.6, 57.9, 59.95, 61.2, 62.4):
        add(spatial(zap(0.2) * 0.5, 0, 0.3), at, -40)
    add(spatial(mimic(6, 2.0, 110, 0.6, seed=2, warp=0.3), 0.7, 0.6, IR_HUGE), 60.75, -35)
    add(spatial(growl(1.3, 40, 0.4), 0.7, 0.85, IR_HUGE), 62.8, -40)
    # 65.6–67.6 — sala vazia: corrente da lâmpada rangendo, algo se arrasta
    add(spatial(creak(1.9, 140), 0.1, 0.3, IR_ROOM), 65.7, -38)
    add(spatial(scrape(0.9) * 0.5, -0.3, 0.6, IR_ROOM), 66.6, -40)
    # 67.65–73 — rádio
    add(spatial(click_switch(), 0.3, 0.05, IR_ROOM, 0.05), 68.15, -34)
    add(spatial(squelch(), 0.3, 0.05, IR_ROOM, 0.05), 68.25, -33)
    add(spatial(squelch(), 0.3, 0.05, IR_ROOM, 0.05), 70.1, -33)
    add(spatial(static(2.4, 0.6), 0.3, 0.05, IR_ROOM, 0.05), 70.6, -34)
    add(spatial(squelch(), 0.3, 0.05, IR_ROOM, 0.05), 72.95, -30)
    # 73.0 — ALARME (klaxon), sinalizador, celas destravando
    kl = klaxon(7.0)
    kl *= np.interp(np.arange(len(kl)), [0, 3.2 * SR, 7.0 * SR], [1, 1, 0.55])
    add(spatial(kl, 0, 0.35, IR_CORRIDOR), 73.0, -27)
    add(spatial(klaxon(10.0), 0, 0.9, IR_HUGE), 80.0, -38)  # alarme distante durante a fuga
    for k, at in enumerate((74.4, 74.65, 75.0)):
        add(spatial(clank(), [-0.6, 0.6, -0.3][k], 0.3), at, -30)
    add(spatial(hiss(1.2), 0.4, 0.4), 74.5, -36)
    # 76.25 — luzes estourando, do fundo para perto
    for i in range(10):
        at = 76.25 + (9 - i) * 0.06
        dist = max(0.05, 0.75 - (9 - i) * 0.07)
        add(spatial(bulb_pop(), rng.uniform(-0.2, 0.2), dist), at, -28 - dist * 6)
    add(spatial(zap(0.6), 0, 0.2), 76.3, -33)
    # 77.4–79.3 — criatura correndo pelo corredor (esq → dir), rugido
    for at in step_times(77.4, 79.4, 7.5, 0.01):
        p = -0.7 + 1.3 * (at - 77.4) / 2.0
        add(spatial(claw_click(), p, 0.55 - 0.25 * (at - 77.4) / 2.0), at, -32)
    add(spatial(roar(1.3), -0.2, 0.5, IR_HUGE), 77.6, -29)
    add(spatial(whoosh(0.9), 0.5, 0.3), 78.6, -36)
    # 79.95–90 — fuga: passos rápidos, respiração ofegante, alarme distante
    steps(step_times(79.95, 99.3, 3.3, 0.01), -0.2, 0.08, -30, heavy=0.8)
    steps(step_times(80.1, 99.3, 3.2, 0.01), 0.25, 0.12, -31, heavy=0.8)
    for at in np.arange(80.2, 99.0, 0.62):
        add(spatial(breath(0.45, True, 600, 2600), 0.0, 0.02, IR_ROOM, 0.05), at, -43)
    # 83.4 — VOZ IMITADA 3 (a de Darwalks), atrás deles
    add(spatial(mimic(6, 1.6, 135, 0.65, seed=3, warp=0.3), 0.1, 0.7, IR_HUGE), 83.35, -35)
    # perseguidor
    for at in step_times(84.0, 99.0, 6.0, 0.01):
        add(spatial(claw_click(), rng.uniform(-0.3, 0.3), 0.6), at, -37)
    # 90–92.5 — garras raspando no metal
    for k in range(5):
        at = 90.0 + k * (1 / 1.6) * 0.5
        add(spatial(scrape(0.45), 0.35 if k % 2 else -0.35, 0.1), at, -29)
    # 92.5–96.6 — várias vozes ao mesmo tempo, de vários pontos
    for k, (pan, dist, at, f0) in enumerate([(-0.85, 0.6, 92.55, 118), (0.8, 0.7, 92.9, 140), (-0.2, 0.85, 93.4, 104), (0.5, 0.5, 94.1, 126), (-0.6, 0.75, 94.9, 132), (0.9, 0.85, 95.5, 112)]):
        add(spatial(mimic(4 + k % 3, 1.3 + 0.2 * (k % 3), f0, 0.7, seed=20 + k, warp=0.35), pan, dist, IR_HUGE), at, -38)
    add(spatial(growl(2.5, 45, 0.5), 0, 0.7, IR_HUGE), 94.0, -38)
    # 96.6–99.3 — cabeça em close: respiração úmida, mandíbula
    add(spatial(breath(1.3, True, 120, 800), 0.1, 0.05, IR_ROOM, 0.1), 96.7, -31)
    n = int(0.2 * SR)
    add(spatial(bp(noise(n), 300, 3000) * env_ad(n, 0.002, 0.06), 0.1, 0.05, IR_ROOM, 0.1), 97.3, -32)
    add(spatial(growl(1.6, 38, 0.8), 0.1, 0.1, IR_ROOM), 97.6, -30)
    # 99.3–103.6 — chegada à saída, alavanca, porta subindo
    add(spatial(clank(), 0.3, 0.1), 101.65, -29)
    for k in range(5):
        add(spatial(clank() * 0.6, 0.3, 0.1), 101.75 + k * 0.14, -35)
    add(spatial(motor(1.6, 52), 0, 0.15), 102.2, -30)
    add(spatial(creak(1.4, 90), 0, 0.2), 102.3, -35)
    add(spatial(metal_hit(1.4, 1.5), 0, 0.2), 103.55, -32)
    # 103.9–107 — passa por baixo; Darwalks segura a porta (metal forçando)
    steps([103.95, 104.25, 104.55, 104.85], -0.2, 0.05, -33, ir=IR_ROOM)
    add(spatial(creak(2.2, 70) * 0.8, 0.1, 0.15, IR_ROOM), 105.0, -34)
    add(spatial(breath(0.6, True, 500, 2000), 0.1, 0.1, IR_ROOM, 0.05), 105.6, -40)
    # 110.5 — VOZ IMITADA 4: a voz do narrador, do outro lado da porta, no escuro
    add(spatial(mimic(7, 2.3, 112, 0.55, seed=4, warp=0.22), -0.15, 0.7, IR_HUGE), 110.45, -34)
    # 113–121 — coração e drone (sem palavras)
    for at in heartbeat(113.3, 121.0, 72):
        add(spatial(thump(), 0, 0.0, IR_ROOM, 0.0), at, -38)
        add(spatial(thump() * 0.6, 0, 0.0, IR_ROOM, 0.0), at + 0.28, -42)
    add(spatial(creak(1.5, 60) * 0.6, 0.1, 0.2, IR_ROOM), 116.0, -40)
    # 121.0 — solta a porta (cai um pouco), corre para o escuro
    add(spatial(metal_hit(1.2, 1.6), 0, 0.2), 121.15, -28)
    steps(step_times(121.9, 124.8, 3.0, 0.01), 0, 0.3, -33)
    add(spatial(bp(noise(int(0.4 * SR)), 800, 5000) * env_ad(int(0.4 * SR), 0.02, 0.15), 0, 0.05, IR_ROOM), 123.85, -35)
    # 125.2 — ataque: rugido, impacto, arrasto
    add(spatial(roar(1.5), -0.4, 0.25, IR_CORRIDOR), 125.15, -25)
    add(spatial(sub_hit(2.0), 0, 0.1, IR_CORRIDOR), 125.5, -27)
    add(spatial(whoosh(0.6), -0.5, 0.1), 125.1, -32)
    for k in range(4):
        add(spatial(scrape(0.6) * 0.7, 0.3 + k * 0.15, 0.3 + k * 0.12), 125.8 + k * 0.35, -32 - k * 2)
    # 127.9 — A PORTA FECHOU
    add(spatial(metal_hit(0.8, 4.0), 0, 0.1, IR_HUGE), 127.88, -24)
    add(spatial(sub_hit(3.5), 0, 0.0, IR_HUGE), 127.88, -24)
    add(spatial(hp(noise(int(1.5 * SR)), 2000) * env_ad(int(1.5 * SR), 0.01, 0.5) * 0.3, 0, 0.2, IR_ROOM), 127.95, -40)
    # 128.85–133.4 — zumbido no ouvido, seguranças chegam
    n = int(4.5 * SR)
    ring = np.sin(2 * np.pi * 4100 * t_axis(n)) * np.exp(-t_axis(n) * 0.6)
    add(spatial(ring, 0, 0.0, IR_ROOM, 0.0), 128.0, -48)
    steps(step_times(129.0, 130.7, 2.0), 0.4, 0.3, -36, ir=IR_ROOM)
    steps(step_times(129.2, 130.7, 2.0), 0.6, 0.35, -37, ir=IR_ROOM)
    add(spatial(click_switch(), 0.4, 0.2, IR_ROOM), 129.05, -38)
    add(spatial(click_switch(), 0.6, 0.25, IR_ROOM), 129.35, -38)
    # 133.4–140.65 — sala de segurança: estática dos monitores, pico em 136.3
    add(spatial(static(7.0, 0.2) * 0.5, 0, 0.3, IR_ROOM), 133.45, -42)
    add(spatial(static(0.6, 0.9), 0, 0.2, IR_ROOM), 136.2, -33)
    # 144.8–151.35 — final: batida no vidro, voz abafada do outro lado, criatura
    n = int(0.3 * SR)
    knock = lp(noise(n), 900) * env_ad(n, 0.001, 0.04) + np.sin(2 * np.pi * 210 * t_axis(n)) * env_ad(n, 0.001, 0.06)
    for at in (146.1, 146.45, 146.75):
        add(spatial(knock, 0, 0.1, IR_ROOM, 0.15), at, -33)
    muffled = lp(mimic(5, 1.0, 112, 0.5, seed=5, warp=0.1), 900)
    add(spatial(muffled, 0, 0.2, IR_ROOM, 0.2), 146.2, -36)
    add(spatial(breath(1.8, True, 120, 700), 0.2, 0.25, IR_ROOM), 148.4, -33)
    add(spatial(growl(1.8, 36, 0.9), 0.2, 0.2, IR_ROOM), 149.4, -30)
    muffled2 = lp(mimic(6, 1.3, 118, 0.45, seed=6, warp=0.15), 900)
    add(spatial(muffled2, 0, 0.2, IR_ROOM, 0.2), 149.95, -35)
    add(spatial(sub_hit(2.5), 0, 0.0, IR_HUGE), 151.35, -26)
    # 151.95–166 — encerramento: criatura escutando, aproximação, bote
    for at in np.arange(152.4, 161.4, 1.9):
        add(spatial(breath(1.5, True, 130, 800), 0, 0.5, IR_CORRIDOR), at, -37)
    for at in (154.2, 156.9, 158.3):
        n = int(0.1 * SR)
        add(spatial(hp(noise(n), 3000) * env_ad(n, 0.001, 0.01), 0, 0.5, IR_CORRIDOR), at, -42)
    add(spatial(growl(1.6, 40, 0.6), 0, 0.45, IR_CORRIDOR), 159.4, -33)
    add(spatial(mimic(4, 1.2, 120, 0.85, seed=7, warp=0.5), 0.6, 0.8, IR_HUGE), 160.4, -43)
    for at in step_times(161.4, 163.4, 2.2 + 0.0, 0.01):
        add(spatial(claw_click(), rng.uniform(-0.2, 0.2), 0.4 - 0.3 * (at - 161.4) / 2), at, -32)
    add(spatial(roar(0.7), 0, 0.05, IR_ROOM), 163.0, -26)
    add(spatial(sub_hit(2.5), 0, 0.0, IR_HUGE), 163.55, -27)
    # depois do corte: um último sussurro sem palavras, quase inaudível
    add(spatial(mimic(3, 1.3, 105, 0.95, seed=8, warp=0.6), -0.5, 0.6, IR_HUGE), 164.2, -48)


def main():
    print("lendo a narração (somente leitura)…")
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", NARRATION, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    narr = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    narr = np.pad(narr, (0, max(0, N - len(narr))))[:N]

    print("ambiência…")
    bed = build_bed()
    print("efeitos…")
    build_events()

    # Sidechain: envelope da voz (RMS 60 ms, ataque rápido, soltura lenta)
    win = int(0.06 * SR)
    e = np.sqrt(np.convolve(narr ** 2, np.ones(win) / win, mode="same"))
    e_db = 20 * np.log10(e + 1e-9)
    speech = np.clip((e_db + 45) / 15, 0, 1)  # 0 = silêncio, 1 = fala plena
    # suavização assimétrica
    sm = np.zeros_like(speech)
    a_att, a_rel = np.exp(-1 / (0.02 * SR)), np.exp(-1 / (0.35 * SR))
    acc = 0.0
    step = 64
    for i in range(0, N, step):
        v = speech[i]
        a = a_att if v > acc else a_rel
        acc = a * acc + (1 - a) * v
        sm[i : i + step] = acc
    duck_fx = db(-4.0 * sm)  # efeitos: até -4 dB durante a fala
    duck_bed = db(-2.5 * sm)  # ambiência: até -2.5 dB (continua presente)

    mix = MIX * duck_fx * db(2.0) + bed * duck_bed * db(3.0)

    # Limitador por sidechain: durante a fala, a paisagem fica sempre pelo menos
    # MARGIN_DB abaixo da voz (janelas de 50 ms); fora da fala, teto absoluto.
    MARGIN_DB = 7.0
    win = int(0.05 * SR)
    kern = np.ones(win) / win
    n_rms = np.sqrt(np.convolve(narr ** 2, kern, mode="same")) + 1e-9
    f_rms = np.sqrt(np.convolve(np.mean(mix, axis=0) ** 2, kern, mode="same")) + 1e-9
    # nível da fala "segurado" por 400 ms (não reage às micro-pausas entre sílabas)
    from scipy.ndimage import maximum_filter1d

    n_hold = maximum_filter1d(n_rms[::32], size=int(0.4 * SR / 32), mode="nearest").repeat(32)[:N]
    allowed = np.where(n_hold > db(-38), n_hold * db(-MARGIN_DB), db(-22))
    g = np.minimum(1.0, allowed / f_rms)
    # suavização: ataque 5 ms (antecipado), soltura 250 ms
    look = int(0.01 * SR)
    g = np.minimum(g, np.concatenate([g[look:], np.ones(look)]))
    out_g = np.empty_like(g)
    acc = 1.0
    a_att, a_rel = np.exp(-1 / (0.005 * SR)), np.exp(-1 / (0.25 * SR))
    for i in range(0, N, 32):
        v = g[i : i + 32].min()
        a = a_att if v < acc else a_rel
        acc = a * acc + (1 - a) * v
        out_g[i : i + 32] = acc
    mix = mix * out_g
    # limitador suave de segurança (picos nunca acima de -6 dBFS)
    ceiling = db(-6)
    mix = np.tanh(mix / ceiling) * ceiling
    # fades de borda
    fade = np.ones(N)
    fade[: int(0.02 * SR)] = np.linspace(0, 1, int(0.02 * SR))
    fade[-int(1.0 * SR) :] = np.linspace(1, 0, int(1.0 * SR))
    mix *= fade

    # relatório de níveis
    def rms_db(x):
        return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

    active = sm > 0.5
    print(f"narração RMS (trechos de fala): {rms_db(narr[active]):6.1f} dBFS")
    print(f"paisagem RMS durante a fala:    {rms_db(mix[:, active]):6.1f} dBFS")
    print(f"paisagem RMS total:              {rms_db(mix):6.1f} dBFS")
    print(f"pico da paisagem:                {20*np.log10(np.max(np.abs(mix))):6.1f} dBFS")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
         "-c:a", "flac", "-compression_level", "8", OUT],
        input=pcm.tobytes(),
        check=True,
    )
    print("salvo:", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    sys.exit(main())

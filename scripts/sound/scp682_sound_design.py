#!/usr/bin/env python3
"""
SCP-682 — trilha de efeitos sonoros e ambientação (100% procedural e determinística).

Lê a folha de sincronismo (src/compositions/Scp682/cues.json) e a narração original,
sintetiza ambiente contínuo + efeitos pontuais + drones graves e grava a trilha
public/productions/scp-682/efeitos.mp3, que o Remotion soma à narração.

Regras de mixagem (prioridade: narração > efeitos > ambiente/trilha):
  * A narração NÃO é processada aqui: só é lida para medir onde há voz.
  * Ambiente e efeitos tocam o filme inteiro, inclusive durante a fala: nada é
    silenciado sob a voz.
  * Automação de volume guiada pela voz, por banda e por grupo (camas contínuas x
    efeitos pontuais): recuo fixo e suave (antecipação LOOKAHEAD_S, ataque ATTACK_S,
    liberação RELEASE_S, sem "bombear") + correção extra só quando um efeito ameaça a inteligibilidade
    (fala SPEECH_SNR_DB acima dos efeitos na faixa 250 Hz–4,5 kHz). O recuo total
    tem limite (MAX_DUCK_DB), então os efeitos continuam audíveis sob a narração.
  * As camas contínuas têm um recorte fixo na faixa da fala (BED_SPEECH_CARVE_DB):
    graves e agudos ficam cheios, a voz ganha espaço sem que o ambiente suma.
  * Teto relativo à voz: enquanto o narrador fala, o volume percebido (filtro K da
    BS.1770) dos efeitos fica pelo menos VOICE_LEAD_LU abaixo do nível da fala.
  * Limitador só na trilha de efeitos, para que narração + efeitos não passem de
    CEILING (a narração segue com ganho 1).

Uso:   python3 scripts/sound/scp682_sound_design.py [--report caminho.json] [--preview mix.wav]
Requer: numpy, scipy (scripts/sound/requirements.txt) e ffmpeg no PATH.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import zlib
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, lfilter, sosfilt, sosfiltfilt

ROOT = Path(__file__).resolve().parents[2]
CUES = ROOT / "src/compositions/Scp682/cues.json"

SR = 48000
CEILING = 0.944  # -0.5 dBFS para narração + efeitos
SPEECH_SNR_DB = 6.0
VOICE_LEAD_LU = 4.0  # enquanto há fala, efeitos pelo menos isso abaixo da voz (volume percebido)
# pré-filtro K da ITU-R BS.1770 (48 kHz): prateleira de agudos + passa-altas
K_SHELF = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585])
K_HIGHPASS = ([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])  # fala acima dos efeitos na faixa de inteligibilidade (sílabas)
VOICE_ON_DB = -42.0  # RMS (10 ms) acima do qual a janela conta como voz
# níveis gerais dos grupos (antes da automação): efeitos > ambiente/trilha
BUS_DB = {"sfx": -2.0, "amb": 13.0, "music": 4.0, "reverb": 2.0}
# bandas: graves (<250 Hz), fala (250 Hz–4,5 kHz), agudos (>4,5 kHz)
# recuo fixo sob a voz, por grupo: camas contínuas (ambiente/trilha) e efeitos pontuais
BASE_DUCK_DB = {"beds": (-1.0, -4.0, -2.0), "spots": (-1.0, -2.0, -1.0)}
BAND_SNR_DB = (-14.0, SPEECH_SNR_DB, -2.0)  # voz pelo menos X dB acima dos efeitos, por banda
# recuo máximo sob a voz, por grupo: os efeitos nunca somem (os pontuais podem
# abaixar mais por instantes para não cobrir uma sílaba)
MAX_DUCK_DB = {"beds": (-3.0, -8.0, -5.0), "spots": (-8.0, -20.0, -12.0)}
# recorte fixo das camas na faixa da fala (dB): graves e agudos ficam cheios
BED_SPEECH_CARVE_DB = -6.0
MUSIC_AS_SFX_DB = BUS_DB["music"] - BUS_DB["sfx"]
ATTACK_S, RELEASE_S, LOOKAHEAD_S = 0.02, 0.6, 0.03

# ----------------------------------------------------------------------------- utilitários


def rng_for(key: str) -> np.random.Generator:
    return np.random.default_rng(zlib.crc32(key.encode()))


def ns(sec: float) -> int:
    return max(1, int(round(sec * SR)))


def tt(n: int) -> np.ndarray:
    return np.arange(n) / SR


def db(g: float) -> float:
    return 10 ** (g / 20)


_SOS: dict = {}


def _sos(kind: str, f, order: int):
    key = (kind, tuple(np.atleast_1d(f)), order)
    if key not in _SOS:
        _SOS[key] = butter(order, f, btype=kind, fs=SR, output="sos")
    return _SOS[key]


def lp(x, f, order=2):
    return sosfilt(_sos("lowpass", min(f, SR * 0.45), order), x)


def hp(x, f, order=2):
    return sosfilt(_sos("highpass", f, order), x)


def bp(x, lo, hi, order=2):
    return sosfilt(_sos("bandpass", [lo, min(hi, SR * 0.45)], order), x)


def norm(x, peak=1.0):
    m = np.max(np.abs(x))
    return x * (peak / m) if m > 0 else x


def norm_rms(x, rms_db):
    r = np.sqrt(np.mean(x**2))
    return x * (db(rms_db) / r) if r > 0 else x


def colored(n, rng, slope):
    """Ruído com espectro 1/f^slope (0 = branco, 1 = rosa, 2 = marrom)."""
    w = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    w /= f ** (slope / 2)
    x = np.fft.irfft(w, n)
    return x / np.std(x)


def slow_noise(n, rng, hz):
    """Modulação aleatória lenta (≈ hz), média 0, desvio 1."""
    k = max(4, int(n / SR * hz) + 4)
    pts = rng.standard_normal(k)
    x = np.interp(np.linspace(0, k - 3, n), np.arange(k), pts)
    x = uniform_filter1d(x, max(1, int(SR / hz / 2)))
    return x / (np.std(x) + 1e-9)


def env_pts(n, pts):
    """Envelope linear por pontos (tempo relativo em s, valor)."""
    ts, vs = zip(*pts)
    return np.interp(tt(n), ts, vs)


def saw(freq):
    ph = np.cumsum(freq) / SR
    return 2 * (ph % 1.0) - 1


def sine(freq, phase=0.0):
    return np.sin(2 * np.pi * np.cumsum(freq) / SR + phase)


def square(freq):
    return np.sign(sine(freq))


def svf_bp(x, fc, q):
    """Passa-faixa de estado variável (TPT) com frequência variável por amostra."""
    fc = np.broadcast_to(np.clip(fc, 20, SR * 0.45), x.shape)
    g = np.tan(np.pi * fc / SR)
    k = 1.0 / q
    a1 = 1 / (1 + g * (g + k))
    a2 = g * a1
    a3 = g * a2
    xs, A1, A2, A3 = x.tolist(), a1.tolist(), a2.tolist(), a3.tolist()
    y = [0.0] * len(xs)
    ic1 = ic2 = 0.0
    for i, v0 in enumerate(xs):
        v3 = v0 - ic2
        v1 = A1[i] * ic1 + A2[i] * v3
        v2 = ic2 + A2[i] * ic1 + A3[i] * v3
        ic1 = 2 * v1 - ic1
        ic2 = 2 * v2 - ic2
        y[i] = v1
    return np.asarray(y)


def fade(x, a=0.005, r=0.02):
    n = len(x)
    e = np.ones(n)
    na, nr = min(n, ns(a)), min(n, ns(r))
    e[:na] = np.linspace(0, 1, na)
    e[n - nr :] = np.minimum(e[n - nr :], np.linspace(1, 0, nr))
    return x * e


def pan2(x, p):
    """Mono → estéreo (lei de potência constante), p em [-1, 1]."""
    a = (p + 1) * np.pi / 4
    return np.vstack([x * np.cos(a), x * np.sin(a)]) * np.sqrt(2)


def widen(x, rng, amount=0.6):
    """Mono → estéreo largo (descorrelação por atraso curto)."""
    d = ns(rng.uniform(0.007, 0.017))
    y = np.concatenate([np.zeros(d), x[:-d]])
    return np.vstack([x + amount * y, x - amount * y]) / (1 + amount)


# ----------------------------------------------------------------------------- mixer


class Mixer:
    ROOMS = ("corridor", "chamber", "tank", "office")

    def __init__(self, dur):
        self.n = ns(dur)
        self.bus = {k: np.zeros((2, self.n)) for k in ("amb", "music", "sfx")}
        self.send = {k: np.zeros((2, self.n)) for k in self.ROOMS}

    def add(self, x, t0, gain_db=0.0, bus="sfx", pan=0.0, room=None, send_db=-10.0):
        if x.ndim == 1:
            x = pan2(x, pan)
        x = x * db(gain_db)
        i0 = int(round(t0 * SR))
        if i0 >= self.n:
            return
        if i0 < 0:
            x, i0 = x[:, -i0:], 0
        m = min(x.shape[1], self.n - i0)
        self.bus[bus][:, i0 : i0 + m] += x[:, :m]
        if room:
            self.send[room][:, i0 : i0 + m] += x[:, :m] * db(send_db)

    def add_full(self, x, bus, room=None, send_db=-14.0):
        self.add(x, 0.0, 0.0, bus, room=room, send_db=send_db)


def impulse_response(rt60, length, predelay, damp_hz, seed, echoes=()):
    rng = rng_for(seed)
    n = ns(length)
    t = tt(n)
    out = []
    for ch in range(2):
        w = rng.standard_normal(n)
        hi = hp(w, damp_hz) * np.exp(-6.9 * t / (rt60 * 0.45))
        lo = lp(w, damp_hz) * np.exp(-6.9 * t / rt60)
        ir = lo + 0.6 * hi
        for dt, g in echoes:
            k = ns(dt * (1 + 0.04 * ch))
            if k < n:
                ir[k] += g * n**0.5 * 0.02
        ir = np.concatenate([np.zeros(ns(predelay)), ir])
        out.append(ir / np.sqrt(np.sum(ir**2)))
    return np.vstack(out)


IRS = {
    # corredor de concreto e metal: ecos de flutter bem marcados
    "corridor": dict(rt60=1.5, length=2.6, predelay=0.012, damp_hz=3500, echoes=((0.085, 1.0), (0.17, 0.7), (0.255, 0.5), (0.34, 0.35))),
    # câmara de contenção: enorme, longa
    "chamber": dict(rt60=3.4, length=4.5, predelay=0.03, damp_hz=2500, echoes=((0.11, 0.6), (0.23, 0.4))),
    # dentro do tanque: abafado
    "tank": dict(rt60=0.9, length=1.4, predelay=0.006, damp_hz=600, echoes=()),
    # sala de segurança: seca
    "office": dict(rt60=0.38, length=0.7, predelay=0.004, damp_hz=5000, echoes=()),
}

# ----------------------------------------------------------------------------- sínteses


def s_gunshot(rng):
    n = ns(0.9)
    t = tt(n)
    w = rng.standard_normal(n)
    crack = hp(w, 2200) * np.exp(-t / 0.004)
    body = lp(w, 3200) * np.exp(-t / 0.035)
    thump = sine(48 + 120 * np.exp(-t / 0.018)) * np.exp(-t / 0.08)
    tail = lp(rng.standard_normal(n), 900) * np.exp(-t / 0.28) * 0.25
    return fade(np.tanh(2.2 * norm(1.0 * crack + 0.8 * body + 1.2 * thump + tail)))


def s_flesh(rng):
    n = ns(0.4)
    t = tt(n)
    w = rng.standard_normal(n)
    thud = lp(w, 260) * np.exp(-t / 0.045)
    sq = svf_bp(w, 300 + 1300 * np.exp(-t / 0.05), 4.0) * np.exp(-t / 0.09)
    knock = sine(np.full(n, 72.0)) * np.exp(-t / 0.05)
    return fade(norm(1.2 * norm(thud) + 0.8 * norm(sq) + 0.7 * knock))


def s_ricochet(rng):
    dur = rng.uniform(0.45, 0.7)
    n = ns(dur)
    t = tt(n)
    f0 = rng.uniform(2300, 3600)
    ping = sine(f0 * (1 - 0.32 * t / dur) * (1 + 0.01 * np.sin(2 * np.pi * 37 * t))) * np.exp(-t / 0.14)
    whizz = svf_bp(rng.standard_normal(n), 6500 * np.exp(-t / 0.12) + 1500, 3.0) * np.exp(-t / 0.18)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t / 0.002)
    return fade(norm(0.9 * ping + 0.5 * norm(whizz) + 0.8 * click))


def s_metal(rng, dur=2.2, base=110.0, modes=16, burst=1.0):
    n = ns(dur)
    t = tt(n)
    y = np.zeros(n)
    for r in np.sort(rng.uniform(1, 28, modes)):
        dec = rng.uniform(0.25, 1.4) / (1 + r / 9)
        amp = rng.uniform(0.4, 1.0) / (1 + r / 7)
        y += amp * np.sin(2 * np.pi * base * r * t + rng.uniform(0, 6.28)) * np.exp(-t / dec)
    w = rng.standard_normal(n)
    y = norm(y) + burst * 1.4 * lp(w, 5500) * np.exp(-t / 0.03)
    y += sine(35 + 60 * np.exp(-t / 0.05)) * np.exp(-t / 0.2) * 0.9
    for _ in range(rng.integers(6, 14)):  # destroços
        k = ns(rng.uniform(0.05, dur * 0.6))
        m = min(n - k, ns(0.08))
        tk = tt(m)
        y[k : k + m] += 0.25 * rng.uniform(0.3, 1) * hp(rng.standard_normal(m), 1500) * np.exp(-tk / 0.01)
    return fade(np.tanh(1.4 * norm(y)))


def s_boom(rng, dur=3.0, f_start=72.0, f_end=27.0):
    n = ns(dur)
    t = tt(n)
    sub = sine(f_end + (f_start - f_end) * np.exp(-t / 0.16)) * np.exp(-t / (dur * 0.33))
    w = rng.standard_normal(n)
    hit = lp(w, 1600) * np.exp(-t / 0.06) * 0.8 + lp(w, 220, 4) * np.exp(-t / 0.7) * 1.5
    return fade(np.tanh(1.6 * norm(sub + 0.6 * norm(hit))))


def s_step(rng, heavy=0.5, grit=0.0):
    n = ns(0.3)
    t = tt(n)
    w = rng.standard_normal(n)
    click = bp(w, 350, 5000) * np.exp(-t / 0.012)
    ring = sum(np.sin(2 * np.pi * f * t) for f in (rng.uniform(600, 820), rng.uniform(1150, 1500), rng.uniform(2100, 2700))) * np.exp(-t / 0.05) * 0.12
    thud = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.03) * heavy
    crunch = hp(w * (rng.random(n) > 0.92), 1200) * np.exp(-t / 0.06) * grit
    return fade(norm(click + ring + thud + crunch))


def s_creature_step(rng):
    n = ns(1.4)
    t = tt(n)
    sub = sine(34 + 40 * np.exp(-t / 0.06)) * np.exp(-t / 0.35)
    w = rng.standard_normal(n)
    body = lp(w, 240, 4) * np.exp(-t / 0.12)
    grate = bp(w, 900, 4000) * np.exp(-t / 0.03) * 0.25
    return fade(np.tanh(1.5 * norm(1.2 * sub + 0.8 * norm(body) + grate)))


def s_roar(rng, dur, f0=70.0, rough=1.0, bright=1.0):
    n = ns(dur)
    t = tt(n)
    contour = np.interp(t / dur, [0, 0.15, 0.55, 1], [0.72, 1.15, 1.0, 0.62])
    jit = slow_noise(n, rng, 7) * 0.05
    f = f0 * contour * (1 + jit)
    src = saw(f) + 0.7 * saw(f * 0.5 * (1 + 0.004 * slow_noise(n, rng, 3)))
    flutter = 1 + 0.55 * rough * np.sin(2 * np.pi * np.cumsum(24 + 5 * slow_noise(n, rng, 2)) / SR)
    src = src * flutter + 0.55 * bp(rng.standard_normal(n), 300, 3200)
    y = (
        1.0 * bp(src, 230, 460)
        + 0.85 * bp(src, 650, 1100)
        + 0.45 * bright * bp(src, 1700, 2700)
        + 0.8 * lp(src, 190)
    )
    e = env_pts(n, [(0, 0), (0.12, 1), (dur - 0.4, 0.85), (dur, 0)])
    y = np.tanh(2.4 * norm(y)) * e
    low = lp(saw(f * 0.5), 170, 4) * e
    return fade(norm(y + 0.9 * norm(low)))


def s_scream(rng, dur):
    """Grito humano (vogal 'a') ouvido através da comporta."""
    n = ns(dur)
    t = tt(n)
    f0 = 455 * np.interp(t / dur, [0, 0.18, 0.75, 1], [0.82, 1.14, 1.08, 0.76])
    f0 = f0 * (1 + 0.03 * np.sin(2 * np.pi * 6.2 * t) + 0.02 * slow_noise(n, rng, 9))
    src = saw(f0)
    y = bp(src, 650, 950) + 0.7 * bp(src, 1050, 1350) + 0.3 * bp(src, 2400, 3000)
    y += 0.25 * hp(rng.standard_normal(n), 1200)
    y *= env_pts(n, [(0, 0), (0.08, 1), (dur - 0.3, 0.8), (dur, 0)])
    return fade(norm(lp(np.tanh(2 * norm(y)), 900, 4)))


def s_breath(rng, dur, rate=0.32, depth=1.0):
    n = ns(dur)
    t = tt(n)
    w = rng.standard_normal(n)
    x = bp(w, 140, 900) + 0.35 * bp(w, 900, 2600)
    ph = (t * rate) % 1
    e = np.where(ph < 0.42, np.sin(np.pi * ph / 0.42) * 0.7, np.sin(np.pi * (ph - 0.42) / 0.58)) ** 2
    rumble = sine(np.full(n, 41.0)) * 0.35 * e
    return fade(norm(x * e * (1 + 0.3 * slow_noise(n, rng, 2)) * depth + rumble), 0.3, 0.3)


def s_squelch(rng):
    dur = rng.uniform(0.09, 0.28)
    n = ns(dur)
    t = tt(n)
    f = rng.uniform(900, 2000) * np.exp(-t / (dur * 0.5)) + rng.uniform(180, 350)
    return fade(norm(svf_bp(rng.standard_normal(n), f, rng.uniform(5, 9)) * np.exp(-t / (dur * 0.45))))


def s_bone_crack(rng):
    n = ns(0.5)
    t = tt(n)
    w = rng.standard_normal(n)
    click = hp(w, 2500) * np.exp(-t / 0.0025)
    pop = (np.sin(2 * np.pi * rng.uniform(1500, 2100) * t) + 0.7 * np.sin(2 * np.pi * rng.uniform(2500, 3200) * t)) * np.exp(-t / 0.018)
    knock = np.sin(2 * np.pi * rng.uniform(120, 170) * t) * np.exp(-t / 0.05)
    creak = svf_bp(w, 400 + 300 * t, 12) * np.exp(-t / 0.2) * 0.6
    return fade(norm(1.3 * click + 0.7 * pop + knock + norm(creak) * 0.4))


def s_glass(rng, dur=1.6, pings=70):
    n = ns(dur)
    t = tt(n)
    w = rng.standard_normal(n)
    y = hp(w, 2000) * np.exp(-t / 0.05) * 1.2
    for _ in range(pings):
        k = ns(rng.exponential(dur * 0.18))
        if k >= n:
            continue
        m = n - k
        tk = tt(m)
        y[k:] += rng.uniform(0.1, 0.5) * np.sin(2 * np.pi * rng.uniform(2500, 8500) * tk) * np.exp(-tk / rng.uniform(0.03, 0.18))
    return fade(norm(y))


def s_bubbles(rng, dur, rate, f_lo=180, f_hi=650):
    n = ns(dur)
    y = np.zeros(n)
    count = rng.poisson(rate * dur)
    for _ in range(count):
        k = rng.integers(0, n)
        bd = rng.uniform(0.02, 0.08)
        m = min(n - k, ns(bd))
        tk = tt(m)
        f = rng.uniform(f_lo, f_hi)
        y[k : k + m] += rng.uniform(0.2, 1) * np.sin(2 * np.pi * f * (1 + 1.6 * tk / bd) * tk) * np.exp(-tk / (bd * 0.4))
    return y


def s_sizzle(rng, n):
    w = rng.standard_normal(n)
    return hp(w, 2600) * (0.25 + np.clip(slow_noise(n, rng, 14), 0, None) ** 2)


def s_whoosh(rng, dur=0.7):
    n = ns(dur)
    t = tt(n)
    x = svf_bp(rng.standard_normal(n), 300 + 1800 * np.sin(np.pi * t / dur), 2.0)
    return fade(norm(x * np.sin(np.pi * t / dur) ** 2))


def s_radio(rng, dur):
    n = ns(dur)
    t = tt(n)
    w = rng.standard_normal(n)
    static = bp(w, 500, 3200) * 0.22
    crack = hp(w * (rng.random(n) > 0.997) * 8, 1500)
    syl = np.clip(slow_noise(n, rng, 5), 0, None)
    f0 = 135 * (1 + 0.15 * slow_noise(n, rng, 3))
    src = saw(f0)
    form = bp(src, 450, 900) * (1 + 0.8 * slow_noise(n, rng, 4)) + bp(src, 1100, 2400) * (1 + 0.8 * slow_noise(n, rng, 6))
    babble = np.tanh(3 * norm(form)) * syl * 0.5
    y = bp(static + crack + babble, 350, 3000)
    sq = ns(0.09)
    y[:sq] += hp(w[:sq], 1000) * 1.2
    y[-ns(0.14) :] += hp(w[: ns(0.14)], 1000) * 1.0
    return fade(norm(y))


def s_keys(rng, dur):
    n = ns(dur)
    y = np.zeros(n)
    k = 0
    while k < n:
        m = min(n - k, ns(0.03))
        tk = tt(m)
        y[k : k + m] += rng.uniform(0.4, 1) * bp(rng.standard_normal(m), 1200, 6000) * np.exp(-tk / 0.006)
        k += ns(rng.uniform(0.06, 0.19))
    return y


def s_scrub(rng, dur):
    n = ns(dur)
    t = tt(n)
    fc = 1700 + 1200 * np.sin(2 * np.pi * 7 * t) * np.sin(2 * np.pi * 0.6 * t)
    x = svf_bp(rng.standard_normal(n), fc, 3)
    whine = lp(saw(300 + 500 * t / dur), 1500) * 0.3
    return fade(norm(x + whine) * env_pts(n, [(0, 0), (0.1, 1), (dur - 0.1, 1), (dur, 0)]))


def s_glitch(rng, dur=0.3):
    n = ns(dur)
    y = np.zeros(n)
    k = 0
    while k < n:
        m = min(n - k, ns(rng.uniform(0.012, 0.045)))
        if rng.random() < 0.5:
            seg = square(np.full(m, rng.uniform(180, 2600)))
        else:
            seg = np.round(rng.standard_normal(m) * 3) / 3
        y[k : k + m] = seg * rng.uniform(0.3, 1)
        k += m
    return fade(norm(y), 0.002, 0.01)


def s_heartbeat(rng):
    n = ns(0.6)
    t = tt(n)
    lub = sine(45 + 30 * np.exp(-t / 0.03)) * np.exp(-t / 0.07)
    d = ns(0.27)
    dub = np.zeros(n)
    dub[d:] = sine(42 + 25 * np.exp(-t[: n - d] / 0.03)) * np.exp(-t[: n - d] / 0.06) * 0.7
    return fade(norm(lp(lub + dub, 160)))


def s_cluster(rng, dur=4.0, notes=(41.2, 82.4, 87.3, 123.5, 174.6, 233.1, 329.6, 349.2)):
    """Acorde dissonante (braam) para os golpes da trilha."""
    n = ns(dur)
    t = tt(n)
    y = np.zeros(n)
    for f in notes:
        for d in (-0.003, 0.0, 0.004):
            y += saw(np.full(n, f * (1 + d))) / (1 + f / 200)
    y = lp(y, 2600) * np.exp(-t / (dur * 0.35)) + lp(y, 380) * np.exp(-t / (dur * 0.6))
    return fade(np.tanh(1.5 * norm(y)), 0.004, 0.5)


def s_riser(rng, dur):
    n = ns(dur)
    t = tt(n)
    k = (t / dur) ** 2
    x = svf_bp(rng.standard_normal(n), 200 + 3800 * k, 2.5)
    tone = sine(90 + 700 * k) * 0.3
    return norm((norm(x) + tone) * k)


def s_reverse_swell(rng, dur):
    n = ns(dur)
    t = tt(n)
    x = bp(rng.standard_normal(n), 200, 5000) * np.exp(-t / (dur * 0.3))
    return norm(x[::-1])


def s_monitor_off(rng):
    n = ns(0.6)
    t = tt(n)
    w = rng.standard_normal(n)
    thunk = lp(w, 400) * np.exp(-t / 0.05) + np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.06)
    whine = sine(7000 * np.exp(-t / 0.08) + 250) * np.exp(-t / 0.15) * 0.15
    static = bp(w, 800, 6000) * (t < 0.12) * 0.4
    return fade(norm(norm(thunk) + whine + static))


def s_spark(rng, dur=0.5):
    n = ns(dur)
    t = tt(n)
    buzz = bp(saw(np.full(n, 120.0)), 200, 3000) * (rng.random(n) > 0.6) * np.exp(-t / 0.15)
    crackle = hp(rng.standard_normal(n) * (rng.random(n) > 0.985) * 6, 1500) * np.exp(-t / 0.2)
    pop = lp(rng.standard_normal(n), 2500) * np.exp(-t / 0.01) * 2
    return fade(norm(buzz + crackle + pop))


def s_wet(rng, dur=0.6, f_hi=700, f_lo=220):
    n = ns(dur)
    t = tt(n)
    w = rng.standard_normal(n)
    x = svf_bp(w, f_lo + (f_hi - f_lo) * np.exp(-t / (dur * 0.4)), 3.5)
    crk = hp(w * (rng.random(n) > 0.99) * 5, 2000) * 0.3
    return fade(norm((x + crk) * np.sin(np.pi * t / dur)), 0.01, 0.05)


def s_hydraulic(rng, dur):
    n = ns(dur)
    t = tt(n)
    k = t / dur
    motor = lp(saw(55 + 14 * k) + 0.5 * saw(110 + 28 * k), 900) * 0.6
    hiss = hp(rng.standard_normal(n), 3000) * 0.2 * (0.6 + 0.4 * slow_noise(n, rng, 3))
    rumble = lp(rng.standard_normal(n), 90, 4) * 1.2
    y = norm(motor) + hiss + norm(rumble)
    return fade(norm(y) * env_pts(n, [(0, 0), (0.25, 1), (dur, 1)]), 0.05, 0.03)


def s_slide(rng, dur=0.5):
    n = ns(dur)
    t = tt(n)
    fr = lp(rng.standard_normal(n), 1600) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * t))
    return fade(norm(fr * env_pts(n, [(0, 0), (0.05, 1), (dur * 0.8, 0.6), (dur, 0)])))


def s_groan(rng, dur=2.5):
    """Rangido grave de estrutura/tubulação (vibração metálica)."""
    n = ns(dur)
    t = tt(n)
    f0 = rng.uniform(38, 70) * (1 + 0.12 * slow_noise(n, rng, 0.8))
    rate = rng.uniform(14, 30)
    stick = np.clip(np.sin(2 * np.pi * rate * t + 2 * slow_noise(n, rng, 2)), 0, None) ** 6
    body = bp(saw(f0) * (0.4 + stick), 120, 900)
    res = svf_bp(rng.standard_normal(n), 300 + 120 * slow_noise(n, rng, 1), 12) * stick
    y = norm(body) + 0.5 * norm(res)
    return fade(norm(y) * np.sin(np.pi * t / dur) ** 1.5, 0.05, 0.1)


def s_static(rng, dur=0.6):
    """Interferência de rádio sem fala: chiado, estalos e corte do squelch."""
    n = ns(dur)
    t = tt(n)
    w = rng.standard_normal(n)
    hiss = bp(w, 700, 3800) * (0.6 + 0.4 * np.abs(slow_noise(n, rng, 11)))
    crack = hp(w * (rng.random(n) > 0.993) * 9, 1800)
    whine = 0.15 * sine(np.full(n, rng.uniform(1600, 2600))) * (rng.random() > 0.5)
    y = norm(hiss + crack + whine)
    y[: ns(0.03)] *= 2.2
    return fade(y, 0.004, 0.03)


def s_valve(rng, dur=0.9):
    """Válvula aliviando pressão (câmara de contenção)."""
    n = ns(dur)
    t = tt(n)
    hiss = hp(rng.standard_normal(n), 2200) * env_pts(n, [(0, 0), (0.04, 1), (dur * 0.5, 0.6), (dur, 0)])
    knock = lp(rng.standard_normal(n), 400) * np.exp(-t / 0.03)
    return fade(norm(norm(hiss) + 0.6 * norm(knock)))


def s_clicks(rng, count=3, spread=0.35):
    n = ns(spread + 0.1)
    y = np.zeros(n)
    for _ in range(count):
        k = ns(rng.uniform(0, spread))
        m = min(n - k, ns(0.02))
        tk = tt(m)
        y[k : k + m] += hp(rng.standard_normal(m), 2000) * np.exp(-tk / 0.003)
    return norm(y)


# ----------------------------------------------------------------------------- dados


def load_cues():
    c = json.loads(CUES.read_text(encoding="utf-8"))
    return c, c["events"], c["shots"]


def load_narration(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


ROOM_OF = {
    "open": "tank", "walk": "corridor", "cells": "corridor", "door682": "corridor", "reptile": "tank",
    "control": "chamber", "daruoxx": "chamber", "chamberWide": "chamber", "submerged": "tank",
    "analysis": "chamber", "drain": "chamber", "claw": "tank", "stir": "chamber", "headRise": "chamber",
    "regen": "chamber", "fire": "chamber", "hits": "chamber", "worse": "chamber", "plates": "chamber",
    "ricochet": "chamber", "shout": "chamber", "run": "corridor", "lookBack": "corridor",
    "advanceFront": "corridor", "advanceLow": "corridor", "protocol": "corridor", "doorsClose": "corridor",
    "passed": "corridor", "behindDoor": "corridor", "destroyed": "chamber", "neutralized": "chamber",
    "missing": "corridor", "review": "office", "cctv": "cctv", "grinZoom": "cctv", "eyeNow": "tank",
    "emptyRoom": "office", "finalEye": "tank",
}


def room_weights(shots, n):
    """Peso 0..1 de cada ambiente ao longo do tempo (crossfade de 80 ms nos cortes)."""
    t = tt(n)
    w = {k: np.zeros(n) for k in ("corridor", "chamber", "tank", "office", "cctv")}
    for sid, a, b in shots:
        w[ROOM_OF[sid]][(t >= a) & (t < b)] = 1.0
    k = ns(0.08)
    return {r: uniform_filter1d(v, k) for r, v in w.items()}


def room_at(shots, T):
    for sid, a, b in shots:
        if a <= T < b:
            r = ROOM_OF[sid]
            return "chamber" if r == "cctv" else r
    return "tank"


# ----------------------------------------------------------------------------- composição


def build(dur, E, shots):
    mx = Mixer(dur)
    n = mx.n
    t = tt(n)
    W = room_weights(shots, n)
    R = lambda T: room_at(shots, T)  # noqa: E731
    k = lambda T: np.interp(t, *zip(*T))  # noqa: E731  automação por pontos (tempo absoluto)

    # energia elétrica: cai no segundo impacto e volta em modo de emergência
    power = np.where(t < E["impact2"], 1.0, 0.3)
    power = uniform_filter1d(power, ns(0.03))

    # ------------------------------------------------ ambientes contínuos
    rng = rng_for("amb")
    vent = norm_rms(bp(colored(n, rng, 1.0), 70, 1800), -43) * (1 + 0.25 * slow_noise(n, rng, 0.15))
    rumble = norm_rms(lp(colored(n, rng, 2.0), 110, 4), -38)
    hum = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((60, 1), (120, 0.7), (180, 0.35), (240, 0.25), (360, 0.12)))
    buzz = bp(rng.standard_normal(n), 1000, 4500) * np.abs(np.sin(2 * np.pi * 60 * t)) ** 10
    lights = norm_rms(hum, -47) + norm_rms(buzz, -50)
    flick = np.zeros(n)
    for T in np.cumsum(rng.uniform(0.8, 3.5, 160)):
        if T < dur:
            i = ns(T)
            m = min(n - i, ns(0.04))
            flick[i : i + m] += hp(rng.standard_normal(m), 1500) * np.exp(-tt(m) / 0.008) * rng.uniform(0.2, 1)
    flick = norm_rms(flick, -52)

    corridor = vent + rumble * 0.8 + (lights + flick * 1.5) * power
    mx.add_full(widen(corridor * W["corridor"], rng, 0.7), "amb", room="corridor", send_db=-18)

    acid_b = norm_rms(s_bubbles(rng_for("acid-b"), dur, 9), -45)
    sizz = norm_rms(s_sizzle(rng_for("acid-s"), n), -50)
    chamber = rumble * 1.1 + vent * 0.7 + acid_b + sizz + lights * 0.6 * power
    mx.add_full(widen(chamber * W["chamber"], rng, 0.8), "amb", room="chamber", send_db=-16)

    under = norm_rms(lp(colored(n, rng, 1.5), 380, 4), -34) * (1 + 0.3 * slow_noise(n, rng, 0.3))
    plinks = norm_rms(lp(s_bubbles(rng_for("tank-b"), dur, 5, 250, 900), 1800), -46)
    tank = under + plinks + norm_rms(np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t), -50)
    mx.add_full(widen(tank * W["tank"], rng, 0.5), "amb", room="tank", send_db=-14)

    fans = norm_rms(bp(colored(n, rng, 0.6), 300, 2200), -48) * (1 + 0.1 * np.sin(2 * np.pi * 23 * t))
    office = fans + norm_rms(hum, -49) + rumble * 0.4
    mx.add_full(widen(office * W["office"], rng, 0.4), "amb", room="office", send_db=-20)

    hiss = norm_rms(hp(rng.standard_normal(n), 3500), -44)
    tape = hiss * (1 + 0.2 * slow_noise(n, rng, 4)) + norm_rms(hum, -46) + bp(chamber, 300, 3000) * 0.5
    mx.add_full(widen(tape * W["cctv"], rng, 0.3), "amb")

    # ecos distantes da instalação: batidas metálicas soltas com muita reverberação
    for i, T in enumerate(np.cumsum(rng_for("clank").uniform(2.2, 5.5, 70))):
        if T < E["blackAt"] - 1:
            r = R(T)
            mx.add(lp(s_metal(rng_for(f"clank{i}"), 1.2, 160, 10, 0.4), 1500), T, -33, "amb", pan=rng.uniform(-0.8, 0.8), room=r, send_db=2)

    # vibração metálica: a estrutura e a tubulação rangem o tempo todo
    for i, T in enumerate(np.cumsum(rng_for("groan").uniform(4.0, 8.5, 40))):
        if T < E["blackAt"] - 2:
            mx.add(s_groan(rng_for(f"groan{i}"), rng_for(f"gd{i}").uniform(1.8, 3.6)), T, -31, "amb",
                   pan=rng_for(f"gp{i}").uniform(-0.7, 0.7), room=R(T), send_db=-2)

    # interferência de rádio esporádica no canal da segurança (sem vozes)
    for i, T in enumerate(np.cumsum(rng_for("rint").uniform(5.0, 11.0, 30)) + 6.0):
        if T < 128.5 and not any(a - 1.0 < T < b + 1.0 for a, b in E["radio"]):
            mx.add(s_static(rng_for(f"st{i}"), rng_for(f"sd{i}").uniform(0.25, 0.8)), T, -35, "amb",
                   pan=rng_for(f"sp{i}").uniform(0.1, 0.6), room=R(T), send_db=-12)

    # câmara de contenção: bomba de circulação do ácido e válvulas de alívio
    pump = np.zeros(n)
    for T in np.arange(0.4, dur, 2.35):
        i0 = ns(T)
        m = min(n - i0, ns(1.4))
        tp = tt(m)
        pump[i0 : i0 + m] += lp(rng.standard_normal(m), 220, 4) * np.sin(np.pi * tp / 1.4) ** 2
    valves = np.zeros(n)
    for j, T in enumerate(np.cumsum(rng_for("valve").uniform(5.0, 9.0, 30))):
        x = s_valve(rng_for(f"v{j}"), 0.9)
        i0 = ns(T)
        m = min(n - i0, len(x))
        if m > 0:
            valves[i0 : i0 + m] += x[:m]
    machinery = norm_rms(pump, -41) + norm_rms(valves, -47)
    mx.add_full(widen(machinery * (W["chamber"] + 0.5 * W["tank"] + 0.6 * W["cctv"]), rng, 0.6), "amb", room="chamber", send_db=-10)

    # ------------------------------------------------ trilha: drones graves, pulsos e golpes
    inten = k([(0, 0.25), (E["eyeOpen"], 0.7), (5.4, 0.45), (20, 0.5), (27.8, 0.55), (E["alarm"], 0.85),
               (54, 0.95), (73, 1.0), (94, 1.0), (100.3, 0.6), (104, 0.45), (117, 0.6), (E["stinger"], 1.0),
               (128.8, 0.55), (E["finalHit"], 0.95), (E["blackAt"], 0.55), (dur, 0.0)])
    rngm = rng_for("drone")
    drone = (np.sin(2 * np.pi * 41.2 * t) + 0.6 * np.sin(2 * np.pi * 61.74 * t + 1) + 0.45 * np.sin(2 * np.pi * 41.45 * t)
             + 0.35 * lp(saw(np.full(n, 82.4 * 1.002)), 240))
    drone = norm_rms(drone * (1 + 0.15 * slow_noise(n, rngm, 0.2)), -36) * inten
    tension = (np.sin(2 * np.pi * 659.3 * t) + np.sin(2 * np.pi * 698.5 * t)) * (0.5 + 0.5 * slow_noise(n, rngm, 0.3).clip(-1, 1))
    tension_amt = k([(0, 0), (27, 0), (32, 0.6), (38, 0.8), (54, 0.4), (100, 0.2), (117, 0.6), (122.9, 1), (123.3, 0.3),
                     (128.8, 0.7), (139, 0.6), (dur, 0)])
    drone = drone + norm_rms(tension, -54) * tension_amt
    mx.add_full(widen(drone, rngm, 0.5), "music", room="chamber", send_db=-20)

    thump = s_heartbeat(rng_for("pulse"))
    for a, b, bpm in ((E["alarm"] + 0.5, 73.0, 92), (E["runStart"], E["doorShut"], 122)):
        T = a
        while T < b:
            mx.add(thump, T, -16 + 4 * ((T - a) / (b - a)), "music")
            T += 60 / bpm

    # golpes pontuais da trilha vão no grupo dos efeitos pontuais (MUSIC_AS_SFX_DB compensa o nível do grupo)
    braam = lambda T, g, key: mx.add(s_cluster(rng_for(key)), T, g + MUSIC_AS_SFX_DB, "sfx", room="chamber", send_db=-8)  # noqa: E731
    braam(E["killHit"], -14, "b1")
    braam(E["glassBreak"], -15, "b2")
    braam(E["doorShut"], -13, "b3")
    braam(E["stinger"], -12, "b4")
    braam(E["finalHit"], -9, "b5")
    mx.add(s_reverse_swell(rng_for("sw1"), 1.4), E["stinger"] - 1.4, -22 + MUSIC_AS_SFX_DB, "sfx")
    mx.add(s_reverse_swell(rng_for("sw2"), 1.2), E["killHit"] - 1.2, -26 + MUSIC_AS_SFX_DB, "sfx")

    # ------------------------------------------------ ato 1: o olho, o corredor, as celas
    mx.add(s_wet(rng_for("eye1"), 0.7), E["eyeOpen"], -18, room="tank", send_db=-4)
    mx.add(s_boom(rng_for("kill"), 3.5), E["killHit"], -8, room="tank", send_db=-6)
    walk_t = E["walkStart"] + 0.15
    i = 0
    while walk_t < E["walkStop"]:
        mx.add(s_step(rng_for(f"w{i}"), 0.35), walk_t, -25, pan=-0.1 if i % 2 else 0.1, room="corridor", send_db=-6)
        walk_t += 1 / 1.8
        i += 1
    for j, T in enumerate((9.3, 10.6, 11.5)):  # presenças nas celas
        mx.add(lp(s_breath(rng_for(f"cell{j}"), 1.6, 0.6), 1200), T, -30, pan=-0.6, room="corridor", send_db=-4)
    mx.add(lp(s_roar(rng_for("dg"), 2.6, 46, 1.3, 0.3), 420, 4), E["distantGrowl"], -16, room="corridor", send_db=0)
    mx.add(s_boom(rng_for("dgb"), 2.5, 50, 30), E["distantGrowl"] + 0.1, -22, room="corridor", send_db=-6)
    mx.add(norm(sum(np.sin(2 * np.pi * f * tt(ns(1.5))) for f in (4186, 4699, 5588)) * np.exp(-tt(ns(1.5)) / 0.4)),
           E["eyeGlint"], -34, room="tank", send_db=-2)
    mx.add(s_breath(rng_for("sleep"), 6.0, 0.22), 16.0, -30, room="tank", send_db=-8)

    # monitor de contenção: bipe constante até o alarme
    blip = fade(np.sin(2 * np.pi * 880 * tt(ns(0.09))) * np.exp(-tt(ns(0.09)) / 0.03))
    T = 22.4
    while T < E["alarm"] - 0.2:
        mx.add(blip, T, -36, pan=-0.3, room=R(T), send_db=-8)
        T += 1.3
    for j, T in enumerate(np.cumsum(rng_for("console").uniform(0.9, 2.6, 14)) + 22.6):
        if T < E["alarm"] - 0.3:
            chirp = fade(sine(np.full(ns(0.05), rng_for(f"cc{j}").uniform(1200, 2400))) * 0.6)
            mx.add(chirp, T, -40, pan=rng_for(f"cp{j}").uniform(-0.6, 0.6), room=R(T), send_db=-8)

    # ------------------------------------------------ ato 2: alarme, dreno, a criatura acorda
    rng2 = rng_for("alarm")
    a0, a1 = E["alarm"], E["impact2"]
    na = ns(a1 - a0)
    ta = tt(na)
    ph = (ta % 1.25) / 0.95
    f = np.where(ph < 1, 390 + 470 * np.clip(ph, 0, 1) ** 0.8, 390)
    gate = np.where(ph < 1, 1.0, 0.0)
    gate = uniform_filter1d(gate, ns(0.02))
    klax = bp(0.6 * saw(f) + 0.4 * square(f), 320, 3200) * gate
    klax = norm(np.tanh(1.8 * norm(klax)))
    # nível do alarme por ambiente (abafado no tanque e atrás da comporta)
    tsl = slice(ns(a0), ns(a0) + na)
    muffled = norm(lp(klax, 700, 4))
    al = klax * (W["chamber"][tsl] + 0.9 * W["corridor"][tsl]) + muffled * 0.5 * W["tank"][tsl]
    al = al * env_pts(na, [(0, 0), (0.05, 1), (na / SR - 0.03, 1), (na / SR, 0)])
    mx.add(widen(al, rng2, 0.4), a0, -25, room="chamber", send_db=-2)

    # dreno: redemoinho, bolhas, bomba
    d0, d1 = E["drainStart"], E["acidLowAt"] + 1.0
    nd = ns(d1 - d0)
    swirl = svf_bp(rng_for("dr").standard_normal(nd), 350 + 250 * np.sin(2 * np.pi * 0.7 * tt(nd)), 1.8)
    drain = norm(swirl) + 0.8 * norm(s_bubbles(rng_for("drb"), d1 - d0, 40, 120, 520)) + 0.5 * norm(lp(saw(np.full(nd, 50.0)), 200))
    drain *= env_pts(nd, [(0, 0), (0.6, 1), (d1 - d0 - 1.2, 1), (d1 - d0, 0)])
    mx.add(widen(norm(drain), rng2, 0.6), d0, -17, room="chamber", send_db=-6)
    for j, T in enumerate(E["clawScrapes"]):
        nn = ns(0.6)
        sc = bp(rng_for(f"cs{j}").standard_normal(nn), 900, 4500) * (1 + np.sin(2 * np.pi * 41 * tt(nn)))
        sc += 0.4 * sine(2300 + 200 * slow_noise(nn, rng_for(f"cs{j}"), 9))
        mx.add(fade(norm(sc * np.sin(np.pi * tt(nn) / 0.6))), T - 0.05, -17, room="tank", send_db=-4)
    mx.add(s_wet(rng_for("shift"), 1.4, 420, 120), E["bodyShift"] - 0.2, -14, room="chamber", send_db=-6)
    mx.add(s_creature_step(rng_for("shiftthud")), E["bodyShift"], -16, room="chamber", send_db=-6)
    mx.add(s_wet(rng_for("rise"), 1.2, 1400, 250), E["headRise"] - 0.1, -12, room="chamber", send_db=-4)
    mx.add(lp(s_glass(rng_for("drip"), 3.5, 40), 2500), E["headRise"] + 0.6, -26, room="chamber", send_db=-6)
    mx.add(s_breath(rng_for("b2"), 2.0, 0.6), E["headRise"] - 1.2, -18, room="chamber", send_db=-8)
    mx.add(s_roar(rng_for("roar1"), E["roar"][1] - E["roar"][0] + 0.4, 74, 1.0, 1.0), E["roar"][0], -6, room="chamber", send_db=-4)
    mx.add(s_boom(rng_for("roarb"), 2.0, 60, 30), E["roar"][0], -18, room="chamber")

    # regeneração: estalos úmidos, pele esticando
    rr = rng_for("regen")
    T = E["regenStart"] - 1.6
    while T < E["regenEnd"] + 0.3:
        mx.add(s_squelch(rr), T, rr.uniform(-24, -15), pan=rr.uniform(-0.5, 0.5), room="chamber", send_db=-10)
        T += rr.uniform(0.07, 0.22)
    nr = ns(E["regenEnd"] - E["regenStart"] + 1.5)
    stretch = lp(rr.standard_normal(nr), 600) * (1 + slow_noise(nr, rr, 3)).clip(0, None)
    mx.add(fade(norm(stretch), 0.5, 0.5), E["regenStart"] - 1.5, -22, room="chamber", send_db=-10)
    mx.add(s_whoosh(rng_for("lunge"), 0.6), E["lunge"] - 0.2, -14, room="chamber")
    mx.add(s_roar(rng_for("lunger"), 0.8, 92, 1.4, 1.2), E["lunge"], -10, room="chamber", send_db=-6)
    mx.add(s_glass(rng_for("glass"), 2.2, 120), E["glassBreak"], -7, room="chamber", send_db=-4)
    mx.add(s_boom(rng_for("glassb"), 2.0, 80, 35), E["glassBreak"], -12, room="chamber")
    # rombo: montante arrancado, consoles e cadeira arremessados e caindo, faíscas
    # (tempos de STAGE.chamber.breach: arremesso começa 0,05 s após o vidro e dura 0,45 s)
    gb, knock_s = E["glassBreak"], 0.45
    mx.add(s_metal(rng_for("mullion"), 2.0, 140, 14, 1.2), gb + 0.05, -10, pan=-0.15, room="chamber", send_db=-4)
    mx.add(s_metal(rng_for("mullionfall"), 1.4, 95, 10, 0.8), gb + 0.62, -15, pan=-0.35, room="chamber", send_db=-6)
    for j, (p, key) in enumerate(((-0.45, "c1"), (0.5, "c2"))):
        mx.add(s_metal(rng_for(f"smash{key}"), 1.6, 210, 12, 1.0), gb + 0.07 + 0.03 * j, -11, pan=p, room="chamber", send_db=-6)
        mx.add(s_creature_step(rng_for(f"land{key}")), gb + 0.05 + knock_s + 0.02 * j, -13, pan=p, room="chamber", send_db=-6)
        mx.add(lp(s_metal(rng_for(f"landm{key}"), 1.2, 120, 10, 0.8), 3000), gb + 0.05 + knock_s + 0.02 * j, -16, pan=p, room="chamber")
        for k2, dt in enumerate((0.5, 1.7, 3.1)):
            mx.add(s_spark(rng_for(f"ks{key}{k2}")), gb + dt, -21, pan=p, room="chamber", send_db=-8)
    mx.add(s_metal(rng_for("chairfall"), 0.8, 380, 8, 0.6), gb + 0.5, -20, pan=0.55, room="chamber")
    mx.add(lp(s_glass(rng_for("fallglass"), 2.5, 50), 6000), gb + 0.4, -19, room="chamber", send_db=-6)

    # ------------------------------------------------ ato 3: tiros, impactos, placas ósseas
    rg = rng_for("guns")
    for j, T in enumerate(E["gunfire"] + E["gunfire2"]):
        p = (-0.55, 0.05, 0.6)[j % 3]
        mx.add(s_gunshot(rng_for(f"g{j}")), T, -10 + rg.uniform(-1.5, 1), pan=p, room="chamber", send_db=-6)
        if rg.random() < 0.6:  # cápsulas no chão
            mx.add(lp(s_ricochet(rng_for(f"c{j}")), 9000), T + rg.uniform(0.25, 0.6), -36, pan=p, room="chamber")
    for j, T in enumerate(E["fleshHits"]):
        mx.add(s_flesh(rng_for(f"f{j}")), T, -13, pan=rg.uniform(-0.3, 0.3), room="chamber", send_db=-12)
    for j, T in enumerate(E["skullHits"]):
        mx.add(s_bone_crack(rng_for(f"sk{j}")), T, -15, room="chamber", send_db=-10)
    for j, T in enumerate(E["ricochets"]):
        mx.add(s_ricochet(rng_for(f"r{j}")), T, -12, pan=rg.uniform(-0.9, 0.9), room="chamber", send_db=-6)
        mx.add(lp(s_metal(rng_for(f"rm{j}"), 0.5, 900, 6, 0.3), 6000), T, -24, pan=rg.uniform(-0.5, 0.5))
    mx.add(s_roar(rng_for("growl"), E["creatureGrowl"][1] - E["creatureGrowl"][0], 48, 1.5, 0.4),
           E["creatureGrowl"][0], -11, room="chamber", send_db=-6)
    np_ = ns(E["platesEnd"] - E["platesStart"] + 0.6)
    grind = lp(rng_for("grind").standard_normal(np_), 500) * (1 + slow_noise(np_, rng_for("grind"), 5)).clip(0, None)
    grind += 0.6 * bp(saw(34 + 6 * slow_noise(np_, rng_for("gs"), 2)), 90, 600)
    mx.add(fade(norm(grind), 0.4, 0.3), E["platesStart"] - 0.2, -18, room="chamber", send_db=-8)
    for j, T in enumerate(E["boneCracks"]):
        mx.add(s_bone_crack(rng_for(f"bc{j}")), T, -11, pan=rg.uniform(-0.4, 0.4), room="chamber", send_db=-8)
    for j, (a, b) in enumerate(E["radio"]):
        mx.add(s_radio(rng_for(f"radio{j}"), b - a), a, -26, pan=0.35, room=R(a), send_db=-14)

    # ------------------------------------------------ ato 4: fuga pelo corredor
    i = 0
    T = E["runStart"]
    while T < E["runEnd"]:
        mx.add(s_step(rng_for(f"rn{i}"), 0.6), T, -20, pan=0.25, room="corridor", send_db=-6)
        mx.add(s_step(rng_for(f"rd{i}"), 0.6), T + 0.13, -22, pan=-0.25, room="corridor", send_db=-6)
        T += 1 / 2.9
        i += 1
    mx.add(fade(norm(bp(rng_for("pant").standard_normal(ns(6.5)), 500, 2000) * (np.sin(2 * np.pi * 2.9 * tt(ns(6.5))) > 0.3)), 0.3, 0.3),
           E["runStart"], -34, room="corridor")
    for j, T in enumerate(E["doorSmash"]):
        mx.add(s_metal(rng_for(f"ds{j}"), 2.6, 95, 18, 1.2), T, -9, pan=(-0.4, 0.4, 0)[j], room="corridor", send_db=-2)
        mx.add(s_boom(rng_for(f"dsb{j}"), 2.2, 65, 30), T, -14, room="corridor")
        mx.add(s_roar(rng_for(f"dsr{j}"), 0.9, 62, 1.2, 0.6), T + 0.15, -19, room="corridor", send_db=-4)
    for j, T in enumerate(E["doorSmash"]):  # destroços e vidro caindo depois de cada porta arrebentada
        mx.add(lp(s_glass(rng_for(f"dsg{j}"), 1.4, 25), 5000), T + 0.35, -22, pan=(-0.4, 0.4, 0)[j], room="corridor", send_db=-6)
        mx.add(lp(s_metal(rng_for(f"dsf{j}"), 0.7, 420, 6, 0.6), 4000), T + 0.8, -24, pan=(-0.3, 0.3, 0.1)[j], room="corridor")
    mx.add(s_whoosh(rng_for("lb"), 0.45), E["lookBack"], -20, room="corridor")
    mx.add(s_roar(rng_for("lookg"), 1.4, 52, 1.6, 0.5), E["lookGrowl"], -12, room="corridor", send_db=-4)
    for j, T in enumerate(E["creatureSteps"]):
        mx.add(s_creature_step(rng_for(f"cst{j}")), T, -9, pan=(-0.15, 0.15)[j % 2], room="corridor", send_db=-4)
    mx.add(s_breath(rng_for("adv"), 7.0, 0.36), 80.2, -17, room="corridor", send_db=-6)
    for j, T in enumerate(E["lightBursts"]):
        mx.add(s_spark(rng_for(f"lsp{j}")), T, -14, pan=(0.5, -0.2, 0.3)[j], room="corridor", send_db=-6)
        mx.add(s_glass(rng_for(f"lgl{j}"), 1.0, 25), T, -19, room="corridor", send_db=-6)
    mx.add(s_glass(rng_for("cover"), 0.9, 30), E["glassCover"], -16, pan=0.4, room="corridor", send_db=-6)
    mx.add(s_metal(rng_for("button"), 0.6, 300, 6, 0.6), E["button"], -16, pan=0.4, room="corridor", send_db=-6)
    nb = ns(E["doorShut"] + 0.1 - E["protocolTone"])
    tb = tt(nb)
    beep = ((sine(np.full(nb, 1050.0)) + 0.3 * sine(np.full(nb, 3150.0))) * uniform_filter1d(((tb % 0.75) < 0.12).astype(float), ns(0.005)))
    mx.add(widen(beep, rng_for("beep"), 0.3), E["protocolTone"], -28, room="corridor", send_db=-4)
    mx.add(s_hydraulic(rng_for("hyd"), E["doorShut"] - E["doorStart"]), E["doorStart"], -12, room="corridor", send_db=-8)
    for j in range(5):
        mx.add(s_metal(rng_for(f"hc{j}"), 0.8, 210, 8, 0.5), E["doorStart"] + 0.4 + j * 0.68, -24, room="corridor")
    mx.add(s_slide(rng_for("slide"), 0.55), E["slide"], -15, pan=-0.2, room="corridor", send_db=-6)
    mx.add(s_metal(rng_for("shut"), 3.5, 70, 22, 1.5), E["doorShut"], -5, room="corridor", send_db=-2)
    mx.add(s_boom(rng_for("shutb"), 3.5, 70, 26), E["doorShut"], -4, room="corridor")

    # atrás da comporta: tudo abafado pelo aço
    mx.add(lp(s_roar(rng_for("mroar"), E["muffledRoar"][1] - E["muffledRoar"][0], 58, 1.3, 0.6), 520, 4),
           E["muffledRoar"][0], -12, room="corridor", send_db=-2)
    mx.add(s_scream(rng_for("scream"), E["screech"][1] - E["screech"][0]), E["screech"][0], -17, room="corridor", send_db=-4)
    for key, T, g in (("i1", E["impact1"], -7), ("i2", E["impact2"], -2)):
        mx.add(lp(s_metal(rng_for(key), 3.2, 60, 20, 1.4), 2500, 4), T, g - 2, room="corridor", send_db=-2)
        mx.add(s_boom(rng_for(key + "b"), 3.8, 75, 24), T, g, room="corridor")
    mx.add(s_spark(rng_for("out"), 0.6), E["impact2"] + 0.03, -14, room="corridor")
    for j, T in enumerate((E["impact1"], E["impact2"])):  # poeira, parafusos e luminária caindo
        mx.add(lp(s_glass(rng_for(f"if{j}"), 1.6, 30), 4500), T + 0.4, -23, pan=(0.3, -0.3)[j], room="corridor", send_db=-4)
        mx.add(lp(s_metal(rng_for(f"ifm{j}"), 0.8, 520, 6, 0.5), 4000), T + 0.9, -25, pan=(-0.2, 0.25)[j], room="corridor")
    nt = ns(3.0)
    tinn = np.sin(2 * np.pi * 3520 * tt(nt)) * np.exp(-tt(nt) / 1.2) * env_pts(nt, [(0, 0), (0.3, 1), (3.0, 0.2)])
    mx.add(fade(tinn), E["impact2"] + 0.25, -42)

    # ------------------------------------------------ ato 5: depois
    mx.add(s_clicks(rng_for("fl"), 3, 0.4), E["flashlights"], -22, room="chamber", send_db=-8)
    for g in range(3):
        T = 100.35 + g * 0.21
        i = 0
        while T < 104.2:
            mx.add(s_step(rng_for(f"tm{g}{i}"), 0.5, 0.8), T, -25, pan=(-0.5, 0, 0.5)[g], room="chamber", send_db=-6)
            T += 1 / 1.6
            i += 1
    rf0, rf1 = E["refill"]
    nf = ns(rf1 - rf0 + 4.0)
    pour = norm(lp(rng_for("pour").standard_normal(nf), 1500)) + 0.7 * norm(s_bubbles(rng_for("pb"), nf / SR, 50, 150, 700))
    pour += 0.5 * norm(s_sizzle(rng_for("ps"), nf))
    pour *= env_pts(nf, [(0, 0), (0.4, 1), (rf1 - rf0, 1), (nf / SR, 0)])
    mx.add(widen(norm(pour), rng_for("pour"), 0.6), rf0, -20, room="chamber", send_db=-8)
    mx.add(s_metal(rng_for("pump"), 0.9, 140, 8, 0.6), rf0 - 0.05, -20, room="chamber", send_db=-6)
    mx.add(s_breath(rng_for("sleepy"), 4.0, 0.25), 104.4, -24, room="chamber", send_db=-6)
    # corredor vazio: lâmpada quebrada chiando e gotejamento
    for j in range(5):
        mx.add(s_spark(rng_for(f"msp{j}"), 0.3), 108.7 + j * 0.53, -27, pan=0.5, room="corridor", send_db=-4)
    mx.add(lp(s_glass(rng_for("mdrip"), 2.4, 10), 2000), 108.8, -30, room="corridor", send_db=-4)
    mx.add(s_keys(rng_for("keys"), E["keyboard"][1] - E["keyboard"][0]), E["keyboard"][0], -27, pan=0.1, room="office", send_db=-10)
    mx.add(s_scrub(rng_for("scrub"), E["scrub"][1] - E["scrub"][0]), E["scrub"][0], -25, room="office", send_db=-10)
    mx.add(s_clicks(rng_for("click2"), 2, 0.2), 115.6, -26, room="office")

    # gravação: a criatura olha e sorri
    mx.add(s_breath(rng_for("rec"), 6.0, 0.3), 117.2, -26, room="chamber", send_db=-8)
    mx.add(bp(s_roar(rng_for("turn"), 1.1, 50, 1.4, 0.4), 300, 3000), E["headTurn"], -20)
    mx.add(s_wet(rng_for("grin"), 0.5, 900, 300), E["grin"], -22)
    for j, T in enumerate(E["glitches"]):
        mx.add(s_glitch(rng_for(f"gl{j}"), 0.28), T, -15, pan=(-0.3, 0.3)[j % 2])
    hb0, hb1 = E["heartbeat"]
    T = hb0
    while T < hb1:
        mx.add(s_heartbeat(rng_for(f"hb{T:.2f}")), T, -12 + MUSIC_AS_SFX_DB, "sfx")
        T += 60 / (62 + 18 * (T - hb0) / (hb1 - hb0))
    mx.add(s_wet(rng_for("eye2"), 0.8), E["eyeOpenNow"], -15, room="tank", send_db=-4)
    mx.add(s_boom(rng_for("eye2b"), 2.5, 55, 28), E["eyeOpenNow"], -16, room="tank")
    for j, T in enumerate(E["monitorsDie"]):
        mx.add(s_monitor_off(rng_for(f"mo{j}")), T - 0.18, -19, pan=(-0.4, 0.4, -0.2, 0.2, 0)[j], room="office", send_db=-10)
    mx.add(s_breath(rng_for("end"), 4.0, 0.3), 134.6, -24, room="tank", send_db=-8)
    mx.add(s_riser(rng_for("riser"), E["finalHit"] - E["finalLook"] + 0.9), E["finalLook"] - 0.9, -16)
    mx.add(s_roar(rng_for("final"), 0.9, 64, 1.5, 0.8), E["finalHit"] - 0.06, -14, room="tank", send_db=-6)
    mx.add(s_boom(rng_for("fh"), 3.0, 80, 24), E["finalHit"], -3, room="chamber")
    mx.add(s_metal(rng_for("fhm"), 2.4, 55, 16, 1.0), E["finalHit"], -12, room="chamber", send_db=0)

    # camas mais presentes nos trechos calmos, onde não há ação para preencher o som
    calm_db = k([(0, 3), (E["alarm"] - 1, 3), (E["alarm"] + 1, 0), (100.3, 0), (103, 3),
                 (E["headTurn"] - 1, 3), (E["headTurn"] + 1, 1), (E["monitorsDie"][0], 3), (dur, 3)])
    mx.bus["amb"] *= db(calm_db)[None, :]
    return mx


# ----------------------------------------------------------------------------- mixagem final


def frame_energy(x, bands, hop, win):
    """Energia por janela (hop) em cada banda (Hz)."""
    pad = np.concatenate([np.zeros(win // 2), x, np.zeros(win)])
    nfr = len(x) // hop + 1
    idx = np.arange(win)[None, :] + hop * np.arange(nfr)[:, None]
    frames = pad[idx] * np.hanning(win)[None, :]
    spec = np.abs(np.fft.rfft(frames, axis=1)) ** 2
    f = np.fft.rfftfreq(win, 1 / SR)
    return [spec[:, (f >= lo) & (f < hi)].sum(axis=1) + 1e-12 for lo, hi in bands]


def finalize(mx, narr, E, report):
    n = mx.n
    narr = np.concatenate([narr, np.zeros(max(0, n - len(narr)))])[:n]

    # reverberação por ambiente
    wet = np.zeros((2, n))
    for room, cfg in IRS.items():
        ir = impulse_response(seed=f"ir-{room}", **cfg)
        for ch in range(2):
            wet[ch] += fftconvolve(mx.send[room][ch], ir[ch])[:n]
    # corte seco para o preto: o ambiente some, só o golpe final e sua cauda seguem
    cut = ns(E["blackAt"])
    tail = np.ones(n)
    tail[cut:] = np.exp(-tt(n - cut) / 0.12)
    beds = mx.bus["amb"] * tail * db(BUS_DB["amb"]) + mx.bus["music"] * db(BUS_DB["music"])
    # a reverberação acompanha os efeitos pontuais (caudas de rugidos e impactos)
    spots = mx.bus["sfx"] * db(BUS_DB["sfx"]) + wet * db(BUS_DB["reverb"])

    # --- automação de volume guiada pela voz (por banda e por grupo)
    hop, win = ns(0.01), 1024
    bands = [(20, 250), (250, 4500), (4500, 16000)]
    ev = frame_energy(narr, bands, hop, win)
    nfr = len(ev[0])
    centers = np.arange(nfr) * hop
    rms = np.sqrt(uniform_filter1d(narr**2, hop)[np.minimum(centers, n - 1)] + 1e-12)
    voiced = 20 * np.log10(rms) > VOICE_ON_DB
    voice = maximum_filter1d(voiced.astype(float), 13)  # junta sílabas próximas (±65 ms)
    # referência da voz = nível das sílabas vizinhas (±45 ms), não o vale entre elas
    ref = [maximum_filter1d(e, 9) for e in ev]

    def split3(x):
        lo_s = sosfiltfilt(_sos("lowpass", 250, 4), x, axis=1)
        hi_s = sosfiltfilt(_sos("highpass", 4500, 4), x, axis=1)
        return (lo_s, x - lo_s - hi_s, hi_s)

    def band_energy(x, band):
        return np.maximum(frame_energy(x[0], [band], hop, win)[0], frame_energy(x[1], [band], hop, win)[0])[:nfr]

    def ar_smooth(gd):
        """Curva de ganho (dB por janela de 10 ms): antecipa o ataque, desce em ATTACK_S, volta em RELEASE_S."""
        gd = minimum_filter1d(gd, 2 * ns(LOOKAHEAD_S) // hop + 1, origin=-(ns(LOOKAHEAD_S) // hop))
        a_att = np.exp(-hop / (ATTACK_S * SR))
        a_rel = np.exp(-hop / (RELEASE_S * SR))
        out = np.empty_like(gd)
        cur = 0.0
        for i, g in enumerate(gd):
            a = a_att if g < cur else a_rel
            cur = g + (cur - g) * a
            out[i] = cur
        return out

    def to_samples(gd):
        return 10 ** (np.interp(np.arange(n), centers, gd) / 20)

    lo_b, mid_b, hi_b = split3(beds)
    groups = {"beds": (lo_b, mid_b * db(BED_SPEECH_CARVE_DB), hi_b), "spots": split3(spots)}
    venv = ar_smooth(-voice) * -1.0  # 0..1, com ataque/liberação suaves
    out = np.zeros_like(beds)
    stats = {}
    for b in range(3):
        # 1) recuo fixo e suave de cada grupo sob a voz
        base = {g: BASE_DUCK_DB[g][b] * venv for g in groups}
        es = sum(band_energy(groups[g][b], bands[b]) * 10 ** (base[g] / 10) for g in groups)
        # 2) correção extra só se a fala perderia inteligibilidade, com teto de profundidade
        need = np.minimum(1.0, ref[b] / (es * 10 ** (BAND_SNR_DB[b] / 10) + 1e-18))
        extra = ar_smooth(10 * np.log10(np.where(voice > 0, need, 1.0)))
        stats[f"extra_band{b}_db_median"] = round(float(np.median(extra[voice > 0])), 2)
        stats[f"extra_band{b}_db_p10"] = round(float(np.percentile(extra[voice > 0], 10)), 2)
        stats[f"extra_band{b}_db_p90"] = round(float(np.percentile(extra[voice > 0], 90)), 2)
        for g in groups:
            gd = np.maximum(base[g] + extra, MAX_DUCK_DB[g][b])
            out += groups[g][b] * to_samples(gd)
            stats[f"duck_{g}_band{b}_db_median"] = round(float(np.median(gd[voice > 0])), 2)
            stats[f"duck_{g}_band{b}_db_p10"] = round(float(np.percentile(gd[voice > 0], 10)), 2)

    # --- teto relativo à voz: enquanto o narrador fala, o volume percebido (K, janelas
    # de 400 ms) dos efeitos fica pelo menos VOICE_LEAD_LU abaixo do nível da fala
    # ao redor (máximo em ±300 ms, para não medir contra o vale entre palavras)
    def k_energy(x):
        y = lfilter(*K_SHELF, x, axis=-1)
        y = lfilter(*K_HIGHPASS, y, axis=-1)
        return y**2

    kn = 2.0 * k_energy(narr)  # no filme a narração toca igual em L e R
    win_m = ns(0.4)
    ci = np.minimum(centers, n - 1)
    ln = 10 * np.log10(uniform_filter1d(kn, win_m)[ci] + 1e-12)
    ls = 10 * np.log10(uniform_filter1d(k_energy(out).sum(axis=0), win_m)[ci] + 1e-12)
    ln = maximum_filter1d(ln, 61)
    speaking = (voice > 0) & (ln > ln.max() - 30)
    over = np.where(speaking, np.maximum(0.0, ls - (ln - VOICE_LEAD_LU)), 0.0)
    g_lead = ar_smooth(-over)
    out *= to_samples(g_lead)[None, :]
    stats["voice_lead_gain_db_p1"] = round(float(np.percentile(g_lead[speaking], 1)), 2)
    stats["voice_lead_active_share"] = round(float((g_lead[speaking] < -0.5).mean()), 3)

    # --- limitador da trilha contra a soma com a narração
    over = (np.abs(out) + np.abs(narr)[None, :]).max(axis=0)
    req = np.where(over > CEILING, (CEILING - np.abs(narr)) / (np.abs(out).max(axis=0) + 1e-12), 1.0)
    req = np.clip(req, 0.0, 1.0)
    req = minimum_filter1d(req, ns(0.006))
    req = uniform_filter1d(req, ns(0.003))
    req = minimum_filter1d(req, ns(0.004))
    out *= req[None, :]

    # métricas de verificação
    mix = out + narr[None, :]
    fin = band_energy(out, bands[1])
    snr_ref = 10 * np.log10(ref[1] / fin)[voiced]
    snr_inst = 10 * np.log10(ev[1] / fin)[voiced]
    low = np.nonzero(voiced)[0][10 * np.log10(ref[1] / fin)[voiced] < 3.0] * hop / SR
    report["speech_snr_below3db_by_5s"] = {f"{int(a)}": int(c) for a, c in zip(*np.unique((low // 5) * 5, return_counts=True))}
    st_rms = np.sqrt(uniform_filter1d((out**2).mean(axis=0), ns(1.0)))[: ns(E["blackAt"])]
    # efeitos sob a voz x nas pausas (RMS de 400 ms, só até o corte para o preto)
    w4 = 10 * np.log10(uniform_filter1d((out**2).mean(axis=0), ns(0.4))[centers[centers < ns(E["blackAt"])]] + 1e-12)
    v4 = voice[: len(w4)] > 0
    report["stem_rms400_under_voice_db_median"] = round(float(np.median(w4[v4])), 2)
    report["stem_rms400_under_voice_db_p5"] = round(float(np.percentile(w4[v4], 5)), 2)
    report["stem_rms400_pauses_db_median"] = round(float(np.median(w4[~v4])), 2)
    quiet_at = float(np.argmin(st_rms) / SR)
    report.update(
        stats,
        peak_mix=round(float(np.abs(mix).max()), 4),
        peak_stem=round(float(np.abs(out).max()), 4),
        voiced_frames=int(voiced.sum()),
        speech_snr_db_p1=round(float(np.percentile(snr_ref, 1)), 2),
        speech_snr_db_p5=round(float(np.percentile(snr_ref, 5)), 2),
        speech_snr_db_median=round(float(np.median(snr_ref)), 2),
        speech_snr_inst_db_p5=round(float(np.percentile(snr_inst, 5)), 2),
        stem_min_rms_db_1s=round(float(20 * np.log10(st_rms.min() + 1e-12)), 2),
        stem_min_rms_at_s=round(quiet_at, 2),
        limiter_min_gain=round(float(req.min()), 3),
    )
    return out, mix


def write_mp3(x, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(x.T, -1, 1).astype(np.float32).tobytes()
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0",
         "-c:a", "libmp3lame", "-b:a", "320k", str(path)],
        input=pcm,
        check=True,
    )


def write_wav(x, path: Path):
    pcm = np.clip(x.T, -1, 1).astype(np.float32).tobytes()
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0", "-c:a", "pcm_s16le", str(path)],
        input=pcm,
        check=True,
    )


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--report", type=Path, help="grava métricas de verificação (JSON)")
    ap.add_argument("--preview", type=Path, help="grava uma prévia narração + efeitos (WAV)")
    args = ap.parse_args()

    cues, E, shots = load_cues()
    dur = float(cues["durationSeconds"])
    narr = load_narration(ROOT / "public" / cues["narration"]["src"])
    print(f"narração: {len(narr) / SR:.2f}s; sintetizando {dur:.0f}s de efeitos…", file=sys.stderr)
    mx = build(dur, E, shots)
    report: dict = {}
    stem, mix = finalize(mx, narr, E, report)
    out = ROOT / "public" / cues["sfxStem"]
    write_mp3(stem, out)
    print(f"trilha: {out.relative_to(ROOT)}", file=sys.stderr)
    if args.preview:
        write_wav(mix, args.preview)
    if args.report:
        args.report.write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

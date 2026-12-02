#!/usr/bin/env python3
"""
Sound design de terror do "LPV — SCP-096" (pós-produção de áudio).

Gera uma camada de efeitos e ambientação 100% sintetizada (determinística),
sincronizada às mesmas batidas da animação (src/compositions/Scp096/beats.ts),
e mixa por baixo da narração ORIGINAL — que entra em ganho unitário, sem cortes,
sem processamento e sem mudança de tempo. A animação não é renderizada de novo:
o vídeo existente é copiado (stream copy) e só a faixa de áudio é substituída.

Uso:
  python3 scripts/sound/scp096_sound_design.py --video out/scp-096/<video>.mp4 [--video outro.mp4]

Saída (out/scp-096/sound/<data>/):
  narracao_original.mp3   cópia byte a byte da narração
  sfx_mix.wav             todos os efeitos já mixados e automatizados (24 bit)
  stems/*.wav             ambiente, criatura_voz, criatura, foley, alarme, textura (somam sfx_mix)
  mix_final.wav           narração + sfx_mix (24 bit, sem perdas)
  cues.csv                lista de eventos sonoros com tempos
  <video>_sfx.mp4         vídeo original + mix final (AAC 320 kbps)

Requisitos: numpy, scipy (pip install numpy scipy) e ffmpeg no PATH
(ou o ffmpeg embutido do Remotion: node_modules/@remotion/compositor-*/ffmpeg).
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import os
import re
import shutil
import subprocess
import sys

import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

SR = 44100
FPS = 30
VIDEO_FRAMES = 4991
DUR = VIDEO_FRAMES / FPS
N = int(round(DUR * SR))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NARRATION = os.path.join(ROOT, "public", "productions", "scp-096", "narracao.mp3")
BEATS_TS = os.path.join(ROOT, "src", "compositions", "Scp096", "beats.ts")

RNG = np.random.default_rng(96)


# ───────────────────────────── utilidades ─────────────────────────────


def load_beats() -> dict[str, float]:
    """Lê as batidas da narração direto do código da animação (mesma fonte)."""
    txt = open(BEATS_TS, encoding="utf-8").read()
    body = txt[txt.index("export const B"):]
    return {k: float(v) for k, v in re.findall(r"^\s+(\w+): ([\d.]+),", body, re.M)}


B = load_beats()


def ffmpeg_bin() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    base = os.path.join(ROOT, "node_modules", "@remotion")
    for d in os.listdir(base) if os.path.isdir(base) else []:
        cand = os.path.join(base, d, "ffmpeg")
        if d.startswith("compositor-") and os.path.exists(cand):
            return cand
    sys.exit("ffmpeg não encontrado")


FFMPEG = ffmpeg_bin()


def db(x: float) -> float:
    return 10 ** (x / 20)


def secs(n: float) -> int:
    return int(round(n * SR))


def tvec(dur: float) -> np.ndarray:
    return np.arange(secs(dur)) / SR


def norm(x: np.ndarray) -> np.ndarray:
    p = np.max(np.abs(x)) if x.size else 0
    return x / p if p > 1e-9 else x


def sos_filter(x, kind, f, order=2, q=None):
    if kind == "bp":
        lo, hi = f
        sos = signal.butter(order, [lo, min(hi, SR / 2 - 100)], btype="band", fs=SR, output="sos")
    elif kind == "lp":
        sos = signal.butter(order, min(f, SR / 2 - 100), btype="low", fs=SR, output="sos")
    else:
        sos = signal.butter(order, f, btype="high", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=-1)


def lp(x, f, order=2):
    return sos_filter(x, "lp", f, order)


def hp(x, f, order=2):
    return sos_filter(x, "hp", f, order)


def bp(x, lo, hi, order=2):
    return sos_filter(x, "bp", (lo, hi), order)


def reson(x, f, q):
    """Ressonador (pico) — formantes e modos metálicos."""
    b, a = signal.iirpeak(min(f, SR / 2 - 200), q, fs=SR)
    return signal.lfilter(b, a, x)


def white(n):
    return RNG.standard_normal(n)


def pink(n):
    w = np.fft.rfft(RNG.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = 1
    return norm(np.fft.irfft(w / np.sqrt(f), n))


def brown(n):
    x = np.cumsum(RNG.standard_normal(n))
    return norm(hp(x, 15))


def smooth_noise(n, rate):
    """Ruído suave (controle) com variações a ~`rate` Hz, em [-1, 1]."""
    k = max(2, int(n * rate / SR) + 2)
    pts = RNG.uniform(-1, 1, k)
    xs = np.linspace(0, n - 1, k)
    return np.interp(np.arange(n), xs, pts)


def env_ad(n, attack, decay_tau, hold=0.0):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    d = np.where(t < attack + hold, 1.0, np.exp(-(t - attack - hold) / decay_tau))
    return a * d


def fade(x, fin=0.01, fout=0.05):
    n = x.shape[-1]
    e = np.ones(n)
    a, b = min(n, secs(fin)), min(n, secs(fout))
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[-b:] *= np.linspace(1, 0, b)
    return x * e


def soft_clip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def pan_st(x, pan=0.0):
    """Mono → estéreo com pan de potência constante (pan pode variar no tempo)."""
    p = np.clip(np.asarray(pan, dtype=float), -1, 1)
    ang = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(ang), x * np.sin(ang)])


def decorr(x, amount=0.6):
    """Mono → estéreo largo (cópias levemente decorrelacionadas)."""
    l = x
    r = np.concatenate([np.zeros(secs(0.011)), x[: x.size - secs(0.011)]])
    r = (1 - amount) * x + amount * lp(r, 9000)
    return np.stack([l, r]) * 0.75


# ───────────────────────────── reverberação ─────────────────────────────


def make_ir(rt60, length, bright=6000, pre=0.012, early=(), metal=0.0, seed=0):
    """IR estéreo sintética: ruído com decaimento exponencial dependente da frequência."""
    r = np.random.default_rng(1000 + seed)
    n = secs(length)
    t = np.arange(n) / SR
    out = []
    for ch in range(2):
        nz = r.standard_normal(n)
        lo = lp(nz, 500) * np.exp(-6.9 * t / (rt60 * 1.15))
        mid = bp(nz, 500, 3000) * np.exp(-6.9 * t / rt60)
        hi = hp(nz, 3000) * np.exp(-6.9 * t / (rt60 * 0.55))
        ir = lo + mid + 0.6 * hi
        ir = lp(ir, bright)
        if metal > 0:  # ressonâncias metálicas (cela de aço, corredores)
            for f in (420, 690, 1130, 1870):
                ir += metal * reson(nz * np.exp(-6.9 * t / (rt60 * 0.8)), f * (1 + 0.01 * ch), 40) * 0.6
        ir *= np.clip(t / 0.004, 0, 1)
        ir = np.concatenate([np.zeros(secs(pre)), ir])[:n]
        for d, g in early:
            k = secs(d + ch * 0.0013)
            if k < n:
                ir[k] += g * (1 if ch == 0 else -0.8)
        out.append(ir / np.sqrt(np.sum(ir**2)))
    return np.stack(out)


IRS = {
    "corridor": make_ir(2.4, 3.2, 7000, 0.014, ((0.009, 0.5), (0.019, 0.35), (0.028, 0.25), (0.047, 0.2)), 0.25, 1),
    "cell": make_ir(3.2, 4.0, 5000, 0.01, ((0.0146, 0.5), (0.029, 0.35), (0.044, 0.22)), 0.6, 2),
    "room": make_ir(0.55, 1.0, 6000, 0.004, ((0.006, 0.4), (0.011, 0.3)), 0.05, 3),
    "hall": make_ir(4.5, 5.5, 3500, 0.03, ((0.04, 0.3), (0.07, 0.2)), 0.15, 4),
}


# ───────────────────────────── barramentos ─────────────────────────────

STEMS = ("ambiente", "criatura_voz", "criatura", "foley", "alarme", "textura")
dry = {s: np.zeros((2, N)) for s in STEMS}
sends: dict[tuple[str, str], np.ndarray] = {}
CUES: list[tuple[float, str, str]] = []


def place(stem: str, x: np.ndarray, at: float, gain_db: float = 0.0, pan=0.0, verb: str | None = None, wet_db: float = -8.0, dry_db: float = 0.0, label: str = ""):
    """Coloca um som (mono ou estéreo) no tempo `at` (s) de um stem, com envio de reverb."""
    if x.ndim == 1:
        x = pan_st(x, pan)
    i0 = secs(at)
    if i0 >= N:
        return
    if i0 < 0:
        x = x[:, -i0:]
        i0 = 0
    n = min(x.shape[1], N - i0)
    g = db(gain_db)
    dry[stem][:, i0 : i0 + n] += x[:, :n] * g * db(dry_db)
    if verb:
        key = (stem, verb)
        if key not in sends:
            sends[key] = np.zeros((2, N))
        sends[key][:, i0 : i0 + n] += x[:, :n] * g * db(wet_db)
    if label:
        CUES.append((round(at, 3), stem, label))


def automation(keys: list[tuple[float, float]]) -> np.ndarray:
    """Curva de ganho (dB por tempo) interpolada linearmente em dB → amplitude."""
    ts = np.array([k[0] for k in keys])
    vs = np.array([k[1] for k in keys])
    t = np.arange(N) / SR
    return 10 ** (np.interp(t, ts, vs) / 20)


# ───────────────────────────── geradores ─────────────────────────────


def harmonic_source(f0: np.ndarray, tilt=1.1, max_h=60):
    """Fonte glotal/serra limitada em banda com f0 variável."""
    phase = 2 * np.pi * np.cumsum(f0) / SR
    out = np.zeros_like(f0)
    for h in range(1, max_h + 1):
        mask = (h * f0) < (SR / 2 - 500)
        if not mask.any():
            break
        out += np.sin(h * phase) * mask / h**tilt
    return out, phase


FORMANTS = {
    "a": [(800, 80, 1.0), (1150, 90, 0.6), (2900, 120, 0.25), (3900, 130, 0.12)],
    "ae": [(700, 90, 1.0), (1750, 100, 0.55), (2600, 120, 0.3), (3700, 140, 0.15)],
    "o": [(450, 70, 1.0), (800, 80, 0.5), (2830, 100, 0.12)],
    "u": [(350, 60, 1.0), (650, 70, 0.35), (2700, 100, 0.08)],
    "i": [(300, 60, 0.9), (2300, 100, 0.5), (3000, 120, 0.35)],
    "h": [(900, 300, 0.6), (1700, 400, 0.6), (2800, 500, 0.4)],
}


def formant(x, vowel):
    y = np.zeros_like(x)
    for f, bw, g in FORMANTS[vowel]:
        y += g * reson(x, f, f / bw)
    return y


def vocal(f0, vowels=("a", "ae"), morph=None, breath=0.15, jitter=0.02, shimmer=0.15, sub=0.0, tilt=1.1):
    """Voz sintética por formantes, com jitter, shimmer, sub-harmônicos e aspiração."""
    n = f0.size
    f0 = f0 * (1 + jitter * smooth_noise(n, 35) + jitter * 0.5 * white(n) * 0.02)
    src, phase = harmonic_source(f0, tilt)
    if sub > 0:  # duplicação de período: aspereza monstruosa
        src = src * (1 + sub * np.sin(phase / 2)) + sub * 0.6 * np.sin(phase / 2)
    src *= 1 + shimmer * smooth_noise(n, 25)
    asp = white(n) * (0.5 + 0.5 * np.sin(phase)) ** 2
    src = src + breath * asp * 3
    a = formant(src, vowels[0])
    if len(vowels) > 1:
        b = formant(src, vowels[1])
        m = morph if morph is not None else np.linspace(0, 1, n)
        a = a * (1 - m) + b * m
    return a


def creature_scream(dur, f_lo=420, f_hi=680, onset=0.22, size=1.0, seed=0):
    """Grito do SCP-096: agudo, desesperado e enorme (camadas + aspereza)."""
    r = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    contour = f_lo + (f_hi - f_lo) * np.clip(t / onset, 0, 1) ** 0.6
    contour *= 1 + 0.035 * np.sin(2 * np.pi * 6.3 * t + r.uniform(0, 6)) + 0.05 * smooth_noise(n, 3)
    # quebras de voz (saltos de registro)
    for _ in range(int(dur * 0.8)):
        c = r.uniform(onset, dur)
        contour *= 1 + 0.12 * np.exp(-((t - c) / 0.05) ** 2) * r.choice([-1, 1])
    morph = 0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t + r.uniform(0, 6))
    top = vocal(contour, ("ae", "a"), morph, breath=0.25, jitter=0.03, shimmer=0.25, sub=0.35, tilt=0.9)
    body = vocal(contour * 0.5, ("a", "o"), morph, breath=0.2, jitter=0.03, shimmer=0.2, sub=0.5, tilt=1.0)
    rasp = bp(white(n), 900, 4200) * (0.6 + 0.4 * smooth_noise(n, 18))
    x = norm(top) * 0.75 + norm(body) * 0.55 * size + norm(rasp) * 0.22
    x = soft_clip(x * 1.6, 1.8)
    x = hp(x, 90)
    e = np.clip(t / 0.06, 0, 1) * (1 - 0.25 * smooth_noise(n, 4) ** 2)
    return norm(fade(x * e, 0.005, 0.25))


def sob_event(seed=0, close=False):
    """Um soluço: arfada + gemidos curtos + lamento descendente."""
    r = np.random.default_rng(seed)
    parts = []
    gasp_n = secs(r.uniform(0.12, 0.2))
    gasp = formant(white(gasp_n), "h") * np.sin(np.linspace(0, np.pi, gasp_n)) ** 2 * 0.5
    parts.append(gasp)
    parts.append(np.zeros(secs(r.uniform(0.03, 0.08))))
    for _ in range(r.integers(1, 4)):
        d = r.uniform(0.1, 0.22)
        n = secs(d)
        f0 = np.linspace(r.uniform(380, 470), r.uniform(280, 330), n) * (1 + 0.06 * np.sin(2 * np.pi * 9 * np.arange(n) / SR))
        w = vocal(f0, ("u", "o"), breath=0.45, jitter=0.04, shimmer=0.3)
        parts.append(norm(w) * np.sin(np.linspace(0, np.pi, n)) ** 1.5 * 0.7)
        parts.append(np.zeros(secs(r.uniform(0.03, 0.09))))
    d = r.uniform(0.45, 0.9)
    n = secs(d)
    f0 = np.linspace(r.uniform(400, 460), r.uniform(230, 270), n) * (1 + 0.05 * np.sin(2 * np.pi * 7.5 * np.arange(n) / SR))
    wail = vocal(f0, ("o", "u"), breath=0.5, jitter=0.04, shimmer=0.35, sub=0.1)
    parts.append(norm(wail) * env_ad(n, 0.05, d * 0.45) * 0.85)
    x = np.concatenate(parts)
    x = hp(x, 120)
    if not close:
        x = lp(x, 2600)
    return norm(x)


def sobbing(dur, density=1.0, seed=0, close=False):
    r = np.random.default_rng(seed)
    out = np.zeros(secs(dur) + secs(2))
    t = 0.0
    k = 0
    while t < dur:
        ev = sob_event(seed * 100 + k, close)
        i = secs(t)
        out[i : i + ev.size] += ev[: out.size - i] * r.uniform(0.6, 1.0)
        t += ev.size / SR + r.uniform(0.05, 0.5) / density
        k += 1
    return norm(out[: secs(dur)])


def creature_breath(dur, seed=0):
    """Respiração irregular e rouca, distante."""
    r = np.random.default_rng(seed)
    out = np.zeros(secs(dur))
    t = r.uniform(0, 0.6)
    while t < dur - 1:
        d = r.uniform(0.8, 1.6)
        n = secs(d)
        nz = bp(white(n), 180, 1400) + 0.4 * formant(white(n), "h")
        e = np.sin(np.linspace(0, np.pi, n)) ** 2 * (1 + 0.5 * smooth_noise(n, 12))
        i = secs(t)
        out[i : i + n] += (nz * e)[: out.size - i] * r.uniform(0.4, 1.0)
        t += d + r.uniform(0.3, 1.8)
    return norm(lp(out, 2000))


def human_breath(dur, rate=0.9, panic=1.0, seed=0):
    """Respiração nervosa do sobrevivente (inspira/expira, tremida)."""
    r = np.random.default_rng(seed)
    out = np.zeros(secs(dur) + secs(2))
    t = 0.0
    while t < dur:
        per = 1 / rate * r.uniform(0.85, 1.15)
        ni, ne = secs(per * 0.42), secs(per * 0.5)
        ins = bp(white(ni), 900, 3200) * np.sin(np.linspace(0, np.pi, ni)) ** 1.2
        ins *= 1 + 0.35 * panic * np.sin(2 * np.pi * 11 * np.arange(ni) / SR)
        exh = bp(white(ne), 350, 1800) * np.sin(np.linspace(0, np.pi, ne)) ** 1.6 * 0.8
        if panic > 0.7 and r.random() < 0.35:  # gemido abafado
            f0 = np.linspace(210, 170, ne)
            exh += 0.25 * norm(vocal(f0, ("u", "u"), breath=0.7)) * np.sin(np.linspace(0, np.pi, ne))
        i = secs(t)
        seg = np.concatenate([ins, np.zeros(secs(0.03)), exh])
        out[i : i + seg.size] += seg[: out.size - i]
        t += per
    return norm(out[: secs(dur)])


def human_scream_far(seed=0, dur=0.6):
    r = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    f0 = r.uniform(380, 520) * (1 + 0.25 * np.clip(t / 0.12, 0, 1)) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    x = vocal(f0, ("a", "ae"), breath=0.3, jitter=0.03, shimmer=0.2)
    x = soft_clip(norm(x) * 1.5, 1.5)
    e = np.clip(t / 0.03, 0, 1)
    e[secs(dur * r.uniform(0.75, 0.95)) :] = 0  # interrompido de repente
    return norm(lp(x * e, 1500))


def thump(f_start=90, f_end=35, dur=0.35, tau=0.09):
    n = secs(dur)
    t = np.arange(n) / SR
    f = f_end + (f_start - f_end) * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, tau)


def step_096(weight=1.0, seed=0):
    """Passo pesado do 096 (pé descalço enorme): grave + estalo de carne + vibração."""
    r = np.random.default_rng(seed)
    n = secs(0.45)
    low = thump(r.uniform(85, 110), r.uniform(32, 40), 0.45, 0.07 + 0.05 * weight)
    slap = bp(white(n), 300, 2600) * env_ad(n, 0.001, 0.018)
    grit = hp(white(n), 2500) * env_ad(n, 0.001, 0.008) * 0.3
    x = low * 1.0 * weight + slap * 0.55 + grit
    return norm(soft_clip(x * 1.3, 1.2))


def step_boot(seed=0):
    r = np.random.default_rng(seed)
    n = secs(0.25)
    heel = bp(white(n), 900, 4500) * env_ad(n, 0.0007, 0.01)
    thud = thump(180, 90, 0.25, 0.03)
    scuff = bp(white(n), 1500, 6000) * env_ad(n, 0.02, 0.04) * 0.15
    return norm(heel * 0.7 + thud * 0.5 * r.uniform(0.7, 1) + scuff)


def metal_hit(f0=95, decay=1.6, hard=1.0, boom=1.0, seed=0, dur=3.0):
    """Impacto em aço: modos inarmônicos + estrondo grave + estilhaço."""
    r = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k, ratio in enumerate([1, 2.32, 3.92, 5.4, 7.1, 9.6, 12.3, 15.7]):
        f = f0 * ratio * r.uniform(0.97, 1.03)
        if f > SR / 2 - 1000:
            break
        x += np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t / (decay / (1 + 0.5 * k))) / (1 + 0.4 * k)
    x *= np.clip(t / 0.0015, 0, 1)
    burst = bp(white(n), 600, 9000) * env_ad(n, 0.0005, 0.03 * hard)
    low = thump(70, 28, dur, 0.18) * boom
    crunch = soft_clip(hp(white(n), 1200) * env_ad(n, 0.001, 0.06), 3) * 0.3 * hard
    return norm(x * 0.55 + burst * 0.6 * hard + low * 0.9 + crunch)


def metal_groan(dur, pitch=(28, 55), intensity=1.0, seed=0):
    """Metal sendo pressionado: atrito (stick-slip) através de modos metálicos."""
    r = np.random.default_rng(seed)
    n = secs(dur)
    f = np.interp(np.arange(n), [0, n - 1], [pitch[0], pitch[1]]) * (1 + 0.25 * smooth_noise(n, 6))
    ph = np.cumsum(f) / SR
    pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float) * (0.5 + 0.5 * r.random(n))
    src = pulses + 0.05 * white(n)
    y = np.zeros(n)
    for fm, q in ((190, 25), (430, 30), (760, 35), (1250, 40), (2100, 40)):
        y += reson(src, fm * r.uniform(0.95, 1.05), q)
    y = soft_clip(norm(y) * 1.4, 1.5)
    e = np.sin(np.linspace(0, np.pi, n)) ** 0.5 * (0.6 + 0.4 * smooth_noise(n, 3)) * intensity
    return norm(hp(y * e, 80))


def metal_tear(dur=1.2, seed=0):
    r = np.random.default_rng(seed)
    n = secs(dur)
    nz = white(n) * (0.4 + 0.6 * np.abs(smooth_noise(n, 40)))
    y = np.zeros(n)
    for fm in r.uniform(600, 4500, 7):
        y += reson(nz, fm, r.uniform(15, 50))
    crack = (r.random(n) < 0.004).astype(float) * r.uniform(-1, 1, n)
    y += hp(crack, 1500) * 6
    y = soft_clip(norm(y) * 2, 2)
    return norm(y * env_ad(n, 0.01, dur * 0.4))


def glass_break(dur=1.2, seed=0):
    r = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    x = hp(white(n), 2500) * env_ad(n, 0.0005, 0.05)
    for _ in range(70):
        t0 = r.exponential(0.12)
        f = r.uniform(2500, 9000)
        i = secs(t0)
        if i >= n:
            continue
        m = n - i
        x[i:] += np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] / r.uniform(0.01, 0.06)) * r.uniform(0.1, 0.5)
    return norm(x)


def debris(dur=1.5, count=40, seed=0, bright=1.0):
    r = np.random.default_rng(seed)
    n = secs(dur)
    x = np.zeros(n)
    for _ in range(count):
        i = secs(r.exponential(dur / 4))
        if i >= n - 1000:
            continue
        m = min(secs(0.08), n - i)
        click = bp(white(m), 800, 6000 * bright) * env_ad(m, 0.0005, r.uniform(0.004, 0.02))
        x[i : i + m] += click * r.uniform(0.2, 1.0)
    return norm(x)


def whoosh(dur=0.7, f_from=300, f_to=2500, seed=0):
    n = secs(dur)
    t = np.arange(n) / SR
    nz = white(n)
    fc = f_from * (f_to / f_from) ** (t / dur)
    # filtro passa-banda varrido (aproximação por blocos)
    y = np.zeros(n)
    blk = secs(0.02)
    for i in range(0, n, blk):
        c = fc[i]
        y[i : i + blk] = bp(nz[max(0, i - 2000) : i + blk], c * 0.6, c * 1.6)[-min(blk, n - i) :]
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return norm(y * e)


def gunshot(seed=0):
    r = np.random.default_rng(seed)
    n = secs(0.6)
    crack = hp(white(n), 1500) * env_ad(n, 0.0003, 0.004)
    boom = bp(white(n), 60, 600) * env_ad(n, 0.001, 0.05)
    body = thump(140, 55, 0.6, 0.05)
    mech = bp(white(n), 2000, 7000) * env_ad(n, 0.0005, 0.003) * 0.2
    return norm(soft_clip(crack * 1.2 + boom * 0.9 + body * 0.6 + np.roll(mech, secs(0.03)) * r.uniform(0.5, 1), 1.5))


def siren(dur, base=620, swing=380, rate=0.42, seed=0):
    """Sirene de emergência (wail) com batimento de dois alto-falantes."""
    n = secs(dur)
    t = np.arange(n) / SR
    f = base + swing * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t))
    a, _ = harmonic_source(f, tilt=1.4, max_h=12)
    b, _ = harmonic_source(f * 1.006, tilt=1.4, max_h=12)
    x = bp(a + 0.8 * b, 300, 4000)
    return norm(soft_clip(norm(x) * 1.5, 1.4))


def beeps(dur, f=1450, period=0.5, on=0.16):
    n = secs(dur)
    t = np.arange(n) / SR
    gate = ((t % period) < on).astype(float)
    gate = np.convolve(gate, np.ones(80) / 80, mode="same")
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return norm(bp(x * gate, 600, 5000))


def hydraulic(dur, seed=0):
    n = secs(dur)
    t = np.arange(n) / SR
    hiss = hp(white(n), 2500) * (0.5 + 0.5 * np.sin(np.linspace(0, np.pi, n)))
    motor_f = 46 + 6 * np.clip(t / 0.5, 0, 1)
    motor, _ = harmonic_source(motor_f, tilt=0.9, max_h=25)
    motor = lp(motor, 900) * (0.7 + 0.3 * smooth_noise(n, 2))
    grind = metal_groan(dur, (35, 25), 0.7, seed)
    return norm(hiss * 0.35 + norm(motor) * 0.55 + grind * 0.45)


def radio_static(dur, seed=0, voice=False):
    """Estática de rádio (banda telefônica) com crepitação e squelch."""
    r = np.random.default_rng(seed)
    n = secs(dur)
    nz = bp(white(n), 300, 3400)
    gate = (smooth_noise(n, 9) > -0.2).astype(float)
    gate = np.convolve(gate, np.ones(200) / 200, mode="same")
    crack = (r.random(n) < 0.002).astype(float) * r.uniform(-1, 1, n)
    x = nz * (0.35 + 0.65 * gate) + bp(crack, 500, 5000) * 8
    if voice:  # fala ininteligível (sílabas sintéticas) — sem diálogo compreensível
        sy = np.zeros(n)
        t = 0.0
        while t < dur - 0.2:
            d = r.uniform(0.08, 0.22)
            m = secs(d)
            f0 = np.full(m, r.uniform(110, 160)) * (1 + 0.1 * np.linspace(1, -1, m))
            v = str(r.choice(["a", "ae", "o", "u", "i"]))
            s = vocal(f0, (v, v), breath=0.3) * np.sin(np.linspace(0, np.pi, m))
            i = secs(t)
            sy[i : i + m] += norm(s)[: n - i]
            t += d + r.uniform(0.02, 0.12)
        x = x * 0.6 + soft_clip(bp(sy, 400, 2800) * 2, 3) * 0.7
    x = soft_clip(norm(x) * 1.8, 2)
    beep = np.sin(2 * np.pi * 1250 * np.arange(secs(0.07)) / SR) * 0.4
    x[: beep.size] += beep
    x[-beep.size :] += beep * 0.8
    return norm(x)


def crackle(dur, density=0.003, seed=0):
    r = np.random.default_rng(seed)
    n = secs(dur)
    c = (r.random(n) < density).astype(float) * r.uniform(-1, 1, n)
    burst = (smooth_noise(n, 6) > 0.3).astype(float)
    return norm(hp(c * (0.3 + burst), 1800))


def heartbeat():
    lub = thump(70, 42, 0.25, 0.05)
    dub = thump(62, 38, 0.25, 0.04) * 0.7
    out = np.zeros(secs(0.6))
    out[: lub.size] += lub
    out[secs(0.24) : secs(0.24) + dub.size] += dub
    return norm(lp(out, 160))


def drone(dur, freqs=(41.2, 55.0, 61.7), beat=0.3, bright=380, seed=0):
    """Textura grave sem melodia (cluster com batimentos lentos)."""
    n = secs(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    r = np.random.default_rng(seed)
    for f in freqs:
        for d in (-beat, beat):
            src, _ = harmonic_source(np.full(n, f + d * r.uniform(0.5, 1.5)), tilt=1.6, max_h=10)
            x += src
    x = lp(x, bright) + 0.15 * lp(brown(n), 200)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t + r.uniform(0, 6))
    return norm(x)


def riser(dur, f_from=40, f_to=95, seed=0):
    n = secs(dur)
    t = np.arange(n) / SR
    f = f_from * (f_to / f_from) ** ((t / dur) ** 1.5)
    src, _ = harmonic_source(f, tilt=1.3, max_h=30)
    src2, _ = harmonic_source(f * 1.497, tilt=1.5, max_h=20)
    nz = hp(white(n), 1500) * (t / dur) ** 2
    x = lp(norm(src) + 0.5 * norm(src2), 1800) + 0.25 * nz
    return norm(x * (t / dur) ** 1.8)


def tinnitus(dur, f=6200):
    n = secs(dur)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 3 * t))


def click(f=3000, tau=0.003, n_s=0.05):
    n = secs(n_s)
    return norm(bp(white(n), f * 0.5, min(f * 2, 18000)) * env_ad(n, 0.0002, tau))


def creak(dur=0.8, f=(260, 520), seed=0):
    """Rangido (porta, cadeira, corrente da luminária)."""
    r = np.random.default_rng(seed)
    n = secs(dur)
    rate = np.interp(np.arange(n), [0, n - 1], [r.uniform(25, 45), r.uniform(60, 120)]) * (1 + 0.3 * smooth_noise(n, 8))
    ph = np.cumsum(rate) / SR
    pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
    y = np.zeros(n)
    for fm in (f[0], f[1], f[1] * 1.9):
        y += reson(pulses, fm * r.uniform(0.95, 1.05), 30)
    return norm(y * np.sin(np.linspace(0, np.pi, n)) ** 0.6)


def rustle(dur, seed=0):
    n = secs(dur)
    x = bp(white(n), 1200, 7000) * np.abs(smooth_noise(n, 14)) ** 2
    return norm(x)


def drip():
    n = secs(0.25)
    t = np.arange(n) / SR
    f = 1100 + 900 * np.exp(-t / 0.012)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.001, 0.03)
    return norm(x)


def chime():
    n = secs(1.6)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for start, f in ((0.0, 659.3), (0.42, 523.3)):
        i = secs(start)
        m = n - i
        tt = t[:m]
        x[i:] += (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / 0.5)
    return norm(bp(x, 300, 3500))


def tape_glitch(dur, seed=0):
    n = secs(dur)
    t = np.arange(n) / SR
    hum = np.sin(2 * np.pi * 60 * t) * 0.3 + np.sin(2 * np.pi * 180 * t) * 0.1
    hiss = bp(white(n), 2000, 9000) * 0.5
    warble = bp(white(n), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t)) * 0.4
    return norm(hum + hiss + warble + crackle(dur, 0.004, seed) * 0.5)


# ───────────────────────────── cena a cena ─────────────────────────────


def ambience():
    """Camada contínua da instalação, com mudanças por ambiente (automação)."""
    n = N
    vent = lp(brown(n), 420) + 0.6 * reson(brown(n), 74, 6) + 0.4 * reson(brown(n), 118, 8)
    vent = decorr(norm(vent) * (0.85 + 0.15 * smooth_noise(n, 0.1)), 0.8)
    t = np.arange(n) / SR
    hum = sum(np.sin(2 * np.pi * h * 60 * t + h) / h**1.3 for h in range(1, 6))
    hum = pan_st(norm(hum) * (1 + 0.1 * smooth_noise(n, 0.2)), 0)
    # zumbido de fluorescente (120 Hz rico) com falhas onde a luz falha
    buzz_src, _ = harmonic_source(np.full(n, 120.0), tilt=0.9, max_h=30)
    buzz = bp(buzz_src, 180, 3200) + 0.3 * crackle(DUR, 0.0006, 7)
    buzz = decorr(norm(buzz), 0.5)
    room = decorr(norm(bp(pink(n), 60, 2500)), 0.9)
    sub = pan_st(norm(lp(brown(n), 45)), 0)

    # níveis por trecho (dB). Ambiente discreto; aparece mais nas pausas.
    vent_k = [(0, -80), (0.7, -34), (5.5, -34), (5.52, -90), (5.96, -90), (6.3, -34), (24.6, -38), (38.7, -36), (51.8, -38), (60.1, -38), (60.6, -52), (63.9, -52), (66.4, -40),
              (78.4, -38), (100.25, -38), (100.27, -90), (100.76, -90), (101.0, -40), (103.25, -40), (103.6, -52), (139.29, -52), (139.3, -90), (139.68, -90), (140.2, -40), (153.6, -36), (162.9, -40), (165.79, -40), (165.8, -120), (DUR, -120)]
    buzz_k = [(0, -80), (0.7, -40), (1.19, -40), (1.2, -90), (1.5, -90), (1.52, -38), (2.14, -44), (4.24, -46), (5.5, -46), (5.52, -90), (5.96, -90), (6.2, -42), (19.86, -44), (22.85, -44), (22.86, -90),
              (23.05, -90), (23.07, -42), (24.6, -60), (38.7, -60), (78.48, -60), (78.5, -90), (100.76, -90), (101.0, -44), (103.24, -44), (103.26, -120), (147.8, -120), (148.2, -60), (153.6, -60), (158.2, -50), (165.79, -50), (165.8, -120), (DUR, -120)]
    hum_k = [(0, -80), (1.0, -50), (5.5, -50), (5.52, -90), (5.96, -90), (6.3, -52), (38.7, -46), (60.1, -46), (60.6, -60), (66.4, -48), (77.98, -48), (78.5, -56), (103.25, -52), (139.29, -52), (139.3, -120), (139.68, -120), (140.0, -56), (165.79, -56), (165.8, -120), (DUR, -120)]
    room_k = [(0, -80), (0.7, -46), (5.5, -46), (5.52, -90), (5.96, -90), (6.3, -46), (24.6, -44), (38.7, -48), (100.25, -48), (100.27, -90), (100.76, -90), (101.0, -50), (139.29, -50), (139.3, -120), (139.68, -120), (140.0, -46), (165.79, -46), (165.8, -120), (DUR, -120)]
    sub_k = [(0, -80), (1.0, -40), (5.5, -40), (5.52, -90), (5.96, -90), (6.5, -44), (24.6, -36), (38.7, -44), (78.5, -32), (100.25, -32), (100.27, -90), (100.76, -90), (101.0, -46), (123.2, -46), (128.6, -34), (139.29, -34),
             (139.3, -120), (139.68, -120), (140.0, -42), (165.79, -40), (165.8, -120), (DUR, -120)]
    AMB = db(7)
    dry["ambiente"] += AMB * vent * automation(vent_k) + AMB * (buzz * automation(buzz_k) + hum * automation(hum_k) + room * automation(room_k) + sub * automation(sub_k))
    send = np.zeros((2, N))
    send += AMB * vent * automation(vent_k) * db(-12)
    sends[("ambiente", "corridor")] = send
    CUES.append((0.0, "ambiente", "ventilação industrial, zumbido elétrico, fluorescentes, tom de sala subterrânea (automação por cena)"))

    # estalos de equipamentos e ecos metálicos distantes (nas pausas)
    for k, (a, b) in enumerate([(8.62, 9.1), (11.2, 11.68), (20.58, 20.98), (27.06, 27.52), (30.7, 31.16), (39.68, 40.18), (52.48, 52.78), (113.58, 114.0), (148.76, 149.06), (155.88, 156.28)]):
        tt = (a + b) / 2
        if 24.6 <= tt < 38.7 or 153.6 <= tt < 158.2:
            place("ambiente", metal_hit(RNG.uniform(140, 260), 2.5, 0.3, 0.2, seed=k, dur=2.5), tt, -36, RNG.uniform(-0.7, 0.7), "cell", -2, -14, "estalo da estrutura de aço")
        elif 100.76 <= tt < 139.3:
            place("ambiente", click(2500, 0.004), tt, -40, 0.4, "room", -10, label="estalo metálico da sala")
        else:
            place("ambiente", metal_hit(RNG.uniform(90, 160), 2.0, 0.4, 0.3, seed=50 + k, dur=2.5), tt, -38, RNG.uniform(-0.8, 0.8), "hall", 0, -16, "eco metálico distante no corredor")
            place("ambiente", click(4000, 0.002), tt + 0.6, -44, RNG.uniform(-0.6, 0.6), label="relé")


def scene_hook():
    # s01: silhueta; a luz apaga e volta com a criatura mais perto
    place("ambiente", click(2000, 0.006), 1.2, -24, 0.2, "corridor", -6, label="relé: fluorescentes apagam")
    place("ambiente", hp(crackle(0.3, 0.02, 1), 800), 1.18, -30, 0.1, label="faísca da lâmpada")
    place("ambiente", click(3000, 0.004), 1.5, -24, -0.2, "corridor", -6, label="fluorescentes voltam")
    place("textura", thump(55, 26, 2.5, 0.6), 1.5, -14, 0, "hall", -10, label="sub grave: a criatura está mais perto")
    place("textura", drone(5.4, (36.7, 49.0), seed=1), 0.0, -30, 0, label="drone de abertura")
    place("criatura_voz", sobbing(1.6, 0.8, seed=3), 0.5, -32, 0.1, "hall", 0, -12, "choro distante (silhueta)")
    # s02: rosto do sobrevivente na luz do monitor
    place("foley", human_breath(2.0, 0.7, 0.6, 2), 2.2, -32, -0.1, "room", -14, label="respiração do sobrevivente")
    # s03: investida no corredor vermelho, corte seco
    t0 = B["eEleVeio"] + 0.1
    steps = np.arange(t0, 5.5, 1 / 4.8)
    for i, s in enumerate(steps):
        k = i / max(1, len(steps) - 1)
        place("criatura", step_096(1.0, i), s, -30 + 22 * k, 0.1, "corridor", -4 + 4 * k, label="passos do 096 se aproximando" if i == 0 else "")
    place("alarme", siren(1.3, seed=1), 4.24, -36, 0, "corridor", -4, label="sirene (flash-forward)")
    place("textura", riser(1.2, 30, 70), 4.3, -16, 0, label="grave crescente")
    place("criatura_voz", creature_scream(0.4, 500, 700, 0.1, seed=11), 5.12, -22, 0, "corridor", -6, label="guincho antes do corte")
    CUES.append((5.5, "mix", "corte seco para o silêncio (imagem preta)"))


def scene_walk():
    # s04: passos do sobrevivente no corredor
    for i, s in enumerate(np.arange(B["euTrabalho"] + 0.15, B["criaturas"] - 0.15, 1 / 1.7)):
        place("foley", step_boot(i), s, -30, 0.15 * (-1) ** i, "corridor", -6, label="passos do sobrevivente" if i == 0 else "")
    # s05/s05b: portas de contenção; algo bate por dentro na pausa
    place("textura", drone(8.2, (41.2, 46.2), 0.25, 300, seed=2), 11.6, -36, 0, label="tensão baixa")
    place("foley", metal_hit(70, 1.2, 0.6, 1.0, seed=12), 13.45, -30, 0.6, "corridor", -4, label="pancada abafada atrás da porta")
    place("criatura", lp(creature_breath(3.0, 5), 900), 14.2, -34, 0.7, "hall", 0, -10, "respiração atrás da porta")
    place("foley", metal_hit(62, 1.4, 0.8, 1.2, seed=13), 19.42, -20, 0.6, "corridor", -3, label="porta amassada recebe golpe por dentro (pausa)")
    place("foley", debris(0.6, 12, 4), 19.45, -34, 0.6, "corridor", -8, label="poeira/correntes")


def scene_cell():
    # s06: porta da cela — zumbido grave, falha da luz no "096"
    place("textura", riser(4.7, 28, 46), 19.9, -24, 0, "hall", -16, label="grave crescente diante da cela")
    place("ambiente", hp(crackle(0.25, 0.03, 9), 900), 22.85, -28, 0, "corridor", -8, label="falha elétrica da lâmpada")
    place("textura", thump(48, 24, 3.0, 0.9), 23.45, -16, 0, "hall", -12, label="impacto grave na pausa")
    # s07–s10: dentro da cela — frio, ecos longos, respiração irregular
    place("textura", drone(14.1, (32.7, 36.7, 49.0), 0.2, 260, seed=3), 24.6, -32, 0, label="drone frio da cela")
    place("criatura", creature_breath(14.0, 9), 24.7, -27, -0.25, "cell", 0, -6, "respiração irregular do 096")
    place("criatura_voz", sobbing(2.2, 0.6, seed=21), 27.1, -30, -0.25, "cell", 0, -6, "soluço contido")
    place("criatura_voz", sobbing(1.8, 0.6, seed=22), 34.0, -28, -0.2, "cell", 0, -6, "soluço contido (mãos no rosto)")
    place("foley", rustle(0.6, 3), 36.2, -44, -0.2, "cell", -10, label="dedos se movendo sobre o rosto")


def scene_monitors():
    # s11–s20: sala de monitoramento, a fotografia e o rosto
    t = np.arange(secs(31.3)) / SR
    crt = np.sin(2 * np.pi * 15734 * t) * 0.05 + norm(bp(white(t.size), 200, 1400)) * 0.5
    place("ambiente", crt, 38.68, -46, 0.2, label="monitores CRT e ventoinhas")
    place("foley", rustle(0.5, 4), 42.25, -36, -0.2, "room", -12, label="papel da pasta")
    place("foley", tape_glitch(0.9, 2), 44.4, -34, 0.2, "room", -14, label="gravação em fita (chiado)")
    place("foley", drip(), 45.32, -26, 0.1, "cell", -4, label="gota na poça (reflexo)")
    place("foley", drip(), 45.95, -34, -0.1, "cell", -4)
    # s13: aproxima do monitor; silêncio na pausa; falha no "viria atrás de você"
    place("textura", drone(5.3, (38.9, 41.2), 0.4, 300, seed=4), 46.5, -30, 0, label="tensão")
    place("foley", crackle(0.45, 0.02, 5), B["vinaAtras"] + 0.05, -24, 0.1, "room", -10, label="interferência no monitor")
    # s14: noite; uma imagem aparece
    place("foley", click(1800, 0.01), B["apareceu"], -22, 0.4, "room", -10, label="estalo elétrico do monitor")
    place("foley", thump(120, 60, 0.4, 0.06), B["apareceu"] + 0.01, -26, 0.4, label="CRT liga (degauss)")
    # s15: a imagem carrega linha a linha; grave crescente
    ticks = np.zeros(secs(3.4))
    for i in range(0, ticks.size - 800, secs(1 / 14)):
        ticks[i : i + 800] += click(5000, 0.001, 800 / SR)[:800] * 0.5
    place("foley", ticks, B["umTecnico"], -38, 0.4, "room", -16, label="dados carregando")
    place("textura", riser(5.3, 30, 62, 5), B["umTecnico"], -20, 0, "hall", -18, label="grave crescente até a revelação")
    # s16/s17: abafamento + impacto discreto na revelação
    reveal = B["scp096b"] + 0.05
    place("textura", thump(62, 28, 3.0, 0.7), reveal, -10, 0, "hall", -8, label="impacto discreto: rosto revelado")
    place("foley", metal_hit(210, 2.2, 0.2, 0.0, seed=31), reveal, -34, 0, "hall", -6, label="brilho metálico frio")
    place("textura", tinnitus(3.0) * env_ad(secs(3.0), 0.4, 1.0, 0.8), reveal + 0.1, -40, 0, label="zumbido no ouvido (pausa)")
    for i, hb in enumerate([62.55, 63.3, 64.05, 64.8, 65.55, 66.3]):
        place("textura", heartbeat(), hb, -20 - i * 2, 0, label="coração acelerado" if i == 0 else "")
    # s19: o rosto em 3 quadros
    place("textura", soft_clip(glass_break(0.15, 3) * 2, 2), B["maldito"], -30, 0, "hall", -12, label="estalo subliminar (3 quadros)")
    # s20: recuo na cadeira
    place("foley", creak(0.5, (300, 640), 4), B["masEuVi"] + 0.05, -30, 0.2, "room", -12, label="cadeira range e arrasta")
    place("foley", rustle(0.4, 6), B["masEuVi"] + 0.05, -36, 0.1)
    place("foley", human_breath(1.0, 1.4, 1.0, 9), B["masEuVi"] + 0.2, -28, 0.0, label="respiração presa")


def scene_trigger():
    # s21: choro — distante, angustiante (pelo alto-falante do monitor e pela estrutura)
    c0 = B["primeiro"] + 0.25
    cry = sobbing(B["gritou"] - 0.35 - c0, 1.6, seed=41)
    cry = cry * np.linspace(0.5, 1.0, cry.size)
    place("criatura_voz", cry, c0, -11, -0.1, "cell", -2, -6, "choro perturbador começa")
    place("criatura_voz", sob_event(4242), 71.6, -7, -0.1, "cell", -2, -6, "soluço angustiado na pausa")
    place("foley", crackle(2.2, 0.004, 8), B["primeiro"], -40, 0.2, label="caixa do monitor chiando")
    # s22: o grito
    CUES.append((72.02, "mix", "silêncio intencional antes do grito"))
    g0 = 73.1  # fim da palavra "gritou" na narração
    inhale = formant(white(secs(0.22)), "h") * np.linspace(0, 1, secs(0.22)) ** 2
    place("criatura_voz", norm(inhale), g0 - 0.22, -14, 0, "cell", -6, label="inspiração antes do grito")
    scream = creature_scream(B["alarme"] - g0 + 0.35, 430, 690, 0.12, 1.0, seed=7)
    place("criatura_voz", scream, g0, -5, 0, "cell", -1, -3, "GRITO do SCP-096 (enorme, desesperado)")
    place("criatura_voz", creature_scream(0.9, 380, 610, 0.15, 1.2, seed=8), 75.66, -17, 0.15, "cell", -2, -4, "segundo pico do grito (close na boca)")
    place("textura", thump(40, 22, 3.5, 1.0), g0 + 0.02, -10, 0, "hall", -10, label="pressão grave do grito")
    # s23: "rasgando por dentro do meu crânio" — zumbido e telas em pane
    place("textura", tinnitus(3.9, 7400) * env_ad(secs(3.9), 0.6, 1.5, 1.6), 74.0, -36, 0, label="zumbido dentro do crânio")
    place("foley", tape_glitch(3.95, 4), 74.02, -34, 0.3, "room", -14, label="monitores em pane")
    place("foley", human_breath(3.9, 1.3, 1.0, 12), 74.05, -30, -0.2, label="respiração em pânico")


def scene_alarm():
    a0 = B["alarme"] + 0.5
    place("foley", metal_hit(55, 0.8, 0.5, 1.4, seed=61), a0 - 0.02, -16, 0, "corridor", -6, label="corte de energia: luzes no vermelho")
    a = siren(B["nada3"] + 0.35 - a0, seed=2)
    auto = np.interp(np.arange(a.size) / SR + a0, [a0, a0 + 0.4, 83.3, 83.4, 86.1, 86.5, 100.0, 100.26],
                     [-22, -24, -24, -32, -32, -26, -27, -27])
    place("alarme", a * 10 ** (auto / 20), a0, 0, 0, "corridor", -2, label="sirene de emergência")
    b = beeps(B["nada3"] + 0.35 - a0)
    place("alarme", b, a0, -36, 0.5, "corridor", -10, label="sinais sonoros do alarme")
    # portas de contenção se fechando (s25)
    place("foley", hydraulic(3.6, 3), B["portas"] + 0.5, -20, 0, "corridor", -4, label="portas de contenção descendo (hidráulica + motor)")
    for k, tt in enumerate([80.2, 81.0, 81.9]):
        place("foley", metal_hit(120, 0.6, 0.4, 0.4, seed=70 + k, dur=1.2), tt, -30, -0.3 + 0.3 * k, "corridor", -8, label="travas hidráulicas" if k == 0 else "")
    place("foley", metal_hit(48, 1.6, 1.0, 1.6, seed=73), B["levantou"] - 0.15, -14, 0, "corridor", -4, label="trava final da porta de contenção")
    place("textura", lp(brown(secs(22)), 60) * np.linspace(0.6, 1, secs(22)), 78.5, -26, 0, label="vibração grave da estrutura")
    # passos distantes "mas já era tarde"
    for i, s in enumerate(np.arange(B["jaEraTarde"] + 0.1, B["levantou"], 1 / 4.8)):
        place("criatura", step_096(0.8, 100 + i), s, -40 + 3 * i, -0.2, "hall", 0, -8, "passos distantes se aproximando" if i == 0 else "")


def scene_chase():
    # s26: na cela, a cabeça se ergue — respiração pesada, grave
    place("criatura", creature_breath(2.6, 13), B["levantou"] + 0.1, -18, 0, "cell", -4, label="respiração pesada do 096")
    place("textura", riser(2.6, 26, 48, 6), B["levantou"], -20, 0, label="grave crescente")
    place("criatura", formant(white(secs(0.35)), "h") * np.linspace(0, 1, secs(0.35)), B["correr"] - 0.35, -24, 0, "cell", -6, label="inspiração antes da corrida")
    # s27: arranca e arrebenta a porta da cela
    hit = B["correr"] + 0.42
    for i, s in enumerate([B["correr"] + 0.02, B["correr"] + 0.2, B["correr"] + 0.34]):
        place("criatura", step_096(1.0, 200 + i), s, -14, 0, "cell", -3, label="passos de arranque" if i == 0 else "")
    place("foley", metal_hit(58, 2.2, 1.4, 1.8, seed=81), hit, -3, 0, "cell", 0, label="IMPACTO: porta da cela arrancada")
    place("foley", metal_tear(1.0, 82), hit + 0.02, -12, 0.2, "corridor", -4, label="metal rasgando")
    place("foley", debris(1.6, 50, 83), hit + 0.05, -20, 0, "cell", -6, label="detritos")
    place("foley", metal_hit(140, 0.9, 0.8, 0.6, seed=84, dur=1.5), hit + 0.55, -18, 0.5, "corridor", -6, label="porta caindo no corredor")
    # s28–s29: perseguição — passos pesados e rápidos, ecos
    for i, s in enumerate(np.arange(hit + 0.15, B["atravessou"], 1 / 4.8)):
        place("criatura", step_096(1.0, 300 + i), s, -11 if s > B["naoAnimal"] else -16, 0.25 * np.sin(i), "corridor", -4, label="passos pesados da perseguição" if i == 0 else "")
    place("criatura_voz", creature_scream(2.4, 330, 470, 0.4, 1.3, seed=9), B["naoAnimal"] + 0.05, -20, 0, "corridor", -4, -6, "lamento enquanto corre")
    place("foley", whoosh(0.5, 200, 1800), B["naoPessoa"] - 0.1, -22, -0.6, label="travelling: deslocamento de ar")
    # s29: atravessa o corredor e passa pela câmera
    t0 = B["atravessou"] + 0.4
    t_pass = t0 + 30 / (16 * 1.35)
    for i, s in enumerate(np.arange(t0, B["paredes"], 1 / 4.8)):
        dist = abs((s - t_pass) * 16 * 1.35)
        g = -8 - min(30, 20 * np.log10(1 + dist / 2))
        place("criatura", step_096(1.0, 400 + i), s, g, float(np.clip((s - t_pass) * 2, -0.9, 0.9)), "corridor", -2, label="atravessa o corredor" if i == 0 else "")
    w = whoosh(0.9, 150, 2600, 2)
    place("foley", pan_st(w, np.linspace(-0.9, 0.9, w.size)), t_pass - 0.45, -10, label="passagem rente à câmera")
    place("textura", thump(70, 30, 1.5, 0.3), t_pass, -10, 0, "corridor", -6, label="tranco grave na passagem")
    # s30: paredes tremem
    for k, h in enumerate([B["paredes"] + 0.1, B["paredes"] + 0.45, B["paredes"] + 0.8, B["paredes"] + 1.1]):
        place("foley", metal_hit(45, 1.8, 0.6, 2.0, seed=90 + k), h, -16, 0.4 * (-1) ** k, "hall", 0, label="impactos na estrutura" if k == 0 else "")
        place("foley", debris(1.0, 18, 95 + k, 0.6), h + 0.05, -30, 0, "corridor", -8)
    place("foley", glass_break(1.0, 5), B["paredes"] + 0.47, -22, 0.6, "corridor", -6, label="vidro de luminária quebrando")
    # s31: porta de aço amassada a cada golpe e arrombada (pausa)
    hits = [B["portasAco"] + 0.15, B["portasAco"] + 0.66, B["dobravam"] + 0.05, B["dobravam"] + 0.45]
    for k, h in enumerate(hits):
        place("foley", metal_hit(80 - k * 6, 1.4, 1.2, 1.6, seed=100 + k), h, -10 + k, 0, "corridor", -3, label="porta de aço sendo amassada" if k == 0 else "")
        place("foley", metal_groan(0.4, (40, 30), 1, 110 + k), h + 0.05, -20, 0, "corridor", -8)
    burst = B["guardas"] - 0.15
    place("foley", metal_hit(52, 2.4, 1.6, 2.0, seed=120), burst, -2, 0, "corridor", 0, label="porta de aço arrombada")
    place("foley", metal_tear(0.55, 121), burst + 0.02, -10, 0, "corridor", -6, label="metal rasgando")
    place("foley", debris(0.9, 50, 122), burst + 0.04, -20, 0, "corridor", -8)


def scene_guards():
    g0 = B["guardas"]
    place("foley", radio_static(1.2, 5, voice=True), g0 + 0.02, -28, -0.5, "corridor", -14, label="rádio dos guardas com interferência")
    for i, s in enumerate(np.arange(g0, g0 + 0.5, 0.17)):
        place("foley", step_boot(500 + i), s, -30, 0.3, "corridor", -8, label="guardas se posicionando" if i == 0 else "")
    place("foley", click(3500, 0.003), g0 + 0.3, -30, 0.2, label="ferrolho / equipamento")
    # disparos (coerentes: os guardas atiram) — rajadas
    f0 = g0 + 0.45
    t_hit = B["passou"] + (26 - 3.2) / (16 * 1.1)
    k = 0
    for s in np.arange(f0, t_hit, 1 / 11):
        k += 1
        place("foley", gunshot(600 + k), s + RNG.uniform(-0.01, 0.01), -16, RNG.uniform(-0.5, 0.5), "corridor", -2, label="disparos de fuzil" if k == 1 else "")
    # o 096 passa pelos guardas
    tp = B["passou"]
    for i, s in enumerate(np.arange(tp, t_hit + 0.2, 1 / 4.8)):
        place("criatura", step_096(1.0, 700 + i), s, -20 + 6 * (s - tp), 0, "corridor", -3, label="passos do 096 avançando" if i == 0 else "")
    for j, gz in enumerate([-3.2, -2.6, -1.4]):
        th = tp + (gz + 26) / (16 * 1.1)
        place("foley", metal_hit(160, 0.4, 1.0, 1.2, seed=800 + j, dur=1.0), th, -12, (-0.6, 0.6, 0.1)[j], "corridor", -4, label="corpos arremessados" if j == 0 else "")
        place("foley", debris(0.7, 14, 810 + j), th + 0.03, -26, (-0.6, 0.6, 0.1)[j], "corridor", -8)
    place("foley", human_scream_far(1, 0.5), t_hit - 0.02, -24, -0.5, "corridor", -4, label="grito breve de um guarda")
    place("foley", human_scream_far(2, 0.35), t_hit + 0.14, -28, 0.5, "corridor", -4)
    w = whoosh(0.7, 180, 2400, 3)
    place("foley", pan_st(w, np.linspace(0.8, -0.8, w.size)), t_hit + 0.15, -14, label="passagem pela câmera")
    CUES.append((B["nada3"] + 0.35, "mix", "corte seco para o silêncio (imagem preta)"))


def scene_security():
    s0 = B["tranquei"]
    place("foley", metal_hit(90, 0.7, 1.0, 1.4, seed=900, dur=1.4), s0 + 0.04, -12, 0, "room", -6, label="porta batida")
    place("foley", hydraulic(0.35, 9) * 0.5 + 0, s0 + 0.5, -30, 0.2, "room", -10, label="tranca deslizando")
    place("foley", metal_hit(300, 0.25, 0.8, 0.3, seed=901, dur=0.6), s0 + 0.82, -22, 0.2, "room", -10, label="trava fechando")
    place("alarme", lp(siren(B["desliguei"] + 0.5 - s0, seed=4), 700), s0, -40, 0, "hall", -10, label="sirene abafada pelas paredes")
    # respiração nervosa (todo o esconderijo)
    place("foley", human_breath(B["penseiQue"] - s0, 0.95, 1.0, 21), s0 + 0.3, -23, 0, "room", -16, label="respiração nervosa")
    place("foley", click(1500, 0.006), B["desliguei"] + 0.45, -20, 0.3, "room", -10, label="interruptor: as luzes apagam")
    place("ambiente", click(5000, 0.003), B["desliguei"] + 0.47, -30, 0.1, label="reator da lâmpada desliga")
    place("foley", rustle(1.6, 22), B["escondi"] + 0.1, -32, 0, "room", -14, label="arrastando-se para baixo da mesa")
    place("foley", thump(150, 80, 0.3, 0.04), B["escondi"] + 0.9, -32, 0, "room", -12, label="joelho no piso")
    # gritos distantes, um após o outro (abafados, curtos)
    for k, tt in enumerate([B["gritos"] + 1.0, B["gritos"] + 1.75, B["gritos"] + 2.5, B["gritosAte"]]):
        place("foley", human_scream_far(30 + k, RNG.uniform(0.45, 0.7)), tt, -30 + k, RNG.uniform(-0.7, 0.7), "hall", 0, -8, "gritos distantes" if k == 0 else "")
        place("foley", metal_hit(70, 0.8, 0.4, 1.0, seed=930 + k), tt + 0.4, -34, RNG.uniform(-0.7, 0.7), "hall", 0, -10)
    CUES.append((B["silencio"], "mix", "silêncio intencional (só zumbido baixo e respiração contida)"))
    place("foley", human_breath(2.4, 0.5, 0.4, 25), B["penseiQue"], -32, 0, "room", -18, label="respiração contida")
    # passos do outro lado da porta (pés descalços enormes, abafados)
    for k in range(3):
        tt = B["passos"] + k * 0.62
        place("criatura", lp(step_096(0.9, 950 + k), 1200), tt, -13, 0.2, "room", -8, label="passos do outro lado da porta" if k == 0 else "")
        place("foley", creak(0.4, (180, 380), 960 + k), tt + 0.05, -34, 0.2, "room", -10)
    place("criatura_voz", lp(sobbing(1.6, 0.6, seed=61), 1100), B["passos"] + 1.4, -24, 0.2, "room", -6, label="soluço abafado atrás da porta")
    # maçaneta girando
    place("foley", creak(1.4, (520, 1040), 970), B["macaneta"] + 0.45, -20, 0.1, "room", -10, label="maçaneta girando devagar")
    place("foley", click(2600, 0.008), B["girar"] + 0.5, -22, 0.1, "room", -8, label="lingueta encosta na trava")
    # rádio só com estática
    place("foley", click(1200, 0.01), B["tenteiChamar"] + 0.3, -26, -0.2, label="botão do rádio")
    place("foley", radio_static(B["portaEntortar"] - B["radio"], 6), B["radio"], -24, -0.2, "room", -14, label="rádio: só estática")
    place("foley", human_breath(B["portaEntortar"] - B["tenteiChamar"], 1.1, 1.0, 26), B["tenteiChamar"], -24, 0, label="respiração trêmula")
    # a porta começa a entortar: pressão metálica crescente + golpes
    bangs = [B["portaEntortar"] + 0.3, B["portaEntortar"] + 1.0, B["portaEntortar"] + 1.62, B["voz"] + 0.3, B["voz"] + 1.0, B["alvoLocalizado"] + 0.9]
    place("foley", metal_groan(B["explodiu"] + 0.4 - B["portaEntortar"], (22, 60), 1.0, 980), B["portaEntortar"], -14, 0, "room", -8, label="metal da porta sendo pressionado (crescente)")
    for k, h in enumerate(bangs):
        place("foley", metal_hit(70 - k * 4, 1.0 + 0.2 * k, 1.0 + 0.1 * k, 1.4, seed=990 + k), h, -12 + k * 1.4, 0, "corridor", -6, label="golpe contra a porta" if k == 0 else "")
        place("foley", debris(0.8, 10, 1000 + k), h + 0.04, -32, 0, "room", -10)
    place("textura", riser(B["explodiu"] + 0.4 - B["portaEntortar"], 28, 60, 9), B["portaEntortar"], -20, 0, label="grave crescente: a porta não vai aguentar")
    place("foley", chime(), B["voz"] - 0.35, -30, 0.5, "room", -6, label="alto-falante: aviso do sistema")
    place("foley", crackle(2.0, 0.006, 11), B["voz"] + 0.05, -36, 0.5, "room", -10, label="chiado do alto-falante")
    place("alarme", beeps(B["explodiu"] + 0.4 - B["voz"], 1100, 0.7, 0.25), B["voz"] + 0.05, -36, 0.4, "room", -8, label="alarme interno da sala")
    # arrombamento
    bl = B["explodiu"] + 0.4
    CUES.append((128.3, "mix", "silêncio intencional antes do arrombamento"))
    place("foley", metal_hit(44, 3.0, 1.8, 2.4, seed=1100), bl, 0, 0, "corridor", 1, label="ARROMBAMENTO: impacto extremo")
    place("foley", metal_tear(1.6, 1101), bl + 0.01, -8, 0, "corridor", -2, label="metal rasgando")
    place("foley", debris(2.2, 80, 1102), bl + 0.03, -16, 0, "room", -6, label="detritos")
    place("foley", metal_hit(130, 1.2, 1.0, 1.0, seed=1103, dur=2.0), bl + 0.42, -14, -0.4, "room", -6, label="porta cai no chão")
    place("textura", thump(45, 20, 4.0, 1.2), bl, -6, 0, "hall", -6, label="estrondo grave")
    a = siren(B["sobrevivi"] - bl, seed=5)
    place("alarme", a * np.linspace(1, 0.8, a.size), bl + 0.1, -30, 0, "corridor", -2, label="sirene invade pela porta aberta")
    # a coisa parada no corredor, chorando — perto, molhado, angustiante
    place("criatura_voz", sobbing(B["aMim"] - B["euViAquela"], 1.1, seed=71, close=True), B["euViAquela"] + 0.1, -11, 0.15, "corridor", -6, -8, "choro de perto, no corredor")
    for k, tt in enumerate([B["encontradoTodos"] + 0.4, B["encontradoTodos"] + 1.5]):
        place("criatura", step_096(0.8, 1200 + k), tt, -18, 0.1, "room", -6, label="ele entra, abaixando-se pela porta" if k == 0 else "")
        place("foley", debris(0.5, 8, 1210 + k), tt + 0.05, -30, 0.1, "room", -10)
    place("textura", riser(B["aMim"] - B["agora"] + 0.1, 30, 70, 12), B["agora"], -18, 0, label="grave crescente")
    lunge = B["aMim"] + 0.05
    place("criatura_voz", creature_scream(0.32, 520, 760, 0.06, 1.2, seed=12), lunge - 0.04, -6, 0, "room", -4, label="investida (grito curto)")
    place("criatura", step_096(1.0, 1300), lunge, -8, 0, "room", -4)
    CUES.append((lunge + 0.25, "mix", "corte seco para o silêncio (imagem preta)"))


def scene_epilogue():
    e0 = B["sobrevivi"]
    place("foley", radio_static(2.2, 8, voice=True), e0 + 0.3, -36, 0.4, "hall", -4, label="equipe de contenção: rádio distante")
    for i, s in enumerate(np.arange(e0 + 0.6, e0 + 2.4, 0.3)):
        place("foley", step_boot(1400 + i), s, -40, 0.3, "hall", 0, label="equipe distante" if i == 0 else "")
    place("criatura_voz", sobbing(B["atrailo"] - e0 - 0.1, 0.7, seed=81), e0 + 0.1, -22, 0, "corridor", -4, -8, "choro se afastando")
    for i, s in enumerate(np.arange(B["atrailo"], B["quandoMe"], 1 / 4.4)):
        place("criatura", step_096(0.9, 1500 + i), s, -22 - 4 * (s - B["atrailo"]) * 2, -0.1, "corridor", -2, label="o 096 é atraído para longe" if i == 0 else "")
    # coberto de sangue: silêncio, gotas, lanternas
    place("foley", click(2200, 0.006), B["quandoMe"] + 0.15, -30, 0.4, "room", -8, label="lanterna")
    for k, tt in enumerate(np.arange(B["quandoMe"] + 0.6, B["desde"], 0.9)):
        place("foley", drip(), tt, -38, -0.3, "room", -6, label="gotejando" if k == 0 else "")
    place("foley", human_breath(B["desde"] - B["quandoMe"], 0.5, 0.5, 31), B["quandoMe"], -30, 0, "room", -12, label="respiração em choque")
    # presente: a fotografia
    place("textura", drone(5.8, (55.0, 65.4), 0.15, 260, seed=7), B["desde"], -34, 0, label="textura triste e fria")
    place("foley", rustle(0.5, 32), B["desde"] + 0.3, -34, 0, "room", -14, label="foto entre os dedos")
    place("foley", rustle(0.4, 33), B["conferir"] + 0.2, -38, 0, "room", -14)
    # a cela vazia
    for k, tt in enumerate(np.arange(B["porque"] + 0.4, B["destruir"] - 0.4, 2.4)):
        place("foley", creak(0.9, (210, 430), 1600 + k), tt, -32, 0.2 * (-1) ** k, "cell", -4, label="luminária balançando na corrente" if k == 0 else "")
    place("criatura", creature_breath(4.0, 33), B["porque"] + 0.3, -38, 0.6, "hall", 0, -4, "algo respira longe dali")
    # silhueta: as mãos descem
    place("textura", riser(B["depois"] - B["destruir"] + 0.4, 26, 52, 13), B["destruir"] - 0.4, -18, 0, label="grave crescente final")
    s50 = sobbing(B["vejaRosto"] - B["destruir"] + 0.2, 0.8, seed=91)
    place("criatura_voz", s50, B["destruir"] - 0.2, -20, 0, "corridor", -4, -6, "choro que para quando as mãos descem")
    CUES.append((162.35, "mix", "silêncio intencional antes da investida final"))
    # final: corre para a câmera
    go = B["naoVaiParar"] - 0.6
    end = B["morrer"] + 0.12
    for i, s in enumerate(np.arange(go, end - 0.05, 1 / 4.8)):
        k = (s - go) / (end - go)
        place("criatura", step_096(1.0, 1700 + i), s, -24 + 20 * k, 0, "corridor", -4 + 3 * k, label="passos rápidos em direção à câmera" if i == 0 else "")
    place("textura", riser(end - go, 28, 80, 14), go, -10, 0, label="crescimento súbito do grave")
    place("criatura_voz", creature_scream(end - go - 0.7, 480, 720, 0.4, 1.3, seed=15), go + 0.7, -17, 0, "corridor", -3, -4, "grito final se aproximando")
    place("foley", lp(metal_hit(40, 1.2, 0.7, 2.8, seed=1800), 1400), end - 0.02, 0, 0, None, label="IMPACTO FINAL (com a imagem preta)")
    place("textura", thump(48, 22, 1.2, 0.25), end - 0.02, 0, 0)
    CUES.append((B["morrer"] + 0.42, "mix", "corte abrupto para o silêncio quando a última palavra termina"))


# ───────────────────────────── mixagem ─────────────────────────────


def load_narration() -> np.ndarray:
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", NARRATION, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    out = np.zeros(N)
    out[: min(N, x.size)] = x[:N]
    return out


def speech_envelope(narr: np.ndarray) -> np.ndarray:
    """Envoltória da voz (dB) com lookahead, para o ducking dos efeitos."""
    win = secs(0.02)
    pw = np.convolve(narr**2, np.ones(win) / win, mode="same")
    lvl = 10 * np.log10(pw + 1e-12)
    look = secs(0.04)
    lvl = np.concatenate([lvl[look:], np.full(look, -120.0)])
    # ataque rápido, liberação lenta
    out = np.empty_like(lvl)
    a, r = np.exp(-1 / secs(0.012)), np.exp(-1 / secs(0.35))
    cur = -120.0
    for i in range(0, lvl.size, 32):  # resolução de 32 amostras (rápido e suave)
        v = lvl[i : i + 32].max()
        cur = v + (cur - v) * (a if v > cur else r) ** 32
        out[i : i + 32] = cur
    return out


# ducking por camada: (graves < 700 Hz, médios/agudos ≥ 700 Hz) em dB quando o narrador fala.
# Os agudos abaixam mais (consoantes = inteligibilidade); o corpo grave segura a tensão.
DUCK_DB = {"ambiente": (15, 21), "criatura_voz": (18, 26), "criatura": (10, 16), "foley": (9, 15), "alarme": (12, 18), "textura": (8, 14)}

# silêncios intencionais antes dos momentos mais assustadores: (início, fim, dB)
SILENCES = [(72.02, 73.02, -24), (128.3, 128.66, -22), (162.35, 163.62, -14)]


def mix(narr: np.ndarray):
    for (stem, verb), s in sends.items():
        wet = np.stack([signal.fftconvolve(s[0], IRS[verb][0])[:N], signal.fftconvolve(s[1], IRS[verb][1])[:N]])
        dry[stem] += wet
    env = speech_envelope(narr)
    k = np.clip((env + 42) / 16, 0, 1)  # 0 = silêncio, 1 = voz plena
    out = {}
    for stem, x in dry.items():
        # ducking geral + abre espaço extra na faixa de inteligibilidade (≥ 700 Hz)
        d_lo, d_hi = DUCK_DB[stem]
        low = lp(lp(x, 700), 700)
        high = x - low
        out[stem] = low * 10 ** (-d_lo * k / 20) + high * 10 ** (-d_hi * k / 20)
    hush = automation([(0, 0)] + [p for a, b, g in SILENCES for p in ((a - 0.06, 0), (a, g), (b, g), (b + 0.04, 0))] + [(DUR, 0)])
    for stem in out:
        out[stem] = out[stem] * hush
    sfx = sum(out.values())
    # proteção de pico: os efeitos nunca fazem a soma passar de -1 dBFS
    # (onde a própria voz já passa disso, os efeitos recuam; a voz nunca é tocada).
    ceil = db(-1.0)
    head = np.maximum(ceil - np.abs(narr), 0.0)
    peak = np.max(np.abs(sfx), axis=0)
    need = np.minimum(1.0, head / np.maximum(peak, 1e-9))
    need = minimum_filter1d(need, secs(0.008))  # lookahead/hold curto
    g = np.empty_like(need)
    cur = 1.0
    rel = np.exp(-1 / secs(0.08))
    for i in range(0, need.size, 16):
        v = need[i : i + 16].min()
        cur = v if v < cur else v + (cur - v) * rel**16
        g[i : i + 16] = cur
    for stem in out:
        out[stem] = out[stem] * g
    sfx = sum(out.values())
    final = sfx + narr[None, :]
    return out, sfx, final


def write_wav(path: str, x: np.ndarray):
    """WAV estéreo 24 bit via ffmpeg (entrada float32 crua)."""
    data = np.ascontiguousarray(x.T.astype(np.float32)).tobytes()
    subprocess.run([FFMPEG, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[0]), "-i", "-", "-c:a", "pcm_s24le", path], input=data, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", action="append", default=[], help="vídeo final existente (stream copy)")
    ap.add_argument("--out", default=os.path.join(ROOT, "out", "scp-096", "sound"))
    args = ap.parse_args()

    print("gerando camadas...")
    ambience()
    scene_hook()
    scene_walk()
    scene_cell()
    scene_monitors()
    scene_trigger()
    scene_alarm()
    scene_chase()
    scene_guards()
    scene_security()
    scene_epilogue()

    print("mixando...")
    narr = load_narration()
    stems, sfx, final = mix(narr)
    # cortes secos para o silêncio (imagens pretas): efeitos zerados
    for a, b in ((5.5, B["euTrabalho"]), (B["nada3"] + 0.35, B["tranquei"]), (B["aMim"] + 0.3, B["sobrevivi"]), (B["morrer"] + 0.42, DUR)):
        i0, i1 = secs(a), secs(b)
        ramp = min(secs(0.006), i1 - i0)
        for s in stems.values():
            s[:, i0 : i0 + ramp] *= np.linspace(1, 0, ramp)
            s[:, i0 + ramp : i1] = 0
    sfx = sum(stems.values())
    final = sfx + narr[None, :]
    assert np.max(np.abs(final - sfx - narr[None, :])) < 1e-9

    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = os.path.join(args.out, stamp)
    os.makedirs(os.path.join(out, "stems"), exist_ok=True)
    shutil.copyfile(NARRATION, os.path.join(out, "narracao_original.mp3"))
    for name, x in stems.items():
        write_wav(os.path.join(out, "stems", f"{name}.wav"), x)
    write_wav(os.path.join(out, "sfx_mix.wav"), sfx)
    write_wav(os.path.join(out, "mix_final.wav"), final)
    with open(os.path.join(out, "cues.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["tempo_s", "camada", "evento"])
        for row in sorted(CUES):
            w.writerow(row)
    print("peak final:", 20 * np.log10(np.max(np.abs(final))), "dBFS")

    for v in args.video:
        base = os.path.splitext(os.path.basename(v))[0]
        dst = os.path.join(out, f"{base}_sfx.mp4")
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", v, "-i", os.path.join(out, "mix_final.wav"), "-map", "0:v:0", "-map", "1:a:0",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", str(SR), "-movflags", "+faststart", "-shortest", dst], check=True)
        print("vídeo:", dst)
    print("pasta:", out)


if __name__ == "__main__":
    main()

"""Trilha original + efeitos sonoros + mixagem final do LPV · GTA 6 no PC.

Tudo é sintetizado aqui (numpy/scipy), sem amostras de terceiros: pads de
serras desafinadas, baixo, arpejos, bateria eletrônica, drone, impactos,
whooshes, glitches, carimbos, cliques de digitação e bipes. As deixas vêm da
narração real (tempos.json): cada efeito cai numa palavra falada, como na
edição visual. A trilha é abaixada (ducking) sempre que a voz fala, a partir
do envelope da própria narração.

A narração entra inteira, do primeiro ao último sample: só é decodificada,
convertida de taxa (razão exata, sem mudar velocidade nem duração) e recebe
ganho. Nada é cortado, acelerado ou comprimido; o limitador final só segura
picos raros acima do teto.

Uso (Python com numpy, scipy, soundfile; ffmpeg no PATH):
  python -I gerar_trilha.py TEMPOS NARRACAO SAIDA_MIX_WAV [--stem SAIDA_STEM] [--cauda 0] [--alvo -14]

NARRACAO pode ser WAV ou MP3. Saída: WAV 48 kHz estéreo 16 bits, narração +
trilha + efeitos, com a duração exata da narração (+ cauda, se pedida).
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import tempfile
import unicodedata

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 48000
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
RNG = np.random.default_rng(2026)


# ----------------------------------------------------------------- deixas
class Deixas:
    def __init__(self, tempos: dict):
        self.cenas = {c["id"]: c for c in tempos["cenas"]}
        self.frases = {f["id"]: f for c in tempos["cenas"] for f in c["frases"]}

    @staticmethod
    def _norm(w: str) -> str:
        w = unicodedata.normalize("NFD", w.lower())
        w = "".join(ch for ch in w if unicodedata.category(ch) != "Mn")
        return re.sub(r"[^a-z0-9$]", "", w)

    def w(self, fid: str, palavra: str | None = None, n: int = 0) -> float:
        f = self.frases[fid]
        if palavra is None:
            return f["inicio"]
        alvo = self._norm(palavra)
        achadas = [p for p in f["palavras"] if self._norm(p["texto"]).startswith(alvo)]
        return achadas[n]["inicio"]

    def cena(self, cid: str) -> tuple[float, float]:
        c = self.cenas[cid]
        return c["inicio"], c["fim"]


# ----------------------------------------------------------------- utilidades
def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def tt(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def lp(x: np.ndarray, fc: float, order: int = 2) -> np.ndarray:
    fc = float(np.clip(fc, 20, SR / 2 - 100))
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x, axis=0)


def hp(x: np.ndarray, fc: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def saw(freq: float | np.ndarray, dur: float, harm: int = 16, phase: float = 0.0) -> np.ndarray:
    t = tt(dur)
    if np.isscalar(freq):
        ph = 2 * np.pi * freq * t + phase
        f0 = float(freq)
    else:
        ph = 2 * np.pi * np.cumsum(freq) / SR + phase
        f0 = float(np.max(freq))
    out = np.zeros_like(t)
    for k in range(1, harm + 1):
        if f0 * k > SR / 2.2:
            break
        out += np.sin(k * ph) / k
    return out * (2 / np.pi)


def square(freq: float, dur: float, harm: int = 9) -> np.ndarray:
    t = tt(dur)
    out = np.zeros_like(t)
    for k in range(1, 2 * harm, 2):
        if freq * k > SR / 2.2:
            break
        out += np.sin(2 * np.pi * freq * k * t) / k
    return out * (4 / np.pi)


def env_adsr(n: int, a: float, d: float, s: float, r: float) -> np.ndarray:
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na, endpoint=False) if na else e[:na]
    nd = min(nd, max(0, n - na))
    if nd:
        e[na : na + nd] = np.linspace(1, s, nd, endpoint=False)
    nr = min(nr, n)
    if nr:
        e[n - nr :] *= np.linspace(1, 0, nr)
    return e


def decay(n: int, tau: float) -> np.ndarray:
    return np.exp(-np.arange(n) / (tau * SR))


def pan2(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


class Bus:
    def __init__(self, n: int):
        self.buf = np.zeros((n, 2))

    def add(self, start: float, sig: np.ndarray, gain: float = 1.0, pan: float = 0.0):
        if sig.ndim == 1:
            sig = pan2(sig, pan)
        i0 = int(round(start * SR))
        if i0 < 0:
            sig = sig[-i0:]
            i0 = 0
        i1 = min(len(self.buf), i0 + len(sig))
        if i1 > i0:
            self.buf[i0:i1] += sig[: i1 - i0] * gain


def reverb_ir(dur: float = 2.2, tone: float = 5000) -> np.ndarray:
    n = int(dur * SR)
    ir = RNG.standard_normal((n, 2)) * decay(n, dur / 6.5)[:, None]
    ir = lp(ir, tone)
    ir[: int(0.012 * SR)] = 0
    return ir / np.sqrt(np.sum(ir**2) / 2)


# ----------------------------------------------------------------- instrumentos
def pad_note(freq: float, dur: float, cutoff: float, attack: float = 0.3) -> np.ndarray:
    n = int(dur * SR)
    x = np.zeros(n)
    for det in (-0.08, 0.0, 0.07):
        x += saw(freq * 2 ** (det / 12), dur, harm=14, phase=RNG.uniform(0, 6.28))
    x = lp(x / 3, cutoff)
    return x * env_adsr(n, attack, 0.2, 0.85, min(0.35, dur * 0.4))


def bass_note(freq: float, dur: float, cutoff: float = 500) -> np.ndarray:
    n = int(dur * SR)
    x = 0.6 * saw(freq, dur, harm=24) + 0.5 * np.sin(2 * np.pi * freq * tt(dur))
    x = lp(x, cutoff, 3)
    return x * env_adsr(n, 0.004, 0.08, 0.7, min(0.04, dur * 0.3))


def pluck(freq: float, dur: float = 0.22, bright: float = 3500) -> np.ndarray:
    n = int(dur * SR)
    x = 0.7 * saw(freq, dur, harm=20) + 0.3 * square(freq * 2, dur)
    x = lp(x, bright)
    return x * decay(n, 0.07) * env_adsr(n, 0.002, 0.0, 1.0, 0.02)


def kick(power: float = 1.0) -> np.ndarray:
    dur = 0.42
    t = tt(dur)
    f = 48 + 110 * np.exp(-t / 0.035)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * decay(len(t), 0.16)
    click = hp(RNG.standard_normal(len(t)), 2000) * decay(len(t), 0.003) * 0.4
    return np.tanh((x + click) * 1.4 * power)


def snare() -> np.ndarray:
    dur = 0.3
    n = int(dur * SR)
    tone = np.sin(2 * np.pi * 190 * tt(dur)) * decay(n, 0.05)
    noise = bp(RNG.standard_normal(n), 1200, 7000) * decay(n, 0.09)
    return 0.5 * tone + 0.9 * noise


def hat(open_: bool = False) -> np.ndarray:
    dur = 0.25 if open_ else 0.06
    n = int(dur * SR)
    return hp(RNG.standard_normal(n), 7500, 3) * decay(n, 0.08 if open_ else 0.015) * 0.5


def clap() -> np.ndarray:
    n = int(0.25 * SR)
    x = bp(RNG.standard_normal(n), 900, 4000)
    e = np.zeros(n)
    for k, d in enumerate((0.0, 0.011, 0.022)):
        i = int(d * SR)
        e[i:] += decay(n - i, 0.012 if k < 2 else 0.08)
    return x * e * 0.7


# ----------------------------------------------------------------- efeitos
def impact(big: float = 1.0) -> np.ndarray:
    dur = 2.4
    t = tt(dur)
    n = len(t)
    f = 32 + 70 * np.exp(-t / 0.12)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * decay(n, 0.6)
    crack = lp(RNG.standard_normal(n), 2500) * decay(n, 0.08)
    return np.tanh((boom * 1.2 + crack * 0.6) * big)


def stamp() -> np.ndarray:
    dur = 0.6
    t = tt(dur)
    n = len(t)
    f = 55 + 90 * np.exp(-t / 0.02)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * decay(n, 0.09)
    slap = bp(RNG.standard_normal(n), 300, 3000) * decay(n, 0.03)
    return np.tanh(thump * 1.3 + slap * 0.9)


def whoosh(dur: float = 0.7, up: bool = True) -> np.ndarray:
    n = int(dur * SR)
    noise = RNG.standard_normal(n)
    out = np.zeros(n)
    blk = 512
    for i in range(0, n, blk):
        p = i / n
        c = 300 * (12 ** (p if up else 1 - p))
        sos = butter(2, [c, min(c * 3.2, SR / 2.2)], "band", fs=SR, output="sos")
        out[i : i + blk] = sosfilt(sos, noise[i : i + blk])
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return out * e * 1.6


def riser(dur: float = 1.6) -> np.ndarray:
    n = int(dur * SR)
    p = np.linspace(0, 1, n)
    f = 110 * 2 ** (p * 3)
    tone = saw(f, dur, harm=10) * 0.35
    noise = hp(RNG.standard_normal(n), 1500) * 0.5
    return (tone + noise * p) * p**2


def glitch(dur: float = 0.35) -> np.ndarray:
    n = int(dur * SR)
    out = np.zeros(n)
    i = 0
    while i < n:
        seg = int(RNG.uniform(0.008, 0.035) * SR)
        f = RNG.choice([180, 360, 720, 1440, 2200, 90])
        s = np.sign(np.sin(2 * np.pi * f * np.arange(seg) / SR))
        if RNG.random() < 0.35:
            s = RNG.standard_normal(seg)
        out[i : i + seg] = s[: n - i] * RNG.uniform(0.2, 0.8)
        i += seg
    return np.round(out * 6) / 6 * 0.6


def blip(freq: float = 1400, dur: float = 0.07) -> np.ndarray:
    n = int(dur * SR)
    return np.sin(2 * np.pi * freq * tt(dur)) * decay(n, dur / 3) * env_adsr(n, 0.002, 0, 1, 0.005)


def beep(freq: float, dur: float) -> np.ndarray:
    n = int(dur * SR)
    return lp(square(freq, dur, harm=5), 4000) * env_adsr(n, 0.005, 0.0, 1.0, 0.03) * 0.35


def click() -> np.ndarray:
    n = int(0.012 * SR)
    return hp(RNG.standard_normal(n), 2500) * decay(n, 0.002)


def tick() -> np.ndarray:
    n = int(0.006 * SR)
    return np.sin(2 * np.pi * 3200 * np.arange(n) / SR) * decay(n, 0.0015)


def bell(freq: float, dur: float = 1.6) -> np.ndarray:
    n = int(dur * SR)
    t = tt(dur)
    x = np.zeros(n)
    for ratio, amp, tau in ((1, 1, 0.6), (2.76, 0.4, 0.25), (5.4, 0.2, 0.12), (2.0, 0.3, 0.5)):
        x += amp * np.sin(2 * np.pi * freq * ratio * t) * decay(n, tau)
    return x * 0.35


def heartbeat() -> np.ndarray:
    a = kick(0.8) * 0.9
    out = np.zeros(int(0.7 * SR))
    out[: len(a)] += a
    i = int(0.19 * SR)
    out[i : i + len(a)] += a[: len(out) - i] * 0.6
    return lp(out, 900)


def tapestop(dur: float = 0.9) -> np.ndarray:
    n = int(dur * SR)
    p = np.linspace(0, 1, n)
    f = 220 * (1 - p) ** 1.6 + 20
    return lp(saw(f, dur, harm=12), 1800) * (1 - p) * 0.5


# ----------------------------------------------------------------- arranjo
PROG = {
    # acordes (MIDI) por compasso; baixo = primeira nota - 24
    "brilho": [(57, 60, 64), (53, 57, 60), (55, 60, 64), (55, 59, 62)],  # Am F C G
    "tensao": [(57, 60, 64), (55, 59, 62), (53, 57, 60), (52, 56, 59)],  # Am G F E
    "escuro": [(57, 60, 64), (57, 60, 64), (58, 62, 65), (57, 60, 64)],  # Am Am Bb Am
    "final": [(53, 57, 60), (55, 59, 62), (57, 60, 64), (55, 60, 64)],  # F G Am C
}
BASS_ROOT = {
    "brilho": [33, 29, 36, 31],
    "tensao": [33, 31, 29, 28],
    "escuro": [33, 33, 34, 33],
    "final": [29, 31, 33, 36],
}


def render_music(D: float, dx: Deixas, segs: list[dict]) -> tuple[np.ndarray, np.ndarray]:
    """Devolve (seco, envio de reverb) estéreo."""
    n = int(round(D * SR))
    dry, send = Bus(n), Bus(n)
    nbars = int(np.ceil(D / BAR))
    for s in segs:
        a, b = s["de"], s["ate"]
        prog = PROG[s["prog"]]
        roots = BASS_ROOT[s["prog"]]
        e = s["energia"]
        cutoff = 350 + e**2 * 4200
        for bar in range(nbars):
            b0, b1 = bar * BAR, (bar + 1) * BAR
            p0, p1 = max(a, b0), min(b, b1)
            if p1 - p0 < 0.03:
                continue
            ci = bar % 4
            chord = prog[ci]
            dur = p1 - p0
            # pad
            if s.get("pad", 1) > 0:
                att = 0.3 if abs(p0 - b0) < 1e-6 else 0.06
                for k, note in enumerate(chord):
                    x = pad_note(midi(note), dur + 0.3, cutoff, att) * 0.16 * s.get("pad", 1)
                    dry.add(p0, x, pan=(k - 1) * 0.45)
                    send.add(p0, x, gain=0.6, pan=(k - 1) * 0.45)
            # drone grave (cenas escuras)
            if s.get("drone"):
                d = lp(saw(midi(33), dur + 0.3, 20) + saw(midi(40) * 1.003, dur + 0.3, 20), 260 + 80 * e)
                d *= env_adsr(len(d), 0.4 if abs(p0 - b0) < 1e-6 else 0.08, 0.1, 1, 0.3)
                d *= 1 + 0.25 * np.sin(2 * np.pi * 0.25 * (p0 + tt(dur + 0.3)))
                dry.add(p0, d, gain=0.22 * s["drone"])
                send.add(p0, d, gain=0.1)
            # baixo
            bpat = s.get("baixo")
            if bpat:
                step = {"8": BEAT / 2, "16": BEAT / 4, "longo": BAR, "pulso": BEAT}[bpat]
                t0 = b0
                while t0 < b1 - 1e-6:
                    if a - 1e-6 <= t0 < b - 1e-6:
                        nd = min(step * 0.92, b - t0)
                        oct_ = 12 if (bpat in ("8", "16") and int(round((t0 - b0) / step)) % 4 == 3) else 0
                        x = bass_note(midi(roots[ci] + oct_), nd, 300 + 900 * e)
                        dry.add(t0, x, gain=0.36)
                    t0 += step
            # arpejo
            if s.get("arpejo"):
                step = BEAT / 4 if s["arpejo"] == "16" else BEAT / 2
                notes = [chord[0], chord[1], chord[2], chord[0] + 12, chord[2], chord[1] + 12, chord[0] + 12, chord[2] + 12]
                t0, k = b0, 0
                while t0 < b1 - 1e-6:
                    if a - 1e-6 <= t0 < b - 1e-6:
                        sweep = 0.5 + 0.5 * np.sin(2 * np.pi * t0 / (8 * BAR))
                        x = pluck(midi(notes[k % len(notes)] + 12), 0.25, 1200 + 3500 * e * sweep)
                        pan = 0.35 * np.sin(k * 1.3)
                        dry.add(t0, x, gain=0.075, pan=pan)
                        send.add(t0, x, gain=0.09, pan=-pan)
                    t0 += step
                    k += 1
            # bateria
            dpat = s.get("bateria")
            if dpat:
                for st in range(16):
                    t0 = b0 + st * BEAT / 4
                    if not (a - 1e-6 <= t0 < b - 1e-6):
                        continue
                    if dpat == "quatro":
                        if st % 4 == 0:
                            dry.add(t0, kick(), gain=0.55)
                        if st in (4, 12):
                            dry.add(t0, snare(), gain=0.28)
                            send.add(t0, snare(), gain=0.12)
                        if st % 2 == 1:
                            dry.add(t0, hat(st % 4 == 2), gain=0.18, pan=0.2)
                        elif st % 4 == 2:
                            dry.add(t0, hat(True), gain=0.14, pan=0.2)
                    elif dpat == "meio":
                        if st in (0, 10):
                            dry.add(t0, kick(), gain=0.5)
                        if st == 8:
                            dry.add(t0, snare(), gain=0.26)
                            send.add(t0, snare(), gain=0.12)
                        if st % 2 == 0:
                            dry.add(t0, hat(), gain=0.14, pan=0.2)
                    elif dpat == "tech":
                        if st % 4 == 0:
                            dry.add(t0, kick(0.9), gain=0.5)
                        if st == 12:
                            dry.add(t0, clap(), gain=0.22)
                            send.add(t0, clap(), gain=0.1)
                        dry.add(t0, hat(), gain=0.1 if st % 2 else 0.16, pan=0.25)
                    elif dpat == "chimbal":
                        if st % 2 == 0:
                            dry.add(t0, hat(), gain=0.11, pan=0.2)
                    elif dpat == "coracao":
                        if st in (0, 8):
                            dry.add(t0, heartbeat(), gain=0.5)
                        if st % 4 == 2:
                            dry.add(t0, tick() * 0.6, gain=0.5, pan=-0.3)
                    elif dpat == "quebrado":
                        if st in (0, 3, 6, 11, 14) and RNG.random() < 0.85:
                            dry.add(t0, kick(0.8), gain=0.45)
                        if st in (8,):
                            dry.add(t0, glitch(0.12), gain=0.25)
                        if st % 2 == 1:
                            dry.add(t0, hat(), gain=0.1)
    return dry.buf, send.buf


def plan(dx: Deixas, D: float) -> tuple[list[dict], list[tuple]]:
    w = dx.w
    S = {c: dx.cena(c) for c in dx.cenas}
    segs = [
        dict(de=0.0, ate=w("a2", "corrida"), prog="tensao", energia=0.45, baixo="longo", drone=0.8, pad=0.7),
        dict(de=w("a2", "corrida"), ate=S["gancho"][0], prog="tensao", energia=0.85, baixo="16", arpejo="16", bateria="tech"),
        dict(de=S["gancho"][0], ate=w("g4", "Take-Two") - 0.25, prog="tensao", energia=0.75, baixo="8", arpejo="16", bateria="meio"),
        dict(de=w("g4", "Take-Two") - 0.25, ate=S["expectativa"][0], prog="escuro", energia=0.3, baixo="longo", drone=1, pad=0.6),
        dict(de=S["expectativa"][0], ate=w("e3"), prog="brilho", energia=0.6, baixo="8", arpejo="8", bateria="meio"),
        dict(de=w("e3"), ate=S["vazamento2022"][0], prog="brilho", energia=0.3, pad=0.8),
        dict(de=S["vazamento2022"][0], ate=w("h2"), prog="escuro", energia=0.25, drone=1, pad=0.5),
        dict(de=w("h2"), ate=S["vazamento2026"][0], prog="escuro", energia=0.3, drone=1, pad=0.5, bateria="coracao"),
        dict(de=S["vazamento2026"][0], ate=w("v2"), prog="tensao", energia=0.4, drone=1, baixo="longo", pad=0.7),
        dict(de=w("v2"), ate=w("v3") - 0.1, prog="tensao", energia=0.7, baixo="16", bateria="tech", arpejo="16"),
        dict(de=w("v3") - 0.1, ate=w("v4", "jogo"), prog="tensao", energia=0.4, pad=0.7, drone=0.6),
        dict(de=w("v4", "jogo"), ate=w("v5"), prog="tensao", energia=0.8, baixo="16", bateria="quatro"),
        dict(de=w("v5"), ate=S["corrida"][0], prog="escuro", energia=0.3, drone=0.8, pad=0.7),
        dict(de=S["corrida"][0], ate=w("c1", "corrida"), prog="brilho", energia=0.4, pad=0.5),
        dict(de=w("c1", "corrida"), ate=S["engenharia"][0], prog="brilho", energia=1.0, baixo="8", arpejo="16", bateria="quatro"),
        dict(de=S["engenharia"][0], ate=S["resultados"][0], prog="brilho", energia=0.65, baixo="8", arpejo="16", bateria="tech", pad=0.7),
        dict(de=S["resultados"][0], ate=w("r2", "parte"), prog="escuro", energia=0.3, pad=0.6),
        dict(de=w("r2", "parte"), ate=w("r5"), prog="brilho", energia=0.65, baixo="8", arpejo="8", bateria="meio"),
        dict(de=w("r5"), ate=w("r6"), prog="escuro", energia=0.45, baixo="8", bateria="quebrado", pad=0.6),
        dict(de=w("r6"), ate=S["dmca"][0], prog="escuro", energia=0.35, pad=0.7, bateria="chimbal"),
        dict(de=S["dmca"][0], ate=w("d1", "agia"), prog="escuro", energia=0.3, drone=0.8, pad=0.4),
        dict(de=w("d1", "agia"), ate=w("d6"), prog="escuro", energia=0.45, drone=1, baixo="8", bateria="coracao", pad=0.6),
        dict(de=w("d6"), ate=S["continuacao"][0], prog="escuro", energia=0.2, drone=0.7, pad=0.5),
        dict(de=S["continuacao"][0], ate=w("n3"), prog="brilho", energia=0.5, arpejo="8", bateria="chimbal", pad=0.8),
        dict(de=w("n3"), ate=S["final"][0], prog="brilho", energia=0.7, baixo="8", arpejo="16", bateria="meio"),
        dict(de=S["final"][0], ate=w("f4"), prog="final", energia=0.35, pad=0.8, bateria=None),
        dict(de=w("f4"), ate=w("f5"), prog="final", energia=0.65, baixo="8", arpejo="16", bateria="meio"),
        dict(de=w("f5"), ate=w("f6", "LPV"), prog="final", energia=1.0, baixo="8", arpejo="16", bateria="quatro"),
        dict(de=w("f6", "LPV"), ate=D, prog="final", energia=0.8, pad=1.0, arpejo="8"),
    ]
    # efeitos: (tempo, tipo, ganho, pan)
    fx: list[tuple] = [
        (0.0, "impacto", 0.9, 0),
        (w("a1", "PC"), "blip_alto", 0.45, 0.2),
        (w("a2", "corrida") - 0.25, "whoosh_forte", 0.6, 0),
        (w("a2", "Rockstar"), "impacto_leve", 0.55, 0),
        (S["gancho"][0] - 1.1, "riser_curto", 0.4, 0),
        (S["gancho"][0], "impacto", 0.8, 0),
        (w("g2", "Rockstar"), "carimbo", 0.8, 0),
        (w("g3", "duas") - 0.05, "tique_calendario", 0.5, 0),
        (w("g3", "programadores"), "bipes", 0.35, 0),
        (w("g3", "ligar") - 0.2, "whoosh", 0.45, -0.3),
        (w("g3", "computador") + 0.1, "blip_ok", 0.5, 0.2),
        (w("g4", "Take-Two"), "carimbo", 0.85, 0),
        (w("g4", "remoções"), "glitch", 0.45, 0),
        (S["expectativa"][0] - 0.35, "whoosh", 0.5, 0),
        (w("e1", "Leonida") - 0.2, "riser_curto", 0.3, 0),
        (w("e1", "Vice"), "blip_alto", 0.45, 0.3),
        (w("e2", "dois"), "blip_baixo", 0.4, -0.3),
        (w("e2", "adiamentos") + 0.2, "blip_baixo", 0.4, 0),
        (w("e2", "19"), "blip_ok", 0.5, 0.3),
        (w("e2", "PlayStation"), "blip_ok", 0.35, -0.4),
        (w("e2", "Xbox"), "blip_ok", 0.35, 0.4),
        (w("e3", "Sem"), "carimbo", 0.8, 0),
        (S["vazamento2022"][0] - 0.2, "glitch", 0.35, 0),
        (w("h1", "primeiro"), "rebobinar", 0.5, 0),
        (w("h2", "invasão"), "alerta", 0.35, 0),
        (w("h2", "90") - 0.15, "tiques", 0.35, 0),
        (w("h3", "confirmou"), "carimbo", 0.85, 0),
        (w("h3", "justiça"), "impacto_leve", 0.5, 0),
        (w("v1", "2026") - 1.4, "riser", 0.55, 0),
        (w("v1", "2026"), "impacto", 1.0, 0),
        (w("v1", "outro"), "whoosh", 0.4, 0.2),
        (w("v2") - 0.2, "whoosh", 0.35, -0.2),
        (w("v3", "vídeos"), "carimbo", 0.6, 0),
        (w("v4", "jogo") - 1.0, "riser_curto", 0.45, 0),
        (w("v4", "jogo"), "impacto", 0.85, 0),
        (w("v5", "Cyberleek"), "glitch", 0.4, 0),
        (w("v5", "sem"), "carimbo", 0.7, 0),
        (w("c1"), "largada", 0.5, 0),
        (w("c1", "corrida"), "whoosh_forte", 0.7, 0),
        (w("c2", "dia") - 0.2, "whoosh", 0.4, 0.4),
        (w("c3", "VIctory") - 0.25, "whoosh", 0.4, 0.4),
        (w("c4", "multiplicou"), "brilho", 0.45, 0),
        (w("c4", "NVIDIA"), "blip_alto", 0.35, -0.4),
        (w("c4", "AMD"), "blip_alto", 0.35, 0.4),
        (w("c4", "Linux"), "blip_alto", 0.35, -0.4),
        (w("c4", "Mac"), "blip_ok", 0.45, 0.4),
        (S["engenharia"][0] - 0.3, "whoosh", 0.45, 0),
        (w("t2", "sistema"), "blip_baixo", 0.35, -0.4),
        (w("t2", "placa"), "blip_baixo", 0.35, 0.4),
        (w("t3", "recompilar"), "blip_ok", 0.35, 0),
        (w("t3", "recriar"), "blip_ok", 0.35, 0),
        (w("t3", "traduzir"), "blip_ok", 0.35, 0),
        (w("t3", "DirectX"), "blip_alto", 0.4, 0),
        (w("r1"), "whoosh", 0.35, 0),
        (w("r2", "impressiona"), "brilho", 0.4, 0),
        (w("r3", "funcional") - 0.1, "impacto_leve", 0.45, 0),
        (w("r4", "mundo"), "blip_ok", 0.3, -0.3),
        (w("r4", "luz"), "blip_ok", 0.3, 0.3),
        (w("r4", "sombras"), "blip_ok", 0.3, -0.3),
        (w("r4", "saves"), "blip_ok", 0.3, 0.3),
        (w("r5"), "glitch_forte", 0.6, 0),
        (w("r5", "áudio"), "glitch", 0.45, 0.3),
        (w("r6", "inicialização"), "blip_baixo", 0.35, 0),
        (w("d1") - 0.2, "digitacao", 0.4, 0.2),
        (w("d1", "Take-Two"), "alerta", 0.3, 0),
        (w("d1", "agia"), "carimbo", 1.0, 0),
        (w("d2", "derrubou"), "carimbo", 0.85, 0),
        (w("d2", "3.007") - 0.05, "tiques", 0.4, 0),
        (w("d3", "11") - 0.05, "impacto_leve", 0.55, 0),
        (w("d4", "10") - 0.05, "impacto_leve", 0.55, 0),
        (w("d5", "22") - 0.1, "impacto", 0.7, 0),
        (w("d5", "13") - 0.1, "tiques", 0.35, 0),
        (w("d6", "isto"), "whoosh", 0.35, 0),
        (w("n1", "não"), "riser_curto", 0.4, 0),
        (w("n1", "morreu") + 0.1, "brilho", 0.45, 0),
        (w("n2", "continuação"), "blip_ok", 0.35, 0),
        (w("n3", "motor"), "blip_alto", 0.35, 0),
        (w("n3", "removido"), "carimbo", 0.55, 0.2),
        (w("n4") + 2 / 30, "revezamento", 0.45, 0),
        (w("f1"), "whoosh", 0.4, 0),
        (w("f2", "sem"), "carimbo", 0.75, 0),
        (w("f3", "sem") + 0.07, "carimbo", 0.7, 0),
        (w("f4") - 0.1, "riser_longo", 0.45, 0),
        (w("f4", "ligar"), "blip_ok", 0.4, 0),
        (w("f5"), "impacto", 0.75, 0),
        (w("f6", "LPV"), "final", 0.9, 0),
    ]
    return segs, fx


def render_fx(D: float, fx: list[tuple]) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(D * SR))
    dry, send = Bus(n), Bus(n)
    for t0, kind, g, pan in fx:
        if kind == "impacto":
            x = impact(1.0)
            dry.add(t0, x, g * 0.9, pan)
            send.add(t0, x, g * 0.4, pan)
        elif kind == "impacto_leve":
            x = lp(impact(0.7), 1800)
            dry.add(t0, x, g * 0.7, pan)
            send.add(t0, x, g * 0.3, pan)
        elif kind == "carimbo":
            x = stamp()
            dry.add(t0, x, g * 0.8, pan)
            send.add(t0, x, g * 0.35, pan)
        elif kind in ("whoosh", "whoosh_forte"):
            d = 0.6 if kind == "whoosh" else 0.9
            dry.add(t0 - d * 0.5, whoosh(d), g * 0.35, pan)
        elif kind == "riser":
            dry.add(t0, riser(1.4), g * 0.6, pan)
        elif kind == "riser_curto":
            dry.add(t0 - 0.0, riser(0.9), g * 0.5, pan)
        elif kind == "riser_longo":
            dry.add(t0, riser(4.1), g * 0.45, pan)
        elif kind in ("glitch", "glitch_forte"):
            d = 0.3 if kind == "glitch" else 0.55
            dry.add(t0, glitch(d), g * 0.35, pan)
        elif kind == "blip_ok":
            x = np.concatenate([blip(1320, 0.06), blip(1760, 0.1)])
            dry.add(t0, x, g * 0.35, pan)
            send.add(t0, x, g * 0.2, pan)
        elif kind == "blip_alto":
            dry.add(t0, blip(1760, 0.08), g * 0.4, pan)
        elif kind == "blip_baixo":
            dry.add(t0, blip(880, 0.09), g * 0.45, pan)
        elif kind == "bipes":
            for k in range(7):
                dry.add(t0 + k * 0.1, blip(1046 + 120 * k, 0.05), g * 0.35, -0.6 + 0.2 * k)
        elif kind == "tique_calendario":
            for k in range(12):
                dry.add(t0 + k * 2.5 / 30, tick(), g * 0.8, -0.5 + k / 12)
        elif kind == "tiques":
            for k in range(22):
                dry.add(t0 + k * 0.035, tick(), g * 0.7 * (1 - k / 30), 0)
        elif kind == "alerta":
            for k in range(3):
                dry.add(t0 + k * 0.26, beep(880, 0.12), g * 0.6, 0)
        elif kind == "rebobinar":
            x = tapestop(0.8)[::-1]
            dry.add(t0 - 0.1, x, g * 0.8, 0)
        elif kind == "largada":
            for k in range(3):
                dry.add(t0 + k * 0.2, beep(660, 0.12), g * 0.7, 0)
        elif kind == "brilho":
            for k, f in enumerate((1568, 1976, 2349, 3136)):
                x = bell(f, 1.2)
                dry.add(t0 + k * 0.05, x, g * 0.25, -0.3 + 0.2 * k)
                send.add(t0 + k * 0.05, x, g * 0.3)
        elif kind == "digitacao":
            t = t0
            while t < t0 + 1.9:
                dry.add(t, click(), g * RNG.uniform(0.5, 1.0), RNG.uniform(-0.3, 0.3))
                t += RNG.uniform(0.05, 0.11)
        elif kind == "revezamento":
            for k, note in enumerate((69, 72, 76, 79, 81)):
                x = bell(midi(note + 12), 1.4)
                dry.add(t0 + k * (52 / 30) / 4 - 0.02, x, g * 0.35, -0.6 + 0.3 * k)
                send.add(t0 + k * (52 / 30) / 4 - 0.02, x, g * 0.35)
        elif kind == "final":
            x = impact(1.0)
            dry.add(t0, x, g * 0.8, 0)
            send.add(t0, x, g * 0.5, 0)
            for k, note in enumerate((60, 64, 67, 72, 76)):
                b = bell(midi(note + 12), 2.5)
                dry.add(t0 + k * 0.04, b, g * 0.18, -0.4 + 0.2 * k)
                send.add(t0 + k * 0.04, b, g * 0.25)
        else:
            raise ValueError(kind)
    return dry.buf, send.buf


# ----------------------------------------------------------------- mixagem
def voice_envelope(voz: np.ndarray, n: int) -> np.ndarray:
    """Nível 0–1 da voz por amostra (seguidor com ataque rápido e soltura lenta)."""
    hop = 480
    m = int(np.ceil(len(voz) / hop))
    pad = np.zeros(m * hop)
    pad[: len(voz)] = voz
    rms = np.sqrt(np.mean(pad.reshape(m, hop) ** 2, axis=1) + 1e-12)
    lvl = np.clip((20 * np.log10(rms) + 48) / 22, 0, 1)
    out = np.zeros(m)
    cur = 0.0
    att, rel = 1 - np.exp(-1 / 2.0), 1 - np.exp(-1 / 28.0)  # ~20 ms / ~280 ms
    for i in range(m):
        cur += (lvl[i] - cur) * (att if lvl[i] > cur else rel)
        out[i] = cur
    env = np.repeat(out, hop)[:n]
    if len(env) < n:
        env = np.concatenate([env, np.zeros(n - len(env))])
    return env


def loudness(x: np.ndarray) -> dict:
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        sf.write(tmp.name, x, SR, subtype="FLOAT")
        r = subprocess.run(
            ["ffmpeg", "-hide_banner", "-nostats", "-i", tmp.name, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
            capture_output=True,
            text=True,
        )
    js = r.stderr[r.stderr.rfind("{") : r.stderr.rfind("}") + 1]
    return json.loads(js)


def gain_to(x: np.ndarray, target: float) -> np.ndarray:
    li = float(loudness(x)["input_i"])
    return x * 10 ** ((target - li) / 20)


def limiter(x: np.ndarray, ceiling_db: float = -1.2) -> np.ndarray:
    """Limitador simples por envelope de pico (lookahead 3 ms, soltura 80 ms)."""
    c = 10 ** (ceiling_db / 20)
    peak = np.max(np.abs(x), axis=1)
    need = np.minimum(1.0, c / np.maximum(peak, 1e-9))
    la = int(0.003 * SR)
    # mínimo móvel adiantado (lookahead)
    from scipy.ndimage import minimum_filter1d

    g = minimum_filter1d(need, size=2 * la + 1, origin=0)
    # ataque suave: média móvel menor que a janela do mínimo mantém g <= need nos picos
    k = la + 1
    g = np.convolve(np.pad(g, (k // 2, k - 1 - k // 2), mode="edge"), np.ones(k) / k, mode="valid")
    rel = 1 - np.exp(-1 / (0.08 * SR))
    out_g = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else cur + (g[i] - cur) * rel
        out_g[i] = cur
    gr = -20 * np.log10(np.maximum(out_g, 1e-9))
    print(
        f"limitador: redução máx {gr.max():.1f} dB · tempo com redução > 1 dB: {np.mean(gr > 1) * 100:.2f}%"
        f" · > 3 dB: {np.mean(gr > 3) * 100:.2f}%"
    )
    return x * out_g[:, None]


def carrega_narracao(caminho: str) -> np.ndarray:
    """Decodifica a narração (WAV/MP3) em mono 48 kHz, sem mudar velocidade nem duração."""
    info = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", caminho],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    sr = int(info.strip())
    bruto = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", caminho, "-ac", "1", "-f", "f64le", "-"], check=True, capture_output=True
    ).stdout
    x = np.frombuffer(bruto, dtype=np.float64)
    if sr != SR:
        from math import gcd

        g = gcd(SR, sr)
        x = resample_poly(x, SR // g, sr // g)
    return x


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("tempos")
    ap.add_argument("narracao")
    ap.add_argument("saida")
    ap.add_argument("--stem")
    ap.add_argument("--cauda", type=float, default=0.0)
    ap.add_argument("--alvo", type=float, default=-15.5, help="LUFS antes do limitador (resultado ≈ -16)")
    ap.add_argument("--plano", help="arquivo .py com plan(dx, D) de outro episódio (padrão: o deste arquivo)")
    a = ap.parse_args()

    tempos = json.load(open(a.tempos, encoding="utf-8"))
    dx = Deixas(tempos)
    voz = carrega_narracao(a.narracao)
    # a mixagem nunca é mais curta que a narração: nenhum sample da voz fica de fora
    n = max(int(round((tempos["duracao"] + a.cauda) * SR)), len(voz))
    D = n / SR
    voz = np.concatenate([voz, np.zeros(n - len(voz))])
    # só ganho: a voz entra no nível de referência da mixagem (-16 LUFS)
    g_voz = -16.0 - float(loudness(voz)["input_i"])
    voz = voz * 10 ** (g_voz / 20)
    print(f"narração: {len(voz) / SR:.4f} s · ganho aplicado {g_voz:+.1f} dB")

    plano = plan
    if a.plano:
        import importlib.util

        spec = importlib.util.spec_from_file_location("plano_episodio", a.plano)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        plano = mod.plan
    segs, fx = plano(dx, D)
    print("seções:", len(segs), "efeitos:", len(fx))
    m_dry, m_send = render_music(D, dx, segs)
    f_dry, f_send = render_fx(D, fx)
    ir = reverb_ir(2.4)
    verb = np.stack([fftconvolve(m_send[:, i] + f_send[:, i], ir[:, i])[:n] for i in range(2)], axis=1) * 0.35
    music = m_dry[:n] + verb * 0.7
    sfx = f_dry[:n] + verb * 0.3
    # fade de entrada curtíssimo e saída no fim
    fade = np.ones(n)
    fade[-int(0.6 * SR) :] = np.linspace(1, 0, int(0.6 * SR))
    music *= fade[:, None]

    music = gain_to(music, -27.0)
    sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 10 ** (-7 / 20)

    env = voice_envelope(voz, n)
    duck_m = 10 ** (-7.5 * env / 20)
    duck_f = 10 ** (-3.0 * env / 20)
    bed = music * duck_m[:, None] + sfx * duck_f[:, None]
    if a.stem:
        sf.write(a.stem, bed / max(1.0, np.max(np.abs(bed)) / 0.95), SR, subtype="PCM_16")

    mix = np.stack([voz, voz], axis=1) * 10 ** (-3 / 20) + bed  # voz mono no centro (-3 dB por canal)
    mix = gain_to(mix, a.alvo)
    mix = limiter(mix, -1.5)
    final = loudness(mix)
    print("mix:", {k: final[k] for k in ("input_i", "input_tp", "input_lra")})
    sf.write(a.saida, mix, SR, subtype="PCM_16")

    # relação voz/trilha durante a fala (inteligibilidade)
    speech = env > 0.6
    v_rms = np.sqrt(np.mean(voz[speech] ** 2))
    b_rms = np.sqrt(np.mean(np.mean(bed[speech], axis=1) ** 2))
    print(f"voz sobre trilha durante a fala: {20 * np.log10(v_rms / b_rms):.1f} dB")


if __name__ == "__main__":
    main()

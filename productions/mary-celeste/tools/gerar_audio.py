"""Trilha sonora, efeitos sonoros e mixagem final do episódio "Mary Celeste".

Tudo é sintetizado aqui (numpy + scipy), sem bancos de som externos:
  - trilha: drones, cordas (pads) e pulsos em ré menor, com seções que seguem a história;
  - efeitos: mar, vento, rangidos, porta, barris, gaivotas, remos, passos, estojo,
    metal da bomba, trovão, impacto no recife, transições (whoosh) e "boom" de título;
  - mixagem: a trilha é abaixada automaticamente (ducking) sempre que há voz.

Os tempos dos efeitos vêm de timing.json (mesma fonte das cenas), somados aos
mesmos deslocamentos em frames usados em src/documentary/mary-celeste/.

Uso: python3 productions/mary-celeste/tools/gerar_audio.py
Saídas (public/productions/mary-celeste/): trilha.wav, efeitos.wav, mix.wav
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "public" / "productions" / "mary-celeste"
SR = 44100
FPS = 30
rng = np.random.default_rng(1872)

timing = json.loads((OUT / "timing.json").read_text(encoding="utf-8"))
DUR = timing["duration"]
N = int(DUR * SR) + SR // 2


def seg(i):
    return next(s for s in timing["segments"] if s["id"] == i)


def ph(sid, i):
    return seg(sid)["phrases"][i]["start"]


def fr(frames):
    return frames / FPS


def snap(sec):
    """Mesmo arredondamento de frames usado nas cenas."""
    return round(sec * FPS) / FPS


# ---------------------------------------------------------------- utilidades
def tl(sec):
    return np.arange(int(sec * SR)) / SR


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def brown(sec):
    x = np.cumsum(noise(sec))
    x = signal.detrend(x)
    return x / (np.max(np.abs(x)) + 1e-9)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="high", fs=SR, output="sos"), x)


def env_ad(n, a, d):
    """Envelope ataque/decaimento exponencial (segundos)."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e


def fade(x, fin, fout):
    n = len(x)
    e = np.ones(n)
    a = int(fin * SR)
    b = int(fout * SR)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[-b:] *= np.linspace(1, 0, b)
    return x * e


def norm(x, peak=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


class Bus:
    def __init__(self):
        self.l = np.zeros(N)
        self.r = np.zeros(N)

    def add(self, x, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= N:
            return
        x = x[: N - i] * gain
        gl = np.sqrt((1 - pan) / 2)
        gr = np.sqrt((1 + pan) / 2)
        self.l[i : i + len(x)] += x * gl * 1.41
        self.r[i : i + len(x)] += x * gr * 1.41

    def stereo(self):
        return np.stack([self.l, self.r], axis=1)


# ---------------------------------------------------------------- efeitos
def ocean(sec, rough=1.0):
    b = brown(sec)
    w = lp(noise(sec), 900) * 0.4
    t = tl(sec)
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / (7.5 / rough) + rng.random() * 6) ** 2
    hiss = hp(noise(sec), 1500) * 0.08 * swell
    return norm((b * 0.7 + w) * swell + hiss)


def wind(sec, strength=1.0):
    t = tl(sec)
    x = noise(sec)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * t * 0.13 + 1) * np.sin(2 * np.pi * t * 0.07)
    y = bp(x, 300, 1200) * mod + bp(x, 1800, 3200) * 0.25 * mod**2 * strength
    return norm(y)


def creak(sec, f0=260, rate=40):
    """Rangido de madeira: atrito em pulsos passando por ressonâncias."""
    t = tl(sec)
    inst = rate * (1 + 0.4 * np.sin(2 * np.pi * t * 0.9)) * (0.7 + 0.6 * t / max(sec, 0.01))
    phase = np.cumsum(inst) / SR
    pulses = (np.diff(np.floor(phase), prepend=0) > 0).astype(float)
    pulses *= 0.5 + rng.random(len(pulses))
    y = bp(pulses, f0 * 0.8, f0 * 1.3, 2) + 0.6 * bp(pulses, f0 * 2.6, f0 * 3.2, 2)
    return fade(norm(y), 0.05, 0.15)


def gull():
    t = tl(0.55)
    f = 2300 - 900 * t / 0.55 + 300 * np.sin(2 * np.pi * 9 * t)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return y * env_ad(len(t), 0.03, 0.18)


def thump(f=90, d=0.12):
    t = tl(d * 4)
    y = np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * env_ad(len(t), 0.002, d)
    return y + lp(noise(d * 4), 1500) * env_ad(len(t), 0.001, d * 0.3) * 0.5


def step():
    return norm(thump(110, 0.05) + bp(noise(0.2), 400, 2500) * env_ad(int(0.2 * SR), 0.001, 0.03) * 0.6)


def splash(big=1.0):
    d = 0.6 + big * 0.8
    x = noise(d)
    y = hp(x, 500) * env_ad(len(x), 0.01, 0.12 * (1 + big)) + bp(x, 150, 900) * env_ad(len(x), 0.005, 0.25 * big) * 0.7
    return norm(y)


def click():
    return norm(bp(noise(0.08), 1500, 6000) * env_ad(int(0.08 * SR), 0.0005, 0.01) + thump(400, 0.02) * 0.4)


def clank():
    t = tl(1.4)
    parts = [(523, 1), (1187, 0.6), (1961, 0.4), (2771, 0.3), (3301, 0.2)]
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * (3 + f / 900)) for f, a in parts)
    return norm(y)


def thunder():
    d = 4.5
    b = lp(brown(d), 300)
    e = env_ad(len(b), 0.15, 1.4) * (1 + 0.5 * np.sin(2 * np.pi * tl(d) * 2.3))
    return norm(b * e + lp(noise(d), 120) * env_ad(len(b), 0.05, 0.6))


def whoosh(d=1.0):
    t = tl(d)
    x = noise(d)
    y = np.zeros_like(x)
    # varredura de filtro passa-banda em blocos
    blocks = 24
    n = len(x) // blocks
    for i in range(blocks):
        c = 300 + 2500 * np.sin(np.pi * i / blocks) ** 2
        seg_ = bp(x[i * n : (i + 1) * n + 512], c * 0.7, c * 1.3)
        y[i * n : i * n + len(seg_)][: len(seg_)] += seg_[: len(y[i * n :])]
    return norm(y * np.sin(np.pi * t / d) ** 2)


def boom(d=3.0):
    t = tl(d)
    f = 55 * np.exp(-t * 0.5) + 28
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.005, 1.1)
    return norm(y + lp(noise(d), 200) * env_ad(len(t), 0.002, 0.25) * 0.6)


def crash():
    d = 3.0
    t = tl(d)
    low = boom(d) * 1.0
    crack = np.zeros(len(t))
    for _ in range(40):
        i = int(rng.random() ** 2 * 1.2 * SR)
        c = bp(noise(0.05), 800, 5000) * env_ad(int(0.05 * SR), 0.0005, 0.008)
        crack[i : i + len(c)] += c * (0.3 + rng.random())
    groan = creak(2.4, f0=120, rate=60)
    out = low * 0.9 + norm(crack) * 0.6
    out[: len(groan)] += groan * 0.5
    sp = splash(1.6)
    out[int(0.1 * SR) : int(0.1 * SR) + len(sp)] += sp * 0.7
    return norm(out)


def barrel_roll(d):
    t = tl(d)
    r = lp(brown(d), 260) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.2 * t))
    knocks = np.zeros(len(t))
    for k in np.arange(0.15, d, 0.45):
        th = thump(70 + rng.random() * 30, 0.06)
        i = int(k * SR)
        knocks[i : i + len(th)] += th[: len(knocks) - i] * 0.5
    return norm(r + knocks)


def sail_flap(d):
    x = noise(d)
    t = tl(d)
    g = (np.sin(2 * np.pi * 3.1 * t) > 0.6).astype(float)
    g = lp(g, 30)
    return norm(bp(x, 200, 1600) * g)


def murmur(d):
    return norm(bp(noise(d), 200, 700) * (0.7 + 0.3 * np.sin(2 * np.pi * tl(d) * 0.4)))


# ---------------------------------------------------------------- trilha
NOTE = {"D2": 73.42, "A2": 110.0, "Bb1": 58.27, "G1": 49.0, "A1": 55.0, "D1": 36.71, "F2": 87.31}


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def pad_chord(freqs, d, bright=900, detune=0.004):
    t = tl(d)
    y = np.zeros(len(t))
    for f in freqs:
        for k in (-1, 0, 1):
            ff = f * (1 + k * detune)
            ph = rng.random()
            y += signal.sawtooth(2 * np.pi * ff * t + ph * 6.28) * 0.33
    y = lp(y, bright, 2)
    return y / len(freqs)


def bell(f, d=2.5):
    t = tl(d)
    y = (
        np.sin(2 * np.pi * f * t)
        + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3)
        + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)
    )
    return y * env_ad(len(t), 0.004, 0.9)


def build_music():
    bus = Bus()
    # progressão (MIDI): Dm, Bb, Gm, A  (ré menor)
    chords = {
        "Dm": [50, 57, 62, 65],
        "Bb": [46, 53, 58, 62],
        "Gm": [43, 50, 55, 58],
        "A": [45, 52, 57, 61],
        "F": [41, 48, 53, 57],
        "C": [48, 55, 60, 64],
    }
    s2 = seg("s2-partida")["start"]
    s3 = seg("s3-encontro")["start"]
    s6 = seg("s6-hipotese")["start"]
    s7 = seg("s7-final")["start"]
    impact = snap(s7) + fr(74)
    plan = [
        # (início, duração, acorde, brilho, ganho)
        (0.0, 5.0, "Dm", 500, 0.8),
        (5.0, s2 - 5.0, "Bb", 600, 0.8),
        (s2, 5.5, "F", 1200, 0.65),
        (s2 + 5.5, s3 - s2 - 5.5, "C", 1300, 0.65),
        (s3, 4.0, "Dm", 800, 0.85),
        (s3 + 4.0, 4.0, "Bb", 900, 0.85),
        (s3 + 8.0, 4.0, "Gm", 900, 0.9),
        (s3 + 12.0, s6 - s3 - 12.0, "A", 1000, 0.95),
        (s6, 3.5, "Dm", 700, 0.8),
        (s6 + 3.5, 3.0, "Bb", 650, 0.8),
        (s6 + 6.5, s7 - s6 - 6.5, "Gm", 500, 0.7),
        (s7, impact - s7, "A", 1100, 0.9),
        (impact, 3.6, "Bb", 900, 0.9),
        (impact + 3.6, DUR - impact - 3.6 + 0.5, "Dm", 600, 0.85),
    ]
    for st, d, name, bright, g in plan:
        x = pad_chord([midi(m) for m in chords[name]], d + 1.2, bright)
        bus.add(fade(x, 0.6, 1.2), st, g * 0.5)
    # drone grave contínuo (D)
    t = tl(DUR + 0.5)
    drone = np.sin(2 * np.pi * NOTE["D1"] * t) * 0.5 + np.sin(2 * np.pi * NOTE["D2"] * t) * 0.25
    drone *= 0.7 + 0.3 * np.sin(2 * np.pi * t * 0.05)
    bus.add(fade(drone, 3, 2), 0, 0.35)
    # pulso de tensão (batida de coração) na descoberta e nas pistas
    bpm = 72
    k = s3
    while k < s6 - 0.3:
        bus.add(thump(55, 0.18), k, 0.32)
        bus.add(thump(50, 0.15), k + 0.28, 0.2)
        k += 60 / bpm
    # pulso mais rápido antes do impacto
    k = s7
    while k < impact - 0.2:
        bus.add(thump(60, 0.12), k, 0.45)
        k += 60 / 96
    # motivo de "sino" misterioso
    motif = [74, 77, 76, 69]
    for i, m in enumerate(motif):
        bus.add(bell(midi(m)), 0.6 + i * 2.2, 0.16, pan=-0.3 + i * 0.2)
    for i, m in enumerate([69, 72, 74, 72, 69]):
        bus.add(bell(midi(m)), s6 + 0.4 + i * 1.9, 0.12, pan=0.25)
    for i, m in enumerate([74, 77, 76, 74]):
        bus.add(bell(midi(m)), ph("s7-final", 1) + 0.3 + i * 1.3, 0.15, pan=-0.2)
    # riser (ruído filtrado crescente) antes do impacto
    rd = 2.6
    riser = hp(noise(rd), 800) * np.linspace(0, 1, int(rd * SR)) ** 2
    bus.add(riser, impact - rd, 0.12)
    out = bus.stereo()
    return out


def build_sfx():
    bus = Bus()
    s = {k: seg(k)["start"] for k in [x["id"] for x in timing["segments"]]}
    impact = snap(s["s7-final"]) + fr(74)
    # ambientes
    bus.add(fade(ocean(s["s2-partida"] + 0.5), 1.5, 0.6), 0, 0.30)
    bus.add(fade(wind(s["s2-partida"] + 0.5), 2, 0.6), 0, 0.10, pan=0.3)
    harbor_d = s["s3-encontro"] - s["s2-partida"] + 0.4
    bus.add(fade(ocean(harbor_d, 0.6), 0.4, 0.4), s["s2-partida"], 0.12)
    bus.add(fade(murmur(harbor_d), 0.5, 0.5), s["s2-partida"], 0.05)
    sea_d = s["s6-hipotese"] - s["s3-encontro"] + 0.4
    bus.add(fade(ocean(sea_d), 0.4, 0.5), s["s3-encontro"], 0.17)
    bus.add(fade(wind(sea_d), 0.4, 0.5), s["s3-encontro"], 0.05, pan=-0.3)
    storm_d = s["s7-final"] - s["s6-hipotese"] + 0.3
    bus.add(fade(ocean(storm_d, 1.6), 0.4, 0.4), s["s6-hipotese"], 0.34)
    bus.add(fade(wind(storm_d, 1.8), 0.4, 0.4), s["s6-hipotese"], 0.18)
    trop_d = ph("s7-final", 1) - s["s7-final"] + 0.6
    bus.add(fade(ocean(trop_d, 0.8), 0.4, 0.6), s["s7-final"], 0.22)
    end_d = DUR - ph("s7-final", 1) + 0.4
    bus.add(fade(ocean(end_d), 0.6, 2.0), ph("s7-final", 1), 0.28)
    bus.add(fade(wind(end_d), 0.6, 2.0), ph("s7-final", 1), 0.12)

    # gancho: rangidos do casco, porta batendo, leme
    for k in (1.2, 4.6, 8.8):
        bus.add(creak(1.6, 220 + rng.random() * 80, 30), k, 0.22, pan=rng.random() - 0.5)
    deck_start = snap(ph("s1-gancho", 2)) - fr(4)
    bus.add(creak(1.4, 420, 55), deck_start + 0.4, 0.2, pan=-0.4)
    bus.add(thump(140, 0.08), deck_start + 1.9, 0.35, pan=-0.3)
    bus.add(sail_flap(3.0), 2.5, 0.14, pan=0.4)
    bus.add(boom(3.0), snap(ph("s1-gancho", 3)) - fr(6), 0.55)

    # Nova York: barris rolando, gaivotas, talha
    bus.add(barrel_roll(5.2), s["s2-partida"] + 0.1, 0.15, pan=-0.2)
    for k in np.arange(0.6, 10, 2.3):
        bus.add(gull(), s["s2-partida"] + k, 0.07, pan=rng.random() * 1.6 - 0.8)
    fam = snap(ph("s2-partida", 1)) - fr(6)
    bus.add(sail_flap(2.4), fam + fr(70), 0.22)
    for k in np.arange(0.2, 2.4, 0.5):
        bus.add(step(), fam + k, 0.18, pan=0.2)

    # encontro: remos e subida
    board = snap(ph("s3-encontro", 1)) - fr(4)
    for k in np.arange(0.2, fr(50), 1.3):
        bus.add(splash(0.3), board + k, 0.13, pan=-0.2)
    bus.add(creak(0.9, 350, 35), board + fr(52), 0.18)
    # convés e porta
    s4 = snap(s["s4-cabine"])
    for k in np.arange(0.1, fr(36), 0.42):
        bus.add(step(), s4 + k, 0.22, pan=-0.1)
    bus.add(creak(1.4, 300, 45), s4 + fr(40), 0.38, pan=0.2)
    cab = snap(ph("s4-cabine", 1)) + fr(8)
    for k in np.arange(0.2, 2.0, 0.5):
        bus.add(step(), cab + k, 0.16)
    bus.add(creak(2.0, 200, 25), cab + 2.4, 0.12)

    # pistas
    s5 = snap(s["s5-pistas"])
    for k in np.arange(0.1, fr(34), 0.45):
        bus.add(step(), s5 + k, 0.2)
    bus.add(creak(0.8, 500, 60), s5 + fr(40), 0.12)
    inst = snap(ph("s5-pistas", 0)) + fr(70)
    bus.add(click(), inst + fr(8), 0.45)
    bus.add(creak(0.5, 700, 80), inst + fr(10), 0.12)
    hold = snap(ph("s5-pistas", 1))
    for k in np.arange(0.0, fr(48), 0.35):
        bus.add(creak(0.2, 380, 50), hold + k, 0.09)
    bus.add(splash(0.6), hold + fr(46), 0.3)
    bus.add(fade(bp(noise(2.0), 300, 1500) * 0.5, 0.2, 0.5), hold + fr(48), 0.08)
    pump = snap(ph("s5-pistas", 1)) + fr(57)
    bus.add(clank(), pump + 0.1, 0.25)

    # hipótese
    s6 = snap(s["s6-hipotese"])
    bus.add(thunder(), s6 + 0.1, 0.4)
    bus.add(creak(1.0, 260, 40), s6 + 0.3, 0.15)
    ab = snap(ph("s6-hipotese", 0)) + fr(70)
    for k in np.arange(0.0, 2.3, 0.18):
        bus.add(step(), ab + k, 0.14, pan=rng.random() - 0.5)
    away = snap(ph("s6-hipotese", 1))
    for k in np.arange(0.2, 4.6, 1.3):
        bus.add(splash(0.3), away + k, 0.16)
    bus.add(thunder(), snap(ph("s6-hipotese", 2)) + 0.6, 0.22)

    # transições
    for k in (s["s2-partida"], s["s3-encontro"], s["s6-hipotese"], s["s7-final"], ph("s7-final", 1)):
        bus.add(whoosh(1.1), snap(k) - 0.55, 0.16)

    # Haiti: impacto no recife
    bus.add(crash(), impact, 0.5)
    bus.add(creak(2.5, 160, 40), impact + 0.8, 0.25)
    # boom do título final
    bus.add(boom(3.5), snap(ph("s7-final", 1)) + fr(20), 0.5)
    return bus.stereo()


def main():
    voice, vsr = sf.read(OUT / "narracao.wav", dtype="float32")
    if vsr != SR:
        voice = signal.resample_poly(voice, SR, vsr)
    v = np.zeros(N)
    v[: len(voice)] = voice[:N]

    music = build_music()
    sfx = build_sfx()

    # envelope da voz para ducking
    e = np.abs(v)
    e = signal.sosfiltfilt(signal.butter(2, 3, fs=SR, output="sos"), e)
    e = np.clip(e / (np.percentile(e[e > 1e-4], 90) + 1e-9), 0, 1)
    # ducking com antecipação (0,15 s) e retenção (0,7 s): o fundo só volta a subir
    # depois que a frase termina (não "come" as últimas sílabas)
    gate = (e > 0.08).astype(float)
    pre, hold = int(0.15 * SR), int(0.7 * SR)
    gate = maximum_filter1d(gate, size=pre + hold, origin=(hold - pre) // 2)
    k = signal.windows.hann(int(0.25 * SR))
    e = np.clip(np.convolve(gate, k / k.sum(), mode="same"), 0, 1)
    duck_music = 1 - 0.72 * e
    duck_sfx = 1 - 0.62 * e

    music = norm(music, 1.0) * 0.30
    sfx = norm(sfx, 1.0) * 0.55
    mix = (
        np.stack([v, v], axis=1) * 0.95
        + music * duck_music[:, None]
        + sfx * duck_sfx[:, None]
    )
    # fade-out final e limitador suave
    n_end = int(0.8 * SR)
    end = int(DUR * SR)
    mix[end - n_end : end] *= np.linspace(1, 0, n_end)[:, None]
    mix[end:] = 0
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = norm(mix, 0.95)

    sf.write(OUT / "trilha.wav", norm(music, 0.9), SR)
    sf.write(OUT / "efeitos.wav", norm(sfx, 0.9), SR)
    sf.write(OUT / "mix.wav", mix[: int((DUR + 0.05) * SR)], SR, subtype="PCM_16")

    def rms_db(x):
        return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)

    speech = e > 0.5
    m_mono = (music * duck_music[:, None]).mean(1)
    s_mono = (sfx * duck_sfx[:, None]).mean(1)
    print("voz (trechos falados):", round(rms_db(v[speech] * 0.95), 1), "dBFS")
    print("trilha sob a voz:", round(rms_db(m_mono[speech]), 1), "dBFS")
    print("efeitos sob a voz:", round(rms_db(s_mono[speech]), 1), "dBFS")
    print("mix salvo:", OUT / "mix.wav", round(DUR, 2), "s")


if __name__ == "__main__":
    main()

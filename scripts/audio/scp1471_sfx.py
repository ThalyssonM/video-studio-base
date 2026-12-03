#!/usr/bin/env python3
"""
Gera a cama de ambiência + efeitos sonoros da produção "SCP-1471 · MalO".

Tudo é sintetizado (sem samples de terceiros) a partir da folha de deixas
src/compositions/Scp1471Malo/cues.json. Os níveis são relativos à loudness
integrada da narração: cada efeito tem o seu pico de loudness momentânea
(janela de 400 ms, ponderação K) fixado em `level` dB ABAIXO da voz, e a
ambiência fica `ambienceLevel` dB abaixo. A narração não é processada.

Uso:
  python3 scripts/audio/scp1471_sfx.py            # gera public/productions/scp-1471-malo/ambiencia-efeitos.mp3
  python3 scripts/audio/scp1471_sfx.py --report   # também mede voz, cama e mixagem com ffmpeg (ebur128)

Requer numpy e ffmpeg no PATH.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CUES = ROOT / "src/compositions/Scp1471Malo/cues.json"
OUT_DIR = ROOT / "public/productions/scp-1471-malo"
NARRATION = OUT_DIR / "narracao.mp3"
BED_MP3 = OUT_DIR / "ambiencia-efeitos.mp3"

SR = 44100
RNG = np.random.default_rng(1471)


# --------------------------------------------------------------------------- utilidades

def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def noise(dur: float) -> np.ndarray:
    return RNG.standard_normal(int(dur * SR))


def fft_filter(x: np.ndarray, gain_fn) -> np.ndarray:
    """Filtro estático no domínio da frequência; gain_fn(f) -> ganho linear."""
    n = len(x)
    if n == 0:
        return x
    size = 1 << (n - 1).bit_length()
    spec = np.fft.rfft(x, size)
    f = np.fft.rfftfreq(size, 1 / SR)
    return np.fft.irfft(spec * gain_fn(f), size)[:n]


def lowpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def bandpass(x, lo, hi, order=2):
    return highpass(lowpass(x, hi, order), lo, order)


def pink(dur: float) -> np.ndarray:
    return fft_filter(noise(dur), lambda f: 1 / np.sqrt(np.maximum(f, 20.0)))


def env_ad(n: int, attack: float, decay: float) -> np.ndarray:
    """Envelope ataque linear + decaimento exponencial (segundos)."""
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / max(decay, 1e-4))


def env_hann(n: int) -> np.ndarray:
    return np.hanning(n) if n > 1 else np.ones(n)


def fade(x: np.ndarray, fin: float = 0.005, fout: float = 0.01) -> np.ndarray:
    y = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a > 0:
        y[:a] *= np.linspace(0, 1, a)
    if b > 0:
        y[-b:] *= np.linspace(1, 0, b)
    return y


def damped(freq: float, dur: float, decay: float, phase: float = 0.0) -> np.ndarray:
    t = t_axis(dur)
    return np.sin(2 * np.pi * freq * t + phase) * np.exp(-t / decay)


# --------------------------------------------------------------------------- loudness (BS.1770, aproximação)

def k_weight(x: np.ndarray) -> np.ndarray:
    """Ponderação K aproximada em magnitude: prateleira +4 dB acima de ~1,7 kHz e passa-altas em 38 Hz."""
    def g(f):
        shelf = 1 + (10 ** (4 / 20) - 1) / (1 + (1681.97 / np.maximum(f, 1e-3)) ** 2)
        hp = 1 / np.sqrt(1 + (38.13 / np.maximum(f, 1e-3)) ** 4)
        return shelf * hp
    return fft_filter(x, g)


def momentary_max(x: np.ndarray) -> float:
    """Maior loudness momentânea (400 ms, passo de 100 ms), em LUFS, de um sinal mono."""
    y = k_weight(x) ** 2
    win, hop = int(0.4 * SR), int(0.1 * SR)
    if len(y) < win:
        y = np.pad(y, (0, win - len(y)))
    c = np.concatenate([[0.0], np.cumsum(y)])
    starts = np.arange(0, len(y) - win + 1, hop)
    ms = (c[starts + win] - c[starts]) / win
    return -0.691 + 10 * np.log10(max(ms.max(), 1e-12))


def integrated(x: np.ndarray) -> float:
    """Loudness integrada com portas absoluta (-70) e relativa (-10), mono."""
    y = k_weight(x) ** 2
    win, hop = int(0.4 * SR), int(0.1 * SR)
    c = np.concatenate([[0.0], np.cumsum(y)])
    starts = np.arange(0, len(y) - win + 1, hop)
    ms = (c[starts + win] - c[starts]) / win
    lk = -0.691 + 10 * np.log10(np.maximum(ms, 1e-12))
    ms = ms[lk > -70]
    rel = -0.691 + 10 * np.log10(ms.mean()) - 10
    lk = -0.691 + 10 * np.log10(np.maximum(ms, 1e-12))
    return -0.691 + 10 * np.log10(ms[lk > rel].mean())


# --------------------------------------------------------------------------- efeitos

def sfx_buzz(_d):
    # Vibração: dois pulsos curtos de ~170 Hz, abafados (o celular está na mão / na mesa).
    out = np.zeros(int(0.55 * SR))
    for start in (0.0, 0.26):
        t = t_axis(0.17)
        tone = np.sign(np.sin(2 * np.pi * 168 * t)) * 0.6 + np.sin(2 * np.pi * 336 * t) * 0.3
        s = int(start * SR)
        out[s:s + len(t)] += tone * env_hann(len(t))
    return lowpass(out, 900)


def sfx_chime(_d):
    # Notificação discreta: duas notas suaves com harmônico frio.
    out = np.zeros(int(1.2 * SR))
    for start, f in ((0.0, 1046.5), (0.11, 1396.9)):
        s = int(start * SR)
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        note = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.01 * t)
        out[s:s + n] += note * env_ad(n, 0.004, 0.28)
    return lowpass(out, 5000)


def sfx_tap(_d):
    n = int(0.03 * SR)
    return bandpass(noise(0.03), 1500, 6000) * env_ad(n, 0.0005, 0.004)


def sfx_soft_pop(_d):
    t = t_axis(0.12)
    f = 620 * np.exp(-t * 9) + 260
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env_ad(len(t), 0.003, 0.035)


def sfx_whoosh(_d):
    dur = 0.9
    n = int(dur * SR)
    x = noise(dur)
    lo = bandpass(x, 150, 900)
    hi = bandpass(x, 700, 3500)
    k = np.linspace(0, 1, n)
    y = lo * (1 - k) + hi * k * 0.6
    return y * np.sin(np.pi * k) ** 2


def sfx_shutter(_d):
    out = np.zeros(int(0.15 * SR))
    for start in (0.0, 0.055):
        s = int(start * SR)
        click = bandpass(noise(0.03), 1200, 7000) * env_ad(int(0.03 * SR), 0.0005, 0.005)
        ring = damped(2600, 0.03, 0.006) * 0.4
        seg = click + ring
        out[s:s + len(seg)] += seg
    return out


def sfx_swipe(_d):
    dur = 0.22
    n = int(dur * SR)
    return bandpass(noise(dur), 1800, 7000) * env_hann(n) ** 1.5


def sfx_breath(_d):
    # Respiração lenta e grave da criatura: ar filtrado + leve rosnado modulado.
    dur = 1.9
    n = int(dur * SR)
    t = np.arange(n) / SR
    air = bandpass(noise(dur), 180, 900)
    air = air * (0.55 + 0.45 * np.sin(2 * np.pi * 0.9 * t))
    growl = np.sin(2 * np.pi * 52 * t + 0.6 * np.sin(2 * np.pi * 7 * t)) * 0.25
    growl = lowpass(growl * (1 + 0.5 * noise(dur) * 0.2), 300)
    shape = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (air + growl) * shape


def sfx_power_off(_d):
    t = t_axis(0.5)
    f = 420 * np.exp(-t * 6) + 60
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * env_ad(len(t), 0.005, 0.16)
    click = np.zeros_like(tone)
    c = bandpass(noise(0.01), 2000, 6000) * env_ad(int(0.01 * SR), 0.0005, 0.002)
    click[: len(c)] += c * 0.6
    return tone + click


def sfx_timelapse(d):
    # Relógio acelerando e desacelerando (tique-taque), com sopro de ar.
    dur = float(d.get("duration", 1.5))
    n = int(dur * SR)
    out = np.zeros(n + int(0.05 * SR))
    tick = damped(3100, 0.02, 0.0035) + bandpass(noise(0.02), 2000, 6000) * env_ad(int(0.02 * SR), 0.0003, 0.002) * 0.5
    t, k = 0.0, 0
    while t < dur:
        speed = np.sin(np.pi * t / dur)  # 0 → 1 → 0
        rate = 3 + 26 * speed
        s = int(t * SR)
        amp = 0.8 if k % 2 == 0 else 0.55
        out[s:s + len(tick)] += tick[: len(out) - s] * amp
        t += 1 / rate
        k += 1
    air = bandpass(noise(len(out) / SR), 300, 2500) * 0.12
    air *= np.sin(np.pi * np.linspace(0, 1, len(out))) ** 2
    return out + air


def sfx_drop(_d):
    thud = damped(110, 0.14, 0.03) + 0.5 * damped(240, 0.14, 0.018)
    clack = bandpass(noise(0.14), 800, 4000) * env_ad(int(0.14 * SR), 0.0005, 0.008) * 0.5
    return thud + clack


def sfx_drawer(_d):
    dur = 0.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    rough = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * t + np.sin(2 * np.pi * 5 * t)))
    slide = bandpass(noise(dur), 200, 1500) * rough * np.clip(1 - t / 0.42, 0, 1) * np.clip(t / 0.05, 0, 1)
    out = np.concatenate([slide, np.zeros(int(0.2 * SR))])
    s = int(0.42 * SR)
    th = damped(95, 0.2, 0.04) + 0.4 * damped(210, 0.2, 0.02)
    out[s:s + len(th)] += th * 1.2
    return out


def sfx_knock(_d):
    # Batida em madeira: corpo grave + transiente seco, sem "estalo" agressivo.
    body = damped(165, 0.18, 0.035) + 0.6 * damped(380, 0.18, 0.02) + 0.25 * damped(760, 0.18, 0.01)
    trans = bandpass(noise(0.18), 400, 2500) * env_ad(int(0.18 * SR), 0.0005, 0.006) * 0.6
    return lowpass(body + trans, 3000)


def sfx_step(_d):
    thud = damped(80, 0.2, 0.04)
    scuff = bandpass(noise(0.2), 300, 2000) * env_ad(int(0.2 * SR), 0.01, 0.05) * 0.4
    return lowpass(thud + scuff, 2200)


def sfx_creak(_d):
    # Rangido: trem de pulsos irregulares (stick-slip) excitando uma ressonância de madeira.
    dur = 0.8
    n = int(dur * SR)
    imp = np.zeros(n)
    t = 0.02
    while t < dur - 0.02:
        imp[int(t * SR)] = 1.0 * (0.6 + 0.4 * RNG.random())
        rate = 38 + 20 * np.sin(np.pi * t / dur) + RNG.normal(0, 4)
        t += 1 / max(rate, 10)
    res = damped(720, 0.03, 0.006) + 0.6 * damped(1340, 0.03, 0.004)
    y = np.convolve(imp, res)[:n]
    return bandpass(y, 300, 3000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7


def sfx_swell(d):
    # Massa grave que cresce devagar até o corte para o preto (sem pico súbito).
    dur = float(d.get("duration", 2.0))
    n = int(dur * SR)
    t = np.arange(n) / SR
    drone = (
        np.sin(2 * np.pi * 55 * t)
        + 0.7 * np.sin(2 * np.pi * 55.7 * t)
        + 0.35 * np.sin(2 * np.pi * 82.5 * t)
        + 0.2 * np.sin(2 * np.pi * 110.4 * t)
    )
    air = bandpass(noise(dur), 100, 600) * 0.5
    shape = (t / dur) ** 2
    y = (drone + air) * shape
    # termina junto com o corte para o preto: rampa curta para zero
    return fade(y, 0.01, 0.06)


SFX = {
    "buzz": sfx_buzz,
    "chime": sfx_chime,
    "tap": sfx_tap,
    "softPop": sfx_soft_pop,
    "whoosh": sfx_whoosh,
    "shutter": sfx_shutter,
    "swipe": sfx_swipe,
    "breath": sfx_breath,
    "powerOff": sfx_power_off,
    "timelapse": sfx_timelapse,
    "drop": sfx_drop,
    "drawer": sfx_drawer,
    "knock": sfx_knock,
    "step": sfx_step,
    "creak": sfx_creak,
    "swell": sfx_swell,
}


# --------------------------------------------------------------------------- ambiências

def amb_room(dur: float) -> np.ndarray:
    # Tom de quarto: ar grave + zumbido elétrico quase inaudível + drone escuro muito baixo.
    t = t_axis(dur)
    air = lowpass(pink(dur), 350) * 1.0
    hum = (np.sin(2 * np.pi * 60 * t) + 0.3 * np.sin(2 * np.pi * 120 * t)) * 0.05
    drone = (np.sin(2 * np.pi * 49 * t) + 0.8 * np.sin(2 * np.pi * 49.4 * t + 1.1)) * 0.06
    drone *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * t)
    return air + hum + drone


def amb_exterior(dur: float) -> np.ndarray:
    # Noite de rua: vento leve com respiração lenta + rumor distante.
    t = t_axis(dur)
    wind = bandpass(pink(dur), 150, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + np.sin(2 * np.pi * 0.05 * t)))
    rumble = lowpass(pink(dur), 120) * 0.8
    return wind + rumble


def amb_police(dur: float) -> np.ndarray:
    # Delegacia: lâmpadas fluorescentes (120 Hz e harmônicos) + ar condicionado.
    t = t_axis(dur)
    buzz = sum(np.sin(2 * np.pi * 120 * k * t) / k for k in (1, 2, 3, 4)) * 0.08
    hvac = bandpass(pink(dur), 80, 900) * 0.9
    return hvac + lowpass(buzz, 900)


AMB = {"room": amb_room, "exterior": amb_exterior, "police": amb_police}


# --------------------------------------------------------------------------- montagem

def place(bed: np.ndarray, x: np.ndarray, at: float) -> None:
    s = int(round(at * SR))
    if s >= len(bed):
        return
    e = min(len(bed), s + len(x))
    bed[s:e] += x[: e - s]


def read_audio_mono(path: Path) -> np.ndarray:
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "n.wav"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(wav)],
            check=True,
        )
        with wave.open(str(wav)) as w:
            data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return data.astype(np.float64) / 32768.0


def write_wav(path: Path, x: np.ndarray) -> None:
    y = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


def ebur128(path: Path) -> str:
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    lines = r.stderr.splitlines()
    keep = [ln.strip() for ln in lines if ln.strip().startswith(("I:", "Peak:", "LRA:"))]
    return " | ".join(keep[-3:])


def build(report: bool) -> None:
    cues = json.loads(CUES.read_text(encoding="utf-8"))
    total = float(cues["durationSeconds"])
    cut = float(cues["cutToBlackSeconds"])
    voice = read_audio_mono(NARRATION)
    voice_lufs = integrated(voice)
    print(f"narração: {voice_lufs:.1f} LUFS integrados (medido aqui; referência dos níveis)")

    n = int(total * SR)
    bed = np.zeros(n)

    # Ambiência: cada trecho normalizado à mesma loudness, com fusões de 0,5 s.
    xf = 0.5
    for seg in cues["ambience"]:
        amb_target = voice_lufs - float(seg.get("level", cues["ambienceLevel"]))
        a, b = float(seg["from"]), float(seg["to"])
        dur = b - a + xf
        x = AMB[seg["kind"]](dur)
        x *= 10 ** ((amb_target - integrated(x)) / 20)
        ramp = int(xf * SR)
        x[:ramp] *= np.linspace(0, 1, ramp) if a > 0 else 1
        x[-ramp:] *= np.linspace(1, 0, ramp)
        place(bed, x, max(0.0, a - xf / 2))

    # Efeitos: pico de loudness momentânea = voz − level.
    print("efeitos (pico momentâneo relativo à voz):")
    for cue in cues["sfx"]:
        x = SFX[cue["type"]](cue)
        x = fade(x, 0.002, 0.01)
        target = voice_lufs - float(cue["level"])
        x *= 10 ** ((target - momentary_max(x)) / 20)
        place(bed, x, float(cue["t"]))
        print(f"  {cue['id']:<12} {cue['type']:<10} t={cue['t']:>6.2f}s  {-float(cue['level']):+.0f} dB")

    # Corte para o preto: silêncio total depois do corte (com rampa de 40 ms).
    c = int(cut * SR)
    r = int(0.04 * SR)
    bed[c - r : c] *= np.linspace(1, 0, r)
    bed[c:] = 0.0

    peak = np.abs(bed).max()
    if peak > 0.5:
        sys.exit(f"pico da cama alto demais ({20*np.log10(peak):.1f} dBFS): revise os níveis")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "bed.wav"
        write_wav(wav, bed)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "160k", str(BED_MP3)],
            check=True,
        )
        print(f"cama gravada em {BED_MP3.relative_to(ROOT)}")

        if report:
            mix = np.zeros(n)
            mix[: len(voice)] += voice[:n]
            mix += bed
            mwav = Path(td) / "mix.wav"
            write_wav(mwav, mix)
            print("medições (ffmpeg ebur128):")
            print("  voz :", ebur128(NARRATION))
            print("  cama:", ebur128(wav))
            print("  mix :", ebur128(mwav))
            # Voz em primeiro plano o tempo todo: compara loudness de curto prazo (3 s) voz × cama.
            win, hop = 3 * SR, SR // 2
            vk, bk = k_weight(np.pad(voice, (0, max(0, n - len(voice))))[:n]) ** 2, k_weight(bed) ** 2
            cv, cb = np.concatenate([[0], np.cumsum(vk)]), np.concatenate([[0], np.cumsum(bk)])
            worst = 99.0
            for s in range(0, n - win, hop):
                v = (cv[s + win] - cv[s]) / win
                b = (cb[s + win] - cb[s]) / win
                if v > 10 ** ((voice_lufs - 10 + 0.691) / 10) and b > 0:
                    worst = min(worst, 10 * np.log10(v / b))
            print(f"  menor distância voz→cama em janelas de 3 s com fala: {worst:.1f} dB")
            print(f"  pico momentâneo da cama: {momentary_max(bed) - voice_lufs:+.1f} dB em relação à voz")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--report", action="store_true", help="mede voz, cama e mixagem")
    build(ap.parse_args().report)

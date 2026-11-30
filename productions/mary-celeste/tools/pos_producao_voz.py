"""Pós-produção: troca a narração do vídeo já renderizado pela voz do ElevenLabs.

Não renderiza cenas nem legendas de novo. As legendas estão gravadas na imagem do MP4,
nos tempos das frases da narração anterior (timing.json). Por isso cada frase da nova voz
é encaixada no tempo da frase correspondente:
  1. a frase nova começa no mesmo instante da antiga (até 0,15 s antes, se precisar de espaço);
  2. se não couber até a próxima frase, as pausas internas são encurtadas;
  3. só se ainda faltar espaço, a frase é acelerada (rubberband, sem alterar o tom).
Depois, a voz é mixada com os stems já existentes (trilha.wav e efeitos.wav), com o mesmo
ducking da mixagem original, e o áudio novo substitui o antigo no MP4 (vídeo copiado sem
recodificar).

Uso:
  python3 productions/mary-celeste/tools/pos_producao_voz.py <video_original.mp4> <saida.mp4>
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

ROOT = Path(__file__).resolve().parents[3]
PROD = ROOT / "productions" / "mary-celeste"
PUB = ROOT / "public" / "productions" / "mary-celeste"
SRC = PROD / "audio_fonte" / "narracao_elevenlabs.mp3"
SR = 44100

# Trechos de fala da gravação do ElevenLabs (segundos), uma linha por frase do roteiro.
# Medidos com detecção de silêncio (-45 dB, 0,2 s) e conferidos por transcrição (Whisper).
# Cada frase pode ter mais de um trecho (pausas internas).
NEW_PHRASES = [
    [(0.00, 3.23)],
    [(3.61, 6.74)],
    [(7.22, 8.19)],
    [(8.61, 9.77)],
    [(10.24, 16.09)],
    [(16.45, 16.97), (17.17, 18.72), (18.92, 19.58), (19.80, 22.50)],
    [(22.88, 27.92)],
    [(28.32, 31.24)],
    [(31.70, 33.29)],
    [(33.68, 38.58)],
    [(38.95, 41.20), (41.46, 42.73), (42.94, 43.75)],
    [(44.09, 44.63), (44.83, 46.45), (46.76, 48.19)],
    [(48.60, 49.32), (49.64, 53.21)],
    [(53.56, 55.55)],
    [(55.91, 57.20), (57.41, 59.12)],
    [(59.60, 65.63)],
    [(65.99, 67.96), (68.27, 70.11)],
]
PAD = 0.04  # margem para não cortar consoantes
MIN_PAUSE = 0.12  # pausa interna mínima depois de encurtada
EARLY = 0.15  # quanto a frase pode começar antes da legenda
GAP = 0.12  # folga antes da próxima frase


def load_source():
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(SRC), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).copy()


def stretch(x, tempo):
    if tempo <= 1.001:
        return x
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(a, x, SR)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(a), "-af", f"rubberband=tempo={tempo:.4f}:transients=crisp", str(b)],
            check=True,
        )
        y, _ = sf.read(b, dtype="float32")
    return y


def build_voice(duration):
    src = load_source()
    timing = json.loads((PUB / "timing.json").read_text(encoding="utf-8"))
    old = [p for s in timing["segments"] for p in s["phrases"]]
    assert len(old) == len(NEW_PHRASES), "número de frases diferente do roteiro"
    out = np.zeros(int((duration + 1) * SR), np.float32)
    report = []
    prev_end = 0.0
    for i, (p, parts) in enumerate(zip(old, NEW_PHRASES)):
        nxt = old[i + 1]["start"] - GAP if i + 1 < len(old) else duration - 0.5
        start = max(prev_end + 0.08, p["start"] - EARLY) if i else p["start"]
        start = min(start, p["start"])
        window = nxt - start
        cut = lambda a, b: src[int(max(0, a - PAD) * SR) : int(min(len(src) / SR, b + PAD) * SR)]
        speech = [cut(a, b) for a, b in parts]
        pauses = [parts[k + 1][0] - parts[k][1] for k in range(len(parts) - 1)]
        natural = sum(len(s) for s in speech) / SR + sum(pauses)
        start = p["start"] if natural <= nxt - p["start"] else start
        window = nxt - start
        if natural > window and pauses:
            excess = natural - window
            shrinkable = sum(max(0, q - MIN_PAUSE) for q in pauses)
            k = min(1, excess / shrinkable) if shrinkable > 0 else 0
            pauses = [q - max(0, q - MIN_PAUSE) * k for q in pauses]
        seg = speech[0]
        for q, s in zip(pauses, speech[1:]):
            seg = np.concatenate([seg, np.zeros(int(max(0, q - 2 * PAD) * SR), np.float32), s])
        tempo = max(1.0, (len(seg) / SR) / window)
        seg = stretch(seg, tempo)
        i0 = int(start * SR)
        out[i0 : i0 + len(seg)] += seg[: len(out) - i0]
        prev_end = start + len(seg) / SR
        report.append(
            {
                "text": p["text"],
                "start": round(start, 3),
                "end": round(prev_end, 3),
                "captionStart": p["start"],
                "tempo": round(tempo, 3),
            }
        )
    out = out[: int(duration * SR)]
    out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
    return out, report


def main():
    video_in, video_out = Path(sys.argv[1]), Path(sys.argv[2])
    duration = float(
        subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video_in)],
            capture_output=True,
            text=True,
            check=True,
        ).stdout
    )
    voice, report = build_voice(duration)
    sf.write(PUB / "narracao_elevenlabs_alinhada.wav", voice, SR)
    (PUB / "narracao_elevenlabs_alinhamento.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # stems existentes (gravados normalizados a 0,9 por gerar_audio.py)
    music, _ = sf.read(PUB / "trilha.wav", dtype="float32")
    sfx, _ = sf.read(PUB / "efeitos.wav", dtype="float32")
    n = len(voice)
    music = music[:n] / 0.9 * 0.30
    sfx = sfx[:n] / 0.9 * 0.55
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
        sfx = np.pad(sfx, ((0, n - len(sfx)), (0, 0)))

    # mesmo ducking da mixagem original (antecipação 0,15 s, retenção 0,7 s)
    e = np.abs(voice)
    e = signal.sosfiltfilt(signal.butter(2, 3, fs=SR, output="sos"), e)
    e = np.clip(e / (np.percentile(e[e > 1e-4], 90) + 1e-9), 0, 1)
    gate = (e > 0.08).astype(float)
    pre, hold = int(0.15 * SR), int(0.7 * SR)
    gate = maximum_filter1d(gate, size=pre + hold, origin=(hold - pre) // 2)
    k = signal.windows.hann(int(0.25 * SR))
    e = np.clip(np.convolve(gate, k / k.sum(), mode="same"), 0, 1)
    duck_music = 1 - 0.72 * e
    duck_sfx = 1 - 0.62 * e

    mix = np.stack([voice, voice], 1) * 0.95 + music * duck_music[:, None] + sfx * duck_sfx[:, None]
    n_end = int(0.45 * SR)  # fade curto: a última frase termina perto do fim
    mix[-n_end:] *= np.linspace(1, 0, n_end)[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.95
    mix_path = PUB / "mix_elevenlabs.wav"
    sf.write(mix_path, mix, SR, subtype="PCM_16")

    def rms_db(x):
        return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)

    speech = e > 0.5
    print("voz (trechos falados):", round(rms_db(voice[speech] * 0.95), 1), "dBFS")
    print("trilha sob a voz:", round(rms_db((music * duck_music[:, None]).mean(1)[speech]), 1), "dBFS")
    print("efeitos sob a voz:", round(rms_db((sfx * duck_sfx[:, None]).mean(1)[speech]), 1), "dBFS")
    for r in report:
        print(f"{r['start']:6.2f}-{r['end']:6.2f}  legenda {r['captionStart']:6.2f}  x{r['tempo']:.2f}  {r['text'][:45]}")

    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", str(video_in), "-i", str(mix_path),
            "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-ar", "48000", "-shortest", "-movflags", "+faststart", str(video_out),
        ],
        check=True,
    )
    print("vídeo:", video_out)


if __name__ == "__main__":
    main()

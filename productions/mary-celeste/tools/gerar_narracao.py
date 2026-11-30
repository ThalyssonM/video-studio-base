"""Gera a narração pt-BR (Kokoro TTS, local) a partir de narracao.json.

Saídas em public/productions/mary-celeste/:
  narracao.wav     narração completa (24 kHz mono)
  timing.json      início/fim de cada segmento e de cada frase (segundos)

Uso: python3 productions/mary-celeste/tools/gerar_narracao.py <pasta-dos-modelos>
A pasta deve conter kokoro-v1.0.onnx e voices-v1.0.bin (ver COMO_FOI_FEITO.md).
"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[3]
PROD = ROOT / "productions" / "mary-celeste"
OUT = ROOT / "public" / "productions" / "mary-celeste"
models = Path(sys.argv[1])
cfg = json.loads((PROD / "narracao.json").read_text(encoding="utf-8"))
k = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))

SR = 24000
def silence(s): return np.zeros(int(round(s * SR)), dtype=np.float32)

def trim(a, thr=0.008):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    s = max(0, idx[0] - int(0.02 * SR)); e = min(len(a), idx[-1] + int(0.06 * SR))
    return a[s:e]

parts, t = [], 0.0
timing = {"sampleRate": SR, "segments": []}
for seg in cfg["segments"]:
    lead = seg.get("leadIn", 0.0)
    parts.append(silence(lead)); t += lead
    s0 = t; phrases = []
    for i, p in enumerate(seg["phrases"]):
        a, sr = k.create(p, voice=cfg["voice"], speed=cfg["speed"], lang=cfg["lang"])
        assert sr == SR
        a = trim(a.astype(np.float32))
        phrases.append({"text": p, "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
        parts.append(a); t += len(a) / SR
        if i < len(seg["phrases"]) - 1:
            g = cfg["gapBetweenPhrases"] + (0.15 if p.endswith((".", "...")) else 0.0)
            parts.append(silence(g)); t += g
    tail = seg.get("tail", 0.4)
    parts.append(silence(tail)); t += tail
    timing["segments"].append({"id": seg["id"], "start": round(s0 - lead, 3), "end": round(t, 3), "phrases": phrases})
    print(f"{seg['id']}: {s0 - lead:6.2f} -> {t:6.2f}")

audio = np.concatenate(parts)
peak = np.max(np.abs(audio)); audio = audio / peak * 0.89
OUT.mkdir(parents=True, exist_ok=True)
sf.write(OUT / "narracao.wav", audio, SR)
timing["duration"] = round(t, 3)
(OUT / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2), encoding="utf-8")
print("total", round(t, 2), "s")

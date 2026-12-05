"""Audita a narração: transcreve cada frase com ASR e compara com o roteiro.

Modelo: NVIDIA Parakeet TDT 0.6B v3 (multilíngue, inclui português), versão
int8 do sherpa-onnx (github.com/k2-fsa/sherpa-onnx, release asr-models).
Serve para conferir a pronúncia (palavras que o ASR não reconhece costumam
ser palavras mal pronunciadas) e se nenhuma frase foi cortada.

Uso: python -I auditar_narracao.py NARRACAO_WAV TEMPOS_JSON PASTA_MODELO [SAIDA_JSON]
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

NUMEROS = {
    "2": "dois", "5": "cinco", "6": "seis", "10": "dez", "11": "onze", "13": "treze",
    "19": "dezenove", "20": "vinte", "22": "vinte e dois", "24": "vinte e quatro",
    "90": "noventa", "12": "doze",
}


def normaliza(texto: str) -> list[str]:
    t = texto.lower()
    t = re.sub(r"\d+", lambda m: f" {NUMEROS.get(m.group(0), m.group(0))} ", t)
    t = unicodedata.normalize("NFKD", t)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    return t.split()


def wer(ref: list[str], hip: list[str]) -> float:
    d = np.zeros((len(ref) + 1, len(hip) + 1), dtype=int)
    d[:, 0] = range(len(ref) + 1)
    d[0, :] = range(len(hip) + 1)
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hip) + 1):
            d[i, j] = min(
                d[i - 1, j] + 1,
                d[i, j - 1] + 1,
                d[i - 1, j - 1] + (ref[i - 1] != hip[j - 1]),
            )
    return d[-1, -1] / max(1, len(ref))


def main():
    wav, tempos_json, pasta = sys.argv[1:4]
    saida = sys.argv[4] if len(sys.argv) > 4 else None
    import sherpa_onnx

    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=f"{pasta}/encoder.int8.onnx",
        decoder=f"{pasta}/decoder.int8.onnx",
        joiner=f"{pasta}/joiner.int8.onnx",
        tokens=f"{pasta}/tokens.txt",
        model_type="nemo_transducer",
        num_threads=4,
    )
    audio, sr = sf.read(wav, dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    audio16 = resample_poly(audio, 1, sr // 16000).astype(np.float32)
    with open(tempos_json, encoding="utf-8") as f:
        tempos = json.load(f)
    resultados = []
    soma = 0.0
    n = 0
    for cena in tempos["cenas"]:
        for fr in cena["frases"]:
            a = int(max(0, fr["inicio"] - 0.08) * 16000)
            b = int((fr["fim"] + 0.15) * 16000)
            s = rec.create_stream()
            s.accept_waveform(16000, audio16[a:b])
            rec.decode_stream(s)
            hip = s.result.text.strip()
            e = wer(normaliza(fr["falado"]), normaliza(hip))
            e2 = wer(normaliza(fr["texto"]), normaliza(hip))
            soma += min(e, e2)
            n += 1
            resultados.append({"id": fr["id"], "esperado": fr["texto"], "ouvido": hip, "erro": round(min(e, e2), 3)})
            print(f"{fr['id']:>3} {min(e, e2):4.2f} | {hip}")
    print(f"Erro médio (WER aproximado): {soma / n:.3f}")
    if saida:
        with open(saida, "w", encoding="utf-8") as f:
            json.dump({"modelo": "parakeet-tdt-0.6b-v3-int8", "erroMedio": round(soma / n, 3), "frases": resultados}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()

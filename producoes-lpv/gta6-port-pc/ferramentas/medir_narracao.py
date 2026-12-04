"""Mede as tomadas da narração e gera a linha do tempo do vídeo.

Uso: python -I medir_narracao.py <narracao.json> <pasta_audio> <saida_tempos.json>\n\nLê <id>.wav ou <id>.mp3 de cada cena (narração do ElevenLabs).

Para cada cena: duração do arquivo, início/fim da voz e o início de cada frase,
detectado pelas pausas reais da fala (as N-1 pausas mais longas entre o início e o
fim da voz, para N frases). Nenhum áudio é alterado: a cena dura o que a voz dura,
mais um respiro antes e depois.
Cenas sem arquivo recebem uma estimativa marcada como "provisorio".
"""

import json
import os
import re
import sys

import numpy as np
import soundfile as sf

LEAD = 0.45  # respiro antes da fala (s)
TAIL = 0.75  # respiro depois da fala (s)
WORDS_PER_SECOND = 2.3  # estimativa só para cenas ainda sem áudio

spec = json.load(open(sys.argv[1], encoding="utf-8"))
wavdir, outpath = sys.argv[2], sys.argv[3]


def sentences(text):
    return [s for s in re.split(r"(?<=[.?!])\s+", text.strip()) if s]


def analyse(path, n, word_counts):
    x, sr = sf.read(path)
    if x.ndim > 1:
        x = x.mean(axis=1)
    hop = 0.02
    w = int(sr * hop)
    e = np.array([np.sqrt(np.mean(x[i : i + w] ** 2)) for i in range(0, len(x) - w, w)])
    th = e.max() * 0.03
    voiced = np.where(e >= th)[0]
    v0, v1 = voiced[0], voiced[-1] + 1
    pauses, st = [], None
    for i in range(v0, v1 + 1):
        q = i < v1 and e[i] < th
        if q and st is None:
            st = i
        if not q and st is not None:
            if (i - st) * hop >= 0.2:
                pauses.append((st * hop, i * hop))
            st = None
    # Para cada fronteira esperada (proporcional ao nº de palavras), usa a pausa real
    # mais próxima, em ordem. Pausas de vírgula não confundem a divisão.
    words = word_counts
    total_words = sum(words)
    span0, span1 = v0 * hop, v1 * hop
    chosen, last = [], span0
    for k in range(1, n):
        expected = span0 + (span1 - span0) * sum(words[:k]) / total_words
        cands = [p for p in pauses if p[0] > last and p not in chosen]
        # Distância até a fronteira esperada, descontando a duração da pausa:
        # pausas longas são mais prováveis como fim de frase.
        best = min(cands, key=lambda p: abs((p[0] + p[1]) / 2 - expected) - (p[1] - p[0]))
        chosen.append(best)
        last = best[1]
    starts = [v0 * hop] + [p[1] for p in chosen]
    ends = [p[0] for p in chosen] + [v1 * hop]
    return {
        "arquivoSegundos": round(len(x) / sr, 3),
        "vozInicio": round(v0 * hop, 3),
        "vozFim": round(v1 * hop, 3),
        "frases": [[round(a, 3), round(b, 3)] for a, b in zip(starts, ends)],
        "pausasDetectadas": len(pauses),
    }


out = {"lead": LEAD, "tail": TAIL, "cenas": []}
t = 0.0
for cena in spec["cenas"]:
    frs = sentences(cena["texto"])
    # Aceita .wav ou .mp3 (exportação do ElevenLabs); o .wav tem prioridade.
    cands = [os.path.join(wavdir, f"{cena['id']}.{ext}") for ext in ("wav", "mp3")]
    path = next((c for c in cands if os.path.exists(c)), cands[0])
    if os.path.exists(path):
        a = analyse(path, len(frs), [len(f.split()) for f in frs])
        provisorio = False
    else:
        words = [len(s.split()) for s in frs]
        total = sum(words) / WORDS_PER_SECOND + 0.5 * (len(frs) - 1)
        acc, fr = 0.2, []
        for wc in words:
            d = wc / WORDS_PER_SECOND
            fr.append([round(acc, 3), round(acc + d, 3)])
            acc += d + 0.5
        a = {"arquivoSegundos": round(total + 0.4, 3), "vozInicio": 0.2,
             "vozFim": round(acc - 0.5, 3), "frases": fr, "pausasDetectadas": None}
        provisorio = True
    # A cena começa LEAD antes da voz e termina TAIL depois dela (sem cortar o arquivo).
    audio_at = max(0.0, LEAD - a["vozInicio"])
    dur = audio_at + max(a["arquivoSegundos"], a["vozFim"] + TAIL)
    entry = {
        "id": cena["id"],
        "texto": cena["texto"],
        "frasesTexto": frs,
        "inicio": round(t, 3),
        "duracao": round(dur, 3),
        "audioEm": round(audio_at, 3),
        "arquivo": os.path.basename(path),
        "provisorio": provisorio,
        **a,
    }
    out["cenas"].append(entry)
    flag = " (PROVISÓRIO)" if provisorio else ""
    print(f"{cena['id']:15s} {t:7.2f}s +{dur:6.2f}s  frases {len(frs)}{flag}")
    t += dur
out["total"] = round(t, 3)
json.dump(out, open(outpath, "w"), ensure_ascii=False, indent=1)
print(f"TOTAL {t:.2f}s = {int(t // 60)}:{t % 60:05.2f}")

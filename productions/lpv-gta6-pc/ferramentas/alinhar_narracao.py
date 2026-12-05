"""Mede os tempos de uma narração pronta (ex.: ElevenLabs) sem alterar o áudio.

1. Decodifica o arquivo (só para análise) e transcreve com o Parakeet TDT 0.6B v3
   (sherpa-onnx, int8), em janelas de 30 s com sobreposição, guardando o tempo de
   cada token.
2. Alinha, letra a letra, o texto exibido (JSON com cenas e frases) à transcrição:
   cada palavra da tela recebe o início e o fim da palavra falada.
3. Frases com palavras mal reconhecidas são transcritas de novo, sozinhas, e
   realinhadas (a transcrição de um trecho curto costuma acertar mais).
4. Ajusta início e fim de cada frase às pausas reais do áudio (nível < -45 dBFS).

Saída: tempos.json no formato usado pela composição (cenas → frases → palavras),
com "duracao" = duração exata do arquivo de áudio.

Uso: python -I alinhar_narracao.py AUDIO TEXTO_JSON PASTA_MODELO SAIDA_JSON
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unicodedata

import numpy as np

SR = 16000
JANELA, PASSO, MARGEM = 30.0, 24.0, 3.0


def decodifica(caminho: str, sr: int) -> np.ndarray:
    bruto = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", caminho, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(bruto, dtype=np.float32)


def duracao_arquivo(caminho: str) -> float:
    saida = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", caminho],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    return float(saida.strip())


def reconhecedor(pasta: str):
    import sherpa_onnx

    return sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=f"{pasta}/encoder.int8.onnx",
        decoder=f"{pasta}/decoder.int8.onnx",
        joiner=f"{pasta}/joiner.int8.onnx",
        tokens=f"{pasta}/tokens.txt",
        model_type="nemo_transducer",
        num_threads=8,
    )


def tokens_trecho(rec, audio: np.ndarray, t0: float, t1: float) -> list[dict]:
    s = rec.create_stream()
    s.accept_waveform(SR, audio[int(max(0, t0) * SR) : int(t1 * SR)])
    rec.decode_stream(s)
    r = s.result
    durs = list(r.durations)
    return [
        {"tok": tk, "t": max(0, t0) + ts, "d": durs[i] if i < len(durs) else 0.08}
        for i, (tk, ts) in enumerate(zip(r.tokens, r.timestamps))
    ]


def em_palavras(tokens: list[dict]) -> list[dict]:
    palavras: list[dict] = []
    for t in tokens:
        if t["tok"].startswith(" ") or not palavras:
            palavras.append({"w": t["tok"].strip(), "s": t["t"], "e": t["t"] + t["d"]})
        else:
            palavras[-1]["w"] += t["tok"]
            palavras[-1]["e"] = t["t"] + t["d"]
    for a, b in zip(palavras, palavras[1:]):
        a["e"] = min(a["e"], b["s"])
    return palavras


def transcreve(rec, audio: np.ndarray) -> list[dict]:
    total = len(audio) / SR
    tokens: list[dict] = []
    t0 = 0.0
    while t0 < total:
        lo = 0.0 if t0 == 0 else MARGEM
        hi = JANELA if t0 + JANELA >= total else MARGEM + PASSO
        tokens += [t for t in tokens_trecho(rec, audio, t0, t0 + JANELA) if t0 + lo <= t["t"] < t0 + hi]
        t0 += PASSO
    return em_palavras(tokens)


def norm(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", t)


def alinha(ref: str, hip: str) -> list[int]:
    """Para cada letra de ref, o índice da letra igual de hip alinhada (-1 se nenhuma)."""
    n, m = len(ref), len(hip)
    r = np.frombuffer(ref.encode(), dtype=np.uint8)
    h = np.frombuffer(hip.encode(), dtype=np.uint8)
    D = np.zeros((n + 1, m + 1), dtype=np.int32)
    D[0] = np.arange(m + 1)
    idx = np.arange(m + 1)
    for i in range(1, n + 1):
        x = np.empty(m + 1, dtype=np.int32)
        x[0] = i
        x[1:] = np.minimum(D[i - 1, :-1] + (h != r[i - 1]), D[i - 1, 1:] + 1)
        D[i] = idx + np.minimum.accumulate(x - idx)
    par = [-1] * n
    i, j = n, m
    while i > 0 and j > 0:
        if D[i, j] == D[i - 1, j - 1] + (ref[i - 1] != hip[j - 1]):
            if ref[i - 1] == hip[j - 1]:
                par[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif D[i, j] == D[i, j - 1] + 1:
            j -= 1
        else:
            i -= 1
    return par


def cronometra(textos: list[str], asr: list[dict]) -> list[dict]:
    """Início, fim e fração de letras reconhecidas de cada palavra exibida."""
    hip, th, dh = [], [], []
    for p in asr:
        letras = norm(p["w"])
        passo = (p["e"] - p["s"]) / max(1, len(letras))
        for k, c in enumerate(letras):
            hip.append(c)
            th.append(p["s"] + passo * k)
            dh.append(passo)
    ref, dono = [], []
    for k, w in enumerate(textos):
        for c in norm(w) or "x":
            ref.append(c)
            dono.append(k)
    par = alinha("".join(ref), "".join(hip))
    tr = np.full(len(ref), np.nan)
    dr = np.full(len(ref), 0.06)
    for i, j in enumerate(par):
        if j >= 0:
            tr[i], dr[i] = th[j], dh[j]
    ok = ~np.isnan(tr)
    if ok.sum() == 0:
        return []
    tr[~ok] = np.interp(np.flatnonzero(~ok), np.flatnonzero(ok), tr[ok])
    res = []
    for k, w in enumerate(textos):
        letras = [i for i, d in enumerate(dono) if d == k]
        res.append(
            {
                "texto": w,
                "inicio": float(tr[letras[0]]),
                "fim": float(tr[letras[-1]] + dr[letras[-1]]),
                "casadas": sum(1 for i in letras if par[i] >= 0) / len(letras),
            }
        )
    for a, b in zip(res, res[1:]):
        a["fim"] = max(a["inicio"] + 0.04, min(a["fim"], b["inicio"]))
    return res


def pausas(audio: np.ndarray, limiar=-45.0, minimo=0.2) -> list[tuple[float, float]]:
    q = int(0.01 * SR)
    rms = np.sqrt(np.mean(audio[: len(audio) // q * q].reshape(-1, q) ** 2, axis=1) + 1e-12)
    baixo = 20 * np.log10(rms) < limiar
    res, ini = [], None
    for k, b in enumerate(np.append(baixo, False)):
        if b and ini is None:
            ini = k
        elif not b and ini is not None:
            if (k - ini) * 0.01 >= minimo:
                res.append((ini * 0.01, k * 0.01))
            ini = None
    return res


def main():
    audio_path, texto_json, pasta, saida = sys.argv[1:5]
    with open(texto_json, encoding="utf-8") as f:
        roteiro = json.load(f)
    audio = decodifica(audio_path, SR)
    total = duracao_arquivo(audio_path)
    rec = reconhecedor(pasta)
    asr = transcreve(rec, audio)

    frases = [fr for c in roteiro["cenas"] for fr in c["frases"]]
    textos = [w for fr in frases for w in fr["texto"].split()]
    geral = cronometra(textos, asr)
    por_frase: dict[str, list[dict]] = {}
    k = 0
    for fr in frases:
        n = len(fr["texto"].split())
        por_frase[fr["id"]] = geral[k : k + n]
        k += n

    # 2ª passagem: frase com palavra mal reconhecida é transcrita sozinha
    for fr in frases:
        pw = por_frase[fr["id"]]
        if min(p["casadas"] for p in pw) >= 0.5:
            continue
        ini, fim = pw[0]["inicio"] - 0.3, pw[-1]["fim"] + 0.3
        local = cronometra([p["texto"] for p in pw], em_palavras(tokens_trecho(rec, audio, ini, fim)))
        antes = sum(p["casadas"] for p in pw)
        depois = sum(p["casadas"] for p in local)
        if local and depois > antes:
            por_frase[fr["id"]] = local
        print(f"{fr['id']}: 2ª passagem {antes:.1f} → {depois:.1f} letras-palavra reconhecidas")

    sil = pausas(audio)
    cenas = []
    for cena in roteiro["cenas"]:
        lista = []
        for fr in cena["frases"]:
            pw = por_frase[fr["id"]]
            ini, fim = pw[0]["inicio"], pw[-1]["fim"]
            for s0, s1 in sil:  # encaixa a frase nas pausas reais do áudio
                if ini - 0.35 <= s1 <= ini + 0.25:
                    ini = s1
                if fim - 0.15 <= s0 <= fim + 0.35:
                    fim = s0
            pw[0]["inicio"] = min(ini, pw[0]["fim"] - 0.04)
            pw[-1]["fim"] = max(fim, pw[-1]["inicio"] + 0.08)
            lista.append({"id": fr["id"], "texto": fr["texto"], "palavras": pw})
        cenas.append({"id": cena["id"], "emocao": cena.get("emocao", ""), "frases": lista})

    todas = [fr for c in cenas for fr in c["frases"]]
    for a, b in zip(todas, todas[1:]):  # uma frase termina antes de a próxima começar
        a["palavras"][-1]["fim"] = max(a["palavras"][-1]["inicio"] + 0.04, min(a["palavras"][-1]["fim"], b["palavras"][0]["inicio"]))
    for c in cenas:
        c["frases"] = [
            {
                "id": fr["id"],
                "texto": fr["texto"],
                "inicio": round(fr["palavras"][0]["inicio"], 3),
                "fim": round(fr["palavras"][-1]["fim"], 3),
                "palavras": [
                    {"texto": p["texto"], "inicio": round(p["inicio"], 3), "fim": round(p["fim"], 3)}
                    for p in fr["palavras"]
                ],
            }
            for fr in c["frases"]
        ]
    todas = [fr for c in cenas for fr in c["frases"]]
    for i, c in enumerate(cenas):
        c["inicio"] = c["frases"][0]["inicio"]
        c["fim"] = cenas[i + 1]["frases"][0]["inicio"] if i + 1 < len(cenas) else round(total, 4)

    fracas = [
        (fr["id"], p["texto"], round(p["casadas"], 2)) for fr in frases for p in por_frase[fr["id"]] if p["casadas"] < 0.5
    ]
    print("palavras ainda sem correspondência (tempo interpolado):", fracas)
    resultado = {
        "motor": roteiro.get("fonte", ""),
        "transcricao": "parakeet-tdt-0.6b-v3-int8 (sherpa-onnx), alinhamento letra a letra",
        "idioma": "pt-br",
        "duracao": round(total, 4),
        "fimDaFala": todas[-1]["fim"],
        "cenas": cenas,
    }
    with open(saida, "w", encoding="utf-8") as f:
        json.dump(resultado, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()

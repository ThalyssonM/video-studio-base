"""Revisão automática da narração: transcreve cada tomada com Gemini (modelo multimodal)
e compara com o roteiro, procurando palavras cortadas, trocadas ou faltando.

Uso: python -I revisar_narracao.py <narracao.json> <pasta_wav> <saida.json> [ids]
A chave é injetada pelo proxy (segredo de rede); nada de chave no código.
"""

import base64
import difflib
import json
import os
import re
import sys
import time
import urllib.request

MODEL = "gemini-3.5-flash"
spec = json.load(open(sys.argv[1], encoding="utf-8"))
wavdir, outpath = sys.argv[2], sys.argv[3]
only = set(sys.argv[4].split(",")) if len(sys.argv) > 4 else None
url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
results = json.load(open(outpath)) if os.path.exists(outpath) else {}

PROMPT = (
    "Você é revisor de áudio de narração em português do Brasil. Ouça com atenção e "
    "responda SOMENTE com JSON válido, sem markdown, no formato: "
    '{"transcricao": "texto literal exatamente como foi falado", '
    '"palavras_cortadas": ["palavras com início ou fim cortado"], '
    '"ritmo": "natural | apressado | lento", '
    '"pausas_artificiais": ["descrição"], '
    '"problemas": ["pronúncia errada, ruído, palavras a mais ou a menos"]}. '
    "Escreva números como foram falados (por extenso). Seja rigoroso."
)


def norm(t):
    t = t.lower()
    t = re.sub(r"[^\wà-úç ]", " ", t)
    return t.split()


for i, cena in enumerate(spec["cenas"]):
    if only and cena["id"] not in only:
        continue
    path = os.path.join(wavdir, f"{cena['id']}.wav")
    if not os.path.exists(path):
        print(cena["id"], "sem áudio")
        continue
    audio = base64.b64encode(open(path, "rb").read()).decode()
    body = json.dumps(
        {
            "contents": [
                {
                    "parts": [
                        {"inline_data": {"mime_type": "audio/wav", "data": audio}},
                        {"text": PROMPT},
                    ]
                }
            ],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"},
        }
    ).encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=240) as r:
        data = json.load(r)
    rev = json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
    a, b = norm(cena["texto"]), norm(rev.get("transcricao", ""))
    diff = [
        f"{op}: roteiro={' '.join(a[i1:i2])!r} fala={' '.join(b[j1:j2])!r}"
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes()
        if op != "equal"
    ]
    rev["diferencas_roteiro"] = diff
    results[cena["id"]] = rev
    print(cena["id"], "| ritmo:", rev.get("ritmo"), "| cortadas:", rev.get("palavras_cortadas"),
          "| pausas:", rev.get("pausas_artificiais"), "| problemas:", rev.get("problemas"),
          "| diferenças:", diff, flush=True)
    json.dump(results, open(outpath, "w"), ensure_ascii=False, indent=1)
    time.sleep(7)

"""Gera a narração por cena com Gemini TTS (Sadaltager), sem acelerar nem cortar.

Uso: python -I gerar_narracao.py <narracao.json> <pasta_saida> [id1,id2,...]

A chave é injetada pelo proxy (segredo de rede, header x-goog-api-key):
nenhuma chave aparece aqui. Respeita o limite do nível gratuito (pausa entre pedidos).
Sem argumento de ids, gera apenas as cenas que ainda não têm arquivo.
"""

import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
import wave

spec = json.load(open(sys.argv[1], encoding="utf-8"))
outdir = sys.argv[2]
only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
os.makedirs(outdir, exist_ok=True)
url = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    f"{spec['modelo']}:generateContent"
)

first = True
for cena in spec["cenas"]:
    path = os.path.join(outdir, f"{cena['id']}.wav")
    if only is not None and cena["id"] not in only:
        continue
    if only is None and os.path.exists(path):
        continue
    if not first:
        time.sleep(25)
    first = False
    prompt = f"{spec['instrucao']}\n\n{cena['texto']}"
    body = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": spec["voz"]}}
                },
            },
        }
    ).encode()
    req = urllib.request.Request(
        url, data=body, headers={"Content-Type": "application/json"}
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                data = json.load(r)
            part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
            pcm = base64.b64decode(part["data"])
            with wave.open(path, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(24000)
                w.writeframes(pcm)
            print(cena["id"], "ok", round(len(pcm) / 48000, 2), "s", flush=True)
            break
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]
            print(cena["id"], "HTTP", e.code, msg, flush=True)
            if e.code == 429:
                time.sleep(60)
                continue
            sys.exit(1)

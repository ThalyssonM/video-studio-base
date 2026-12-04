import base64, json, sys, time, urllib.request, wave
model, outdir, voices = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
prompt = sys.argv[4]
for i, v in enumerate(voices):
    if i: time.sleep(25)  # respeita o limite do nível gratuito
    body = json.dumps({"contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}}}}).encode()
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=body, headers={"Content-Type": "application/json"})  # chave injetada pelo proxy
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            d = json.load(r)
        pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        with wave.open(f"{outdir}/{v}.wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        print(v, "ok", round(len(pcm) / 48000, 2), "s", flush=True)
    except urllib.error.HTTPError as e:
        print(v, "HTTP", e.code, e.read()[:400], flush=True)
        if e.code in (400, 403): break

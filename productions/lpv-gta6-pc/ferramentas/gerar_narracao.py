"""Gera a narração do LPV · GTA 6 no PC a partir de roteiro.json.

Motor: Kokoro v1.0 (ONNX, roda localmente, licença Apache-2.0), voz pt-BR.
Cada frase é sintetizada separadamente, com a velocidade e a pausa definidas
no roteiro (a interpretação muda conforme a emoção da cena). O modelo é
carregado com uma saída extra, a duração prevista de cada fonema
(/encoder/Clip_output_0), o que dá o tempo exato de cada palavra falada
sem precisar de transcrição.

Uso (Python com kokoro-onnx, onnx, soundfile, numpy, scipy):
  python -I gerar_narracao.py ROTEIRO MODELOS SAIDA_WAV SAIDA_TEMPOS [--voz pm_alex]
    MODELOS: pasta com kokoro-v1.0.onnx e voices-v1.0.bin
             (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0)
Saídas: WAV 48 kHz mono (sem masterização) e JSON com cenas, frases e palavras.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import onnx
import onnxruntime as ort
import soundfile as sf
from scipy.signal import resample_poly

SR_MODELO = 24000
SR_SAIDA = 48000
# Cada unidade de duração do Kokoro equivale a 600 amostras a 24 kHz (1/40 s).
SEG_POR_UNIDADE = 600 / SR_MODELO
DURACAO_NO = "/encoder/Clip_output_0"
PONTUACAO = set(".,!?;:…—\"'«»()¿¡")
ACENTOS = set("ˈˌ")
INICIO = 0.08  # silêncio antes da primeira palavra do vídeo (s)
ANTES = 0.05  # margem antes da primeira palavra de cada frase (s)
DEPOIS = 0.14  # margem depois do último fonema de cada frase (s)


# ---------------------------------------------------------------- fonemas
def cria_g2p():
    """G2P igual ao usado no treino do Kokoro (misaki.espeak.EspeakG2P)."""
    import espeakng_loader
    from phonemizer.backend import EspeakBackend
    from phonemizer.backend.espeak.wrapper import EspeakWrapper

    EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    backend = EspeakBackend(
        language="pt-br",
        preserve_punctuation=True,
        with_stress=True,
        tie="^",
        language_switch="remove-flags",
    )
    e2m = sorted(
        {
            "a^ɪ": "I", "a^ʊ": "W", "d^z": "ʣ", "d^ʒ": "ʤ", "e^ɪ": "A",
            "o^ʊ": "O", "ə^ʊ": "Q", "s^s": "S", "t^s": "ʦ", "t^ʃ": "ʧ",
            "ɔ^ɪ": "Y",
        }.items()
    )

    def g2p(texto: str) -> str:
        ps = backend.phonemize([texto])[0].strip()
        for velho, novo in e2m:
            ps = ps.replace(velho, novo)
        ps = ps.replace("^", "").replace(chr(809), "").replace(chr(810), "")
        return ps.replace("-", "")

    return g2p


# ---------------------------------------------------------------- roteiro
UNIDADE = re.compile(r"\{([^|}]+)\|([^}]+)\}|(\S+)")


def unidades(texto: str):
    """Divide a frase em unidades (palavras exibidas ↔ palavras faladas)."""
    out = []
    for m in UNIDADE.finditer(texto):
        if m.group(3) is not None:
            w = m.group(3)
            out.append(([w], [w]))
        else:
            out.append((m.group(1).split(), m.group(2).split()))
    return out


# ---------------------------------------------------------------- modelo
def carrega_modelo(pasta: str):
    base = os.path.join(pasta, "kokoro-v1.0.onnx")
    com_duracao = os.path.join(pasta, "kokoro-v1.0-duracao.onnx")
    if not os.path.exists(com_duracao):
        m = onnx.load(base)
        m.graph.output.append(
            onnx.helper.make_tensor_value_info(DURACAO_NO, onnx.TensorProto.FLOAT, None)
        )
        onnx.save(m, com_duracao)
    sessao = ort.InferenceSession(com_duracao)
    from kokoro_onnx import Kokoro

    k = Kokoro(base, os.path.join(pasta, "voices-v1.0.bin"))
    return sessao, k


def sintetiza(sessao, k, g2p, texto_falado: str, voz: str, velocidade: float):
    ps = "".join(c for c in g2p(texto_falado) if c in k.tokenizer.vocab)
    toks = k.tokenizer.tokenize(ps)
    estilo = k.get_voice_style(voz)[len(toks) - 1]
    audio, dur = sessao.run(
        None,
        {
            "tokens": np.array([[0, *toks, 0]], dtype=np.int64),
            "style": estilo.astype(np.float32).reshape(1, -1),
            "speed": np.array([velocidade], dtype=np.float32),
        },
    )
    dur = dur.flatten() * SEG_POR_UNIDADE
    assert len(dur) == len(ps) + 2, (len(dur), len(ps))
    # tempo de início de cada token (o primeiro é o silêncio inicial)
    inicios = np.concatenate([[0.0], np.cumsum(dur)])
    palavras = []  # (inicio, fim_fonetico, fim_com_pontuacao)
    atual = None
    for i, c in enumerate(ps):
        t0, t1 = inicios[i + 1], inicios[i + 2]
        if c == " ":
            if atual:
                palavras.append(atual)
            atual = None
            continue
        if atual is None:
            atual = [t0, t0, t1]
        if c not in PONTUACAO and c not in ACENTOS:
            atual[1] = t1
        atual[2] = t1
    if atual:
        palavras.append(atual)
    return np.asarray(audio, dtype=np.float32), ps, palavras


def muda_tom(audio: np.ndarray, semitons: float) -> np.ndarray:
    """Desloca o tom (formantes preservados) sem mudar a duração (ffmpeg + rubberband)."""
    if abs(semitons) < 1e-3:
        return audio
    with tempfile.TemporaryDirectory() as d:
        ent, sai = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        sf.write(ent, audio, SR_MODELO, subtype="FLOAT")
        fator = 2 ** (semitons / 12)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", ent, "-af",
             f"rubberband=pitch={fator:.5f}:formant=preserved:pitchq=quality:transients=smooth",
             "-c:a", "pcm_f32le", sai],
            check=True,
        )
        out, _ = sf.read(sai, dtype="float32")
    if len(out) < len(audio):
        out = np.concatenate([out, np.zeros(len(audio) - len(out), dtype=np.float32)])
    return out[: len(audio)]


def gera(roteiro: dict, pasta_modelos: str, voz: str):
    sessao, k = carrega_modelo(pasta_modelos)
    g2p = cria_g2p()
    trechos = [np.zeros(int(INICIO * SR_MODELO), dtype=np.float32)]
    t = INICIO
    cenas = []
    avisos = []
    for cena in roteiro["cenas"]:
        c = {"id": cena["id"], "emocao": cena["emocao"], "frases": []}
        for frase in cena["frases"]:
            vel = frase.get("velocidade", cena["velocidade"])
            us = unidades(frase["texto"])
            falado = " ".join(w for _, tw in us for w in tw)
            audio, ps, pal = sintetiza(sessao, k, g2p, falado, voz, vel)
            tom = frase.get("tom", cena.get("tom", 0.0))
            audio = muda_tom(audio, tom)
            n_falado = sum(len(tw) for _, tw in us)
            if len(pal) != n_falado:
                avisos.append(f"{frase['id']}: {len(pal)} palavras fonéticas × {n_falado} faladas")
            ini = max(0.0, pal[0][0] - ANTES)
            fim = min(len(audio) / SR_MODELO, pal[-1][1] + DEPOIS)
            clip = audio[int(ini * SR_MODELO) : int(fim * SR_MODELO)].copy()
            fade = int(0.03 * SR_MODELO)
            clip[-fade:] *= np.linspace(1, 0, fade)
            clip[: int(0.01 * SR_MODELO)] *= np.linspace(0, 1, int(0.01 * SR_MODELO))
            # palavras exibidas com o tempo das palavras faladas correspondentes
            exibidas = []
            idx = 0
            for disp, tw in us:
                spans = pal[idx : idx + len(tw)] if len(pal) == n_falado else None
                idx += len(tw)
                if spans:
                    a, b = spans[0][0], spans[-1][1]
                else:  # alinhamento proporcional (não deve ocorrer)
                    tot = sum(len(w) for _, x in us for w in x)
                    feito = sum(len(w) for _, x in us[: us.index((disp, tw))] for w in x)
                    a = pal[0][0] + (pal[-1][1] - pal[0][0]) * feito / tot
                    b = a + (pal[-1][1] - pal[0][0]) * sum(len(w) for w in tw) / tot
                for j, w in enumerate(disp):
                    wa = a + (b - a) * j / len(disp)
                    wb = a + (b - a) * (j + 1) / len(disp)
                    exibidas.append(
                        {"texto": w, "inicio": round(t + wa - ini, 3), "fim": round(t + wb - ini, 3)}
                    )
            dur_clip = len(clip) / SR_MODELO
            c["frases"].append(
                {
                    "id": frase["id"],
                    "texto": " ".join(w for d, _ in us for w in d),
                    "falado": falado,
                    "fonemas": ps,
                    "velocidade": vel,
                    "tom": tom,
                    "inicio": round(t + pal[0][0] - ini, 3),
                    "fim": round(t + pal[-1][1] - ini, 3),
                    "palavras": exibidas,
                }
            )
            trechos.append(clip)
            pausa = frase.get("pausa", 0.3)
            trechos.append(np.zeros(int(pausa * SR_MODELO), dtype=np.float32))
            t += dur_clip + pausa
            print(f"  {frase['id']:>3}  {vel:.2f}x {tom:+.1f}st  {dur_clip:5.2f}s  {' '.join(d for x, _ in us for d in x)}")
        cenas.append(c)
    audio = np.concatenate(trechos)
    for i, c in enumerate(cenas):
        c["inicio"] = c["frases"][0]["inicio"]
        c["fim"] = cenas[i + 1]["frases"][0]["inicio"] if i + 1 < len(cenas) else round(len(audio) / SR_MODELO, 3)
    return audio, cenas, avisos


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("roteiro")
    ap.add_argument("modelos")
    ap.add_argument("saida_wav")
    ap.add_argument("saida_tempos")
    ap.add_argument("--voz", default=None)
    a = ap.parse_args()
    with open(a.roteiro, encoding="utf-8") as f:
        roteiro = json.load(f)
    voz = a.voz or roteiro["voz"]["voz"]
    audio, cenas, avisos = gera(roteiro, a.modelos, voz)
    audio48 = resample_poly(audio, SR_SAIDA // 1000, SR_MODELO // 1000).astype(np.float32)
    sf.write(a.saida_wav, audio48, SR_SAIDA, subtype="PCM_24")
    total = len(audio) / SR_MODELO
    with open(a.saida_tempos, "w", encoding="utf-8") as f:
        json.dump(
            {
                "motor": roteiro["voz"]["motor"],
                "voz": voz,
                "idioma": roteiro["voz"]["idioma"],
                "duracao": round(total, 3),
                "cenas": cenas,
            },
            f,
            ensure_ascii=False,
            indent=1,
        )
    for av in avisos:
        print("AVISO:", av, file=sys.stderr)
    print(f"Narração: {total:.2f}s → {a.saida_wav}")


if __name__ == "__main__":
    main()

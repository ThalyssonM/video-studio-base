"""Masteriza a narração: limpeza de graves, presença, de-esser, compressão
e loudness de -16 LUFS (EBU R128, duas passadas, ganho linear).

Uso: python -I masterizar_narracao.py ENTRADA_WAV SAIDA_WAV
"""

import json
import subprocess
import sys

CADEIA = (
    "highpass=f=75,"
    "equalizer=f=220:t=q:w=1.1:g=-2,"
    "equalizer=f=3400:t=q:w=1.3:g=2.5,"
    "equalizer=f=9000:t=h:w=0.7:g=1.5,"
    "deesser=i=0.35:m=0.5:f=0.5,"
    "acompressor=threshold=-20dB:ratio=2.8:attack=6:release=110:makeup=2"
)
ALVO = {"I": -16.0, "TP": -1.5, "LRA": 9.0}


def main():
    ent, sai = sys.argv[1:3]
    alvo = f"I={ALVO['I']}:TP={ALVO['TP']}:LRA={ALVO['LRA']}"
    medida = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", ent, "-af", f"{CADEIA},loudnorm={alvo}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    m = json.loads(medida[medida.rindex("{") : medida.rindex("}") + 1])
    segunda = (
        f"{CADEIA},loudnorm={alvo}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
        f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", ent, "-af", segunda, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", sai],
        check=True,
    )
    print(f"Medido: {m['input_i']} LUFS → alvo {ALVO['I']} LUFS · {sai}")


if __name__ == "__main__":
    main()

import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1] + "/kokoro-v1.0.onnx", sys.argv[1] + "/voices-v1.0.bin")
text = sys.argv[3]
for voice in sys.argv[4].split(","):
    samples, sr = k.create(text, voice=voice, speed=float(sys.argv[5]), lang="pt-br")
    out = f"{sys.argv[2]}/{voice}.wav"
    sf.write(out, samples, sr)
    print(voice, round(len(samples)/sr, 2), "s", sr)

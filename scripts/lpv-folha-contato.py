"""Folha de contato: junta imagens em grade de 4 colunas, com o nome de cada arquivo.

Uso: python3 -I scripts/lpv-folha-contato.py SAIDA.jpg img1.jpg img2.jpg ...
Para revisar um vídeo inteiro (um quadro a cada 2 s):
  ffmpeg -i video.mp4 -vf "fps=1/2,scale=270:-1" PASTA/f%03d.jpg
e gere folhas de 24 imagens cada.
"""

import sys

from PIL import Image, ImageDraw

files = sys.argv[2:]
ims = [Image.open(f) for f in files]
w, h = ims[0].size
cols = min(len(ims), 4)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * h), "black")
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * w, (i // cols) * h
    sheet.paste(im, (x, y))
    d.text((x + 8, y + 8), f.split("/")[-1], fill=(0, 255, 0))
sheet.save(sys.argv[1], quality=85)

import sys, json
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
crops = {"dmca-leonida": 1400, "dmca-scarlettport": 900, "dmca-kelvaroq": 900}  # CSS px
for name, css_h in crops.items():
    im = Image.open(f"{src}/{name}.png").convert("RGB")
    im.crop((0, 0, im.width, css_h * 3)).save(f"{dst}/{name}.png", optimize=True)
    print(name, im.width, css_h * 3)

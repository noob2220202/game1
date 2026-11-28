#!/usr/bin/env python3
"""contact sheet: sheet.py OUT.png COLS DIR name1 name2 ... (names without .png; missing → blank)"""
import sys, os
from PIL import Image, ImageDraw
out, cols, d = sys.argv[1], int(sys.argv[2]), sys.argv[3]
names = sys.argv[4:]
ims = []
for n in names:
    p = os.path.join(d, n + '.png')
    ims.append(Image.open(p).convert('RGB') if os.path.exists(p) else None)
base = next((i for i in ims if i), None)
w, h = base.size
sc = float(os.environ.get('SCALE', '1'))
tw, th = int(w * sc), int(h * sc)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + 24) + 8), (28, 28, 30))
dr = ImageDraw.Draw(sheet)
for i, (n, im) in enumerate(zip(names, ims)):
    x, y = 8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 24)
    if im:
        if sc != 1: im = im.resize((tw, th), Image.LANCZOS)
        sheet.paste(im, (x, y + 16))
    dr.text((x, y), n, fill=(230, 230, 120))
sheet.save(out)
print(out, sheet.size)

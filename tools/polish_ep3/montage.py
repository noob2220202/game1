#!/usr/bin/env python3
"""Before/after montages for docs/polish_ep3/.

usage: montage.py OUT.jpg "TITLE" BEFORE_DIR AFTER_DIR name1[:label1] name2[:label2] ... [--ref=REFDIR:refname:label]
  Each name is a shot file stem (e.g. easy.home) present in both dirs. A row = BEFORE | AFTER pairs, 3 pairs per image by default
  (--per=N to change). JPEG quality is lowered until the file is <= 400 KB (hard limit of the deliverable).
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

FONT = None
for p in ('/root/.fonts/PretendardVariable.ttf', '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'):
    if os.path.exists(p):
        FONT = p
        break

def font(sz, bold=False):
    try:
        f = ImageFont.truetype(FONT, sz)
        try:
            f.set_variation_by_axes([700 if bold else 500])
        except Exception:
            pass
        return f
    except Exception:
        return ImageFont.load_default()

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    out, title, bdir, adir = args[:4]
    names = args[4:]
    per = int(opts.get('per', 3))
    scale = float(opts.get('scale', 0.6))
    ref = opts.get('ref')            # REFDIR:refname:label  (an ep2 screen shown at the right as the bar)
    items = []
    for n in names:
        stem, _, label = n.partition(':')
        items.append((stem, label or stem))
    pairs = items[:per]
    sample = Image.open(os.path.join(bdir, pairs[0][0] + '.png'))
    w, h = int(sample.width * scale), int(sample.height * scale)
    gap, pad, head, cap = 10, 16, 46, 26
    ncols = len(pairs) * 2 + (1 if ref else 0)
    W = pad * 2 + ncols * w + (ncols - 1) * gap + (len(pairs) - 1) * 14 + (14 if ref else 0)
    H = head + cap + h + pad + 4
    im = Image.new('RGB', (W, H), (24, 22, 20))
    d = ImageDraw.Draw(im)
    d.text((pad, 12), title, font=font(22, True), fill=(243, 232, 214))
    x = pad
    for stem, label in pairs:
        for tag, dd, col in (('전', bdir, (190, 160, 130)), ('후', adir, (255, 210, 140))):
            p = os.path.join(dd, stem + '.png')
            if os.path.exists(p):
                s = Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)
                im.paste(s, (x, head + cap))
            d.text((x, head + 2), f'{tag}  {label}' if tag == '전' else f'{tag}', font=font(15, True), fill=col)
            x += w + gap
        x += 14 - gap + gap
    if ref:
        rdir, rname, rlabel = ref.split(':', 2)
        p = os.path.join(rdir, rname + '.png')
        if os.path.exists(p):
            s = Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)
            im.paste(s, (x, head + cap))
        d.text((x, head + 2), '2편 ' + rlabel, font=font(15, True), fill=(150, 170, 200))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    q = 82
    while True:
        im.save(out, 'JPEG', quality=q, optimize=True, progressive=True)
        if os.path.getsize(out) <= 400 * 1024 or q <= 40:
            break
        q -= 6
    print(out, im.size, os.path.getsize(out) // 1024, 'KB q=%d' % q)

main()

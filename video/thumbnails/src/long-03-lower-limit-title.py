# The Lower Limit's thumbnail title, in the Upper and Outer Limit's style, over the still from
#   node scripts/narration-poster.mjs --wide long-03-lower-limit   (kept as <out>-plain.jpg by hand)
#   python3 long-03-lower-limit-title.py plain.jpg out.jpg
import sys, io
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
def load(path):
    f = TTFont(path); f.flavor = None; b = io.BytesIO(); f.save(b); return b.getvalue()
F = "/Users/avsa/Dev/Triangle-shorts/public/fonts/"
INTER = load(F + "inter-var-latin.woff2"); BOLD, MED = 900, 600
im = Image.open(src).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im)
DARK = (20, 10, 40)
def line(t, wght, sz, y, col, sw, track=0):
    fo = ImageFont.truetype(io.BytesIO(INTER), sz); fo.set_variation_by_axes([wght] + [a["default"] for a in fo.get_variation_axes()[1:]])
    w = sum(d.textlength(c, font=fo) + track for c in t) - track
    x = (W - w) / 2
    for c in t:
        d.text((x, y), c, font=fo, fill=col, stroke_width=sw, stroke_fill=DARK); x += d.textlength(c, font=fo) + track
line("THE TRIANGLE OF EVERYTHING", BOLD, 46, 28, (255, 213, 79), 4, 4)
line("THE LOWER LIMIT", BOLD, 128, 78, (255, 213, 79), 7)
line("Cells, atoms, particles and light", MED, 44, 214, (255, 255, 255), 4)
im.save(out, quality=92)

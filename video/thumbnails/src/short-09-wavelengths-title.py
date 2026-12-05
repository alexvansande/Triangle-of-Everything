import sys, io
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out = sys.argv[1], sys.argv[2]
f = TTFont("/Users/avsa/Dev/Triangle-shorts/public/fonts/barlow-condensed-700-latin.woff2"); f.flavor = None
buf = io.BytesIO(); f.save(buf)
def font(sz): buf.seek(0); return ImageFont.truetype(io.BytesIO(buf.getvalue()), sz)
im = Image.open(src).convert("RGB"); W, H = im.size
lines = [("WHAT WOULD REAL", 104, (255, 255, 255)), ("X-RAY VISION", 196, (255, 213, 79)), ("LOOK LIKE?", 104, (255, 255, 255))]
x0 = 210; y = int(sys.argv[3]) if len(sys.argv) > 3 else 70
layer = Image.new("RGBA", im.size, (0, 0, 0, 0)); shadow = Image.new("RGBA", im.size, (0, 0, 0, 0))
d, ds = ImageDraw.Draw(layer), ImageDraw.Draw(shadow)
pos = []
for t, sz, col in lines:
    fo = font(sz); bb = d.textbbox((0, 0), t, font=fo); w = bb[2] - bb[0]
    while w > W - x0 - 50: sz -= 4; fo = font(sz); bb = d.textbbox((0, 0), t, font=fo); w = bb[2] - bb[0]
    x = x0 + (W - x0 - w) // 2
    ds.text((x, y - bb[1]), t, font=fo, fill=(0, 0, 0, 255)); d.text((x, y - bb[1]), t, font=fo, fill=col + (255,))
    y += (bb[3] - bb[1]) + 22
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
im = im.convert("RGBA"); im.alpha_composite(shadow); im.alpha_composite(shadow); im.alpha_composite(layer)
im.convert("RGB").save(out, quality=92)

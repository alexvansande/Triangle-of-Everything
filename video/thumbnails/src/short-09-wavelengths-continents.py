import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
base, land, out, op = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
cx, cy, r = 540, 960, 121
L = Image.open(land).convert("L").filter(ImageFilter.GaussianBlur(1))
# land bright, sea dark: stretch so the sea is 0 and land full, then that as the continents' opacity
L = L.point(lambda v: max(0, min(255, int((v - 70) * 255 / 110))))
disc = Image.new("L", L.size, 0); ImageDraw.Draw(disc).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
disc = disc.filter(ImageFilter.GaussianBlur(2))
a = ImageChops.multiply(L, disc).point(lambda v: int(v * op))
im = Image.open(base).convert("RGBA")
white = Image.new("RGBA", im.size, (255, 255, 255, 0)); white.putalpha(a)
im.alpha_composite(white); im.convert("RGB").save(out, quality=95)

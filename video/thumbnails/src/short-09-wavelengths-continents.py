import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
base, land, out, op = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
cx, cy, r = 540, 960, int(sys.argv[5]) if len(sys.argv) > 5 else 121
L = np.asarray(Image.open(land).convert("L").filter(ImageFilter.GaussianBlur(1)), float)
m = np.clip((L - 70) / 110, 0, 1)                       # land 1, sea 0
disc = Image.new("L", (L.shape[1], L.shape[0]), 0); ImageDraw.Draw(disc).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
m *= np.asarray(disc.filter(ImageFilter.GaussianBlur(2)), float) / 255
b = np.asarray(Image.open(base).convert("RGB"), float) / 255
# overlay with white over land, neutral grey over sea (no change there)
top = (0.5 + 0.5 * m)[..., None]
ov = np.where(b < 0.5, 2 * b * top, 1 - 2 * (1 - b) * (1 - top))
res = b + (ov - b) * op
Image.fromarray((np.clip(res, 0, 1) * 255).astype("uint8")).save(out, quality=95)

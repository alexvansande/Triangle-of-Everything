"""A drop landing as a small dull thump (the author, 2026-12-23: "a drop sound that doesn't look like frogs? A small thump
thump not a full rain"). What croaked before was a pitch sliding up and ringing on: here the body is low, falls a little,
and is gone in about 50 ms, with a soft pat of dull noise on the front so a phone speaker has something to play."""
import numpy as np

KINDS = {"thump": dict(f=240, body=0.9, pat=0.9, top=1100, d=0.022),
         "deep": dict(f=135, body=1.0, pat=0.32, top=600, d=0.040),
         "pat": dict(f=290, body=0.7, pat=1.0, top=1500, d=0.017)}

def thump(SR, size, r, f, body, pat, top, d):
    n = int(SR * 0.30); k = np.arange(n) / SR; f = f * (1.25 - 0.4 * size) * r.uniform(0.93, 1.07); d = d * (0.8 + 0.5 * size)
    x = body * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-k / 0.008))) / SR) * np.exp(-k / d) * (1 - np.exp(-k / 0.0012))
    w = np.fft.rfft(r.standard_normal(n) * np.exp(-k / 0.007) * (1 - np.exp(-k / 0.0008))); q = np.fft.rfftfreq(n, 1 / SR); y = np.fft.irfft(w / (1 + (q / top) ** 4) * (q / (q + 120)), n)
    x = x + pat * y / np.abs(y).max(); return x / np.abs(x).max() * (0.45 + 0.55 * size)

def drops(SR, sec, hits, kind="thump", seed=5):
    """hits: [seconds, where across -1..1, how big 0..1]; the odd one falls twice, thump-thump"""
    r = np.random.default_rng(seed); out = np.zeros((2, int(SR * (sec + 0.5))))
    def put(t, p, x): a = int(SR * t); g = (0.6 * p + 1) * np.pi / 4; m = min(len(x), out.shape[1] - a); out[0, a:a + m] += x[:m] * np.cos(g); out[1, a:a + m] += x[:m] * np.sin(g)
    for i, (t, p, z) in enumerate(hits):
        put(t, p, thump(SR, z, r, **KINDS[kind]))
        if i % 3 == 0: put(t + r.uniform(0.13, 0.19), p, 0.6 * thump(SR, z * 0.6, r, **KINDS[kind]))
    return out

def puff(SR, size, r):
    """A thing going out: a breath of air, as an f is, gone in a fifth of a second, on a soft low pat"""
    n = int(SR * 0.42); k = np.arange(n) / SR; q = np.fft.rfftfreq(n, 1 / SR); e = (1 - np.exp(-k / 0.008)) * np.where(k < 0.07, 1, np.exp(-(k - 0.07) / 0.035)); w = np.fft.rfft(r.standard_normal(n))
    lo, hi = 1100 * r.uniform(0.85, 1.15), 7500; x = np.fft.irfft(w * (q / (q + lo)) ** 2 / (1 + (q / hi) ** 4), n); x = x / x.std() * e * 0.22
    return x + 0.22 * np.sin(2 * np.pi * np.cumsum(110 * (1 + 0.5 * np.exp(-k / 0.01))) / SR) * np.exp(-k / 0.03) * (1 - np.exp(-k / 0.002))

def puffs(SR, sec, hits, seed=9):
    """hits: [seconds, where across -1..1, how loud 0..1 (1: as loud as a spoken f)]"""
    r = np.random.default_rng(seed); out = np.zeros((2, int(SR * (sec + 0.6))))
    for t, p, z in hits:
        x = puff(SR, z, r) * z ** 1.6; a = int(SR * t); g = (0.6 * p * (z < 1) + 1) * np.pi / 4; m = min(len(x), out.shape[1] - a); out[0, a:a + m] += x[:m] * np.cos(g); out[1, a:a + m] += x[:m] * np.sin(g)
    return out

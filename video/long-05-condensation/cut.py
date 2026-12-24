#!/usr/bin/env python3
"""long-05-condensation, a guide cut from a spoken draft (rec108, "Universe as condensation.m4a", 34:58, 2026-12-24).

The author asked for the script as it should be, whatever audio of the draft can be used, and captions that say the
script, not the draft ("sort of pretend that I said the script you wanted me to say"). So each line here is
(words of the script, from, to): the seconds of rec108 it plays, read from the CTC transcript
(video/sources/2026-12-24/rec108.ctc.json); (words, None, seconds) has no usable take and is silent, captions only.
    uv run --with numpy python3 video/long-05-condensation/cut.py
Writes public/narration/long-05-condensation/{audio.m4a, words.json}. A real recording replaces all this.
"""
import difflib, json, os, re, subprocess, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.expanduser("~/Library/CloudStorage/GoogleDrive-alex@vandesande.design/My Drive/Recordings /Universe as condensation.m4a")
OUT = os.path.join(ROOT, "public/narration/long-05-condensation"); SR = 48000
C, S, P = 0.16, 0.42, 0.8   # the pause before a line: inside a sentence, a new sentence, a new part
L = [
 # ---- infinite and expanding
 (0.25, "How can something be infinite", 129.52, 131.22),
 (C+.1, "and yet, at the same time, be expanding?", 132.06, 134.12),
 (S+.1, "The universe has always been infinite and dense,", 136.34, 139.52),
 (C, "so it can’t really grow outwards.", 141.44, 143.96),
 (S, "When it expands,", 149.50, 150.98),
 (C, "it’s really growing inwards:", 152.04, 154.28),
 (C, "it’s creating space,", 161.68, 163.50),
 (C, "all the time.", 165.40, 166.12),
 # ---- density and temperature
 (P, "So the history of the universe can be told", 195.82, 198.54),
 (C, "as a history of decreasing density.", 199.30, 201.44),
 (S, "And as the density decreases,", 275.44, 277.40),
 (C, "so does the temperature.", 278.52, 279.86),
 (S, "So it’s also the story of a cooling universe.", 280.96, 284.14),
 # ---- the two lines
 (P, "But we can’t start at infinite density.", 442.84, 445.22),
 (S-.1, "In fact,", 447.30, 447.82),
 (C, "the universe forbids us to.", 448.52, 450.30),
 (S, "There is a line set by relativity", 493.16, 495.36),
 (C, "that forbids anything from existing above it:", 495.84, 498.44),
 (C, "too much mass in too little space becomes a black hole.", None, 3.5),
 (S, "And there is also a second", 596.44, 597.94),
 (C, "symmetrical line,", 599.28, 600.34),
 (C, "set by quantum mechanics,", 601.04, 602.46),
 (C, "which forbids things from being too small.", 619.64, 621.74),
 (S, "Where those two lines meet", 818.38, 819.54),
 (C, "is where we’ll start our story.", 821.04, 822.52),
 # ---- one force, then four
 (P, "At the beginning, there’s nothing but one single, unified force.", 848.60, 852.00),
 (S, "And right at the second zero,", 853.48, 854.98),
 (C, "gravity separates from it,", 856.32, 857.92),
 (C, "right when space-time itself is created", 867.28, 869.84),
 (C, "and time starts to tick.", 870.64, 872.50),
 (S, "As the density of the universe decreases,", 1046.02, 1048.22),
 (C, "these forces will cool down at different rates,", 1049.20, 1052.14),
 (C, "and slowly", [(1052.88, 1053.00), (1054.20, 1054.64)]),
 (.06, "they will separate.", 1054.76, 1055.72),
 (S, "The strong force separates from the other three,", 1104.54, 1107.86),
 (C, "leaving the electroweak behind.", 1110.16, 1111.86),
 (S, "Then the Higgs field", 1118.12, 1119.30),
 (.05, "switches on,", None, 0.75),
 (C, "creating mass for the first time,", 1121.02, 1122.82),
 (C, "and the electroweak separates", [(1139.52-26.30, 1139.66-26.30), (1140.26, 1141.60)]),
 (.08, "into the electromagnetic", 1142.06, 1143.22),
 (.08, "and the weak force.", 1144.40, 1145.10),
 # ---- the soup
 (P, "Right now, particles are not made of anything else.", 1312.24, 1315.44),
 (S-.1, "They are just ripples in those force fields.", 1316.62, 1319.72),
 (S, "The universe is a soup of quarks,", 1323.06, 1325.92),
 (C, "gluons, photons and electrons.", 1326.58, 1329.10),
 # ---- condensing
 (P, "New particles emerge", [(1402.08, 1402.52), (1402.52, 1403.60)]),
 (C, "when the energy of the force binding them together", 1406.68, 1410.02),
 (C, "is stronger than the background energy", 1411.08, 1413.80),
 (C, "of the rest of the universe.", 1414.44, 1415.86),
 (P, "The proton is formed when the background temperature of the universe", 1456.38, 1460.02),
 (.08, "becomes lower than the binding energy", 1460.10, 1462.36),
 (C, "of the strong force.", 1463.78, 1464.76),
 (S, "The universe is now just a plasma.", 1532.30, 1534.62),
 (S, "After eleven minutes, it is as dense as water.", None, 3.1),
 (P-.1, "Then protons and electrons will rearrange into atoms", 1480.90, 1484.06),
 (C, "when the temperature of the universe is lower", 1485.88, 1488.48),
 (C, "than the energy", [(1489.58, 1489.98), (1490.96, 1491.38)]),
 (.08, "of the electromagnetic field.", 1492.10, 1493.72),
 (S, "The universe is now transparent.", 1607.20, 1608.86),
 (S-.1, "It has space enough for light to travel through,", 1612.62, 1615.62),
 (C, "and this is the edge of the part of the universe", 1632.62, 1636.04),
 (.06, "that we can see.", 1636.10, 1637.26),
 (S, "And atoms rearrange themselves into molecules.", 1498.84, 1502.08),
 # ---- gravity
 (P, "Finally, all that gas will start clumping", [(1668.28, 1668.66), (1669.36, 1671.44)]),
 (.08, "into clouds,", 1672.46, 1673.22),
 (C, "because the force of gravity,", 1682.52, 1684.28),
 (C, "the weakest of all,", 1684.80, 1685.66),
 (C, "is stronger than", 1686.56, 1687.90),
 (.06, "the pressure of the gas.", None, 1.5),
 (S, "Inside those clouds, the pressure will be high enough to reverse the game", 1745.70, 1749.92),
 (C, "and create new elements,", 1750.96, 1752.32),
 (C, "which will eventually condense into planets,", 1753.40, 1755.90),
 (C, "and rocks", 1770.56, 1771.16),
 (.08, "and giraffes", 1771.38, 1772.06),
 (.08, "and people.", 1772.20, 1772.78),
 # ---- today
 (P, "Meanwhile, the universe keeps expanding,", 1776.10, 1779.30),
 (C, "and the density keeps going down.", 1782.02, 1784.28),
 (S, "So we reach today,", [(1819.90, 1820.00), (1820.60, 1821.40)]),
 (C, "where the universe is", 1822.76, 1824.08),
 (.06, "dominated by", 1797.96, 1798.58),
 (.05, "dark energy,", 1825.04, 1825.80),
 (C, "and that dark energy will keep that expansion going,", 1836.82, 1840.10),
 (C, "further cooling everything down.", 1853.66, 1855.36),
 # ---- the end
 (P, "In a few more billion years, the Sun will die.", 1866.06, 1869.00),
 (S-.1, "In a few trillion years, the stars", [(1870.26, 1871.50), (1872.26, 1873.08)]),
 (.05, "will fade,", None, 0.7),
 (C, "but life might still survive around some", 1894.04, 1896.42),
 (.04, "red", None, 0.3),
 (.03, "dwarfs.", 1896.70, 1897.20),
 (S, "In a hundred trillion years,", 1899.58, 1900.98),
 (C, "those will be gone.", 1901.92, 1902.80),
 (S, "And then,", 1914.62, 1915.08),
 (C, "in ten to the hundred years,", [(1916.06, 1917.46), (1922.12, 1922.56)]),
 (C, "the last black holes", 1924.86, 1926.02),
 (C, "will be gone, evaporated by Hawking radiation.", 1926.80, 1929.70),
 (P, "The universe keeps cooling down,", 1975.10, 1976.80),
 (C, "its entropy increasing.", 1977.60, 1979.28),
 (S, "When it reaches its maximum,", 1982.22, 1983.54),
 (C, "it will mean that everything is the same.", 1987.30, 1989.58),
 (S-.1, "Nothing else can happen.", 2050.54, 2051.64),
 (S, "And when that happens,", 2055.34, 2056.40),
 (C, "the universe will be in a very similar state as it began,", 2057.30, 2060.86),
 (C, "everything united as one,", 2062.98, 2064.90),
 (C+.1, "and both time and space will lose their meaning.", [(2086.20, 2087.32), (2087.96, 2088.66), (2089.20, 2090.16)]),
 (S+.15, "This is the heat death of the universe.", 2092.16, 2094.20),
]
ctc = json.load(open(os.path.join(ROOT, "video/sources/2026-12-24/rec108.ctc.json")))
# a phone's low, uneven level: rumble out, a little of the hiss off, then each line brought to one loudness
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", RAW, "-af", "highpass=f=85:poles=2,afftdn=nr=8:nf=-62:tn=1,equalizer=f=3200:t=q:w=1.2:g=1.5", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
A = np.frombuffer(pcm, np.float32); hop = SR // 200
E = np.array([np.sqrt(np.mean(A[i:i + 2 * hop] ** 2)) for i in range(0, len(A) - 2 * hop, hop)]) + 1e-9
def quiet(t0, t1): i, j = int(t0 * 200), max(int(t0 * 200) + 1, int(t1 * 200)); return (i + int(np.argmin(E[i:j]))) / 200
def before(t): p = max([w[2] for w in ctc if w[2] <= t + .01] + [0]); return quiet(max(t - .13, p + .01) if t - p > .03 else t - .015, t - .005)
def after(t): n = min([w[1] for w in ctc if w[1] >= t - .01] + [1e9]); return quiet(t + .02, min(t + .24, n)) if n - t > .06 else t + .01
def piece(a, b):
    s, e = before(a), after(b); x = A[int(s * SR):int(e * SR)].copy(); k = min(int(.012 * SR), len(x) // 3); r = np.linspace(0, 1, k); x[:k] *= r; x[-k:] *= r[::-1]; return s, x
norm = lambda w: re.sub(r"[^a-z]", "", w.lower())
out, words, t, silent = [], [], 0.0, []
for row in L:
    gap, text = row[0], row[1]; W = text.split(); out.append(np.zeros(int(gap * SR), np.float32)); t += int(gap * SR) / SR
    if row[2] is None:
        d = row[3]; n = [len(w) + 2 for w in W]; c = np.cumsum([0] + n) / sum(n) * d; words += [[w, round(t + c[i], 2), round(t + c[i + 1] - .03, 2)] for i, w in enumerate(W)]
        silent.append([text, round(t, 2), d]); out.append(np.zeros(int(d * SR), np.float32)); t += int(d * SR) / SR; continue
    spans = row[2] if isinstance(row[2], list) else [(row[2], row[3])]; heard, xs, u = [], [], t
    for i, (a, b) in enumerate(spans):
        s, x = piece(a, b); heard += [[w, u + max(p, a) - s, u + min(q, b) - s] for w, p, q in ctc if q > a + .02 and p < b - .02]; xs.append(x); u += len(x) / SR
        if i < len(spans) - 1: g = np.zeros(int(.07 * SR), np.float32); xs.append(g); u += .07
    x = np.concatenate(xs); lv = np.sort(E[int(spans[0][0] * 200):int(spans[-1][1] * 200)]); lv = np.sqrt(np.mean(lv[len(lv) // 2:] ** 2)); x = x * np.clip(0.11 / lv, 0.5, 14)
    # the script's words on the draft's times: those that match hold, the rest are spread between them
    i = 0; T = [None] * len(W)
    for k, w in enumerate(W):
        best = [(difflib.SequenceMatcher(None, norm(w), norm(h[0])).ratio(), -j) for j, h in enumerate(heard) if i <= j < i + 3]
        if best and max(best)[0] >= .6: j = -max(best)[1]; T[k] = heard[j][1:]; i = j + 1
    k = 0
    while k < len(W):
        if T[k] is None:
            j = k
            while j < len(W) and T[j] is None: j += 1
            a = T[k - 1][1] if k else heard[0][1]; b = T[j][0] if j < len(W) else max(heard[-1][2], a + .15 * (j - k)); n = [len(w) + 1 for w in W[k:j]]; c = a + np.cumsum([0] + n) / sum(n) * (b - a)
            for q in range(k, j): T[q] = [c[q - k], c[q - k + 1]]
            k = j
        k += 1
    words += [[w, round(float(p), 2), round(float(max(q, p + .05)), 2)] for w, (p, q) in zip(W, T)]; out.append(x.astype(np.float32)); t += len(x) / SR
out.append(np.zeros(int(.5 * SR), np.float32)); y = np.concatenate(out)
# the gaps hold the phone's own faint hiss, not nothing
rng = np.random.default_rng(3); y = y + (rng.standard_normal(len(y)) * 10 ** (-66 / 20)).astype(np.float32); y = np.tanh(y * 1.0)
tmp = os.path.join(OUT, "cut.f32"); os.makedirs(OUT, exist_ok=True); y.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af", "acompressor=threshold=-20dB:ratio=2:attack=15:release=200,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-c:a", "aac", "-b:a", "192k", os.path.join(OUT, "audio.m4a")], check=True); os.remove(tmp)
json.dump({"audio": "audio.m4a", "duration": round(len(y) / SR, 2), "guide": True, "silent": silent, "words": words}, open(os.path.join(OUT, "words.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(y) / SR:.2f} s, {len(words)} words, silent {sum(q[2] for q in silent):.1f} s"); bad = [w for a, w in zip(words, words[1:]) if w[1] < a[1]]; print("out of order:", bad)

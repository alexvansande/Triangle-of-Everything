"""Cut an edit from one or more raw recordings.

    python3 video/tools/build.py WORKDIR video/<short>/edl.py
WORKDIR holds audio/<source>.wav (48 kHz mono) and <source>.words.json
([[word, start, end], …] from scripts/narration-take.py's Whisper settings)
for every source the EDL names. Writes WORKDIR/audio/edit_raw.wav and
WORKDIR/cuts.csv; then run video/tools/enhance.py on edit_raw.wav.

EDL entries: (source, beat, first-word start, last-word start, {s, e, gap, cut})
(cut: [(t0, t1), …], source spans left out from inside the clip.)
SOURCE_FX (optional): {source: ffmpeg filter}, applied to that recording first.
in source seconds. Cuts snap to the nearest real silence unless s/e are
given; gap overrides the pause before a clip (default 0.28 s inside a
beat, 0.6 s between beats).
SOURCE_TEMPO (optional): {source: factor}, speeds that recording's clips up after
cutting (pitch kept), for a take spoken slower than the ones around it.
PAUSES (optional): {"word": s, ",": s, ".": s}, the longest pause kept inside a
clip after a word, a comma or a sentence end (default 0.5 s for all). A
hesitation mid-phrase ("start fusing… hydrogen") can be cut much shorter
than a breath at a full stop.
GAPS (optional): {"same": s, "beat": s}, the default pause before a clip inside a beat and between beats.
ROOM (optional): True fills the gaps between clips with the recording's own quietest stretch, not digital silence.
SILENCE (optional): the last pass, over the finished cut: every real silence (30 dB under the voice, whatever Whisper's
word times say) longer than `knee` is shortened to knee + ratio × the rest, never over `max` (`beat` where two beats
join): {"knee": 0.35, "ratio": 0.25, "max": 0.7, "beat": 0.9} by default, so a long pause stays longer than a short
one but none is left to drag (the author, 2026-12-09: "lots of long silences between and inside phrases, add to the
pipeline to remove them": the caps above missed them, a breath or the room kept them over their threshold, and the
quiet at a clip's ends added to the gap before the next). False turns it off; it is off unless asked for in an EDL
with DECLICK, whose times are the uncut output's. A clip's own "gap" of 1 s or more is a pause asked for: the pass leaves it. Rebuilding an older cut: SILENCE = False keeps its timing.
"""
import csv, json, os, sys, wave
import numpy as np
import importlib.util
spec = importlib.util.spec_from_file_location("edl", sys.argv[2]); m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m); EDL = m.EDL
# Optional per-source ffmpeg filters (EDL module's SOURCE_FX), e.g. an EQ that
# matches a recording made with a different mic placement to the others.
SOURCE_FX = getattr(m, "SOURCE_FX", {})
SOURCE_TEMPO = getattr(m, "SOURCE_TEMPO", {})
PAUSES = {"word": 0.5, ",": 0.5, ".": 0.5, **getattr(m, "PAUSES", {})}
D = sys.argv[1]
GAP_SAME, GAP_BEAT, TAIL = getattr(m, "GAPS", {}).get("same", 0.28), getattr(m, "GAPS", {}).get("beat", 0.6), 0.5
ROOM = getattr(m, "ROOM", False)

class Source:
    def __init__(self, name):
        self.words = [{"w": w, "s": s, "e": e} for w, s, e in json.load(open(f"{D}/{name}.words.json"))]
        self.by_start = {round(w["s"], 2): w for w in self.words}
        src = f"{D}/audio/{name}.wav"
        if name in SOURCE_FX:
            import subprocess
            fx = f"{D}/audio/{name}.fx.wav"
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", SOURCE_FX[name],
                            "-ac", "1", "-c:a", "pcm_s16le", fx], check=True)
            src = fx
        wf = wave.open(src); self.SR = SR = wf.getframerate()
        a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        # the building's rumble sits at 20–60 Hz: keep it out of the silence detector
        self.a = a
        hop, win = int(0.005 * SR), int(0.02 * SR)
        n = (len(a) - win) // hop
        hp = a - np.convolve(a, np.ones(int(SR / 90)) / int(SR / 90), mode="same")
        self.db = 20 * np.log10(np.array([np.sqrt(np.mean(hp[i*hop:i*hop+win] ** 2)) for i in range(n)]) + 1e-9)
        self.hop, self.win, self.n = hop, win, n
    def t(self, i): return (i * self.hop + self.win / 2) / self.SR
    def i(self, t): return max(0, min(self.n - 1, int(t * self.SR / self.hop)))
    def quietest(self, t0, t1):
        i0, i1 = self.i(t0), self.i(t1); return self.t(i0 + int(np.argmin(self.db[i0:i1 + 1])))
    def runs(self, t0, t1, thr, minlen=0.06):
        i0, i1 = self.i(t0), self.i(t1); q = self.db[i0:i1 + 1] < thr; out, k = [], 0
        while k < len(q):
            if q[k]:
                j = k
                while j < len(q) and q[j]: j += 1
                if self.t(i0 + j) - self.t(i0 + k) >= minlen: out.append((self.t(i0 + k), self.t(i0 + j)))
                k = j
            else: k += 1
        return out
    def room(self, n):
        """n samples of this recording's room: its quietest second, looped with 100 ms cross-fades."""
        if not hasattr(self, "_room"):
            k = int(1.0 / (self.hop / self.SR)); m_ = np.convolve(self.db, np.ones(k) / k, mode="valid"); i = int(np.argmin(m_))
            self._room = self.a[i * self.hop:i * self.hop + self.SR].copy()
        X = int(0.1 * self.SR); r = np.linspace(0, 1, X, dtype=np.float32); b = self._room; out = b.copy()
        while len(out) < n:
            out = np.concatenate([out[:-X], out[-X:] * (1 - r) + b[:X] * r, b[X:]])
        return out[:n]
    def thr(self):  # silence threshold: 8 dB over this recording's noise floor
        return np.percentile(self.db, 8) + 8
    def start_cut(self, w):
        c = [r for r in self.runs(w["s"] - 0.6, w["e"], self.thr()) if w["s"] - 0.35 <= r[1] <= w["e"] - 0.06]
        return max(c, key=lambda r: r[1] - r[0])[1] - 0.04 if c else self.quietest(w["s"] - 0.15, w["s"] + 0.03)
    def end_cut(self, w):
        c = [r for r in self.runs(w["e"] - 0.2, w["e"] + 0.8, self.thr()) if r[0] >= w["e"] - 0.2 and r[1] - r[0] >= 0.08]
        return c[0][0] + 0.08 if c else self.quietest(w["e"] - 0.05, w["e"] + 0.15)
    def max_pause(self, t):
        """Longest pause to keep at source time t, from the word spoken before it."""
        before = [w for w in self.words if w["s"] < t]
        if not before: return PAUSES["word"]
        last = before[-1]["w"].strip()
        return PAUSES["."] if last[-1:] in ".?!" else PAUSES[","] if last[-1:] in ",;:" else PAUSES["word"]
    def cap_pauses(self, x, t0=0.0):
        SR = self.SR; f = int(0.01 * SR); m = len(x) // f
        hp = x - np.convolve(x, np.ones(int(SR / 90)) / int(SR / 90), mode="same")
        e = 20 * np.log10(np.sqrt((hp[:m * f].reshape(m, f) ** 2).mean(1)) + 1e-9)
        quiet = e < self.thr(); out, k, last = [], 0, 0
        while k < m:
            if quiet[k]:
                j = k
                while j < m and quiet[j]: j += 1
                maxp = self.max_pause(t0 + k * f / SR)
                if (j - k) * f > maxp * SR:
                    keep = int(maxp * SR) // 2; out.append(x[last:k * f + keep]); last = j * f - keep
                k = j
            else: k += 1
        out.append(x[last:])
        # fade each join (10 ms out, 10 ms in, inside the kept quiet): a raw splice leaves a
        # step in the waveform, a tick that the 1.1× stretch smears into a garble
        r = int(0.01 * SR); ramp = np.linspace(1, 0, r, dtype=np.float32)
        for i in range(len(out) - 1):
            if len(out[i]) > r and len(out[i + 1]) > r:
                out[i] = out[i].copy(); out[i][-r:] *= ramp
                out[i + 1] = out[i + 1].copy(); out[i + 1][:r] *= ramp[::-1]
        return np.concatenate(out)

def tempo(x, SR, factor):
    import subprocess
    p = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", f"atempo={factor}", "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)

def fade(x, SR, ms=12):
    k = int(ms / 1000 * SR); x = x.copy(); r = np.linspace(0, 1, k); x[:k] *= r; x[-k:] *= r[::-1]; return x

sources = {name: Source(name) for name in {item[0] for item in EDL}}
SR = next(iter(sources.values())).SR
out, rows, t, prev = [], [], 0.0, None
HELD = []
for item in EDL:
    name, beat, ws, we = item[:4]; ov = item[4] if len(item) > 4 else {}
    S = sources[name]; w0, w1 = S.by_start[round(ws, 2)], S.by_start[round(we, 2)]
    s = ov.get("s") or S.start_cut(w0); e = ov.get("e") or S.end_cut(w1)
    # "cut": [(t0, t1), …] source spans taken out of the clip (a hesitation the pause cap
    # missed because a breath or the room kept it above the silence threshold, an "um");
    # each piece is capped on its own, then joined with 10 ms fades
    keep, a0 = [], s
    for c0, c1 in sorted(ov.get("cut", [])):
        keep.append((a0, c0)); a0 = c1
    keep.append((a0, e))
    parts = [S.cap_pauses(S.a[int(p0 * SR):int(p1 * SR)], p0) for p0, p1 in keep]
    r = int(0.01 * SR); ramp = np.linspace(1, 0, r, dtype=np.float32)
    for i in range(len(parts) - 1):
        parts[i] = parts[i].copy(); parts[i][-r:] *= ramp
        parts[i + 1] = parts[i + 1].copy(); parts[i + 1][:r] *= ramp[::-1]
    clip = np.concatenate(parts)
    if name in SOURCE_TEMPO: clip = tempo(clip, SR, SOURCE_TEMPO[name])
    if "gain" in ov: clip = clip * np.float32(10 ** (ov["gain"] / 20))   # dB, to even out a clip spoken louder or softer
    clip = fade(clip, SR)
    gap = 0.0 if prev is None else ov.get("gap", GAP_BEAT if beat != prev else GAP_SAME)
    if ov.get("gap", 0) >= 1.0: HELD.append(t + gap / 2)   # a pause asked for by name: the SILENCE pass leaves it
    out.append(S.room(int(gap * SR)) if ROOM and gap > 0 else np.zeros(int(gap * SR), np.float32)); t += gap
    text = " ".join(w["w"] for w in S.words if w0["s"] - 1e-3 <= w["s"] <= w1["s"] + 1e-3)
    rows.append([name, beat, f"{t:.2f}", f"{t + len(clip) / SR:.2f}", f"{s:.2f}", f"{e:.2f}", text])
    out.append(clip); t += len(clip) / SR; prev = beat
out.append(S.room(int(TAIL * SR)) if ROOM else np.zeros(int(TAIL * SR), np.float32))
y = np.concatenate(out)
SIL = getattr(m, "SILENCE", None)
if SIL is None: SIL = False if getattr(m, "DECLICK", []) else {}
if SIL is not False:
    SIL = {"knee": 0.35, "ratio": 0.25, "max": 0.7, "beat": 0.9, **SIL}
    f = int(0.01 * SR); n = len(y) // f
    hp = y - np.convolve(y, np.ones(int(SR / 90)) / int(SR / 90), mode="same")
    e = 20 * np.log10(np.sqrt((hp[:n * f].reshape(n, f) ** 2).mean(1)) + 1e-9)
    quiet = e < np.percentile(e, 90) - 30
    joins = [float(r[2]) for i, r in enumerate(rows) if i and r[1] != rows[i - 1][1]]
    X = int(0.015 * SR); ramp = np.linspace(0, 1, X, dtype=np.float32); pieces, cuts, last, k = [], [], 0, 0
    while k < n:
        if not quiet[k]: k += 1; continue
        j = k
        while j < n and quiet[j]: j += 1
        L = (j - k) * f / SR; t0, t1 = k * f / SR, j * f / SR
        if k > 0 and j < n and L > SIL["knee"] and not any(t0 - 0.05 <= q <= t1 + 0.05 for q in HELD):
            cap = SIL["beat"] if any(t0 - 0.05 <= q <= t1 + 0.05 for q in joins) else SIL["max"]
            keep = min(cap, SIL["knee"] + SIL["ratio"] * (L - SIL["knee"]))
            if L - keep > 0.04:
                a0 = k * f + int(keep * 0.6 * SR); b0 = j * f - int(keep * 0.4 * SR)   # (the head keeps a word's tail, the end the breath in)
                pieces.append(y[last:a0]); cuts.append((a0 / SR, (b0 - a0) / SR)); last = b0
        k = j
    pieces.append(y[last:])
    for i in range(len(pieces) - 1):   # 15 ms cross-fades inside the kept quiet
        if len(pieces[i]) > X and len(pieces[i + 1]) > X:
            pieces[i] = pieces[i].copy(); pieces[i][-X:] *= ramp[::-1]; pieces[i + 1] = pieces[i + 1].copy(); pieces[i + 1][:X] *= ramp
    before = len(y) / SR; y = np.concatenate(pieces)
    mp = lambda t: t - sum(min(d, max(0.0, t - c)) for c, d in cuts)
    for r in rows: r[2], r[3] = f"{mp(float(r[2])):.2f}", f"{mp(float(r[3])):.2f}"
    print(f"silences: {len(cuts)} shortened, {before - len(y) / SR:.1f}s out")
# DECLICK (optional): [output seconds, …] mouth clicks to damp: about 6 ms round each brought down to the room's level,
# with 1 ms ramps (found by a 3 kHz high-pass transient search; only clicks in silence or right at a word's edge)
for tc in getattr(m, "DECLICK", []):
    i0, i1, r = int((tc - 0.0015) * SR), int((tc + 0.0045) * SR), int(0.001 * SR)
    g = np.ones(i1 - i0 + 2 * r, np.float32); g[r:-r] = 0.08
    g[:r] = np.linspace(1, 0.08, r); g[-r:] = np.linspace(0.08, 1, r)
    a0 = max(0, i0 - r); y[a0:a0 + len(g)] *= g[:len(y[a0:a0 + len(g)])]
w = wave.open(f"{D}/audio/edit_raw.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
with open(f"{D}/cuts.csv", "w", newline="") as f:
    c = csv.writer(f); c.writerow(["source", "beat", "out_start", "out_end", "src_start", "src_end", "text"]); c.writerows(rows)
print(f"{len(rows)} clips, {len(y) / SR:.1f}s")

#!/usr/bin/env python3
"""Put right the words Whisper misheard in a take's words.json: scripts/narration-word-fixes.py <take>
Reads video/<take>/word-fixes.json ({"fixes": [[heard words], [written words]]}); run after narration-take.py.
Fewer written words than heard: the last ones' times merge. One more (a word Whisper dropped): the last heard
word's span is split in two."""
import json, sys
take = sys.argv[1]
p = f"public/narration/{take}/words.json"
d = json.load(open(p)); W = d["words"]
n = 0
for heard, written in json.load(open(f"video/{take}/word-fixes.json"))["fixes"]:
    i = 0
    while i <= len(W) - len(heard):
        if [w[0] for w in W[i:i + len(heard)]] == heard:
            span = W[i:i + len(heard)]
            if len(written) <= len(heard):
                new = [[written[k], span[k][1], span[k][2] if k < len(written) - 1 else span[-1][2]] for k in range(len(written))]
            else:   # one word more: the dropped word takes the first part of the last heard word's span
                # (the dropped word is the one before the last written: it takes the end of the heard word before it)
                new = [[written[k], span[k][1], span[k][2]] for k in range(len(heard) - 2)]
                s, e = span[-2][1], span[-2][2]; cut = (s + e) / 2 if len(heard) > 1 else s
                new += [[written[-3], s, cut], [written[-2], cut, e], [written[-1], span[-1][1], span[-1][2]]]
            W[i:i + len(heard)] = new; n += 1; i += len(new)
        else: i += 1
json.dump(d, open(p, "w"), separators=(",", ":"))
print(f"{take}: {n} word fixes")

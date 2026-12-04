# short-09-wavelengths: the Wavelengths Short, all in the spectrum explorer, take five (script:
# video/scripts/wavelengths-take5-2026-12-04.md, read loosely). Source: rec87, "Wavelengths friday dec 4th" (iCloud
# recordings, 2026-12-04 16:40, 16-bit 48 kHz stereo used as mono; rec86 left for "Tiling a sphere take 3", recorded at
# 16:00). New in this take: the sea blue because it's warm, glowing in the infrared; dry land almost white; "an X-ray glow
# on the top"; "the cosmic microwave background"; the bright disc at the Milky Way's edge. The last clean try of each
# line. Word times from the CTC pass (scripts/narration-verbatim.py --write). Take four's cut: edl-t4.py; take three's:
# edl-t3.py; take one's: edl-t1.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec87": "Wavelengths friday dec 4th.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.45}
GAPS = {"same": 0.35, "beat": 0.4}
ROOM = True
EDL = [
 # (the Dawkins opening at 11.9, left out: the author, 2026-12-04, preferred the try without him: "Color is just a label
 # that our brain puts on things: maybe bats hear in color, maybe dogs smell in color")
 ("rec87","open", 50.54, 53.20, {"s": 50.56}),   # Colour is just a label our brain puts in things.
 ("rec87","open", 54.74, 59.96, {}),     # It's possible that bats hear in colour, or that dogs smell in colour.
 ("rec87","wide", 61.88, 64.38, {}),     # So what would happen if we could extend our vision?
 ("rec87","wide", 66.78, 73.54, {}),     # We are stretching the rainbow so that blue now goes all the way to ultraviolet and red all the way down to infrared.
 ("rec87","wide", 100.52, 113.86, {}),   # Now in deep blue, you can actually see the clouds of dust coming from the Sahara, giving out nutrients to the Amazon rainforest, which in here shines bright and red, because plants reflect infrared a lot more than they reflect green light.
 ("rec87","high", 117.92, 124.24, {}),   # And if our eyes were tuned to a much higher frequency, like X-rays and gamma rays, we wouldn't see anything on the ground,
 ("rec87","high", 144.08, 150.08, {"gap": 0.3, "cut": [(147.78, 149.24)]}),   # because our atmosphere, luckily for us, protects us from that harmful radiation. ("those, from" cut)
 ("rec87","high", 151.50, 159.62, {"e": 159.78, "cut": [(152.66, 157.44)]}),   # But out in space, Earth would shine in gamma rays, and we could see (ends before its "an": the next clip has one; the first "earth would shine in gamma rays" cut)
 ("rec87","high", 163.10, 164.42, {"gap": 0.15}),   # an X-ray glow on the top. ("that's an northern light" out: the label says it)
 ("rec87","high", 167.90, 186.32, {}),   # The rest of the universe lights up. In red, we see the X-rays of gas falling on dead stars and black holes, millions of degrees hot. In green, that's our galaxy, where cosmic rays smash into gas. And the blue dots are black holes in galaxies far, far away.
 ("rec87","low", 197.02, 203.12, {"cut": [(197.62, 199.72)]}),   # What if you tuned our eyes down past the infrared, down to radio and microwave? ("tuned down and what if you" cut)
 ("rec87","low", 234.18, 247.34, {"cut": [(237.70, 246.28)]}),   # The sea now is blue, but only because it's warm, as it glows in the infrared.
 ("rec87","low", 254.30, 271.84, {"cut": [(255.80, 269.22)]}),   # Dry land, on the other hand, is almost white, shining every wavelength. ("while dry land" cut)
 ("rec87","low", 274.04, 286.68, {"cut": [(275.70, 282.03)]}),   # The green you're seeing is the oldest light there is, the cosmic microwave background, which is also the furthest light. (the "background microwave radiation" try cut)
 ("rec87","low", 288.06, 291.74, {}),    # So let's zoom out and put everything in a log chart of distance.
 ("rec87","log", 295.98, 302.54, {}),    # On this scale, each circle is a thousand times further than the last: a light-year, a thousand, up to a billion light-years away.
 ("rec87","log", 308.04, 311.12, {}),    # In green, the afterglow of the Big Bang is at the very edge.
 ("rec87","log", 312.20, 317.10, {}),    # Inside it, in red, is our own galaxy, glowing in radio along its disc.
 ("rec87","log", 365.86, 371.94, {}),    # And this brighter disc around that edge is actually the Milky Way, which in a log scale puffs up like an almond.
 ("rec87","logv", 381.78, 395.06, {"cut": [(385.20, 390.06)]}),   # If we turn back to visible light, we just see a small ball: stars no more than a few thousand light-years away, because the dust hides all the rest.
 ("rec87","logv", 397.86, 401.92, {}),   # Only in the infrared, here in red, reaches further along the disc.
 ("rec87","logh", 403.18, 432.72, {"cut": [(409.98, 410.92), (412.70, 423.20)]}),   # And higher up still, we find yet another shape. Now gamma rays fill a cloud around the galaxy, where cosmic rays hit gas. And far out, many billions of light-years away, the X-rays make a shell. It's the glow of countless black holes in the galaxies all around us. (the "billions and billions" tries cut, and a "where cos…" the CTC heard in the pause before "where")
 ("rec87","end", 436.02, 446.98, {"cut": [(439.78, 441.40), (443.70, 445.72)]}),   # We might never know if the blue I see is the same that you see, but we do know that for every kind of eye, we see a completely different universe. (the first "we see a completely," cut, and whatever sat in the pause before "but": the CTC heard a "but we do know" there)
]

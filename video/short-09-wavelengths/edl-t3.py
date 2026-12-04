# short-09-wavelengths: the Wavelengths Short, all in the spectrum explorer, take three (script:
# video/scripts/wavelengths-take3-2026-12-03.md, from the author's ramble rec83). Source: rec84, "Wavelengths take three"
# (sent in the chat 2026-12-03, 11:23, ALAC 48 kHz stereo used as mono; iCloud recordings/"Wavelengths take three
# (2026-12-03).m4a"). The last clean try of each line; the bees left out (the author, in the take at 3:34: "let's skip
# the bees"). Word times from the CTC pass (scripts/narration-verbatim.py --write). Take one's cut: edl-t1.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec84": "Wavelengths take three (2026-12-03).m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.5, ",": 0.5, ".": 0.55}
GAPS = {"same": 0.45, "beat": 0.8}
ROOM = True
EDL = [
 ("rec84","open", 4.10, 7.66, {}),       # Every kid has asked this. Is the blue I see the same blue you see?
 ("rec84","open", 15.82, 16.74, {'gap': 0.7}),   # We can't really know.
 ("rec84","open", 35.48, 41.10, {}),     # But we do know something. Red, green and blue are labels our brain puts on three wavelengths of light.
 ("rec84","open", 43.04, 44.52, {'gap': 0.3}),   # The three our eyes are tuned to.
  ("rec84","wide", 247.10, 248.44, {}),   # Imagine we could extend our vision, (the bees skipped)
  ("rec84","wide", 250.23, 252.52, {"s": 250.37}),   # so that we would see both infrared and ultraviolet. (a 1.4 s pause and a tongue click cut before "so": the author, 2026-12-03, at 0:21)
 ("rec84","wide", 262.06, 266.68, {}),   # In this image, we can see the Amazon glowing red, as the leaves reflect a lot of infrared.
 ("rec84","wide", 287.20, 293.74, {}),   # And you can also see in blue, in the ultraviolet, the dust coming across the Sahara and feeding the Amazon forest. (the last try)
 ("rec84","high", 323.04, 327.16, {}),   # If we turn our eyes much higher, to X-rays and gamma rays, the Earth goes dark.
 ("rec84","high", 328.78, 330.38, {}),   # Our atmosphere, luckily, stops them.
 ("rec84","high", 331.86, 338.60, {}),   # Only this one ring glows. It's the northern lights, where electrons from space crash into the air. But the sky lights up.
 ("rec84","high", 339.56, 340.66, {}),   # In red, X-rays:
 ("rec84","high", 343.10, 346.34, {'gap': 0.3}),   # gas falling onto dead stars and black holes, millions of degrees hot. ("gas lighting" out)
 ("rec84","high", 347.50, 350.58, {}),   # In green, it's our galaxy, where cosmic rays smash into gas.
 ("rec84","high", 369.48, 373.32, {}),   # And the blue dots are black holes in galaxies far, far away. (the last try, after the author's "No.")
 ("rec84","low", 376.62, 379.40, {}),    # If we now tune down, past the infrared, to radio,
 ("rec84","low", 382.42, 383.16, {'gap': 0.3}),   # dry land will glow. (the second try)
 ("rec84","low", 384.06, 387.60, {}),    # The sea works as a mirror, reflecting the cold sky, so it looks dark.
 ("rec84","low", 388.72, 391.16, {}),    # What glows over it, in blue, is the water vapour.
 # ("rec84","micro", 402.28, 402.92, {}),  # A little higher, to microwaves. (out: "microwaves" mumbled, the author 2026-12-03:
 #   "1:24 we hear a small mumbling"; no other try, and the next line names the microwaves)
 ("rec84","micro", 461.92, 468.24, {}),  # Now in red, we can see the microwaves. And behind all the dust, we see that the whole sky glows a faint red.
 ("rec84","micro", 469.36, 472.42, {}),  # That's the afterglow of the Big Bang, the oldest light there is.
 ("rec84","micro", 475.80, 481.58, {}),  # But it's also the furthest light there is, because each light comes from a different distance. So let's place them.
 ("rec84","log", 482.46, 489.90, {}),    # On this scale, each circle is a thousand times further than the last. A light-year, a thousand light-years, a million, a billion light-years.
 ("rec84","logm", 531.54, 534.48, {}),   # In microwaves, the red is the afterglow, at the very edge.
 ("rec84","logm", 535.92, 539.72, {}),   # And the blue is the dust around us, only a few hundred light-years deep.
 ("rec84","logm", 509.86, 516.58, {}),   # Along our galaxy's disk, it reaches much further, the white band. On a log scale, that flat disk puffs up into an almond. (the first try: the second stumbles)
 ("rec84","logv", 571.76, 579.00, {}),   # In the light we can see, it's just a small ball: stars no more than a few thousand light-years away. The dust hides the rest.
 ("rec84","logv", 583.64, 586.90, {}),   # Only the infrared, in red, reaches further along the disk.
 ("rec84","logh", 591.58, 593.16, {}),   # And high up, we find another interesting shape.
 ("rec84","logh", 594.36, 602.46, {}),   # Gamma rays fill a cloud around our galaxy, where cosmic rays hit gas. And far out, billions of light-years away, the X-rays make a shell:
 ("rec84","logh", 618.90, 622.96, {'gap': 0.3}),   # this is the glow of countless black holes in the galaxies surrounding us. (the last try)
 ("rec84","end", 651.90, 658.94, {}),    # So for every pair of eyes, the world is a different universe.
]

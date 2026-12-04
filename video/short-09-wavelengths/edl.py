# short-09-wavelengths: the Wavelengths Short, all in the spectrum explorer, take four (script:
# video/scripts/wavelengths-take4-2026-12-04.md, read loosely: the author opened with Richard Dawkins and the dogs, and
# moved "is the blue I see…" to the ending). Source: rec85, "Wavelength take 4" (sent in the chat 2026-12-04, 12:02,
# ALAC 48 kHz stereo used as mono; iCloud recordings/"Wavelengths take four (2026-12-04).m4a"). The last clean try of
# each line; left out for being wrong: "the oceans are blue, reflecting infrared" (406, 414: the sea gives off its own
# warmth, it doesn't reflect it) and "glowing in radio from all nearby stars" (554). Word times from the CTC pass
# (scripts/narration-verbatim.py --write). Take three's cut: edl-t3.py; take one's: edl-t1.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec85": "Wavelengths take four (2026-12-04).m4a"}
TREATMENT = "plain"
# (a little tighter than take three: take four runs long, and a Short stays under 3:00 with its credits)
PAUSES = {"word": 0.45, ",": 0.45, ".": 0.5}
GAPS = {"same": 0.4, "beat": 0.6}
ROOM = True
EDL = [
 ("rec85","open", 6.72, 18.84, {"cut": [(7.86, 15.6)]}),   # ("Famous biologist" out, for length) Richard Dawkins once wrote that it's possible that bats hear in colour. (two "once wrote" tries cut)
 ("rec85","open", 24.74, 26.88, {}),     # Or that dogs might smell in colour. (after "might smile")
 ("rec85","open", 32.04, 36.90, {}),     # Colour is just a label our brain puts on a specific wavelength of light.
 ("rec85","wide", 110.50, 112.52, {}),   # So what would happen if we could extend our vision?
 ("rec85","wide", 121.42, 128.02, {"e": 128.62}),   # ("In this example," out, for length) We increase the rainbow so that blue goes all the way to ultraviolet and red all the way down to infrared.
 ("rec85","wide", 166.64, 197.88, {"cut": [(172.55, 181.95), (188.95, 194.5)]}),   # And now in violet, you can actually see the clouds of dust coming from the Sahara, giving out nutrients to the Amazon rainforest, which in here shines bright and red, because plants reflect infrared a lot more than they reflect green light. ("and feeding, and" and the first "because … green" cut)
 ("rec85","high", 238.20, 241.96, {}),   # If our eyes were tuned to much higher frequencies, like X-ray and gamma rays,
 ("rec85","high", 254.72, 260.30, {"gap": 0.3}),   # we wouldn't see anything on the ground, because our atmosphere, luckily for us, protects us from such horrible frequencies.
 ("rec85","high", 281.24, 287.84, {}),   # But out from space, Earth would shine in gamma rays, and you could see an X-ray corona on the top.
 # ("rec85","high", 293.28, 294.24, {}),   # Those are the northern lights. (out, for length: the label on screen says it)
 ("rec85","high", 309.82, 326.38, {"s": 309.62}),   # And the rest of the universe lights up. In red, we see the X-rays of gas falling onto dead stars and black holes, millions of degrees hot. In green it's our galaxy, where cosmic rays smash into gas, and the blue dots are black holes in galaxies far, far away. (the last of four tries at "the rest of the universe")
 ("rec85","low", 331.48, 342.64, {}),    # And now if you tune it down past the infrared to radio, then dry land glows with its own warmth; the sea works as a mirror, reflecting the cold sky, so in radio it looks dark.
 # ("rec85","low", 402.26, 403.90, {}),    # But the ocean would still be blue. (its reason, "they reflect infrared", left out: wrong)
 # ("rec85","low", 478.88, 482.02, {}),    # The night sky seems to be a feast of microwave and radio sources.
 # ("rec85","low", 486.38, 489.44, {}),    # But here, flat like this, it hides an interesting story,
 ("rec85","low", 492.18, 501.30, {"s": 492.23, "cut": [(494.95, 497.62)]}),   # (out, for length: the ocean still blue, the night sky a feast of microwave and radio sources, "but here, flat like this, it hides an interesting story, because") The green you're seeing is the oldest light there is, the background microwave radiation, which is also the furthest light. (a "micro… background" restart cut)
 ("rec85","low", 504.20, 508.04, {}),    # So let's zoom out and put everything in a log chart of distance.
 ("rec85","log", 514.84, 521.44, {}),    # On this scale, each circle is a thousand times further than the last. A light-year, a thousand, up to a billion light-years.
 ("rec85","log", 528.46, 532.06, {}),    # In green, the afterglow of the Big Bang is the very edge.
 ("rec85","log", 535.42, 539.60, {}),    # Inside it, in red, our own galaxy, glowing in radio along its disc.
 ("rec85","log", 572.02, 578.86, {}),    # And this bright disc around it is the edge of the Milky Way, which in a log scale puffs up like an almond.
 ("rec85","logv", 589.06, 602.40, {}),   # If we turn back to visible light, we just see a small ball, stars no more than a few thousand light-years away, because the dust hides the rest. Only the infrared, in red here, reaches further along the disc.
 ("rec85","logh", 630.06, 648.98, {}),   # And higher up still, we'll find another shape. Now gamma rays fill a cloud around the galaxy, where cosmic rays hit gas. And far out, billions and billions of light-years away, the X-rays make a shell. It's the glow of countless black holes in the galaxies around us.
 ("rec85","end", 695.08, 700.04, {}),    # We might never know if the blue I see is the same that you see, but we do know
 ("rec85","end", 714.68, 718.14, {"gap": 0.3}),   # that for every kind of eye, we see a completely different universe. (the last try)
]

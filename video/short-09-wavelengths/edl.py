# short-09-wavelengths: the Wavelengths Short, take seven (rec89, "Wavelength take 7", uploaded in the chat 2026-12-08,
# home), read from the new script of 2026-12-07 (video/scripts/recording-scripts.md, section 9: the dolphins first,
# stretched to infrared and ultraviolet, then every frequency at once, out to the log chart, the bands from gamma down
# to radio). The last clean try of each line; restarts found with narration-verbatim.py (CTC) and levels. Lines the
# author added while recording: ultraviolet's "And on Earth, we can see that dust", infrared's "Infrared is also heat
# … the division of the continents and the oceans", radio's "the continents themselves glow in radio". Lines he named
# as the first to cut if it runs long: the mantis shrimp, and "And every frequency is a band of a different colour".
# Take six's cut: edl-t6.py; five's: edl-t5.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec89": "Wavelength take 7.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.45}
GAPS = {"same": 0.35, "beat": 0.4}
ROOM = True
EDL = [
 ("rec89","open", 63.82, 67.76, {}),     # Have you ever thought that maybe for a dolphin they can hear the colour red?
 ("rec89","open", 69.56, 71.86, {}),     # For a dog, maybe blue is a kind of smell?
 ("rec89","open", 75.96, 79.34, {"s": 76.35}),   # (the second "Colour isn't real"; from 76.35: at 75.90 the first try's "real" ended in a "huh" at 0:09, the author) Colour isn't real, it's just a label our brain puts on a frequency.
 #("rec89","open", 81.38, 83.34, {}),   (out for length: the author named it the first to cut)     # The mantis shrimp has 12 kinds of colour receptors.
 ("rec89","open", 97.74, 100.56, {}),    # Bees can see the ultraviolet, so why can't we?
 ("rec89","wide", 108.92, 111.12, {}),   # So let's see what happens if we stretch our vision. (back in: the author, 2026-12-08, "add back the 'let's expand our vision' phrase")   # So let's see what happens if we stretch our vision.
 ("rec89","wide", 112.30, 117.06, {}),   # Blue now goes all the way to the ultraviolet, and red all the way down to infrared.
 ("rec89","wide", 126.68, 138.16, {"s": 125.35}),   # (the second try) And in deep blue, you can see the dust from the Sahara … than they ever reflected green light.
 ("rec89","all", 163.96, 164.30, {"s": 162.10}),    # (the last try) And what if you could see all frequencies of light?
 ("rec89","all", 180.70, 180.98, {"s": 177.95}),    # (the last try) We are now stretching the rainbow from radio waves to gamma waves.
 ("rec89","all", 186.52, 191.40, {}),    # Earth glows, the northern lights shine in X-rays, and the whole sky lights up.
 ("rec89","all", 192.88, 197.96, {}),    # But it's a bit hard to make sense of from here, because all light comes from very different distances.
 ("rec89","all", 200.48, 204.44, {}),    # Some of it is a few light years away, some of it from the other side of the universe.
 ("rec89","all", 211.54, 213.56, {"s": 211.35}),    # So let's step out and look at it from the outside.
 ("rec89","log", 215.04, 224.52, {}),    # This is now a log chart of distance. Each circle is a thousand times farther … a billion light years.
 #("rec89","log", 231.08, 233.46, {}),   (out for length: the author named it the first to cut)    # And every frequency is a band of a different colour.
 ("rec89","gamma", 244.48, 245.20, {"s": 244.50, "e": 246.36}),  # Gamma rays are in violet, (the first try: the last one's "Ga" was cut at 248.85, the author: "is the g in gamma ray being cut?")
 ("rec89","gamma", 250.54, 250.90, {"s": 250.48, "gap": 0.2}),     # the highest frequency. (the last try's)
 ("rec89","gamma", 252.06, 261.84, {"s": 253.55}),   # (the second "They come from": the first and its "they come" out, the author: "remove the repeated they come") a haze around our galaxy … the dots, far out.
 #("rec89","gamma", 271.98, 273.04, {"s": 269.60}),   (out for length, to bring it under 3:00 with the credits)  # (the last try) Even our own air glows faintly where the cosmic rays hit it.
 ("rec89","xray", 283.16, 290.90, {}),   # And in indigo now we see the X-rays from gas falling into black holes in galaxies far, far away.
 ("rec89","xray", 297.18, 299.02, {}),   # And on Earth, we can now see the northern lights.
 ("rec89","uv", 574.28, 581.74, {}),     # (the later try) Ultraviolet, in blue, comes from hot young stars, all close by, because dust blocks ultraviolet even more than visible light.
 ("rec89","uv", 587.90, 588.12, {"s": 586.45}),     # (the last try) And on Earth, we can see that dust.
 ("rec89","green", 314.00, 314.00, {"s": 313.80}),   # And green, (the first try's start: "what we see in green was … uh … our" had a stumble, the author: "1:50 what we can see in green is uh.. ooo..")
 ("rec89","green", 321.42, 322.36, {"s": 321.55, "gap": 0.25}),   # our visible light. (from its "our", after the "ooo")
 ("rec89","green", 324.94, 329.60, {}),  # Along our galaxy, we can only see a little bubble of a few thousand light years because of the dust.
 ("rec89","ir", 512.48, 517.54, {}),     # Infrared, in yellow, is that warm dust and cool stars, reaching much further along the disk of our galaxy.
 ("rec89","ir", 553.70, 555.08, {}),     # Infrared is also heat,
 ("rec89","ir", 559.24, 565.16, {"s": 557.95, "gap": 0.3}),   # (the last try) and because land and water give off heat at different speeds, we can clearly see the division of the continents and the oceans.
 ("rec89","micro", 401.50, 406.64, {}),  # And now microwaves, in orange, are the cosmic background, the oldest light you can see.
 ("rec89","micro", 414.64, 423.04, {}),  # This is the light that has been travelling towards us since light could travel at all, and it's all around us. It forms our outer shell.
 ("rec89","radio", 455.44, 458.46, {"s": 454.15}),  # (the last try) And radio, in red, is the longest waves, coming mostly from inside our own galaxy.
 ("rec89","radio", 495.12, 501.76, {}),  # On Earth, the continents themselves glow in radio, while the oceans stay cold and dark.
 ("rec89","end", 616.64, 624.70, {}),    # We might never know if the blue I see is the same blue you see, but we do know that for every kind of eye, we see a completely different universe.
]
# Mid-phrase pauses shortened in the finished edit (edit.m4a seconds; the author, 2026-12-08: "check for long pauses
# between words of the same phrase"): "from here, … because" (0.48 s → 0.24), "also heat, … and because" (0.46 → 0.22),
# "land and water … give off heat" (0.40 → 0.14).
POST_CUTS = [(54.04, 54.28), (129.24, 129.48), (131.03, 131.29)]

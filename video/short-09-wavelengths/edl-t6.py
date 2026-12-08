# short-09-wavelengths: the Wavelengths Short, take six (rec88, "wavelengthds take 5", iCloud recordings, 2026-12-07
# 15:41, home), read from the author's doc rewrite of 2026-12-07 ("Wavelengths: what the video says"). A draft "as is"
# (the author, 2026-12-07: "record a draft as is and I want to see what works and what I want to record again"): the
# last clean try of each line, nothing left out for length (about 3:25, over a Short's 3:00), the wrong colours of the
# higher part kept (see video/sources/2026-12-07/NOTES.md). Whisper word times (no CTC pass yet). Take five's cut:
# edl-t5.py; four's: edl-t4.py; three's: edl-t3.py; one's: edl-t1.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec88": "wavelengthds take 5.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.45}
GAPS = {"same": 0.35, "beat": 0.4}
ROOM = True
EDL = [
 ("rec88","open", 17.66, 21.08, {}),     # Color isn't real. It's just a label our brain puts on a frequency.
 ("rec88","open", 26.86, 38.04, {"s": 29.75, "cut": [(31.42, 34.45)]}),     # (the second try, its "a mantis shrimp can" cut for the third) Bees can see ultraviolet, a mantis shrimp has 12 kinds of colour receptors.
 ("rec88","open", 40.46, 48.84, {"s": 42.95}),   # (from the second "It's possible that")     # It's possible that for a dolphin red is a type of sound, or that for a dog blue is a kind of smell.
 ("rec88","wide", 50.58, 52.64, {}),     # So what would happen if we could extend our vision?
 ("rec88","wide", 53.52, 59.94, {}),     # We are now stretching the rainbow so that blue now goes all the way to ultraviolet, and red all the way down to infrared.
 ("rec88","wide", 61.10, 74.50, {}),     # Now in deep blue … the Amazon rainforest, which in here shines in bright red, because plants reflect infrared a lot more than they reflect green light.
 ("rec88","high", 83.16, 99.50, {"cut": [(92.30, 98.02)]}),   # (the first "protects us …" and the second try's "with our atmosphere, luckily for us" cut)     # And if our eyes were tuned to a much higher frequency, like X-rays or gamma rays, we wouldn't see anything on the ground, because our atmosphere, luckily for us, protects us from that harmful radiation.
 ("rec88","high", 101.00, 104.36, {"e": 104.52}),   # But out in space, Earth would shine in gamma rays, and we could see (the first try, cut before its "x-ray")
 ("rec88","high", 123.72, 125.98, {"gap": 0.15}),   # an X-ray aurora glowing on the top. (the last try's end)
 ("rec88","high", 126.30, 142.04, {}),   # The rest of the universe lights up. In red we see the X-rays … In green that's our galaxy … the blue dots are black holes in galaxies far, far away.
 ("rec88","low", 158.52, 167.64, {}),    # And if now we turn our eyes to the infrared and radio waves, the sea becomes blue, but only because it's warm, glowing in the infrared.
 ("rec88","low", 168.90, 172.28, {}),    # Dry land, on the other hand, is almost white, shiny on every wavelength.
 ("rec88","low", 173.88, 183.14, {}),    # Something interesting however is happening with the green and red … So let's change the view so that you can see every wavelength separated by a log of distance.
 ("rec88","log", 185.96, 197.44, {}),    # In red we are seeing the longest radio waves … while the ocean mirrors a cold sky and stays dark.
 ("rec88","log", 206.68, 208.54, {}),    # Orange is the microwave background radiation, (the fifth try)
 ("rec88","log", 211.34, 212.46, {"gap": 0.3}),   # the oldest light you can see,
 ("rec88","log", 213.36, 215.30, {"gap": 0.3}),   # emitted as soon as light could travel freely (its "in the world" left)
 ("rec88","log", 220.36, 221.94, {"gap": 0.1}),   # in the universe, is all around us. (the next try's end)
 ("rec88","log", 222.68, 223.66, {}),    # It's the outer shell.
 ("rec88","log", 225.70, 231.62, {}),    # In infrared, here in yellow, it's warm dust and cool stars reaching from much further along the disc of our galaxy.
 ("rec88","log", 232.66, 241.42, {}),    # Green is our visible light, and we can only see a small bubble of a few thousand light-years around us, due to the dust in yellow.
 ("rec88","log", 242.72, 246.48, {}),    # Blue is the ultraviolet coming from hot young stars all close by,
 ("rec88","log", 251.56, 254.84, {"gap": 0.3}),   # because dust blocks ultraviolet even more than visible light. (the third try)
 ("rec88","log", 267.52, 275.28, {}),    # X-ray are coming from the black hole falling gas over the universe, and on Earth we can still see the auroras. (the last try; garbled in all of them)
 ("rec88","log", 276.52, 287.76, {}),    # Gamma rays, finally in violet, fill a cloud around our galaxy, where cosmic rays hit gas, with black holes in distant galaxies as dots far out. (the 4:36 try: the 4:51 one slurs "cosmic rays hit")
 ("rec88","end", 318.52, 325.68, {}),    # We might never know if the blue I see is the same that you see, but we do know that for every kind of eye, we see a completely different universe.
]

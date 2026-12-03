# short-09-wavelengths: the Wavelengths Short, all in the spectrum explorer (script: video/scripts/to-record-2026-12-01.md,
# part 2). Source: rec82, "Wavelength take 1" (sent in the chat 2026-12-01, 3:33, ALAC 48 kHz stereo used as mono;
# iCloud recordings/"Wavelength take 1 (2026-12-01).m4a"). The last clean try of each line, as the take's notes chose
# (video/sources/2026-12-01/NOTES.md); word times from the CTC pass (scripts/narration-verbatim.py).
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec82": "Wavelength take 1 (2026-12-01).m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.5, ",": 0.5, ".": 0.5}
GAPS = {"same": 0.45, "beat": 0.8}
ROOM = True
# mouth clicks damped (output seconds; the author, 2026-12-02: "there are also some clicks")
DECLICK = [3.62, 19.79, 20.15, 35.46, 38.20, 40.10, 54.96, 114.20, 116.14, 124.77]
EDL = [
 ("rec82","earth", 4.96, 10.14, {'s': 5.35}),   # Here's Earth and the stars behind it, in the light our eyes can see. (from the second "here's")
 ("rec82","earth", 11.02, 14.10, {}),    # But that's only a thin slice of all the light there is.
 ("rec82","colour", 15.42, 19.56, {}),   # Colour isn't something out there in the world. It's a label our brain puts on a wavelength.
 ("rec82","colour", 20.90, 26.88, {}),   # If our eyes were tuned a little towards the infrared, the forests would light up, because plants reflect a lot of infrared.
 ("rec82","colour", 28.22, 31.44, {}),   # Turned the other way, like a bee, and we'd see ultraviolet.
 ("rec82","uv", 32.92, 33.46, {}),       # In ultraviolet, (the first try: the second says "ultraviolent", the author 2026-12-02)
 ("rec82","uv", 37.32, 39.08, {'gap': 0.3}),   # you can see Earth's smoke and dust. (the second try)
 ("rec82","xray", 40.50, 42.64, {}),     # Further up, X-rays, and Earth goes dark. (the first try: the third says "you can't see anything")
 ("rec82","xray", 58.60, 61.60, {}),     # Our atmosphere, luckily for us, stops them. (the third try: the first says "our ray", the author 2026-12-02)
 ("rec82","xray", 67.72, 73.14, {}),     # But the sky lights up with gas at millions of degrees, and dead stars eating their companions.
 ("rec82","gamma", 75.76, 81.50, {}),    # In gamma rays, the most energetic light there is, our galaxy glows where cosmic rays smash into gas.
 ("rec82","gamma", 86.22, 90.32, {}),    # And those dots are giant black holes, feeding at the centre of other galaxies.
 ("rec82","ir", 92.58, 98.72, {}),       # Now let's go back down. In infrared, we see heat: warm land glows, cold cloud tops are dark.
 ("rec82","ir", 103.44, 106.84, {}),     # And in the sky, we see straight through the dust, to the stars behind it.
 ("rec82","ir", 107.88, 109.44, {}),     # Further down, we see the dust itself:
 ("rec82","ir", 110.68, 112.48, {}),     # cold clouds where new stars are born.
 ("rec82","micro", 113.84, 116.90, {}),  # In microwaves, Earth shows its water, rain and ice.
 ("rec82","micro", 117.70, 122.52, {}),  # And the sky is filled with the oldest light there is: the afterglow of the Big Bang.
 ("rec82","radio", 129.12, 134.06, {}),  # And finally in the radio wavelength, we see electrons spiralling through our galaxy's magnetic fields.
 ("rec82","far", 136.74, 136.92, {'e': 137.12}),          # But all
 ("rec82","far", 139.20, 146.94, {'gap': 0.0}),          # | of this light comes from very different distances. So let's put that on a log scale. If Earth is this big, the Moon is just over one light-second away.
 ("rec82","far", 150.50, 157.52, {}),    # The Sun, eight light-minutes. The nearest stars, a few light-years. Then our galaxy, and the whole observable universe.
 ("rec82","from", 158.66, 161.94, {}),   # Now let's go through the spectrum again, and see where each kind of light comes from.
 ("rec82","from", 164.24, 172.08, {}),   # Visible light comes mostly from the stars near us in our own galaxy, because the dust hides the rest. Infrared reaches further,
 ("rec82","from", 175.00, 176.96, {'gap': 0.25}),   # through the dust, all the way to the centre of the galaxy.
 ("rec82","from", 177.86, 184.86, {}),   # Gamma rays come from black holes billions of light-years away. And microwaves come from the very edge, the oldest light there is.
 ("rec82","end", 186.14, 190.10, {}),    # Every wavelength is a different window, and each one shows a different universe. (the first ending, as the fact check prefers)
]

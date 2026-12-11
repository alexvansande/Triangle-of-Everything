# short-12-forces-melt, "How the forces melt" (the split's second video): from the fish in its water to
# the Planck temperature. Part two: rec97, "One very big bang.m4a" (sent 2026-12-11, 9:39). Source: rec96, "Vida Instituto Médico.m4a" (sent in the chat 2026-12-11, 9:01). The author:
# "Part one of the second video. Too many things here I'll change where I am." The last clean try of each line.
# Notes and the fact check: video/sources/2026-12-11/NOTES.md.
SOURCES = {"rec96": "Vida Instituto Médico.m4a", "rec97": "One very big bang.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
EDL = [
 ("rec96","fish", 115.74, 117.98, {}),                       # Does a fish know what water is?
 ("rec96","fish", 122.6, 123.28, {}),                        # Maybe not.
 ("rec96","fish", 126.38, 132.34, {"e": 132.9}),             # But it's made of it, it lives on it, it swims on it, its life depends on it.
 ("rec96","fish", 137.1, 148.06, {"s": 139.9}),              # And through it exist many of the forces that are fundamental for the fish's life, buoyancy, waves, currents.
 ("rec96","fish", 157.36, 160.44, {"s": 157.25}),            # but water also only exists in a temperature range.
 ("rec96","fish", 161.86, 163.8, {}),                        # Freeze it below zero and it crystallizes.
 ("rec96","fish", 171.84, 177.98, {}),                       # Above a hundred and the water is gone, and so are all these forces, and so is the fish.
 ("rec96","fields", 180.74, 182.48, {"e": 183.1}),              # Our universe is made of many fields,
 ("rec96","fields", 184.66, 187.84, {"s": 184.0, "gap": 0.2}),   # and each one carries a force that acts differently depending on the temperature.
 #                     # Our universe is made of many fields, and each one carries a force that acts differently depending on the temperature.
 ("rec96","light", 190.64, 194.96, {"s": 193.35}),           # Light is a wave on the electromagnetic field.
 ("rec96","light", 197.08, 201.74, {}),                      # That is the field that holds crystals together, that makes the bonds that keep molecules together.
 ("rec96","light", 203.0, 206.86, {"e": 208.3}),             # And its waves, like waves in a perfect fluid, never slow down, they just run forever.
 ("rec96","strong", 246.8, 249.2, {}),                       # But not every field runs free like that.
 ("rec96","strong", 253.74, 257.02, {}),                     # The proton is held together by a field called the strong force.
 ("rec96","strong", 264.52, 266.26, {}),                     # And if light is water,
 ("rec96","strong", 267.86, 268.7, {"e": 268.84, "gap": 0.25}),   # then a strong force is
 ("rec96","strong", 268.88, 271.58, {"s": 270.44, "gap": 0.04}),  # more like honey or molasses.
 ("rec96","strong", 272.98, 277.92, {"s": 274.55}),          # A disturbance in the strong force is not felt outside the proton.
 ("rec96","strong", 295.58, 299.24, {}),                     # But heat it to two trillion degrees and now the strong force flows freely.
 ("rec96","strong", 301.68, 310.42, {"s": 305.2}),           # The bond keeping protons together melts away and it becomes just a soup of quarks and gluons.
 ("rec96","weak", 313.18, 322.72, {"s": 319.22}),            # The weak force is thicker still, its waves barely move at all,
 ("rec96","weak", 331.44, 334.68, {}),                       # but a thousand times hotter and it flows exactly like light.
 ("rec96","weak", 335.12, 342.76, {"s": 336.25}),            # In fact, the two forces, the electromagnetic and the weak, can now be considered one, that's the electroweak force.
# (the Higgs and on: rec97, recorded in a quieter place right after; the rec96 Higgs lines are left out for it,
 # "Liquefy it, and nothing weighs anything" with them)
 ("rec97","higgs", 54.72, 56.64, {"s": 54.52}),               # The toughest field of all is called the Higgs field.
 ("rec97","higgs", 62.54, 69.18, {"s": 65.8}),                # It decides how hard it is to move something or to change a movement.
 ("rec97","higgs", 72.7, 74.12, {"s": 72.95}),                # That's what we call mass.
 ("rec97","higgs", 75.74, 80.62, {"s": 76.2}),                # It has stayed frozen solid since the first instants after the Big Bang.
 ("rec97","dent", 85.56, 95.52, {"e": 95.92}),                # Except for one glorious moment inside the Large Hadron Collider, where for a fraction of a second we hit it hard enough to leave a small dent.
 ("rec97","dent", 99.82, 101.18, {"e": 101.8}),               # This was the Higgs boson.
 ("rec97","limit", 116.86, 119.12, {}),                       # This is the highest energy we ever reached in a lab.
 ("rec97","limit", 134.44, 136.4, {}),                        # and this is also our experimental limit.
 ("rec97","limit", 137.26, 139.46, {}),                       # From here on, all we have is theory.
 ("rec97","unify", 157.42, 167.88, {"s": 157.7, "e": 168.75}),   # and our best theories predict that maybe a trillion times hotter still, and the strong force will join the other two, making one unified force
 ("rec97","ceiling", 181.92, 193.72, {"s": 188.78}),          # and as we increase the temperature more and more we'll finally hit the ceiling, made of gravity.
 ("rec97","ceiling", 211.86, 218.62, {"s": 212.95}),          # At this point, relativity states that any particle that becomes more massive will instantly become a black hole.
 ("rec97","ceiling", 225.24, 227.2, {"s": 225.75, "e": 227.65}),   # And nothing can go beyond it.
 ("rec97","apex", 242.46, 250.12, {"s": 242.9, "e": 250.6}),  # Those two lines, the black hole and the wavelength line, represent where quantum mechanics and relativity meet,
 ("rec97","apex", 251.78, 251.78, {"s": 252.85, "e": 254.45, "gap": 0.3}),   # at this exact point.
 ("rec97","apex", 333.08, 340.66, {"s": 333.75, "e": 341.05}),   # At this exact junction we have a particle that is both the smallest it can be and as energetic as it can be.
 ("rec97","apex", 359.02, 363.24, {"s": 360.9}),              # Beyond it, and our math simply breaks down.
 ("rec97","bang", 471.18, 478.58, {"s": 476.05, "e": 478.95}),   # It's possible that here gravity joins the other ("four" left out: there are three others)
 ("rec97","bang", 479.32, 483.78, {"s": 481.0, "gap": 0.05}),   # fundamental forces into one single entity.
 ("rec97","bang", 489.52, 494.52, {"s": 490.25}),             # It's made of light and space and time, all in one.
 ("rec97","bang", 513.8, 517.88, {"s": 514.3}),               # It has no up, nor down, nor before, or after.
 ("rec97","bang", 526.72, 531.98, {"s": 527.0, "e": 532.9}),  # It only exists for the smallest possible time, because it is itself time.
 ("rec97","bang", 570.52, 575.06, {"s": 571.0, "e": 576.1}),  # and then it can do one thing, one very big bang.
]

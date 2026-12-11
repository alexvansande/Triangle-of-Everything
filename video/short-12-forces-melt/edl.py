# short-12-forces-melt, "How the forces melt", part one (the split's second video): from the fish in its water to
# the frozen Higgs field. Source: rec96, "Vida Instituto Médico.m4a" (sent in the chat 2026-12-11, 9:01). The author:
# "Part one of the second video. Too many things here I'll change where I am." The last clean try of each line.
# Notes and the fact check: video/sources/2026-12-11/NOTES.md.
SOURCES = {"rec96": "Vida Instituto Médico.m4a"}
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
 ("rec96","higgs", 361.58, 365.24, {}),                      # But the toughest of all those fields is called the Higgs field.
 ("rec96","higgs", 367.95, 371.92, {}),                      # It has been frozen like a solid since the first instants of the universe.
 ("rec96","higgs", 382.86, 392.84, {"s": 387.72}),           # And that frozen field decides how hard it is to get a thing moving or to change the speed of something.
 ("rec96","higgs", 394.24, 395.32, {}),                      # That's what we call mass.
 ("rec96","higgs", 397.84, 399.66, {"e": 400.7}),            # Liquefy it, and nothing weighs anything.
 ("rec96","higgs", 491.76, 504.82, {"s": 498.4, "e": 505.3}),  # It has been frozen in place since the first fraction of seconds after the Big Bang.
]

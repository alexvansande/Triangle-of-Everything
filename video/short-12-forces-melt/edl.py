# short-12-forces-melt, "How the forces melt" (the split's second video): from the fish in its water to the Planck
# temperature and one very big bang. Source: rec98, "One very big bang.m4a" (sent in the chat 2026-12-11, 13:47;
# 12:40), the whole video recorded again from the tightened script, with new lines and spoken picture directions.
# The last clean try of each line; nine restarts hidden inside Whisper's long words are cut with s / cut.
# Notes and the fact check: video/sources/2026-12-11/NOTES.md. The cut before (rec96 + rec97, 3:26): edl-rec96-rec97.py.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec98": "One very big bang.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.35, ",": 0.5, ".": 0.7}
GAPS = {"same": 0.45, "beat": 0.8}
ROOM = True
EDL = [
 ("rec98","fish", 79.1, 81.38, {}),                           # What is water to a fish?
 ("rec98","fish", 82.46, 85.3, {"e": 85.62}),                 # It's made of it, it lives on it, it breathes it, (said twice)
 ("rec98","fish", 93.5, 102.08, {}),                          # It's also a carrier for every fundamental force that governs its life, like buoyancy, hydrodynamics, or waves and currents.
 ("rec98","fish", 103.3, 105.8, {}),                          # Yet, a fish probably doesn't even know it exists.
 ("rec98","range", 110.48, 115.5, {"s": 112.7}),              # And water only exists in a brief temperature range. (second try)
 ("rec98","range", 116.66, 117.68, {}),                       # Freeze it and it crystallizes.
 ("rec98","range", 120.26, 122.62, {}),                       # Above a hundred degrees and that water is gone.
 ("rec98","range", 125.9, 127.0, {"s": 125.8}),               # and so are all these forces. (third try)
 ("rec98","range", 127.8, 128.96, {"gap": 0.3}),              # And so is that fish.
 ("rec98","fields", 153.14, 160.04, {}),                      # Our universe is made of many fields. Each one carries a force that acts differently depending on the temperature.
 # ("Light is a wave on the electromagnetic field", 161.76, is left out: the lines after it were said again five ways,
 # and the last one names the field and its light by itself)
 ("rec98","light", 256.38, 258.32, {}),                       # How molecules and atoms behave,
 ("rec98","light", 260.2, 262.66, {"gap": 0.3}),              # if they hold like crystals or flow like water,
 # ("rec98","light", 266.72, 268.42, {"gap": 0.3}),           # how molecules connect to each other,   (out, with the line below, to fit a Short: 2:54 + 3 s of credits)
 ("rec98","light", 273.08, 274.96, {"gap": 0.3}),             # is all set on the electromagnetic field.
 ("rec98","light", 313.64, 320.58, {"s": 315.75}),            # It's also the field that makes light from the infrared to radio or gamma rays. (second try)
 ("rec98","light", 324.5, 335.66, {"s": 331.1}),              # Its waves, like a perfect fluid, never slow down and just run forever. (second try)
 ("rec98","strong", 404.26, 406.16, {}),                      # Not every field runs free like that.
 ("rec98","strong", 407.1, 409.06, {}),                       # The proton is held together by the strong force.
 ("rec98","strong", 409.96, 412.84, {}),                      # And if light is water, the strong force is more like honey.
 ("rec98","strong", 462.4, 467.66, {"s": 463.5}),             # But heat it to two trillion degrees and now the strong force flows freely,
 ("rec98","strong", 468.26, 471.8, {"s": 468.8, "e": 472.35, "gap": 0.3}),   # protons melt away in the soup of quarks and gluons.
 ("rec98","weak", 490.04, 491.44, {"s": 489.95}),             # The weak force is thicker still.
 ("rec98","weak", 492.94, 494.6, {}),                         # Its waves barely move at all.
 ("rec98","weak", 495.88, 501.38, {"s": 498.55}),             # But a thousand times hotter and it flows exactly like light. (second try)
 ("rec98","weak", 502.76, 506.76, {}),                        # In fact, the electromagnetic and the weak can be now considered one,
 ("rec98","weak", 508.24, 509.12, {"gap": 0.3}),              # the electroweak force.
 ("rec98","higgs", 539.08, 541.14, {}),                       # The toughest field of all is the Higgs field.
 ("rec98","higgs", 541.78, 545.58, {"cut": [(543.6, 545.2)]}),   # It decides how hard it is (, how hard it is) to move something.
 ("rec98","higgs", 546.52, 547.74, {}),                       # That's what we call mass.
 ("rec98","higgs", 548.74, 551.02, {}),                       # Liquefy it and nothing weighs anything anymore.
 ("rec98","higgs", 553.12, 558.42, {"s": 554.55}),            # It has been frozen solid since the first instants after the Big Bang, (second try)
 ("rec98","dent", 559.46, 566.28, {"gap": 0.4}),              # except inside the Large Hadron Collider, where for a fraction of a second, we hit it hard enough to leave a small dent.
 ("rec98","dent", 567.48, 568.36, {}),                        # That's the Higgs boson.
 # ("rec98","limit", 574.84, 577.3, {}),                      # This is the highest energy we have ever reached in a lab. (second try)   (out to fit a Short)
 ("rec98","limit", 578.18, 580.66, {}),                       # Beyond this, we have no experiments, only theories.
 ("rec98","unify", 582.02, 584.88, {"e": 585.5}),             # And our best theories predict that maybe a trillion times hotter still,
 ("rec98","unify", 591.12, 594.9, {"s": 591.15, "gap": 0.2}),   # the strong force will join the other two in a grand unified force. (second try)
 ("rec98","ceiling", 612.8, 619.08, {"s": 615.9}),            # And hotter still, we will finally hit the ceiling, made of gravity. (second try)
 ("rec98","ceiling", 620.86, 624.7, {}),                      # Here, any particle that becomes more massive will instantly become a black hole.
 ("rec98","ceiling", 625.64, 628.18, {"s": 627.0}),           # Nothing can go beyond that. (second try)
 ("rec98","apex", 630.02, 632.4, {}),                         # This is where quantum mechanics and relativity meets.
 ("rec98","apex", 633.42, 636.58, {}),                        # Beyond here, we don't even have theories anymore, just poetry.
 ("rec98","bang", 668.26, 678.6, {}),                         # It's possible that beyond here gravity joins the other three forces into one single entity made of light and space and time all in one.
 ("rec98","bang", 679.46, 682.64, {}),                        # It has no up nor down nor before nor after.
 ("rec98","bang", 704.36, 710.62, {"s": 708.45}),             # At this point, we have the highest possible energy, (third try)
 ("rec98","bang", 712.08, 713.3, {"gap": 0.3}),               # at the smallest possible length,
 ("rec98","bang", 729.64, 735.9, {"s": 732.2, "gap": 0.4}),   # probably lasting for the smallest possible unit of time. (second try)
 ("rec98","bang", 737.56, 739.74, {}),                        # From here on, it can do one thing,
 ("rec98","bang", 740.88, 742.58, {}),                        # one very big bang.
]

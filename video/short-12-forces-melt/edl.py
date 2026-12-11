# short-12-forces-melt, "How the forces melt" (the split's second video): from the fish in its water to the Planck
# temperature. rec98, "One very big bang (second recording).m4a" (sent in the chat 2026-12-11, 12:40 of takes and
# spoken notes): the author recorded the whole video again from the tightened script ("Love the forces melt but will
# record it again"). The last clean try of each line. The first cut (rec96 + rec97, 3:26): edl-rec96-97.py.
# Cut to fit a Short (under 3:00): two lines are commented out; everything kept, 3:20: edl-rec98-full.py.
# Notes and the fact check: video/sources/2026-12-11/NOTES.md.
SOURCES = {"rec98": "One very big bang (second recording).m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec98","fish", 79.62, 81.38, {}),                    # What is water to a fish?
 ("rec98","fish", 82.38, 85.3, {"e": 85.8}),            # It's made of it, it lives on it, it breathes it,
 ("rec98","fish", 93.8, 102.1, {}),                     # It's also a carrier for every fundamental force that governs its life, like buoyancy, hydrodynamics, or waves and currents.
 ("rec98","fish", 103.28, 105.78, {}),                  # Yet a fish probably doesn't even know it exists.
 ("rec98","fish", 109.94, 115.5, {"s": 112.7}),                   # And water only exists in a brief temperature range,
 ("rec98","fish", 116.86, 118.2, {}),                   # freeze it and it crystallizes.
 ("rec98","fish", 120.36, 122.64, {}),                  # Above a hundred degrees and that water is gone.
 ("rec98","fish", 124.62, 128.96, {"s": 125.78}),                  # and so are all these forces. And so is that fish.
 ("rec98","fields", 153.32, 160.04, {}),                # Our universe is made of many fields. Each one carries a force that acts differently, depending on the temperature.
 ("rec98","light", 256.34, 258.32, {}),                 # How molecules and atoms behave,
 ("rec98","light", 260.19, 262.66, {}),                 # if they hold like crystals or flow like water,
 #("rec98","light", 266.73, 268.42, {}),                 # how molecules connect to each other,
 ("rec98","light", 273.09, 274.94, {}),                 # is all set on the electromagnetic field.
 ("rec98","light", 314.02, 320.56, {"s": 316.36}),                 # It's also the field that makes light, from the infrared to radio or gamma rays.
 ("rec98","light", 331.14, 335.64, {}),                 # Its waves, like a perfect fluid, never slow down and just run forever.
 ("rec98","strong", 404.28, 406.16, {}),                # But not every field runs free like that.
 ("rec98","strong", 341.72, 343.86, {}),                # The proton is held together by the strong force.
 ("rec98","strong", 409.98, 412.84, {"e": 413.2}),      # And if light is water, the strong force is more like honey.
 ("rec98","strong", 462.66, 471.8, {"e": 472.26}),      # But heat it to two trillion degrees and now the strong force flows freely. Protons melt away in the soup of quarks and gluons.
 ("rec98","weak", 490.04, 491.44, {}),                  # The weak force is thicker still.
 ("rec98","weak", 492.94, 494.6, {}),                   # Its waves barely move at all.
 ("rec98","weak", 495.88, 501.38, {"s": 498.7}),                  # But a thousand times hotter and it flows exactly like light.
 ("rec98","weak", 502.8, 506.76, {}),                   # In fact, the electromagnetic and the weak can be now considered one,
 ("rec98","weak", 508.24, 509.12, {}),                  # the electroweak force.
 ("rec98","higgs", 539.08, 547.74, {"cut": [(542.69, 544.26)]}),                 # The toughest field of all is the Higgs field. It decides how hard it is to move something. That's what we call mass.
 ("rec98","higgs", 548.74, 551.02, {}),                 # Liquefy it and nothing weighs anything anymore.
 ("rec98","higgs", 553.12, 558.42, {"s": 554.5}),                 # It has been frozen solid since the first instants after the Big Bang,
 ("rec98","higgs", 559.48, 566.28, {}),                 # except inside the Large Hadron Collider, where for a fraction of a second, we hit it hard enough to leave a small dent.
 ("rec98","higgs", 567.5, 568.36, {}),                  # That's the Higgs boson.
 ("rec98","limit", 570.92, 573.92, {}),                 # This is the highest energy we have ever reached in a lab.
 ("rec98","limit", 578.16, 580.66, {}),                 # Beyond this, we have no experiments, only theories.
 ("rec98","limit", 582.02, 584.88, {}),                 # And our best theories predict that maybe a trillion times hotter still,
 ("rec98","limit", 591.12, 594.9, {"gap": 0.2}),        # the strong force will join the other two in a grand unified force.
 ("rec98","ceiling", 612.74, 619.08, {"s": 615.85}),               # And hotter still we will finally hit the ceiling made of gravity. (after the restart "But hotter still and we will")
 ("rec98","ceiling", 620.88, 624.68, {}),               # Here any particle that becomes more massive will instantly become a black hole.
 ("rec98","ceiling", 625.66, 628.16, {"s": 626.9}),               # Nothing can go beyond that.
 ("rec98","ceiling", 630.02, 632.4, {}),                # This is where quantum mechanics and relativity meet.
 ("rec98","ceiling", 633.46, 636.58, {"e": 637.1}),     # Beyond here, we don't even have theories anymore, just poetry.
 ("rec98","end", 668.2, 678.6, {}),                     # It's possible that beyond here gravity joins the other three forces into one single entity made of light and space and time all in one.
 ("rec98","end", 679.48, 682.64, {}),                   # It has no up nor down nor before nor after.
 #("rec98","end", 702.3, 713.3, {}),                     # At this point we have the highest possible energy, at the smallest possible length.
 ("rec98","end", 717.42, 720.7, {}),                    # Probably lasting for the smallest possible unit of time.
 ("rec98","end", 737.24, 739.74, {}),                   # From here on, it can do one thing,
 ("rec98","end", 740.72, 742.46, {}),                   # one very big bang.
]

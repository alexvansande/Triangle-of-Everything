# short-12-forces-melt-3d, "From zero to bang" (the 3D take of "How the forces melt"): from the fish in its water to the Planck
# temperature. rec99, "from zero to bang.aifc" (iCloud recordings, 2026-12-12, 8:57 of takes and spoken notes): the
# author recorded the whole video again, with new lines for the electromagnetic field, the proton, the weak force,
# the Higgs field and the ending. The last clean try of each line. The cut before (rec98, 2:52) is still the flat take's: video/short-12-forces-melt/edl.py.
# Spoken notes in the take: the fish's forces are not named any more, they are shown as 3D arrows (buoyancy up,
# hydrodynamics against the fish, a current from the side); "I think we can take out that last phrase" (the first
# "And their waves, like a perfect fluid…", re-recorded after it: the last try is kept).
# Notes and the fact check: video/sources/2026-12-12/NOTES.md.
SOURCES = {"rec99": "from zero to bang.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec99","fish", 12.88, 14.64, {}),                    # What is water to a fish?
 ("rec99","fish", 15.6, 23.54, {"cut": [(21.3, 21.46)]}),   # It's made of it, it lives on it, it's also a carrier of every (every) fundamental force that governs its life.
 ("rec99","fish", 53.82, 55.64, {"s": 53.7}),           # (Yet) a fish probably doesn't even know it exists.
 ("rec99","fish", 63.82, 71.0, {}),                     # And water only exists in a brief temperature range. Below zero it crystallizes. Above a hundred
 ("rec99","fish", 73.12, 77.06, {"gap": 0.05}),         # and that water is gone. So are those forces and so is that fish.
 ("rec99","fields", 81.36, 88.96, {}),                  # Likewise, our universe is made of many fields that carry forces and act differently depending on the temperature.
 ("rec99","light", 156.04, 169.48, {}),                 # The one mostly responsible for what state water is, if it's liquid or solid, how atoms bond to each other, even how molecules bond, that's the electromagnetic field.
 ("rec99","light", 170.22, 180.82, {"cut": [(178.88, 180.54)]}),   # It's also the field that makes light, from the infrared to radio to gamma (waves to gamma) rays.
 ("rec99","light", 198.12, 210.66, {"s": 198.72, "cut": [(199.4, 206.95)]}),                 # Its waves running forever like a perfect fluid at the speed of light.
 ("rec99","strong", 224.48, 226.82, {}),                # But not every field runs free like that.
 ("rec99","strong", 251.1, 264.74, {"s": 251.55, "cut": [(254.8, 261.72)]}),                 # If electromagnetism is holding atoms together, what's holding the proton itself is the strong force.
 ("rec99","strong", 273.92, 288.28, {}),                # But if light is water, then the strong force is more like honey. But heat it to 2 trillion degrees, and now the strong force flows freely. Protons melt away in a soup of quarks and gluons.
 ("rec99","weak", 313.16, 314.58, {"s": 311.9}),   # (second try)                  # What decides what a quark even is, is the weak force.
 ("rec99","weak", 329.98, 336.56, {"s": 329.72}),        # (It's) thicker still, its waves barely moving at all, but a thousand times hotter and it flows exactly like light.
 ("rec99","weak", 340.2, 348.1, {}),                    # So exactly in fact that the electromagnetic and the weak force can now be considered one, the electroweak force.
 ("rec99","higgs", 373.32, 378.34, {"s": 373.85}),   # (third try)                 # And the field that decides how hard it is to move anything is the Higgs field.
 ("rec99","higgs", 402.14, 405.74, {}),                 # That's what mass is, but it is the toughest field of all.
 ("rec99","higgs", 407.92, 410.6, {}),                  # Liquefy it and nothing would weigh anything anymore.
 ("rec99","higgs", 411.62, 424.1, {}),                  # It has however been frozen solid since the first instants after the Big Bang, except inside the Large Hadron Collider, where for a fraction of a second we hit it hard enough to leave a small dent.
 ("rec99","higgs", 425.16, 426.18, {}),                 # That's the Higgs boson.
 ("rec99","limit", 429.38, 447.7, {"cut": [(442.0, 444.8)]}),                  # This is the highest energy we have ever reached in a lab. Beyond this we have no experiments, only theories. And our best theories predict that maybe a trillion times hotter still, the strong force finally joins the other two in one grand unified force,
 ("rec99","ceiling", 448.64, 461.38, {"cut": [(458.15, 459.58)]}),               # and increase the temperature and we'll finally hit the ceiling, made of gravity. Here, any particle that becomes (more massive) will instantly become a black hole.
 ("rec99","ceiling", 465.06, 465.06, {"s": 463.52}),   # (second try)                # Nothing can go beyond that.
 ("rec99","ceiling", 466.1, 468.58, {}),                # This is where quantum mechanics and relativity meet.
 ("rec99","ceiling", 469.7, 475.14, {"cut": [(470.45, 472.82)]}),                # Beyond here we don't even have theories anymore, just poetry.
 ("rec99","end", 489.28, 501.24, {"cut": [(492.78, 493.46), (496.02, 498.0)]}),                   # It is possible that beyond here, gravity joins the other three forces into one singularity, made of light, space and time, all in one.
 ("rec99","end", 502.1, 504.86, {}),                    # It has no up, nor down, nor before, nor after.
 ("rec99","end", 510.54, 518.1, {}),                    # The largest amount of energy in the smallest possible space, lasting for the smallest possible unit of time.
 ("rec99","end", 522.6, 526.16, {}),                    # From here on it can only do one thing,
 ("rec99","end", 526.48, 528.8, {}),                    # one very big bang.
]

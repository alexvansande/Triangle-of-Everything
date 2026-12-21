# long-04-big-bang, "The Big Bang as a cooldown": a first cut of the author's spoken draft (2026-12-21), the two
# parts joined into one story. Sources: rec104 "big bang part 1.aifc" (15:15, interrupted at the end) and rec105
# "big bang  part 2.aifc" (4:49), iCloud recordings. The author, in the take: "it's probably going to be a little
# bit of a ramble, but the goal here is just to make a coherent story that you can record later". The last finished
# try of each line; the notes to the editor spoken between the lines (what to draw) are out, and are the storyboard.
# The light's lines (rec105 181-207, "I should put that wherever it fits") sit after the atoms.
# Notes and the fact check: video/sources/2026-12-21/NOTES.md.
SOURCES = {"rec104": "big bang part 1.aifc", "rec105": "big bang  part 2.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec104","dot", 46.32, 48.94, {}),      # people usually think about the Big Bang
 ("rec104","dot", 50.40, 52.90, {}),      # as a small dot expanding into voidness
 ("rec104","dot", 55.78, 64.06, {"s": 55.80}),   # (but I want you to take) I want you to drop that notion, and I want you to think about something harder: I want you to think about infinity
 ("rec104","one", 66.06, 72.42, {}),      # imagine a singularity, imagine a single thing, imagine a single being, if you want
 ("rec104","one", 82.78, 86.54, {}),      # we are way past what science can tell us and all we have is philosophy
 ("rec104","one", 89.66, 100.24, {}),     # But imagine that all forces, all particles, everything in nature is one single thing.
 ("rec104","one", 101.42, 102.78, {}),    # It has always existed
 ("rec104","one", 107.90, 110.88, {}),    # because time itself hasn't been created yet
 ("rec104","one", 111.08, 121.72, {}),    # it's infinite in all directions, except that length itself doesn't exist yet
 ("rec104","one", 131.18, 140.48, {}),    # now, for some reason that we can't quite understand, all those things will start separating
 ("rec104","one", 147.02, 151.66, {}),    # and the first thing will be space and time
 ("rec104","density", 226.00, 230.60, {}),   # The history of the universe can be thought of as a history of decreasing density
 ("rec104","density", 239.98, 243.80, {"e": 245.3}),   # because what's really being created is space
 ("rec104","density", 249.08, 259.22, {}),   # it's not really the universe expanding, but more that space is being created all the time, since the beginning of time
 ("rec104","planck", 276.54, 281.28, {"s": 276.62}),    # we'll start the universe as an incomprehensible density
 ("rec104","planck", 281.62, 287.94, {}),    # and I mean that literally: we literally cannot comprehend anything denser than that
 ("rec104","planck", 292.12, 297.44, {}),    # because our very concepts of mass, space and time break down at this scale
 ("rec104","cool", 375.46, 379.66, {}),      # as more space is created, that density decreases
 ("rec104","cool", 384.10, 389.98, {}),      # and therefore everything is cooling down
 ("rec104","cool", 453.98, 460.44, {}),      # and as it cools down, our universe starts separating
 ("rec104","fields", 465.42, 469.26, {}),    # it's useful to think about the universe as a series of layers
 ("rec104","fields", 473.34, 474.74, {"s": 473.36}),    # we call these fields
 ("rec104","fields", 478.62, 485.88, {}),    # as they change temperature, some of them start acting differently than the others, and then we can consider them separated
 ("rec104","fields", 511.82, 515.72, {}),    # and as these fields cool down we see movement on them
 ("rec104","fields", 519.12, 524.64, {}),    # those temporary ripples are the fundamental relativistic particles
 ("rec104","fields", 528.54, 531.74, {}),    # the quarks, the leptons, the photons, the gluons
 ("rec104","fields", 540.60, 542.44, {}),    # There were no other composite objects.
 ("rec104","condense", 553.20, 556.44, {}),  # As the universe cools down, something interesting starts to happen.
 ("rec104","condense", 560.80, 562.16, {"e": 562.95}),  # As everything expands, (said again at 563-567: out)
 ("rec104","condense", 567.38, 581.08, {"s": 568.0, "gap": 0.3}),  # As everything expands, some objects condense out of that expansion, retaining their density, even though everything outside of them is expanding
 ("rec104","condense", 597.76, 608.12, {}),  # that happens whenever the force holding those items together is stronger than the background energy of the rest of the universe
 ("rec104","protons", 779.68, 784.92, {}),   # at this point the universe is still a large soup of fundamental particles
 ("rec104","protons", 785.52, 801.00, {}),   # but then, as those soups expand, the strong force is now more energetic than those items
 ("rec104","protons", 801.72, 811.20, {}),   # and then, instead of being all just a soup of quarks and gluons, they condense as protons and neutrons
 ("rec104","protons", 833.54, 839.84, {}),   # Just like a cloud condensing into water droplets and then starting to rain. (the fifth try)
 ("rec104","nuclei", 868.60, 880.38, {}),    # Then, as the universe cools down, those protons themselves will now be held by the strong force and they will condense into atomic nuclei
 ("rec105","atoms", 51.36, 58.74, {}),       # then the binding energy of Coulomb forces will overcome the background radiation and we'll have hydrogen atoms and helium
 ("rec105","light", 181.26, 188.34, {}),     # With the free electrons gone, photons can now flow freely for the first time: the first light appears.
 ("rec105","light", 188.92, 195.94, {}),     # and the universe is expanding so fast that some of the light created then is still travelling
 ("rec105","light", 197.70, 200.34, {}),     # it's still only reaching us now
 ("rec105","light", 200.66, 206.68, {}),     # the universe is no longer an opaque plasma but a semi-transparent gas
 ("rec105","gravity", 72.40, 76.68, {}),     # and then, when chemical bonds are stronger than the average density, [they] will condense into molecules
 ("rec105","gravity", 77.52, 88.22, {}),     # similarly, as the universe expands
 ("rec105","gravity", 96.66, 103.92, {}),    # that matter will condense into stars, planets and galaxies
 ("rec105","gravity", 111.54, 125.22, {}),   # as we go up this line of density, the density goes down, but the universe leaves objects behind, as if droplets on the rain
 ("rec105","life", 230.10, 236.18, {}),      # that game of density will keep playing out, as gravity will crush atoms together
 ("rec105","life", 242.64, 247.24, {}),      # breaking those forces yet again and generating new elements
 ("rec105","life", 249.74, 254.78, {}),      # And those elements will mix, explode and condense again into the planets,
 ("rec105","life", 255.56, 260.64, {}),      # and in at least
 ("rec105","life", 263.34, 271.92, {"s": 263.6, "e": 272.8}),      # one of those planets, this rich chemistry will make something extraordinary: life.
 ("rec105","life", 277.52, 283.32, {}),      # Simple cells become complex organisms and, eventually, someone looking back at the sky.
]

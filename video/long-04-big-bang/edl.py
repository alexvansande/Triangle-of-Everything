# long-04-big-bang, "The Big Bang as a cooldown": cut from take 2 (rec106, "big bang take 2.aifc", 15:30, iCloud
# recordings, 2026-12-21), read from script draft 2 with new wordings and with notes to the editor between the lines.
# The last finished try of each line. "The history of the universe is really a chart of density over time" is the
# author's replacement for "a history of density" ("I want to change a phrase before, because it's going to be
# important"), placed where the first wording was. "These fields are never…" was left unfinished and is out.
# The cut of the spoken draft (rec104 + rec105): edl-rec104.py. Notes and the fact check: video/sources/2026-12-21/NOTES.md.
SOURCES = {"rec106": "big bang take 2.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec106","dot", 17.52, 18.88, {}),       # When you think about the Big Bang,
 ("rec106","dot", 23.26, 25.88, {"gap": 0.3}),   # most people think about a dot expanding into a void. (the second try; the first said "into infinity")
 ("rec106","dot", 26.62, 31.54, {}),       # I want you to drop that notion and instead think about infinity.
 ("rec106","one", 35.88, 43.22, {}),       # Imagine a singularity. All forces, all particles, everything in nature as one single thing.
 ("rec106","one", 45.82, 48.78, {}),       # You can imagine it as a particle or as a being.
 ("rec106","one", 49.42, 53.48, {}),       # We are way past what science can tell us here and we are in the realm of philosophy.
 ("rec106","one", 55.14, 59.84, {}),       # Imagine that it has always existed, because time itself hasn't been created yet.
 ("rec106","one", 61.02, 65.72, {}),       # Imagine it's infinite in all directions, except that length itself doesn't exist yet.
 ("rec106","one", 66.70, 74.36, {}),       # And then, for some reason we couldn't quite understand, it starts separating.
 ("rec106","one", 90.56, 96.98, {}),       # and the first thing to come about, it's not light, but time itself. Time and space. (the fourth try)
 ("rec106","density", 182.88, 188.06, {"e": 188.64}),   # The history of the universe is really a chart of density over time
 ("rec106","density", 101.54, 111.10, {"s": 101.58}), # the universe is not expanding, but rather space is being created all the time, everywhere, into the infinite, since the beginning of time
 ("rec106","planck", 139.50, 146.90, {"s": 139.3}),  # Let's start at an incomprehensible density. And I mean that literally.
 ("rec106","planck", 239.10, 242.78, {}),  # Our current theory simply cannot make sense of anything at this density.
 ("rec106","planck", 299.66, 304.26, {}),  # According to relativity, space-time simply breaks down anything over this line.
 ("rec106","planck", 316.00, 322.28, {}),  # And according to quantum mechanics, energy and length itself doesn't make sense beyond this line
 ("rec106","planck", 328.84, 336.12, {}),  # so anything outside this triangle is literally beyond our current comprehension
 ("rec106","cool", 400.46, 405.78, {}),    # And as more space is created, the density goes down, and so does the temperature.
 ("rec106","cool", 413.14, 416.26, {}),    # So the universe is expanding and cooling down.
 ("rec106","cool", 428.28, 432.50, {}),    # and as it cools down, forces start separating from each other.
 ("rec106","fields", 433.40, 438.38, {}),  # It's useful to think of the universe as different layers, one on top of the other. We call them fields.
 ("rec106","fields", 440.48, 444.72, {}),  # When it's hot enough they all move as one, but as they cool down some of them
 ("rec106","fields", 446.26, 447.50, {"gap": 0.15}),  # start acting differently than the others
 ("rec106","fields", 449.66, 451.92, {}),  # and we can consider them as separate.
 ("rec106","fields", 454.86, 468.02, {"s": 455.15}),  # A ripple in one of those fields is what you call a particle.
 ("rec106","fields", 469.40, 470.64, {}),  # This one is a quark.
 ("rec106","soup", 599.12, 639.22, {"e": 639.42}),   # At this point the universe is a soup of fundamental particles … and starting to rain. (read in one go)
 ("rec106","nuclei", 717.34, 722.00, {}),  # Then it happens again. Protons and neutrons stick together into the first atomic nuclei.
 ("rec106","atoms", 739.58, 740.74, {}),   # and then again,
 ("rec106","atoms", 742.94, 747.28, {"gap": 0.25}),  # as [the] electric pull of the nucleus beats the heat and catches the electrons
 ("rec106","atoms", 747.68, 751.18, {}),   # these are the first atoms, helium and hydrogen
 ("rec106","light", 757.26, 760.42, {}),   # And with the free electrons gone, there is now room for light.
 ("rec106","light", 761.34, 763.24, {}),   # Photons run free for the first time,
 ("rec106","light", 777.22, 785.96, {}),   # And the universe is expanding so fast at this point that some of that light emitted then is only reaching us now, as the cosmic microwave background.
 ("rec106","molecules", 791.82, 796.18, {}),   # And finally it happens again, as atoms bond into the first molecules.
 ("rec106","gravity", 844.00, 846.32, {}),     # and then finally, with the weakest force of all.
 ("rec106","gravity", 851.20, 854.86, {}),     # Gravity gathers all that gas into stars, planets and galaxies.
 ("rec106","chart", 861.38, 869.76, {"e": 870.6}),   # So as the universe goes down in density, it leaves things behind, like droplets in the rain. Each one stays on the line where it condensed.
 ("rec106","stars", 881.26, 884.14, {}),   # but inside the stars that game will reverse again.
 ("rec106","stars", 888.28, 893.06, {}),   # Gravity will crush atoms together, breaking those bonds again, forging new elements.
 ("rec106","stars", 893.72, 896.48, {"e": 897.3}),   # They will mix, explode, and condense into planets,
 ("rec106","stars", 902.92, 909.34, {"s": 903.5}),   # (and in one at least,) and in at least one of them, that rich chemistry will make something extraordinary. Life.
 ("rec106","life", 910.62, 911.84, {}),    # Simple cells becoming
 ("rec106","life", 915.26, 915.56, {"gap": 0.15}),   # complex organisms,
 ("rec106","life", 921.86, 924.82, {}),    # and eventually some of them looking back at the sky.
]

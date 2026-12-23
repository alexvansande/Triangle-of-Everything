# long-04-big-bang, "The Big Bang as a cooldown": cut from take 3 (rec107, "big bang take 3.m4a", 4:49, 2026-12-22), read
# from the 418-word script (video/scripts/recording-scripts.md). The last finished try of each line, found with the CTC
# check (scripts/narration-verbatim.py), except the two noted below. Take 2's cut: edl-rec106.py; the spoken draft's:
# edl-rec104.py. Notes and the fact check: video/sources/2026-12-22/NOTES.md.
SOURCES = {"rec107": "big bang take 3.m4a", "rec106": "big bang take 2.aifc"}
SOURCE_FX = {"rec106": "equalizer=f=110:t=q:w=1:g=1.5,equalizer=f=850:t=q:w=1:g=2.5"}   # (the one line from take 2, brought near take 3's sound)
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 0.9}
ROOM = True
SILENCE = {}
EDL = [
 ("rec107","dot", 7.26, 10.48, {}),   # Most people picture the Big Bang as a dot exploding into a void.
 ("rec106","dot", 26.62, 31.54, {"s": 28.22, "e": 32.56}),   # I want you to drop that notion and instead think about infinity. (take 2: take 3 says "drop that picture", and "picture" was just said; the author, 2026-12-23)
 ("rec107","one", 16.82, 21.72, {}),   # Imagine everything in nature as one single thing. All forces, all particles.
 ("rec107","one", 27.40, 29.64, {}),   # It has always existed because time hasn't been created yet. (the second try)
 ("rec107","one", 30.76, 31.60, {}),   # It's infinite in all directions,
 ("rec107","one", 38.14, 39.92, {"gap": 0.3}),   # except that length itself doesn't exist either. (the second try)
 ("rec107","one", 41.60, 44.78, {}),   # Then, for some reason we don't quite understand, it starts separating.
 ("rec107","one", 52.04, 53.44, {}),   # And the first thing to come out is not light: (the second try; the first said "time and space")
 ("rec107","one", 54.66, 55.18, {"gap": 0.35}),   # it's space
 ("rec107","one", 56.00, 56.00, {"gap": 0.35}),   # and time.
 ("rec107","density", 58.66, 60.82, {"s": 58.40}),   # Space is being created everywhere, all the time. (start set by hand: the snap took the closure of the "p" for the silence and lost the "s")
 ("rec107","density", 61.88, 65.06, {}),   # So the history of the universe is really a history of density going down, (the FIRST try: the second stumbles)
 ("rec107","density", 73.78, 75.42, {"gap": 0.3}),   # as the universe expands and cools down.
 ("rec107","planck", 81.44, 85.48, {}),   # So let's start at an incomprehensible density. And I mean that literally. (the third try)
 ("rec107","planck", 86.70, 90.16, {}),   # According to relativity, anything over this line collapses into a black hole,
 ("rec107","planck", 94.10, 95.34, {"gap": 0.35}),   # and space-time becomes a singularity.
 ("rec107","planck", 96.64, 101.16, {}),   # According to quantum mechanics, size itself stops making sense beyond that other line.
 ("rec107","planck", 102.52, 106.16, {}),   # Where the two lines meet, our theories simply do not make sense.
 ("rec107","planck", 106.60, 108.72, {}),   # We cannot comprehend space-time here.
 ("rec107","cool", 112.76, 117.74, {}),   # But anyway, as more space is created, the density goes down, and so does the temperature.
 ("rec107","cool", 118.96, 121.32, {}),   # And as it cools, the forces start separating.
 ("rec107","fields", 123.36, 125.88, {}),   # Think of the universe as layers, one on top of the other.
 ("rec107","fields", 127.90, 128.72, {}),   # We call these fields.
 ("rec107","fields", 129.92, 131.50, {}),   # When it's hot enough, they all move as one.
 ("rec107","fields", 132.50, 136.16, {}),   # But as they cool, some start acting differently, and we can tell them apart.
 ("rec107","fields", 137.38, 139.68, {}),   # A ripple in one of those fields is what we call a particle.
 ("rec107","fields", 144.50, 145.20, {}),   # This one is a quark. (the second try)
 ("rec107","soup", 151.24, 153.14, {}),   # So for now, nothing is really made of anything.
 ("rec107","soup", 154.26, 156.80, {}),   # But as everything thins out, some things stay behind.
 ("rec107","soup", 159.26, 165.02, {}),   # They keep their density whenever the force holding them together is stronger than the heat around them. (the FIRST try: the second, "the energy of the force ... the temperature", breaks off in the middle)
 ("rec107","quarks", 178.00, 178.60, {}),   # First is the quarks.
 ("rec107","quarks", 181.96, 185.78, {}),   # The strong force clumps them into protons and neutrons, like a cloud condensing into droplets. (the second try)
 ("rec107","nuclei", 187.40, 187.44, {}),   # Then again:
 ("rec107","nuclei", 192.80, 194.94, {"gap": 0.35}),   # protons and neutrons stick into the first atomic nuclei. (the second try)
 ("rec107","atoms", 196.38, 196.54, {"e": 197.19}),   # And then again, (end set by hand: the snap cut in the middle of "again", 2026-12-23)
 ("rec107","atoms", 199.32, 200.38, {"gap": 0.35}),   # the nucleus catches the electrons. (the second try)
 ("rec107","atoms", 201.56, 203.58, {}),   # These are the first atoms, hydrogen and helium.
 ("rec107","light", 205.10, 208.54, {}),   # Now, with the free electrons gone, light runs free for the first time.
 ("rec107","light", 209.82, 211.70, {}),   # Some of that is still only reaching us now.
 ("rec107","molecules", 213.54, 215.82, {}),   # And again, atoms bond into the first molecules.
 ("rec107","gravity", 217.12, 218.76, {}),   # And at last, the weakest force of all.
 ("rec107","gravity", 221.20, 224.22, {"gap": 0.45}),   # Gravity gathers all that gas into galaxies and stars.
 ("rec107","chart", 227.64, 231.02, {}),   # So as the universe goes down in density, it leaves things behind,
 ("rec107","chart", 232.00, 233.76, {"gap": 0.3}),   # condensing like droplets in the rain.
 ("rec107","chart", 246.88, 249.76, {}),   # Each one stays on the density line where it formed the first time. (the fourth try)
 ("rec107","stars", 258.74, 261.08, {}),   # And inside the stars that game will run again in reverse. (the third try)
 ("rec107","stars", 262.28, 268.66, {"e": 269.42}),   # Gravity will be crushing atoms together and forging new elements. They will explode, mix and condense into planets.
 ("rec107","life", 275.44, 276.36, {}),   # And on at least one of them, (the fourth try)
 ("rec107","life", 277.10, 278.04, {}),   # the chemistry will become life,
 ("rec107","life", 278.98, 282.98, {}),   # and some of that life is looking back at the sky, wondering how it all came about.
]

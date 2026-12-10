# short-10-thermometer, "Up the thermometer", video 1: from ice to the quark soup and the question of the Higgs.
# Source: rec92, "From 0 to higgs.aifc" (iCloud recordings, 2026-12-09 14:35): the author reading draft 5 of the script
# doc, the little-balls script, with restarts. The last clean try of each line. Word times are Whisper's.
# The first take's cut (rec90 + rec91, up to the Planck temperature) is edl-first-take.py: its later beats (mass melts,
# only theory, the ceiling) are for video 2. Notes and fact check: video/sources/2026-12-09/NOTES.md.
# Left out: "that's the maximum energy light can reach" (gamma rays have no top), "light ceases existing", the aside
# about gluons and mass, "its nuclei are made of bare nuclei" (cut from inside the Sun line).
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec92": "From 0 to higgs.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
EDL = [
 ("rec92","ice", 9.76, 14.9, {}),        # This is ice. Its molecules shake, but each one stays in its place.
 ("rec92","ice", 16.0, 18.72, {}),       # If you warm it to zero degrees Celsius, it melts.
 ("rec92","water", 19.78, 24.1, {}),     # From zero to a hundred degrees is this small window where water is liquid.
 ("rec92","water", 24.48, 28.48, {}),     # Some things only exist in this window: waves, currents.
 ("rec92","water", 34.52, 36.42, {}),     # A boat only makes sense here.
 ("rec92","water", 57.8, 59.48, {"s": 59.62}),     # So does most of the life as you know it. (said twice: the second try; found by the CTC check)
 ("rec92","water", 63.22, 66.14, {}),    # Freeze or boil the water and all of that stops existing.
 ("rec92","photon", 67.68, 69.52, {}),   # The waves of the sea are not the only waves here.
 ("rec92","photon", 70.3, 78.06, {}),    # Everything at this temperature, the water, the boat, the fish, you, makes little waves of another kind: light in the infrared.
 ("rec92","photon", 79.56, 82.52, {}),   # Each of these little waves is a particle that we call the photon.
 ("rec92","photon", 84.28, 89.3, {}),    # A wave carries a boat across the sea, a photon carries information across space.
 ("rec92","photon", 107.28, 109.0, {}),  # It's a wave on the electromagnetic field.
 ("rec92","photon", 110.58, 115.7, {}),  # The hotter a thing is, the more energy each photon has, and the shorter the wave.
 ("rec92","boil", 117.08, 124.04, {}),   # Past a hundred degrees, water boils, but the photons, they keep coming even stronger. That's the heat you feel from a kettle.
 ("rec92","boil", 124.26, 131.94, {}),    # Keep going and things start to glow. The wave is now short enough for your eyes to see. That's why fire shines.
 ("rec92","gas", 132.74, 139.64, {}),     # At about 6,000 degrees, the shaking is stronger than the bonds between the atoms.
 ("rec92","gas", 151.28, 155.4, {}),     # Materials are all kept by the electromagnetic bonds keeping them together.
 ("rec92","gas", 159.12, 165.74, {}),    # But beyond this temperature there are no materials anymore, the whole periodic table is just a gas of loose atoms.
 ("rec92","plasma", 167.3, 176.68, {}),  # And at 10,000 degrees not even that: atoms start losing their electrons. This is plasma, what stars are made of, and it glows in ultraviolet.
 ("rec92","sun", 207.34, 217.04, {"cut": [(210.32, 215.78)]}),  # The core of the Sun reaches a few million degrees, and it glows in X-rays.
 ("rec92","pairs", 246.3, 249.04, {}),   # Get to a billion degrees and we are now in gamma rays.
 ("rec92","pairs", 269.42, 273.8, {}),   # If two photons collide carrying that energy, they will make an electron and its anti-electron.
 ("rec92","pairs", 275.0, 275.84, {}),   # Light becomes matter.
 ("rec92","pairs", 277.28, 280.14, {}),  # And when those two meet again, matter becomes light.
 ("rec92","mass", 294.9, 303.48, {}),    # Up to this point, size, energy, mass, it was all the same thing, because a photon carries no mass, but an electron does carry mass.
 ("rec92","mass", 316.42, 321.38, {}),   # In reality what we are doing is climbing a diagonal of a chart of mass and size.
 ("rec92","mass", 342.48, 344.28, {}),   # Here we have mass, here we have size.
 ("rec92","mass", 345.4, 350.74, {}),    # Everything on this line weighs an electron's weight, everything on this one is as small as its wave.
 ("rec92","mass", 352.62, 356.02, {}),   # All the matter we know lives in this space between.
 ("rec92","quarks", 363.84, 367.28, {}), # The same heat will break nuclei into protons and neutrons.
 ("rec92","quarks", 368.5, 372.74, {}),  # At two trillion degrees protons, neutrons melt into quarks and gluons.
 ("rec92","quarks", 373.94, 379.5, {}),  # A gluon is to the strong force what the photon is to electromagnetism: the wave that carries it.
 ("rec92","quarks", 426.66, 430.44, {}), # Three quarks make a proton, but the three of them are one percent of its weight.
 ("rec92","quarks", 431.22, 434.18, {}), # The rest is the energy of the gluons holding them together.
 ("rec92","quarks", 435.32, 439.5, {}),  # Most of your weight is not things, it's the energy that holds things.
 ("rec92","higgs", 442.38, 446.16, {"cut": [(442.45, 444.07)]}),  # So where does the small mass of a quark come from? ("where does the…" said twice: the first try cut)
 ("rec92","higgs", 446.62, 447.74, {}),   # Or of an electron?
 ("rec92","higgs", 448.66, 452.7, {}),   # For that, we have to climb much higher, to a field called the Higgs.
]

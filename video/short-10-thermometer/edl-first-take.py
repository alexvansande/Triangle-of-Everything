# short-10-thermometer, "Up the thermometer": the first audio cut, every line of the take, the last clean try of each.
# Sources: rec90 and rec91, "Planck energy take 2", parts 1 and 2 (sent in the chat, 2026-12-09, ALAC 48 kHz stereo used
# as mono): the author reading draft 2 of the script doc back in their own words, with questions to the editor between
# the lines. Word times are Whisper's, moved onto the kept try where the CTC pass found a restart
# (video/sources/2026-12-09/). Notes and fact check: video/sources/2026-12-09/NOTES.md.
# Moved against the take's order: "We have seen this in a lab … happened recently on Earth" was said after the
# electroweak step; it is true of the quark-gluon plasma (5 trillion K), so it follows that line here.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec90": "Planck energy take 2 part 1.m4a", "rec91": "Planck energy take 2 part 2.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
EDL = [
 ("rec90","water", 30.86, 37.04, {}),     # In this small window between zero and 100 degrees Celsius is where water can be liquid at our air pressure.
 ("rec90","water", 62.78, 74.6, {}),      # Some things only exist here: waves, currents, hydrodynamics, and most importantly, most of the life as we know it.
 ("rec90","water", 86.24, 90.76, {}),     # Those are real things, we can measure them, and they make no sense in ice or steam.
 ("rec90","water", 104.54, 110.9, {}),    # Everything in this range also emits light in the infrared wavelength. We are, after all, luminous beings.
 ("rec90","boil", 114.66, 126.5, {}),     # Turn up the heat and the first thing that happens is that water will boil. Everything that needed liquid water is gone and that includes most of life. That's how we sterilize things.
 ("rec90","glow", 172.24, 178.38, {}),    # Keep going, and the glow climbs with us, from the infrared into visible light. That's why fire shines.
 ("rec90","gas", 180.4, 200.84, {"cut": [(198.15, 198.82)]}),  # At about 6,000 degrees, we are past the boiling point of every material there is. The shaking is now stronger than the electromagnetic bond that ties atoms to each other. No solids, no liquids, hardly a molecule left, just loose atoms. The whole periodic table now is gas.
 ("rec90","plasma", 228.46, 246.32, {}),  # At 10,000 degrees, atoms lose their grip on their own electrons. Now it's plasma. Bare nuclei and loose electrons. This is what stars are made of. Most of the ordinary matter in the universe is in this state, not ours. And its glow has moved on to the ultraviolet.
 ("rec90","sun", 280.0, 286.4, {}),       # At a few million degrees, this is the temperature of the core of the Sun. And it shines in X-rays.
 ("rec90","giant", 387.87, 396.83, {}),   # Past a billion degrees, it's a temperature we only see in the core of a giant star in its last seconds of life. The glow is in gamma rays.
 ("rec90","giant", 303.34, 309.2, {}),    # Light is so energetic that it turns into matter. Electrons and their antiparticles pop out of it.
 ("rec90","nuclei", 316.12, 322.39, {}),  # The force of the shaking is stronger than the force that holds nuclei together. They break into protons and neutrons.
 ("rec91","quarks", 64.94, 69.82, {}),    # At 2 trillion degrees, the protons and the neutrons themselves melt into a soup of quarks and gluons.
 ("rec91","lab", 219.06, 225.72, {}),     # We have seen this in a lab inside the Large Hadron Collider. That's how we know this is true.
 ("rec91","lab", 226.94, 232.88, {}),     # Which is interesting, because this is not happening anywhere in the universe, as far as we know it.
 ("rec91","lab", 240.26, 251.6, {}),      # Unless there was an alien particle accelerator somewhere, it's quite plausible that both the hottest and the coldest temperature anywhere in the universe happened recently on Earth.
 ("rec91","mass", 112.3, 115.54, {}),     # A thousand times hotter and something stranger melts. Mass.
 ("rec91","mass", 171.42, 172.52, {}),    # Every force has a carrier.
 ("rec91","mass", 176.26, 178.9, {}),     # Electromagnetism is carried by the photon, which weighs nothing.
 ("rec91","mass", 116.66, 123.22, {}),    # The weak force is the one that turns a proton into a neutron, and it's carried by two particles, the W and the Z. And they're heavy.
 ("rec91","mass", 124.2, 133.64, {"cut": [(125.12, 126.92)]}),  # A heavy particle can't travel far. So the weak force barely reaches across a proton. That's the only reason it's weak.
 ("rec91","mass", 134.4, 146.3, {}),      # Above this temperature, the W and the Z weigh nothing, like light. Now the weak force reaches as far as electromagnetism, and the two are one force, the electroweak. Four forces are now three.
 ("rec91","theory", 283.88, 288.52, {}),  # From here up, this is all beyond our experiments. All we have are theory.
 ("rec91","theory", 291.5, 300.36, {}),   # And our best guess is that the same thing happens again. Two much heavier particles, the X and the Y, lose their mass and the strong force joins in.
 ("rec91","theory", 305.5, 307.14, {}),   # One single force plus gravity.
 ("rec91","planck", 319.64, 327.94, {}),  # Finally, at 10 to the 32 degrees, the Planck temperature, and here our line hits a ceiling. And that ceiling is the black hole line.
 ("rec91","planck", 329.2, 350.48, {}),   # See, this whole time we've been climbing a line where energy and size are tied together. The more energy a particle has, the smaller its wavelength. But relativity sets a limit on how much energy fits in a given size. If you go past it, you get a black hole. This is where the two rules meet. A particle with any more energy would be a black hole.
 ("rec91","end", 353.2, 371.9, {"cut": [(356.98, 359.72)]}),   # What happens here is unknown. It's the limit of our physics, and maybe the limit of how hot anything can be in our universe. No lab will ever come close to it. If anything was ever this hot, it was only once, in the very first instant of the Big Bang.
]

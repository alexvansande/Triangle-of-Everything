# long-05-condensation, cut from rec116 ("Big bang and black holes.m4a", Google Drive, 11:12, 2026-12-28): the first half.
# Times are the CTC transcripts' (video/sources/2026-12-28/rec116.ctc.json).
SOURCES = {"rec116": "Big bang and black holes.m4a", "rec116b": "rec116 with one word mended (patch-life.py)"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.44}
GAPS = {"same": 0.26, "beat": 0.42}
ROOM = True
SILENCE = {}
T = "rec116"
R = "rec112"
EDL = [
 (T,"open", 4.28, 6.76, {}),   # The universe is infinite and has always been,
 (T,"open", 7.58, 9.74, {}),   # so how can something be infinite and yet expand?
 (T,"open", 25.32, 29.52, {}),   # The universe doesn't grow outwards. It expands by creating space.
 (T,"open", 35.68, 38.98, {}),   # So the history of the universe is really a history of decreasing density.
 (T,"open", 40.24, 42.52, {}),   # And as density decreases, so does the temperature.
 (T,"open", 44.04, 45.98, {}),   # But we can't start at infinite density.
 (T,"open", 46.88, 48.22, {}),   # There is a line set by relativity:
 (T,"open", 49.32, 51.66, {}),   # too much mass in too little space becomes a black hole.
 (T,"open", 52.36, 54.92, {}),   # And there is a second, symmetrical line, set by quantum mechanics,
 (T,"open", 55.90, 58.28, {}),   # which forbids things from being too small for their energy.
 (T,"open", 68.02, 70.26, {}),   # We'll start our story where those two lines meet.
 (T,"begin", 73.58, 75.62, {}),   # At the beginning, the universe is one with everything.
 (T,"begin", 76.80, 81.28, {}),   # Every force, particle and field is part of one singularity that we can't comprehend,
 (T,"begin", 82.38, 84.48, {}),   # and that, for some reason, starts breaking apart.
 (T,"begin", 85.64, 87.84, {}),   # Right at the zeroth second, gravity separates,
 (T,"begin", 88.96, 90.72, {}),   # and space-time itself is created,
 (T,"begin", 95.16, 96.44, {}),   # and time starts to tick.
 (T,"rule", 97.98, 100.62, {}),   # So the history of the universe is really a story of condensation.
 (T,"rule", 102.10, 107.02, {}),   # New forces and new particles emerge when the energy of the binding force keeping them together
 (T,"rule", 107.96, 110.42, {"gap": 0.3}),   # is higher than the background temperature of the universe.
 (T,"rule", 111.70, 116.62, {}),   # So one by one, every particle is created, like droplets of rain forming into a cloud.
 (T,"forces", 126.76, 127.44, {"e": 128.0}),   # The forces separate.
 (T,"forces", 143.94, 146.24, {"s": 143.9, "gap": 0.12}),   # The strong force first, then the Higgs field.
 (T,"forces", 147.36, 149.46, {}),   # And now things require energy to change their speed.
 (T,"forces", 150.28, 150.74, {}),   # That's mass.
 (T,"forces", 155.32, 157.46, {}),   # Then electromagnetism and the weak force separates.
 (T,"soup", 170.44, 174.44, {}),   # Right now, the universe is a soup of quarks, gluons, photons and electrons.
 (T,"soup", 176.24, 179.84, {}),   # They are not actually things, but ripples in the fields of those forces.
 (T,"protons", 183.32, 187.56, {}),   # The protons condense when the temperature of the universe becomes cooler than the energy of the strong force.
 (T,"protons", 188.42, 189.50, {}),   # The universe is now a plasma.
 (T,"protons", 190.52, 192.98, {}),   # At eleven minutes old, it's now as dense as water.
 (T,"atoms", 194.62, 199.00, {}),   # Atoms then condense. The universe is now a gas, and light can finally travel through.
 (T,"atoms", 206.72, 210.90, {}),   # This is where the light from the edge of the universe that we can still see today comes from.
 (T,"atoms", 213.80, 221.42, {}),   # And as the average energy ... some atoms stick together, forming the first molecules.
 (T,"clouds", 225.06, 227.36, {}),   # The universe now is as dense as the vacuum of space,
 (T,"clouds", 228.24, 231.14, {}),   # but the force of gravity will keep clumps of gas together as clouds.
 (T,"clouds", 232.08, 234.72, {}),   # And inside those clouds, the opposite will start to happen.
 (T,"clouds", 256.08, 259.80, {}),   # And in the core of stars, new elements will be forged and exploded and mixed,
 (T,"clouds", 262.12, 264.76, {}),   # and make planets, rocks, and sometimes even whales.
 (T,"late", 267.30, 270.40, {}),   # But in the meantime, the average density of the universe will keep decreasing.
 (T,"late", 275.24, 280.74, {}),   # Today the universe is mostly dark energy, which keeps that expansion going, and cooling everything down.
 (T,"late", 281.76, 284.72, {}),   # In a few trillion years, most of those stars will have faded,
 ("rec116b","late", 286.90, 289.19, {}),   # but life may still survive around some red dwarfs. (said "light": clipped after "li", a puff in the mix, patch-life.py)
 (T,"late", 298.50, 301.84, {}),   # And in ten to the hundred years, the last black holes will have evaporated.
 (T,"end", 341.36, 342.36, {}),   # The universe will be uniform,
 (T,"end", 345.66, 347.00, {"gap": 0.16}),   # and nothing else can happen. (the try right after "will happen": the author, 2026-12-28)
 (T,"end", 352.76, 356.08, {}),   # The universe, once again, will be one with everything,
 (T,"end", 357.18, 359.20, {}),   # and the clocks will tick for the last time.
]

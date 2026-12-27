# long-05-condensation, "The universe as condensation": cut from rec112 ("universe condensation take 3.aifc", 7:18,
# 2026-12-27), one take, read from the script. The author, in the recording: the binding-energy line for the atoms stays
# ("repeating the idea of the binding energy is the essence of this video"); if a line has to go, the ripples one.
# Times are the CTC transcript's (video/sources/2026-12-27/rec112.ctc.json). edl-rec109.py: the cut before this one.
SOURCES = {"rec112": "universe condensation take 3.aifc", "rec109": "universe as condensation.aifc"}   # (rec109: one sentence, "expansion")
SOURCE_FX = {"rec109": "equalizer=f=450:t=o:w=1:g=1.8,equalizer=f=900:t=o:w=1.1:g=5,equalizer=f=1800:t=o:w=0.8:g=-1,highshelf=f=2700:t=o:w=0.8:g=-4.5,volume=-4.1dB"}   # brought near rec112's balance and level
TREATMENT = "plain"
PAUSES = {"word": 0.32, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec112"
EDL = [
 (T,"infinite", 2.26, 7.18, {}),   # The universe is infinite and has always been, so how can something be infinite and yet expand?
 (T,"infinite", 8.64, 14.06, {}),   # The universe doesn't grow outwards. It expands by creating space, all the time.
 (T,"density", 16.54, 19.52, {}),   # So the history of the universe is really a history of decreasing density.
 (T,"density", 20.46, 22.46, {}),   # And as density decreases, so does the temperature.
 (T,"limits", 24.04, 25.66, {}),   # But we can't start at infinite density.
 (T,"limits", 26.58, 27.84, {}),   # There is a line set by relativity:
 (T,"limits", 28.98, 31.58, {"gap": 0.35}),   # too much mass in too little space becomes a black hole.
 ("rec109","limits", 109.48, 112.10, {}),   # And there's a second, symmetrical line, set by quantum mechanics,
 ("rec109","limits", 122.98, 125.40, {"gap": 0.3}),   # which forbids things from being too small for their energy.
 (T,"limits", 47.10, 49.30, {}),   # Where those two lines meet, we'll start our story.
 (T,"one", 51.00, 53.08, {}),   # At the beginning, the universe is one with everything.
 (T,"one", 76.88, 79.02, {}),   # Every force, particle and field is
 (T,"one", 81.84, 82.80, {"gap": 0.05, "s": 82.05}),   # part of one singularity that
 (T,"one", 85.94, 88.28, {"gap": 0.05}),   # we can't comprehend, and that starts breaking apart.
 (T,"one", 89.68, 96.28, {}),   # Right at the zeroth second, gravity separates, and space-time itself is created, and time starts to tick.
 (T,"cools", 100.94, 103.38, {}),   # So the history of the universe is really a story of condensation.
 (T,"cools", 105.12, 112.54, {}),   # New forces and new particles emerge when the energy of the binding force keeping them together is higher than the background temperature of the universe.
 (T,"cools", 121.28, 123.00, {}),   # So one by one, every particle is created,
 (T,"cools", 125.24, 127.22, {"gap": 0.3}),   # like droplets of rain forming into a cloud.
 (T,"forces", 128.68, 134.14, {}),   # The strong force separates. The Higgs field freezes over, and things now require energy to change their speed.
 (T,"forces", 135.02, 135.78, {}),   # This is mass.
 (T,"forces", 138.66, 140.88, {}),   # Then electromagnetism separates from the weak force.
 (T,"soup", 150.08, 153.78, {}),   # Right now, the universe is a soup of quarks, gluons, photons and electrons.
 (T,"soup", 162.70, 165.90, {}),   # They are not actually things, but ripples in the fields of those forces.
 (T,"protons", 168.92, 173.40, {}),   # The protons condense when the temperature of the universe becomes cooler than the energy of the strong force.
 (T,"protons", 174.32, 175.24, {}),   # The universe is now a plasma.
 (T,"protons", 177.50, 179.58, {}),   # At eleven minutes old, it's now as dense as water.
 (T,"atoms", 180.66, 185.12, {}),   # Atoms then condense. The universe is now a gas, and light can finally travel through.
 (T,"atoms", 193.96, 197.60, {}),   # This is where comes the light from the edge of the universe that we can still see today.
 (T,"atoms", 228.54, 229.04, {}),   # And as the average
 (T,"atoms", 230.94, 231.62, {"gap": 0.05}),   # energy of the universe
 (T,"atoms", 283.94, 285.52, {"gap": 0.1}),   # becomes lower than the binding energy
 (T,"atoms", 265.40, 266.12, {"gap": 0.03}),   # of the Coulomb force (said level: the other one went up, as a question)
 (T,"atoms", 288.68, 291.06, {"gap": 0.08}),   # some atoms stick together, forming the first molecules.
 (T,"clouds", 331.70, 333.88, {}),   # The universe now is as dense as the vacuum of space,
 (T,"clouds", 335.08, 335.08, {"gap": 0.3}),   # but
 (T,"clouds", 338.30, 339.56, {"gap": 0.08}),   # the force of gravity will keep
 (T,"clouds", 343.36, 344.86, {"gap": 0.05}),   # clumps of gas together as clouds.
 (T,"clouds", 345.82, 347.84, {}),   # And inside those clouds, the opposite will happen.
 (T,"stars", 348.80, 351.38, {}),   # Gravity will collapse them into stars, and inside them
 (T,"stars", 352.84, 357.36, {"gap": 0.12}),   # new elements will be forged, and exploded, and mixed, and make planets, rocks, and sometimes elephants.
 (T,"today", 376.36, 379.04, {}),   # But in the meantime, the average density of the universe will keep decreasing.
 ("rec109","today", 1398.26, 1403.88, {}),   # Now the universe is mostly dark energy, which keeps that expansion going, and cooling everything down. (rec112 says "extension", all three times it was checked)
 (T,"future", 393.34, 395.82, {}),   # In a few trillion years most of those stars will have faded,
 (T,"future", 399.50, 401.48, {"gap": 0.3}),   # but life might still survive around some red dwarfs.
 (T,"future", 407.22, 409.98, {}),   # And in ten to the hundred years, the last black holes will have evaporated.
 (T,"end", 416.88, 419.60, {}),   # Then everything will be the same, and nothing else will happen.
 (T,"end", 423.10, 425.54, {}),   # The universe, once again, will be one with everything,
 (T,"end", 429.74, 431.78, {}),   # and the clocks will tick for the last time.
]

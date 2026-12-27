# long-05-condensation, "The universe as condensation": cut from rec109 ("universe as condensation.aifc", 24:59,
# 2026-12-27), spoken from the 440-word script but reworded on the way; the cut follows what the author said, not the
# script. The full version, 3:26, everything the author said once; edl.py is this one cut to under 3:00. Times are the CTC transcript's (video/sources/2026-12-27/rec109.ctc.json). Replaces the guide (cut.py).
SOURCES = {"rec109": "universe as condensation.aifc", "rec110": "universe as cond intro again.aifc"}   # (rec110: the opening, recorded again the same morning, 59 s)
# rec110 was spoken further off the mic: duller by 3-8 dB from 640 Hz up, brought near rec109's balance
SOURCE_FX = {"rec110": "equalizer=f=110:t=o:w=1:g=-1.5,equalizer=f=450:t=o:w=1:g=1.2,equalizer=f=1250:t=o:w=2:g=5,equalizer=f=3500:t=o:w=1:g=2.2,highshelf=f=6000:t=o:w=1:g=5"}
TREATMENT = "plain"
PAUSES = {"word": 0.32, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec109"
EDL = [
 ("rec110","infinite", 20.46, 22.76, {}),   # The universe is infinite and has always been.
 ("rec110","infinite", 23.74, 25.76, {}),   # So how can something be infinite and yet expand?
 ("rec110","infinite", 36.84, 38.44, {}),   # The universe doesn't grow outwards.
 ("rec110","infinite", 40.64, 43.70, {}),   # It expands by creating space, all the time.
 ("rec110","density", 45.04, 49.00, {}),   # So the history of the universe is really a history of decreasing density.
 ("rec110","density", 50.56, 52.78, {}),   # And as density decreases, so does temperature.
 (T,"limits", 97.10, 98.94, {}),   # But we can't start at infinite density.
 (T,"limits", 100.34, 102.58, {}),   # Not only math, but the universe forbids it.
 (T,"limits", 103.36, 104.62, {}),   # There is a line set by relativity:
 (T,"limits", 105.80, 108.38, {"gap": 0.35}),   # too much mass in too little space becomes a black hole.
 (T,"limits", 109.48, 112.10, {}),   # And there's a second, symmetrical line, set by quantum mechanics,
 (T,"limits", 122.98, 125.40, {"gap": 0.3}),   # which forbids things from being too small for their energy.
 (T,"limits", 132.00, 132.98, {}),   # Where those two lines meet,
 (T,"limits", 134.16, 135.00, {"gap": 0.25}),   # we'll start our story.
 (T,"one", 205.12, 207.46, {}),   # At the beginning, the universe is one with everything.
 (T,"one", 241.56, 242.80, {}),   # We can't really comprehend it now,
 (T,"one", 244.62, 247.32, {"gap": 0.3}),   # but every force, every particle, every field,
 (T,"one", 251.58, 251.90, {"gap": 0.25}),   # every energy,
 (T,"one", 255.76, 257.92, {"gap": 0.3}),   # it's just part of one single unity
 (T,"one", 269.46, 272.14, {"gap": 0.3}),   # that, for some reason or another, starts breaking apart.
 (T,"zeroth", 281.05, 282.12, {"e": 282.72}),   # Right at the zeroth second,
 (T,"zeroth", 307.72, 312.94, {"gap": 0.2}),   # gravity separates, and space-time itself is created, and time starts to tick.
 (T,"cools", 493.68, 499.04, {}),   # And as the universe expands it also cools down, so the story of the universe is really a history of condensation.
 (T,"cools", 535.54, 544.94, {}),   # New forces and new particles emerge when the energy of the binding force keeping them together is higher than the background temperature of the universe.
 (T,"cools", 568.26, 573.12, {"cut": [(569.52, 570.12)]}),   # So one by one, every ("fundamental" out: wrong for the proton) particle is created, like droplets forming into a cloud.
 (T,"forces", 668.70, 673.02, {}),   # The first things to separate are the forces themselves, which cool down at different rates.
 (T,"forces", 701.34, 704.34, {}),   # The strong force separates. The Higgs field freezes over,
 (T,"forces", 713.76, 715.92, {"gap": 0.3}),   # and things now require energy to change their speed.
 (T,"forces", 719.34, 719.74, {}),   # This is mass.
 (T,"forces", 759.84, 762.28, {}),   # Then electromagnetism separates from the weak force.
 (T,"soup", 787.84, 793.86, {}),   # Right now the universe is not made of anything: it's a soup of quarks, gluons, and photons, and electrons.
 (T,"soup", 835.06, 836.50, {}),   # They're just ripples in a field.
 (T,"protons", 904.56, 907.52, {}),   # Protons condense when the temperature of the universe becomes cooler
 (T,"protons", 935.30, 936.84, {"gap": 0.12}),   # than the energy of the strong force.
 (T,"protons", 941.58, 942.72, {}),   # The universe is now a plasma.
 (T,"protons", 951.36, 953.86, {}),   # At eleven minutes old, it's now as dense as water.
 (T,"atoms", 995.84, 996.46, {}),   # Atoms then condense
 (T,"atoms", 1002.54, 1004.32, {"gap": 0.15}),   # when the energy of the electromagnetic force
 (T,"atoms", 1008.20, 1010.32, {"gap": 0.12}),   # is higher than the overall temperature of the universe.
 (T,"atoms", 1026.02, 1029.36, {}),   # The universe is now a gas, and light can finally travel through.
 (T,"atoms", 1065.86, 1069.88, {}),   # This is where comes the light from the edge of the universe that we can still see today.
 (T,"atoms", 1149.14, 1151.88, {}),   # And some atoms now stick together as the first molecules.
 (T,"gravity", 1221.42, 1223.88, {}),   # The universe is now as dense as the vacuum of space,
 (T,"gravity", 1225.52, 1228.44, {"gap": 0.3}),   # but gravity will keep clumps of gas together as clouds.
 (T,"gravity", 1338.32, 1341.88, {}),   # As the universe becomes less dense, inside those clouds the opposite will happen.
 (T,"gravity", 1344.66, 1347.42, {}),   # Gravity will collapse them into stars, and inside them
 (T,"gravity", 1349.16, 1351.76, {"gap": 0.2}),   # new elements will be forged, and exploded, and mixed,
 (T,"gravity", 1362.90, 1365.28, {"gap": 0.3}),   # and make planets, rocks, and sometimes giraffes.
 (T,"today", 1386.86, 1389.04, {"e": 1389.44}),   # But in the meantime, the average density of the universe
 (T,"today", 1391.98, 1392.48, {"gap": 0.1}),   # will keep decreasing.
 (T,"today", 1398.26, 1403.88, {}),   # Now the universe is mostly dark energy, which keeps that expansion going, and cooling everything down.
 (T,"end", 1419.44, 1422.12, {}),   # In a few trillion years most of those stars have faded,
 (T,"end", 1423.62, 1426.18, {"gap": 0.35}),   # but life might still survive around some red dwarfs.
 (T,"end", 1428.04, 1430.42, {}),   # In a hundred trillion years those will be gone too.
 (T,"end", 1435.08, 1438.00, {}),   # And in ten to the hundred years, the last black holes will have evaporated.
 (T,"last", 1442.26, 1445.00, {}),   # Then everything is the same, and nothing else can happen.
 (T,"last", 1486.88, 1490.12, {"gap": 0.7}),   # The universe is, once again, one with everything,
 (T,"last", 1491.46, 1493.50, {"gap": 0.4}),   # and the clocks will now stop ticking.
]

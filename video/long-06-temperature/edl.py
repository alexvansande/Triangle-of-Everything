# long-06-temperature, the fourth long video: cut from rec117 ("Long video 4.m4a", Google Drive, 21:06, 2026-12-29), with the middle
# of the Big Bang from rec116 ("Big bang and black holes.m4a", 2026-12-28), as the author asks at 1105 s ("the recording is good").
# Times are the CTC transcripts'. Order as spoken: the triangle comes right after the atomic nuclei (603-630 s).
SOURCES = {"rec117": "Long video 4.m4a", "rec116": "Big bang and black holes.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.5, ".": 0.75}
GAPS = {"same": 0.42, "beat": 0.8}
ROOM = True
SILENCE = {}
T = "rec117"
O = "rec116"
EDL = [
 (T,"fish", 4.22, 5.28, {}),   # What is water to a fish?
 (T,"fish", 6.02, 11.70, {}),   # It's made of it, it lives on it, and it's also a carrier of every fundamental force that governs its life.
 (T,"fish", 13.00, 14.90, {}),   # Yet a fish probably doesn't even know it exists.
 (T,"fish", 16.50, 17.68, {"e": 18.16}),   # And water only exists
 (T,"fish", 20.40, 21.60, {"gap": 0.1}),   # on this brief temperature range.
 (T,"fish", 22.80, 22.80, {}),   # Below it,
 (T,"fish", 23.38, 23.58, {"gap": 0.12}),   # it crystallizes.
 (T,"fish", 26.30, 30.72, {}),   # Above a hundred, and that water is gone. So are those forces, and so is that fish.
 (T,"em", 35.92, 38.76, {}),   # The force that decides if water is liquid or solid
 (T,"em", 40.18, 41.86, {"gap": 0.3}),   # is mostly the electromagnetic force.
 (T,"em", 60.18, 61.48, {}),   # And electromagnetic force itself
 (T,"em", 65.30, 67.44, {"gap": 0.2}),   # also behaves differently depending on the temperature.
 (T,"chart", 68.56, 70.30, {}),   # So this is a temperature chart.
 (T,"chart", 71.70, 75.70, {}),   # Most of the life as we know it will live on this range from zero to a hundred,
 (T,"chart", 78.46, 83.56, {}),   # and everything in this range gives off heat, which is just a kind of light on the infrared wavelength.
 (T,"chart", 85.06, 89.56, {}),   # Actually, everything made of matter is always giving off light in the electromagnetic spectrum,
 (T,"chart", 90.46, 92.26, {}),   # and the hotter it is, the faster its wave.
 (T,"chart", 93.76, 95.44, {}),   # So this is also a wavelength chart.
 (T,"chart", 96.38, 99.94, {}),   # At a thousand degrees, the waves reach a frequency our eyes evolved to see.
 (T,"chart", 102.54, 104.34, {}),   # That's why fire shines in visible light.
 (T,"energy", 174.52, 176.26, {}),   # A faster wave carries off more energy.
 (T,"energy", 177.20, 178.80, {}),   # So this is also an energy chart.
 (T,"energy", 179.78, 181.80, {}),   # And as that energy grows, bonds break.
 (T,"energy", 182.82, 183.78, {}),   # Past six thousand degrees,
 (T,"energy", 186.66, 189.00, {"gap": 0.25}),   # electromagnetism can't hold molecules any more.
 (T,"energy", 122.54, 125.88, {}),   # At ten thousand degrees, Celsius and Kelvin are basically the same.
 (T,"energy", 135.30, 137.68, {}),   # Atoms lose their electrons. This is now plasma.
 (T,"mass", 217.68, 220.44, {}),   # At six billion degrees, the photons of light are so energetic
 (T,"mass", 221.50, 224.64, {"gap": 0.3}),   # that if they collide, they will create an electron and an anti-electron.
 (T,"mass", 225.74, 227.92, {}),   # Light becomes matter, and matter has mass.
 (T,"mass", 228.88, 234.08, {}),   # So this is also a mass chart, and in here we have every fundamental particle that has mass.
 (T,"size", 255.66, 256.50, {}),   # For every particle so far,
 (T,"size", 257.44, 259.22, {"gap": 0.2}),   # its size is proportional to its wavelength.
 (T,"size", 260.12, 261.58, {}),   # So this is also a size chart.
 (T,"size", 262.46, 263.86, {}),   # But the proton, however, is an exception.
 (T,"size", 264.84, 267.08, {}),   # Its mass is up here and its size down there.
 (T,"size", 268.22, 270.90, {}),   # They are separate dimensions. How do we solve that?
 (T,"size", 271.76, 274.84, {}),   # Well, it turns out that this was never a one-dimensional chart.
 (T,"triangle", 662.74, 665.50, {}),   # This is where the proton really is. It's off the line,
 (T,"triangle", 666.28, 668.48, {}),   # and here it is with all other atomic nuclei.
 (T,"triangle", 669.48, 673.78, {}),   # In fact, since now we have size and mass, we can place a lot of other things.
 (T,"triangle", 685.86, 687.68, {}),   # Other atoms, the whole periodic table,
 (T,"triangle", 688.70, 690.86, {}),   # humans, animals, planets, stars, galaxies.
 (T,"triangle", 692.12, 694.66, {}),   # Turns out we've been looking at this chart wrong all this time.
 (T,"triangle", 700.96, 701.96, {}),   # This is the real chart.
 (T,"triangle", 702.92, 704.92, {}),   # It's a triangle, and it contains everything.
 (T,"history", 708.60, 710.88, {}),   # It contains the whole universe as it is right now,
 (T,"history", 711.58, 715.20, {}),   # as it will become in the future, and as it was in the beginning of time.
 (T,"history", 716.16, 718.02, {}),   # Because this is also a history chart.
 (T,"history", 745.16, 748.68, {}),   # Because the Big Bang is the history of a cooling universe of decreasing density.
 (T,"history", 749.86, 754.74, {}),   # So when we increase temperature and we increase density, we are rolling back time.
 # (T,"history", 760.00, 763.24, {}),   # out in draft 5 (the author, 2026-12-30: "Cut the line since it takes some time for us to talk about it"; 2 s of music instead, draft5_recut.py): That's what we've been doing in places like the Large Hadron Collider.
 (T,"strong", 309.14, 314.72, {}),   # If electromagnetism is what's holding atoms together, what's holding the proton itself is a strong force.
 (T,"strong", 318.98, 322.78, {}),   # And if light flows like liquid water, then the strong force is more like honey.
 (T,"strong", 330.78, 334.56, {}),   # But heat it to two trillion degrees, and now that strong force begins to melt.
 (T,"strong", 335.86, 338.82, {}),   # The protons melt away in a soup of quarks and gluons.
 (T,"weak", 353.50, 356.54, {}),   # And what can turn one quark into another is the weak force.
 (T,"weak", 365.46, 367.64, {}),   # It's thicker, and its waves can't reach very far.
 (T,"weak", 368.46, 371.10, {}),   # But a thousand times hotter, and it flows like light.
 (T,"weak", 372.28, 374.16, {"e": 374.62}),   # So exactly, in fact, that the two forces,
 (T,"weak", 375.94, 378.88, {"gap": 0.3}),   # the electromagnetic and the weak force, can now be considered one:
 (T,"weak", 379.54, 380.26, {}),   # the electroweak force.
 (T,"higgs", 864.00, 868.08, {}),   # Mass is just a number that decides how hard it is to change the movement of something.
 (T,"higgs", 874.50, 875.98, {}),   # And that is decided by the Higgs field,
 (T,"higgs", 891.40, 895.18, {"e": 895.66}),   # a field that has been frozen solid since the first instants of time,
 (T,"higgs", 428.68, 431.04, {}),   # except sometimes inside the Large Hadron Collider,
 (T,"higgs", 432.08, 436.02, {}),   # where for a fraction of a second we hit it hard enough to leave a small dent.
 (T,"higgs", 436.96, 437.80, {}),   # That's the Higgs boson.
 (T,"limit", 947.36, 949.86, {}),   # This is the highest energy we have ever reached in a lab.
 (T,"limit", 451.30, 459.80, {}),   # It's possible that this is the hottest temperature anywhere in the universe, except maybe for some alien laboratory somewhere. (back in draft 3, 2026-12-30; put into the finished chapters by draft3_recut.py, 9 dB up to its neighbours' level)
 (T,"limit", 943.54, 946.20, {}),   # Beyond this we have no experiments, only theories.
 (T,"limit", 975.86, 980.98, {}),   # And our best theories predict that a trillion times hotter, the strong force finally joins the other two
 (T,"limit", 981.78, 983.54, {}),   # in one grand unified force.
 (T,"ceiling", 984.62, 988.10, {}),   # Increase the temperature again, and we finally hit the ceiling, made of gravity.
 (T,"ceiling", 989.48, 992.94, {}),   # Here, any particle that becomes more massive will instantly become a black hole.
 (T,"ceiling", 993.88, 996.06, {}),   # This is where quantum mechanics and relativity meet.
 (T,"ceiling", 1000.84, 1003.30, {}),   # Beyond here we don't even have theories any more, just poetry.
 (T,"ceiling", 1004.36, 1008.38, {}),   # It's possible that at this point gravity joins the other three forces into one singularity,
 (T,"ceiling", 1010.02, 1012.62, {}),   # made of light, space, time, all in one.
 (T,"ceiling", 1013.52, 1015.94, {}),   # Has no up nor down, nor before nor after.
 (T,"ceiling", 1016.94, 1020.82, {}),   # It's the highest energy state in the smallest possible space,
 (T,"ceiling", 1022.04, 1025.36, {}),   # lasting probably for the smallest possible unit of time.
 (T,"ceiling", 1026.54, 1029.02, {}),   # From here on, it can only do one thing.
 (T,"ceiling", 1030.14, 1032.24, {"gap": 0.7}),   # One very big bang.
 (T,"open", 1052.98, 1056.48, {"gap": 3.0}),   # Most people picture the Big Bang as a dot exploding into a void. (the pause and the white screen he asks for at 1035 s)
 (T,"open", 1057.50, 1060.40, {}),   # I want you to drop that notion and instead think about infinity.
 (T,"open", 1061.94, 1066.98, {}),   # The universe is infinite and has always been, so how can something be infinite and yet expand?
 (T,"open", 1068.40, 1072.62, {}),   # The universe doesn't grow outwards. It expands by creating space.
 (T,"open", 1073.88, 1077.00, {}),   # So the history of the universe is really a story of decreasing density.
 (T,"open", 1079.00, 1081.14, {}),   # And as that density decreases, so does the temperature.
 (T,"open", 1082.32, 1084.16, {}),   # But you can't start at infinite density.
 (T,"open", 1085.14, 1089.74, {}),   # There is a line set by relativity: too much mass in too little space becomes a black hole.
 (T,"open", 1091.28, 1097.06, {}),   # And there is a second, symmetrical line, set by quantum mechanics, which forbids things from being too small for their energy.
 (T,"open", 1098.22, 1100.68, {}),   # We'll start our story where those two lines meet.
 (O,"begin", 73.58, 75.62, {}),   # At the beginning, the universe is one with everything.
 (O,"begin", 76.80, 81.28, {}),   # Every force, particle and field is part of one singularity that we can't comprehend,
 (O,"begin", 82.38, 84.48, {}),   # and that, for some reason, starts breaking apart.
 (O,"begin", 85.64, 87.84, {}),   # Right at the zeroth second, gravity separates,
 (O,"begin", 88.96, 90.72, {}),   # and space-time itself is created,
 (O,"begin", 95.16, 96.44, {}),   # and time starts to tick.
 (O,"rule", 97.98, 100.62, {}),   # So the history of the universe is really a story of condensation.
 (O,"rule", 102.10, 107.02, {}),   # New forces and new particles emerge when the energy of the binding force keeping them together
 (O,"rule", 107.96, 110.42, {"gap": 0.3}),   # is higher than the background temperature of the universe.
 (O,"rule", 111.70, 116.62, {}),   # So one by one, every particle is created, like droplets of rain forming into a cloud.
 (O,"forces", 126.76, 127.44, {"e": 128.0}),   # The forces separate.
 (O,"forces", 143.94, 146.24, {"s": 143.9, "gap": 0.12}),   # The strong force first, then the Higgs field.
 (O,"forces", 147.36, 149.46, {}),   # And now things require energy to change their speed.
 (O,"forces", 150.28, 150.74, {}),   # That's mass.
 (O,"forces", 155.32, 157.46, {}),   # Then electromagnetism and the weak force separate.
 (O,"soup", 170.44, 174.44, {}),   # Right now, the universe is a soup of quarks, gluons, photons and electrons.
 (O,"soup", 176.24, 179.84, {}),   # They are not actually things, but ripples in the fields of those forces.
 (O,"protons", 183.32, 187.56, {}),   # The protons condense when the temperature of the universe becomes cooler than the energy of the strong force.
 (O,"protons", 188.42, 189.50, {}),   # The universe is now a plasma.
 (O,"protons", 190.52, 192.98, {}),   # At eleven minutes old, it's now as dense as water.
 (O,"atoms", 194.62, 199.00, {}),   # Atoms then condense. The universe is now a gas, and light can finally travel through.
 (O,"atoms", 206.72, 210.90, {}),   # This is where the light from the edge of the universe that we can still see today comes from.
 (T,"molecules", 1140.74, 1144.94, {}),   # And as the average energy of the universe becomes lower than the binding energy of the Coulomb force,
 (T,"molecules", 1145.78, 1148.00, {}),   # some atoms stick together, forming the first molecules.
 (T,"clouds", 1161.70, 1164.12, {}),   # The universe now is as dense as the vacuum of space,
 (T,"clouds", 1165.08, 1167.96, {}),   # but the force of gravity will keep clumps of gas together as clouds.
 (T,"clouds", 1169.86, 1172.14, {}),   # And inside those clouds, the opposite will start to happen.
 (T,"clouds", 1173.72, 1179.90, {}),   # And in the cores of stars, new elements will be forged, exploded and mixed, and make planets, rocks and sometimes even whales.
 (T,"late", 1181.04, 1183.54, {}),   # But in the meantime, the average density of the universe will keep decreasing.
 (T,"late", 1184.62, 1188.44, {}),   # Today, the universe is mostly dark energy, which keeps that expansion going,
 (T,"late", 1189.32, 1190.18, {}),   # cooling everything down.
 (T,"late", 1191.00, 1193.66, {}),   # In a few trillion years, most of those stars will have faded,
 (T,"late", 1194.54, 1197.04, {}),   # but life might still survive around some red dwarfs.
 (T,"late", 1198.16, 1200.92, {}),   # And in ten to the hundred years, the last black hole will have evaporated.
 (T,"end", 1202.32, 1205.20, {}),   # The universe will be uniform, and nothing else can happen.
 (T,"end", 1206.24, 1208.52, {}),   # The universe, once again, will be one with everything,
 (T,"end", 1209.48, 1211.30, {}),   # and the clocks will tick for the last time.
]

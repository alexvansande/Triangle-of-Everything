# short-10-thermometer, "Up to the Higgs boson": from liquid water to the Higgs, every force a field that heat thins.
# Source: rec93, "Up to the Higgs boson.m4a" (Google Drive "Recordings", 2026-12-10, 23:08): the author reading script
# four from the storyboard pages, with restarts, rewordings of their own and spoken notes on the pictures between the
# lines. The last clean try of each line; where a later try is wrong and an earlier one right, the earlier (see NOTES).
# The cut before this one (rec92, the little-balls script) is edl-rec92.py. Notes, the author's picture notes and the
# fact check: video/sources/2026-12-10/NOTES.md.
# The author's edit of the transcript (2026-12-10, https://claude.ai/artifact/Ed3QjjnoqvBWMFNA22NmDu): out went "Even you, we are
# luminous beings", the surfer and "carries information", "Light is a wave in a field", "It's how it determines the flows",
# the proton's first line and a few words inside others. The proton and the Higgs lines stay until they are re-recorded.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec93": "Up to the Higgs boson.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
EDL = [
 ("rec93","water", 36.6, 41.98, {}),      # This is a temperature chart. From zero to 100 degrees Celsius, water is liquid.
 ("rec93","water", 45.3, 48.82, {}),      # Below, it freezes into crystals. Above it, it boils.
 ("rec93","water", 52.14, 57.84, {}),     # If you live on the water, the forces you care about, waves, currents, buoyancy only exists here,
 ("rec93","water", 60.78, 63.02, {"gap": 0.3}),  # so does most of life as we know it.
 ("rec93","light", 93.04, 98.74, {}),     # But water is not the only thing that makes waves here. Everything made of matter gives off light.
 ("rec93","light", 197.26, 198.84, {}),   # (the third try: "a wave of light, a wave of light is car…" before it) A wave of light is called a photon.
 ("rec93","field", 210.6, 212.64, {}),   # (said twice: the second) That wave is happening on the electromagnetic field.
 ("rec93","field", 235.36, 237.7, {}),    # It's what holds crystals in ice together. ("That field is" ran into the next word, "a f…": the author, 2026-12-10; this line said whole instead)
 ("rec93","field", 247.88, 250.76, {}),   # It's even what keeps two molecules bond to each other.
 ("rec93","field", 290.94, 296.58, {}),   # It's like a liquid with no friction. Nothing slows the wave down and light just runs forever.
 ("rec93","frequency", 299.56, 304.0, {}),  # The hotter a thing is, the faster its wave. Every temperature has its frequency.
 ("rec93","frequency", 308.14, 309.8, {}),  # So this is also a frequency chart.
 ("rec93","fire", 327.94, 333.64, {}),    # At a thousand degrees, the waves are now in a frequency our eyes evolved to see. That's why fire shines.
 ("rec93","energy", 399.48, 403.48, {}),  # A faster wave carries more energy, so this is also an energy chart,
 ("rec93","energy", 419.06, 424.14, {"gap": 0.4}),  # and as that energy becomes stronger than the electromagnetic forces, those bonds break.
 ("rec93","energy", 435.0, 440.36, {}),  # ("past 6,000 degrees" said twice: the second) Past 6,000 degrees, there are no molecules anymore. The whole periodic table is a gas.
 ("rec93","energy", 455.69, 459.9, {}),   # At tens of thousands, atoms lose their electrons. This is plasma.
 ("rec93","pair", 484.8, 492.9, {}),      # At 6 billion degrees, the waves of light carry enough energy that if they collide, they will create an electron and an anti-electron.
 ("rec93","pair", 896.5, 898.66, {}),     # Light becomes matter and matter has mass.
 ("rec93","pair", 906.12, 911.8, {}),     # So this is also a mass chart. And here we can see all the fundamental particles who have mass.
 ("rec93","proton", 933.48, 936.1, {}),   # For most particles, mass and wavelength will be proportional.
 ("rec93","proton", 937.28, 938.5, {}),   # Proton, however, will be an exception.
 ("rec93","proton", 941.94, 943.96, {}),  # Its mass and wavelength are orthogonal, ("its mass," restarted)
 ("rec93","proton", 946.36, 948.14, {"gap": 0.3}),  # so that's why we place it here on this chart. (said twice: the second)
 # Its mass and wavelength are orthogonal, so that's why we place it here on this chart.
 ("rec93","proton", 960.1, 962.24, {}),   # That's also the case for other atomic nuclei.
 ("rec93","strong", 561.48, 566.24, {}),  # The universe is made of many fields, but not every field runs free like light.
 ("rec93","strong", 567.02, 570.98, {"e": 571.27}),  # The strong force, the one that holds the proton together, is thick like molasses.  (end set by hand: a throat sound after "molasses")
 ("rec93","strong", 991.02, 996.0, {"s": 991.1}),    # (the third try) A disturbance in that force will not be felt outside the proton,
 ("rec93","strong", 999.36, 1000.8, {"gap": 0.4}),   # but heated to two trillion degrees,
 ("rec93","strong", 1005.38, 1007.44, {"gap": 0.3}), # and even the strong force becomes a liquid.
 ("rec93","strong", 1017.84, 1020.66, {}),  # Protons melt away into a soup of quarks and gluons.
 ("rec93","weak", 1037.3, 1038.76, {}),   # The weak force is thicker still, ("almost like a solid" out: the author's edit)
 ("rec93","weak", 1041.9, 1043.56, {"gap": 0.3}),   # its waves barely move at all.
 ("rec93","weak", 1074.9, 1075.78, {"e": 1075.95}),   # But a thousand times hotter ("and it melts too" out: the author's edit)  (end by hand, before "and it melts too": the automatic end took the "a" of "and", and 1076.27 took "and it")
 ("rec93","weak", 1077.24, 1079.76, {"gap": 0.12}),   # and then it behaves and flows exactly like light.
 ("rec93","weak", 1080.2, 1084.84, {}),   # The two forces then can be considered one, the electroweak force.
 ("rec93","higgs", 1148.6, 1153.46, {}),  # The last stiff field we are going to meet is the Higgs field.
 ("rec93","higgs", 1154.52, 1160.96, {}), # It fills all of the space and it has been frozen irregularly in the first instants of the universe.
 ("rec93","higgs", 1229.02, 1238.02, {}), # That irregular field decides how much energy it costs to move things around, and this is what we call mass.
 ("rec93","higgs", 1195.94, 1199.98, {}), # It's energy you need to spend to change something's movement. (said earlier in the take; moved here)
 ("rec93","higgs", 1244.38, 1248.72, {}),  # If you melt that field so that energy doesn't cost anything to move anymore,
 ("rec93","higgs", 1251.66, 1253.7, {"gap": 0.3}),  # then nothing weighs anything at all. ("then nothing will it…" cut)
 # If you melt that field so that energy doesn't cost anything to move anymore, then nothing weighs anything at all.
 ("rec93","dent", 1273.14, 1278.18, {}),  # That field has been frozen in place since the first moments of the Big Bang.
 ("rec93","dent", 1283.54, 1288.28, {}),  # But once, for a fraction of a second, we hit it hard enough to leave a dent. (the first try: the later ones say it was made liquid, which it wasn't)
 ("rec93","dent", 1319.84, 1325.56, {}),  # That dent is the Higgs boson. It's the highest energy we have ever reached in a lab.
]

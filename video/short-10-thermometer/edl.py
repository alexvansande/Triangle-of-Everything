# short-10-thermometer, "Up to the Higgs boson": from liquid water to the Higgs, every force a field that heat thins.
# Source: rec94, "From zero to higgs.aifc" (iCloud recordings, 2026-12-10 16:18, 11:12): the author reading the script
# given back to them that afternoon (video/scripts/recording-scripts.md), rewording as they went and leaving spoken
# notes. The last clean try of each line; the restarts Whisper smoothed
# over (found with the CTC check) are cut out with each clip's `s`. The cut before this one (rec93) is edl-rec93.py. Notes and the fact check:
# video/sources/2026-12-10/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec94": "From zero to higgs.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
# Cut to under 3:00 (the author, 2026-12-10: "We need to cut it to 3 minutes"): the lines commented out below are
# in the take and in edl-rec94-full.py (3:40), with the proton off the line, the fire's second line, the bonds.
EDL = [
 ("rec94","water", 10.26, 11.92, {}),   # This is a temperature chart.
 ("rec94","water", 13.16, 15.86, {}),   # From zero to 100 degrees Celsius, water is liquid.
 ("rec94","water", 16.76, 19.34, {"s": 16.6}),   # Below it freezes into crystals, above it boils.
 #("rec94","water", 46.34, 50.24, {}),   # Most of the life as we know it exists only in this temperature range.
 ("rec94","water", 79.42, 80.96, {}),   # And, for water creatures,
 ("rec94","water", 82.0, 84.14, {"gap": 0.3}),   # things like waves, currents, buoyancies,
 ("rec94","water", 85.56, 91.84, {"s": 89.34, "gap": 0.3}),   # those are forces that only exist here.
 ("rec94","light", 110.16, 113.62, {}),   # But water is not the only thing that makes waves or carries forces.
 #("rec94","light", 130.2, 132.78, {}),   # The universe is made of many kinds of fields
 #("rec94","light", 139.2, 146.02, {"s": 141.95, "gap": 0.2}),   # and each of these carry forces that act differently depending on the temperature.
 ("rec94","light", 161.5, 165.38, {"s": 162.3}),   # For example, everything made of matter gives off light.
 ("rec94","light", 172.95, 177.89, {"s": 173.6}),   # That wave is happening on the electromagnetic field, and it's called a photon.
 ("rec94","field", 199.12, 203.5, {"s": 201.48, "e": 204.2}),   # That field is what holds crystals together.
 #("rec94","field", 186.3, 188.46, {"s": 186.15, "gap": 0.3}),   # it's what makes the bonds that keep molecules together,
 ("rec94","field", 215.38, 215.76, {}),   # And light,
 ("rec94","field", 221.88, 226.6, {"gap": 0.15}),   # like a wave in a perfect fluid, never slows down and just runs forever.
 ("rec94","frequency", 227.14, 230.72, {}),   # but the hotter thing is the faster its wave
 #("rec94","frequency", 235.4, 237.1, {}),   # every temperature has its frequency
 ("rec94","frequency", 237.56, 239.68, {}),   # so this is also a wavelength chart
 ("rec94","fire", 243.96, 248.8, {}),   # at a thousand degrees the waves around a frequency or eyes evolve to see.
 #("rec94","fire", 249.48, 251.86, {}),   # That's why fire shines in visible light.
 ("rec94","energy", 253.42, 257.88, {}),   # A faster wave carries more energy. So this is also an energy short.
 ("rec94","energy", 258.98, 263.94, {}),   # And as that energy becomes stronger than the electromagnetic forces, those bonds will break.
 ("rec94","energy", 267.62, 270.64, {}),   # Past 6 ,000 degrees and there are no molecules anymore.
 #("rec94","energy", 271.66, 273.44, {}),   # The whole periodic table is pure gas.
 ("rec94","energy", 274.68, 277.06, {}),   # At 10 ,000 atoms lose their electrons,
 ("rec94","energy", 278.08, 278.62, {}),   # this is plasma.
 ("rec94","pair", 280.72, 288.34, {}),   # At six billion degrees the waves of light carry enough energy that if they collide they will create an electron and an anti -electron.
 ("rec94","pair", 289.7, 292.06, {}),   # Light becomes matter and matter has mass.
 ("rec94","pair", 295.92, 297.24, {}),   # So this is also a mass chart.
 #("rec94","pair", 301.6, 308.36, {"s": 304.82}),   # And in here we have all the fundamental particles that have mass.
 #("rec94","proton", 388.52, 395.04, {"s": 388.78}),   # for everything we've seen so far this chart mass and wavelength set on the same line
 #("rec94","proton", 407.94, 412.3, {"s": 408.16, "gap": 0.25}),   # but for the proton and for things made of protons that's not the case anymore
 #("rec94","proton", 412.7, 416.38, {}),   # the proton has a size of its own so it sits off the line.
 #("rec94","proton", 417.26, 418.68, {}),   # So does every atomic nucleus.
 ("rec94","strong", 419.38, 426.9, {}),   # the universe is made of many fields but not every field runs free like light.
 ("rec94","strong", 427.82, 431.96, {}),   # The strong force, the one that holds the proton together, is thick like the molasses.
 ("rec94","strong", 433.12, 436.34, {}),   # A disturbance in that force will not be felt outside the proton.
 ("rec94","strong", 437.28, 440.74, {}),   # When heated to two trillion degrees and the strong force becomes liquid,
 ("rec94","strong", 441.9, 444.66, {}),   # protons melt away in a soup of quarks and gluons.
 ("rec94","weak", 474.0, 482.76, {}),   # The weak force is thicker still. Its waves barely move at all, but a thousand times hotter, and it behaves and flows exactly like light.
 ("rec94","weak", 486.84, 492.8, {}),   # now the two forces, the electromagnetic and the weak force can be considered one, the electroweak force.
 ("rec94","higgs", 494.4, 497.42, {}),   # And now the last stiff field you're going to meet is the Higgs field.
 ("rec94","higgs", 498.42, 502.74, {}),   # It fills all of space and it froze in the first instance of the universe.
 ("rec94","higgs", 503.8, 509.46, {}),   # That frozen field decides how hard it is to get the thing moving. And this is what we call mass.
 #("rec94","higgs", 526.6, 529.22, {"s": 527.0}),   # It's the energy you need to spend to change the movement.
 ("rec94","higgs", 556.86, 559.24, {"s": 558.02}),   # And if you liquefy that field,
 ("rec94","higgs", 562.24, 563.3, {"gap": 0.3}),   # that cost is gone,
 ("rec94","higgs", 564.64, 567.76, {"s": 565.62, "gap": 0.3}),   # and then wait doesn't exist anymore.
 ("rec94","dent", 588.56, 592.46, {}),   # but that field has been frozen in place since the first moments after the Big Bang.
 ("rec94","dent", 613.64, 617.8, {"s": 613.6}),   # Except once in Switzerland for a fraction of a second.
 ("rec94","dent", 621.5, 629.68, {"s": 627.02}),   # We created a jet of energy strong enough
 ("rec94","dent", 633.16, 635.36, {"gap": 0.2}),   # to leave a small temporary dent.
 ("rec94","dent", 659.78, 665.08, {}),   # that little crater was the Higgs boson from the Large Hadron Collider.
]

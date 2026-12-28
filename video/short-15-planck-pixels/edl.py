# short-15-planck-pixels, cut from rec115 ("Planck units.m4a", Google Drive, 19:07, 2026-12-28), one take for both parts. Times are the CTC transcript's
# (video/sources/2026-12-28/rec115.ctc.json).
SOURCES = {"rec115": "Planck units.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec115"
EDL = [
 (T,"open", 479.60, 483.08, {}),   # We've been using this chart all this time, and there's something strange about it.
 (T,"open", 483.98, 486.38, {}),   # One Planck length is the smallest anything can be.
 (T,"open", 487.08, 488.50, {}),   # One Planck time is the shortest.
 (T,"open", 489.60, 491.38, {}),   # But one Planck of temperature is the hottest,
 (T,"open", 511.02, 513.20, {"gap": 0.3}),   # and one Planck mass is just in the middle.
 (T,"open", 514.40, 516.48, {}),   # Why are some of them minimum, and others the maximum?
 (T,"open", 517.44, 520.08, {}),   # I would argue it's because we are measuring everything wrong.
 (T,"energy", 575.88, 577.22, {}),   # See, here we are measuring mass,
 (T,"energy", 597.20, 602.50, {}),   # but inside a proton, most of its mass is not matter, but actually the energy of the gluons moving around.
 (T,"energy", 607.24, 609.52, {}),   # So most of the stuff around is really energy.
 (T,"energy", 613.22, 616.00, {}),   # So we should really be measuring energy, not mass.
 (T,"energy", 663.16, 666.40, {}),   # But one Planck of energy is the most energetic a particle can be.
 (T,"energy", 669.12, 671.54, {}),   # So maybe we should not be measuring energy, but its inverse.
 (T,"energy", 677.56, 681.54, {}),   # Everything in the universe vibrates. The more energy it has, the faster it wiggles,
 (T,"energy", 683.90, 684.84, {"gap": 0.3}),   # so the shorter its wavelength.
 (T,"energy", 686.10, 687.84, {}),   # So the inverse of energy is a size.
 (T,"pixels", 724.76, 730.54, {}),   # Now, despite this being quite popular in some circles, our universe is not some kind of pixel running in a computer.
 (T,"pixels", 740.64, 741.74, {}),   # But it can be useful sometimes
 (T,"pixels", 744.26, 745.74, {"gap": 0.06}),   # to think of it as if it was one.
 (T,"pixels", 827.10, 829.42, {}),   # If we zoom all the way down to the quantum realm,
 (T,"pixels", 831.24, 833.66, {"gap": 0.3}),   # you see the particles aren't really a thing that moves,
 (T,"pixels", 845.88, 847.92, {"gap": 0.3}),   # but really they are patterns in a field of light.
 (T,"pixels", 856.12, 858.90, {}),   # And that patterns can only move one pixel per frame.
 (T,"pixels", 860.56, 863.12, {}),   # That one pixel per frame is the speed of light.
 (T,"pixels", 864.94, 867.08, {}),   # This shows naturally why there's a limit at all.
 (T,"pixels", 867.68, 868.72, {}),   # It's not the speed of light,
 (T,"pixels", 873.70, 874.96, {"gap": 0.25}),   # it's the speed limit of the universe.
 (T,"circle", 885.04, 886.50, {}),   # Here we have a pattern running in circles.
 (T,"circle", 887.56, 888.12, {}),   # That's a particle.
 (T,"circle", 889.16, 890.42, {}),   # The circle is its size.
 (T,"circle", 898.72, 901.20, {}),   # The more energy it has, the faster it goes around.
 (T,"circle", 902.26, 904.30, {}),   # But it can't go faster than one pixel per frame,
 (T,"circle", 905.06, 906.38, {"gap": 0.3}),   # so it needs a smaller circle.
 (T,"circle", 936.38, 938.56, {}),   # But the smallest it can be is one pixel.
 (T,"circle", 940.52, 942.40, {}),   # This is the hottest anything can be.
 (T,"circle", 943.22, 944.42, {}),   # That's one Planck.
 (T,"time", 970.04, 973.62, {}),   # And if you could see time as a third dimension, we would not see them as circles,
 (T,"time", 976.86, 977.04, {"gap": 0.3}),   # but as
 (T,"time", 978.36, 979.76, {"s": 978.04, "gap": 0.04}),   # spirals going through time.
 (T,"time", 1029.02, 1030.64, {}),   # And from the side, it's a wave.
 (T,"time", 987.38, 988.12, {}),   # Everything wiggles.
 (T,"time", 1050.90, 1054.14, {}),   # And we can also measure it in pixels, or rather, frames.
 (T,"time", 1058.16, 1061.06, {}),   # We can see its wavelength, we can see its frequency, its size.
 (T,"end", 1067.70, 1070.62, {}),   # So the chart was really upside down all the time.
 (T,"end", 1101.62, 1106.06, {}),   # I've been saying all this time that this is a chart of mass, energy, temperature, wavelength,
 (T,"end", 1111.28, 1111.76, {"gap": 0.3}),   # but it's not.
 (T,"end", 1113.32, 1114.84, {}),   # In reality, deep down,
 (T,"end", 1115.68, 1117.68, {"gap": 0.3}),   # everything is just a measure of pixels.
]

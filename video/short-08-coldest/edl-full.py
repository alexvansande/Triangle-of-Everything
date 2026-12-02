# short-08-coldest, the FULL cut: everything the take says, in one story, not trimmed to 3:00.
# Source: rec80, "The coldest temperatures.m4a" (Google Drive "Recordings", the car, 2026-12-02, 22:57, ALAC 48 kHz
# stereo used as mono). The author told the story in their own words, loosely after video/scripts/fire-2026-12-01.md,
# and moved fire before the water window in the take ("let's do before that we go fire"). The rule: the last clean
# try of each line. Word times are the CTC pass's (scripts/narration-verbatim.py). Notes: video/sources/2026-12-02/.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec80": "The coldest temperatures.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.55, ",": 0.55, ".": 0.55}   # the CTC words carry no punctuation: one cap
GAPS = {"same": 0.5, "beat": 0.9}
ROOM = True
EDL = [
 ("rec80","map", 33.72, 36.94, {}),      # We started by doing a big chart of mass versus size.
 ("rec80","map", 54.04, 64.78, {}),      # And we saw that most ordinary matter falls in this diagonal line, of the density of atoms.
 ("rec80","energy", 79.24, 79.42, {}),   # But then,
 ("rec80","energy", 91.02, 94.12, {}),   # through the speed of light squared, all mass is also energy.
 ("rec80","energy", 97.62, 101.12, {}),  # And when talking about particles, they don't have a size, they have a wavelength.
 ("rec80","energy", 105.76, 109.52, {}), # So this map also turned out to be a map of energy versus wavelength.
 ("rec80","energy", 111.52, 117.34, {}), # And because those two are inversely proportional, all particles fall on this line,
 ("rec80","energy", 124.68, 127.30, {}), # which also happens to be the lower limit in which anything can be.
 ("rec80","energy", 134.56, 135.94, {}), # Nothing can exist under this line.
 ("rec80","light", 190.20, 192.56, {}),  # This particle line is also where we find light.
 ("rec80","light", 218.26, 221.14, {}),  # A very special particle, that is both particle and wave.
 ("rec80","light", 224.26, 226.20, {}),  # And here we have all its wavelengths.
 ("rec80","light", 239.48, 242.78, {}),  # And where those two lines meet is where matter becomes light.
 ("rec80","light", 258.00, 259.28, {}),  # As radioactive elements decay,
 ("rec80","light", 264.28, 266.18, {}),  # they emit gamma rays and X-rays,
 ("rec80","light", 274.16, 275.30, {}),  # which is exactly this band.
 ("rec80","thermo", 376.24, 377.04, {}), # But there's another twist.
 ("rec80","thermo", 379.82, 383.92, {}), # Because through the Boltzmann constant, energy is also related to the temperature.
 ("rec80","thermo", 390.78, 392.20, {}), # So this chart is also a thermometer.
 ("rec80","billion", 417.38, 422.22, {}),# And right here on the gamma-ray point, the temperature is roughly a billion degrees, on any unit.
 ("rec80","billion", 424.62, 427.12, {}),# Because at this scale, Kelvin and Celsius are the same,
 ("rec80","billion", 431.28, 433.92, {}),# and on a log scale, Fahrenheit is not very far behind.
 ("rec80","rare", 566.44, 569.50, {}),   # In the universe, you won't find a lot of things that are this hot.
 ("rec80","rare", 578.48, 582.68, {}),   # That's why the universe is quite black on the gamma-ray wavelength.
 ("rec80","down", 618.04, 622.54, {}),   # A million degrees, however, is more common. Lots of stars glow in X-rays.
 ("rec80","down", 689.62, 701.64, {}),   # At a hundred thousand degrees… white dwarfs glowing ultraviolet, at ten thousand… blue stars, and at six thousand we have our Sun, glowing in visible light.
 ("rec80","fire", 829.66, 833.06, {}),   # About a thousand degrees, that's where the glow gets bright enough to see.
 ("rec80","fire", 934.04, 942.40, {'cut': [(936.97, 940.28)]}),   # If you take something like wood and heat it up, what you're doing is | you're making its molecules shake faster
 ("rec80","fire", 952.88, 955.66, {}),   # until some pieces break off and fly up as hot gas.
 ("rec80","fire", 973.70, 976.42, {}),   # But as it heats up, it's emitting visible light.
 ("rec80","fire", 1004.72, 1009.46, {}), # And as they rise up, they cool down, stop shining and turn grey. That's the smoke.
 ("rec80","fire", 1029.84, 1032.86, {}), # So fire doesn't make smoke, fire is the smoke.
 ("rec80","fire", 1035.50, 1038.76, {}), # It's a particle of the soot, glowing in visible light.
 ("rec80","water", 1060.74, 1063.82, {}),# Further down, even more, we are at a hundred degrees Celsius, and here's zero.
 ("rec80","water", 1075.80, 1081.54, {}),# This tiny window between a hundred and zero degrees Celsius is where water can be liquid in one atmosphere.
 ("rec80","water", 1096.30, 1098.72, {}),# That's also where most of life as we know it lives.
 ("rec80","water", 1101.44, 1108.70, {}),# Look where it falls in the wavelength: it's in infrared. You, me, the walls, the ground, everything warm glows in infrared.
 ("rec80","water", 1110.96, 1112.36, {}),# We are indeed luminous beings.
 ("rec80","water", 1131.96, 1140.20, {'cut': [(1132.95, 1133.58)]}),   # Every one of us | emits light in the infrared radiation. That's how a thermal camera can see you in the dark.
 ("rec80","cold", 1144.78, 1150.22, {}), # Below zero, things still glow in the infrared. Colder still, and that glow slides into the microwave.
 ("rec80","cold", 1158.88, 1165.20, {}), # The whole universe is at about three degrees above absolute zero, and its glow is the cosmic microwave background.
 ("rec80","cold", 1248.26, 1252.00, {}), # At two degrees, helium turns superfluid. It flows with no friction at all.
 ("rec80","floor", 1255.38, 1265.56, {}),# This is a log chart, so we can never reach absolute zero. But there is a floor: the bottom corner of the triangle, where a particle's wavelength is as big as the universe itself.
 ("rec80","floor", 1272.18, 1282.80, {}),# Nothing in our universe can be colder than that. And that's where the universe is heading, becoming so big and so empty that it's barely above zero.
 ("rec80","end", 1315.38, 1320.96, {}),  # The bottom corner of our triangle represents a state where our universe might be in a hundred trillion years.
 ("rec80","end", 1342.20, 1344.14, {}),  # So cold that nothing can happen anymore.
 ("rec80","end", 1364.26, 1373.00, {}),  # It's the heat death of the universe, a state of matter so cold that not even the clock can tick, and time simply stops.
]

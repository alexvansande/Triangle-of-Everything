# short-11-temperature-chart, "This is a temperature chart": the thermometer's first half as its own video (the
# split of 2026-12-10, video/plans/thermometer-two-videos.md). Each "this is also a … chart" adds a ruler; the proton
# breaks the one line; the chart opens, turns 45° and is the triangle.
# Source: rec95, "This is a chart.m4a" (sent in the chat 2026-12-11 08:36, 12:33; copied to the iCloud recordings).
# The last clean try of each line. Notes and the fact check: video/sources/2026-12-11/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec95": "This is a chart.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
EDL = [
 ("rec95","water", 65.44, 67.4, {}),          # This is a temperature chart,
 ("rec95","water", 68.38, 70.84, {}),         # from 0 to 100 degrees Celsius, water is liquid,
 ("rec95","water", 71.56, 73.68, {}),         # below it freezes, above it boils.
 # (the author, 2026-12-11: "can you cut the audio to 'most of the life as we know it lives in this range, and everything
 # gives off heat'?": said as "…lives here and everything in this range gives off heat"; the words re-ordered)
 ("rec95","water", 157.06, 158.82, {"e": 159.07}),                 # Most of life as we know it lives
 ("rec95","water", 160.46, 160.9, {"s": 160.45, "e": 161.33, "gap": 0.02}),   # in this range
 ("rec95","water", 159.54, 160.04, {"s": 159.56, "e": 160.45, "gap": 0.22}),  # and everything
 ("rec95","water", 161.32, 162.66, {"s": 161.33, "gap": 0.02}),    # gives off heat.
 ("rec95","water", 184.6, 186.4, {"s": 185.3, "gap": 0.25}),   # which is just a kind of light,
 ("rec95","water", 188.28, 189.32, {"gap": 0.2}),              # but in the infrared range.
 ("rec95","light", 192.5, 198.5, {}),         # Actually everything made of matter is always giving off light, and the hotter it is, the faster its wave.
 ("rec95","light", 199.3, 201.26, {}),        # So this is a wavelength chart.
 ("rec95","fire", 203.08, 206.46, {}),        # At a thousand degrees, the waves are in the frequency our eyes evolved to see.
 ("rec95","fire", 206.66, 208.92, {}),        # That's why fire shines in visible light.
 ("rec95","energy", 211.36, 213.58, {}),      # A faster wave carries off more energy.
 ("rec95","energy", 214.4, 215.96, {}),       # So this is also an energy chart.
 ("rec95","energy", 217.24, 219.34, {}),      # And as that energy grows, bonds break.
 ("rec95","energy", 221.34, 223.76, {}),      # Past 6,000 degrees and there are no molecules anymore.
 ("rec95","energy", 224.78, 226.76, {}),      # At tens of thousands atoms lose their electrons.
 ("rec95","energy", 227.7, 228.28, {}),       # This is plasma.
 ("rec95","pair", 248.24, 251.34, {"e": 251.72}),   # At 6 billion degrees, the photons of light are so (the try broke off here)
 ("rec95","pair", 256.82, 256.82, {"s": 264.44, "e": 265.16, "gap": 0.02}),   # energetic (from the third try)
 ("rec95","pair", 275.44, 278.28, {"gap": 0.2}),   # that if they collide, they will create an electron and an anti-electron.
 ("rec95","pair", 279.38, 281.82, {}),        # Light becomes matter, and matter has mass.
 ("rec95","mass", 282.6, 284.1, {}),          # So this is also a mass chart.
 ("rec95","mass", 324.54, 328.02, {}),        # And in here we have every fundamental particle that has mass.
 ("rec95","size", 413.86, 415.04, {}),        # for every particle in this chart,
 # (the author, 2026-12-11: "Its size is proportional to its wavelength": was "its energy was proportional to the
 # wavelength which is its size", wrong way round for energy; "its size," from the try before)
 ("rec95","size", 416.56, 416.7, {"e": 417.28, "gap": 0.25}),                   # its size
 ("rec95","size", 422.26, 423.58, {"s": 422.31, "e": 424.08, "gap": 0.06}),                  # was proportional to the wavelength
 ("rec95","size", 425.84, 427.58, {}),        # So this is also a size chart.
 ("rec95","proton", 456.96, 461.94, {}),      # The proton, however, is an exception. The mass is up here, and its size are down here.
 ("rec95","proton", 467.26, 468.58, {}),      # They are separate dimensions.
 ("rec95","proton", 471.76, 472.92, {}),      # How do we solve that?
 ("rec95","open", 503.64, 506.42, {}),        # Well, it turns out this was never a one-dimensional chart.
 ("rec95","open", 507.66, 510.54, {}),        # This is where the proton really is, it's off the line.
 ("rec95","open", 511.3, 513.38, {}),         # And here are all the other nuclei of atoms.
 ("rec95","open", 577.48, 581.92, {}),        # And in fact, since we now have mass and size, we can place a lot of other things.
 ("rec95","open", 582.84, 584.26, {}),        # Here's hydrogen, here's helium,
 ("rec95","open", 586.48, 588.94, {"s": 587.7, "gap": 0.3}),   # here's a single molecule of water.
 ("rec95","turn", 599.14, 602.86, {"s": 599.95, "e": 603.5}),  # Turns out we've been looking at this chart wrong all this time.
 #("rec95","turn", 613.28, 614.82, {}),       # This is a rotated chart. (out: the author, 2026-12-11: "remove the phrase … we just go to 'this is the real chart'")
 ("rec95","turn", 618.74, 620.08, {}),        # This is the real chart.
 ("rec95","triangle", 705.62, 708.28, {}),    # This is a triangle chart, and it contains everything.
 ("rec95","triangle", 709.5, 712.76, {}),     # Humans, animals, planets, stars, galaxies, black holes.
 ("rec95","triangle", 733.98, 747.6, {"s": 736.9}),     # It contains the whole universe as it is right now, as it will become in the future, and as it was in the beginning of time, because this is also a history chart.
]

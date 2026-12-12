# short-11-temperature-chart, "This is a temperature chart": each "this is also a … chart" adds a ruler; the proton
# breaks the one line; the chart opens, turns 45° and is the triangle.
# Source: rec100, "This is a temp chart.aifc" (iCloud recordings, 2026-12-12, 2:40): the author read the script as cut
# from rec95 once through, nearly clean; the second try where a line was restarted. The cut before (rec95, pieced
# together from 12:33 of takes): edl-rec95.py. Notes and the fact check: video/sources/2026-12-12/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec100": "This is a temp chart.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec100","water", 2.66, 9.82, {}),          # This is a temperature chart. From 0 to 100 degrees Celsius water is liquid. Below it freezes, above it boils.
 ("rec100","water", 10.68, 18.02, {}),        # Most of the life as we know it lives in this range, and everything gives off heat, which is just a kind of light, but in the infrared range.
 ("rec100","light", 19.34, 27.12, {}),        # Actually everything made of matter is always giving off light, and the hotter it is, the faster its waves. So this is a wavelength chart.
 ("rec100","fire", 28.08, 34.84, {}),         # At a thousand degrees, the waves are in the frequency your eyes evolved to see. That's why fire shines in visible light.
 ("rec100","energy", 35.94, 40.18, {"cut": [(38.62, 40.24)]}),   # A faster wave carries off more energy. (So this is also an ener…) So this is also an energy chart.
 ("rec100","energy", 43.44, 52.2, {}),        # And as that energy grows, bonds break. Past six thousand degrees and there are no molecules anymore.
 ("rec100","energy", 55.76, 59.62, {}),       # At tens of thousands, atoms lose their electrons. This is plasma. (after "At tens of tons")
 ("rec100","pair", 60.46, 67.4, {}),          # At six billion degrees the photons of light are so energetic that if they collide they will create an electron and an anti-electron.
 ("rec100","pair", 72.14, 74.58, {}),         # Light becomes matter and matter has mass.
 ("rec100","mass", 75.84, 81.98, {}),         # So this is also a mass chart. And in here we have every fundamental particle that has mass.
 ("rec100","size", 86.4, 86.4, {"s": 88.0, "e": 93.12, "cut": [(91.7, 92.46)]}),   # For every particle in this chart, its size was proportional to (its… to) its wavelength. (the second try)
 ("rec100","size", 93.28, 95.18, {}),         # So this is also a size chart.
 ("rec100","proton", 99.0, 103.72, {}),       # The proton, however, is an exception. The mass is up here and its size is down here. (the second try)
 ("rec100","proton", 104.28, 105.38, {}),     # They are separate dimensions.
 ("rec100","proton", 106.44, 107.44, {}),     # How do we solve that?
 ("rec100","open", 108.32, 111.62, {}),       # Well, it turns out that this was never a one-dimensional chart.
 ("rec100","open", 113.1, 123.84, {}),        # This is where the proton really is, it's off the line, and here are all the other nuclei of atoms, and in fact, since now we have mass and size, we can place a lot of other things.
 ("rec100","open", 124.72, 128.02, {}),       # Here's hydrogen, here's helium, here's a single molecule of water.
 ("rec100","turn", 128.98, 131.96, {}),       # Turns out we've been looking at this chart wrong all this time.
 ("rec100","turn", 135.08, 138.82, {}),       # This is the real chart. It's a triangle chart and it contains everything. (the second "This is the real chart")
 ("rec100","triangle", 139.92, 142.96, {}),   # Humans, animals, planets, stars, galaxies, black holes.
 ("rec100","triangle", 143.6, 154.52, {"e": 154.95}),    # It contains the whole universe as it is right now, as it will become in the future, and as it was in the beginning of time. Because this is also a history chart.
]

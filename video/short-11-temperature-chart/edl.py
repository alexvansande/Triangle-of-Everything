# short-11-temperature-chart, "This is a temperature chart": each "this is also a … chart" adds a ruler; the proton
# breaks the one line; the chart opens, turns 45° and is the triangle.
# Source: rec101, "This is a temp chart (2026-12-18).m4a" (sent in the chat 2026-12-18, 4:18; copied to the iCloud
# recordings): read from video/scripts/to-record-2026-12-18.md in another room than usual; the last finished try of
# each line. The cuts before: edl-rec100.py (2026-12-12), edl-rec95.py. Notes and the fact check:
# video/sources/2026-12-18/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec101": "This is a temp chart (2026-12-18).m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec101","water", 33.26, 40.56, {}),                          # This is a temperature chart. From 0 to 100 degrees Celsius water is liquid, below it freezes, above it boils. (the first try; the second has "above it it boils")
 ("rec101","water", 41.5, 44.34, {"s": 41.8, "e": 44.78}),      # Most of the life as we know it lives on this range,
 ("rec101","water", 88.44, 93.54, {"s": 89.1, "e": 94.2}),      # and everything in this range gives off heat, which is just a kind of light, but on the infrared wavelength. (the last try, after "I just said range, right?")
 ("rec101","light", 94.02, 104.06, {"s": 94.9, "e": 104.6}),    # Actually everything made of matter is always giving off light, and the hotter it is the faster its wave. So this is also a wavelength chart.
 ("rec101","fire", 113.04, 117.94, {"s": 114.25, "e": 118.3}),  # At a thousand degrees the waves reach the frequency your eyes evolved to see. (the third try)
 ("rec101","fire", 118.62, 125.92, {"s": 118.68}),              # That's why fire shines in the visible light. A faster wave carries off more energy. So this is also an energy chart.
 ("rec101","energy", 134.08, 139.8, {}),                        # And as that energy grows, bonds break. Past 6,000 degrees, there are no molecules anymore.
 ("rec101","energy", 160.22, 166.16, {"s": 160.8, "e": 166.85}),# At 10,000 degrees Celsius and Kelvin are the same. Atoms lose their electrons. This is plasma. (the last try)
 ("rec101","pair", 167.2, 174.6, {"s": 166.95}),                # At 6 billion degrees the photons of light are so energetic that if they collide they will create an electron and an anti-electron.
 ("rec101","pair", 175.68, 177.8, {}),                          # Light becomes matter and matter has mass.
 ("rec101","mass", 178.24, 184.94, {"e": 185.48}),              # So this is also a mass chart. And in here we have every fundamental particle that has mass.
 ("rec101","size", 185.18, 192.76, {"s": 186.5, "e": 193.17}),  # For every particle in this chart its size is proportional to its wavelength. So this is also a size chart.
 ("rec101","proton", 196.02, 205.34, {"s": 197.05, "e": 205.66}),# The proton however is an exception. Its mass is up here and its size is down here. They are separate dimensions. How do we solve that? (after "is an obsession")
 ("rec101","open", 205.56, 209.66, {"s": 206.42, "e": 210.14}), # Well it turns out that this was never a one-dimensional chart.
 ("rec101","open", 210.74, 217.4, {"s": 210.96, "cut": [(214.41, 215.67)]}),   # This is where the proton really is. It's off the line. (And here are…) And here are all the other nuclei of atoms.
 ("rec101","open", 218.52, 223.04, {}),                         # And in fact, since now we have mass and size, we can place a lot of other things.
 ("rec101","open", 223.9, 227.14, {}),                          # Here's hydrogen. Here's helium. Here's a single molecule of water.
 ("rec101","turn", 228.2, 235.5, {"e": 236.48}),                # Turns out we've been looking at this chart wrong all this time. This is the real chart. It's a triangle chart, and it contains everything:
 ("rec101","triangle", 236.46, 239.74, {"s": 236.9, "e": 240.28}),   # humans, animals, planets, stars, galaxies, black holes.
 ("rec101","triangle", 240.32, 252.98, {"s": 244.1, "e": 253.6}),    # (It contains the whole universe as it is…) It contains the whole universe as it is right now, as it will become in the future, and as it was in the beginning of time. Because this is also a history chart.
]

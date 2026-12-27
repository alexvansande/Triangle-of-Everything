# short-13-spinning-black-holes, cut from rec113 ("spinning black holes 2.aifc", 9:44) up to the escape velocity and rec114
# ("black hole spin 3.aifc", 3:53) after it, both 2026-12-27, ending on the Planck point, no sign-off. Times are the CTC
# transcripts' (video/sources/2026-12-27/rec113.ctc.json, rec114.ctc.json).
SOURCES = {"rec113": "spinning black holes 2.aifc", "rec114": "black hole spin 3.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec113"
U = "rec114"
SOURCE_FX = {"rec114": "volume=-2.5dB"}   # to take 2's level
EDL = [
 (T,"wrong", 5.10, 10.92, {}),       # I said something incorrect in the previous video, it's about black holes, and I want to clarify it...
 (T,"chart", 18.40, 20.62, {"e": 20.74}),   # So here's a summary. This is a chart of everything that
 (T,"chart", 21.94, 22.16, {"gap": 0.04}),  # ever existed.
 (T,"chart", 24.00, 28.06, {}),      # It has mass and size and wavelength, energy, temperature, everything on the same chart
 (T,"chart", 30.24, 31.60, {"gap": 0.12}),  # that also tells the history of the universe.
 (T,"chart", 32.66, 36.02, {}),      # And it's limited by the size of the universe, by quantum mechanics, and by relativity.
 (T,"chart", 37.26, 40.00, {}),      # And that last line, relativity, is the black hole limit.
 (T,"chart", 41.02, 45.64, {}),      # Previously I said that every black hole sits exactly on this line, but it is not really true.
 (T,"planck", 47.40, 58.52, {"e": 59.3}),     # But before I tell you why, there's another story ... one Planck mass condensed at one Planck [length]
 (T,"planck", 60.64, 61.04, {"gap": 0.2}),  # and that it was
 (T,"planck", 62.26, 65.28, {"gap": 0.05}), # sitting exactly on the crossing of the Compton line and the Schwarzschild radius.
 (T,"planck", 66.38, 67.22, {}),     # But here's the thing: it's not.
 (T,"planck", 68.12, 69.72, {}),     # This is actually wrong by a factor of two.
 (T,"planck", 70.50, 72.38, {}),     # The Schwarzschild radius is actually over here.
 (T,"planck", 76.06, 81.52, {}),     # I always thought that this was not very elegant, but ... a matter of units, like deciding diameter versus radius.
 (T,"planck", 104.42, 106.52, {}),   # But reality is much more elegant than I thought.
 (T,"planck", 111.34, 114.44, {}),   # And the solution makes the chart whole again, and makes a more interesting story.
 (T,"escape", 116.72, 122.52, {}),   # The Schwarzschild radius is a story about escape velocity...
 (T,"escape", 124.66, 132.08, {}),   # It depends on the mass of the planet...
 (T,"escape", 138.82, 142.78, {}),   # Because nothing in the universe can travel faster than that...
 (T,"escape", 150.04, 155.14, {}),   # And if you do compress something beyond that limit...
 (U,"spin", 3.66, 11.48, {"e": 11.95}),   # But when we talk about what a black hole contains, not just all the mass it has, but also the energy, because in relativity these are the
 (U,"spin", 15.72, 19.44, {}),      # And a black hole, like every other object in space, can spin. And that's also energy.
 (T,"spin", 177.62, 181.88, {}),    # And a spinning black hole can pack more mass into the same size, up to twice as much. (rec114: "it doubles the mass", wrong)
 (T,"spin", 192.92, 195.76, {}),    # That puts it higher on the chart, beyond the Schwarzschild radius.
 (U,"spin", 69.02, 73.06, {}),      # And it sort of contradicts the story I have been telling, that nothing can exist beyond this line.
 (U,"limit", 74.78, 78.44, {}),     # But there is, however, a second limit. A black hole can only spin so fast.
 (U,"limit", 79.24, 81.76, {}),     # In physics, spin is measured by mass, size and speed,
 (U,"limit", 84.34, 86.30, {"gap": 0.3}),   # which is, of course, capped by the speed of light.
 (U,"limit", 87.88, 89.10, {}),     # And that draws this line.
 (U,"limit", 134.32, 138.62, {}),   # Black holes don't sit exactly on the Schwarzschild radius. Really, they live between those two lines.
 (U,"limit", 139.80, 147.22, {"gain": 3.5}),   # And since Planck units are defined by gravity, quantum mechanics and the speed of light, it's no coincidence ...
 (U,"end", 222.82, 228.62, {"gain": 1.5}),     # So in theory, the Planck point is the heaviest particle that can exist before it turns into a black hole with maximum spin.
]

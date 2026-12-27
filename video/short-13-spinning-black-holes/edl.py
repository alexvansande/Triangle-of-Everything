# short-13-spinning-black-holes, "a correction: not every black hole is on the line": first cut of the voice from rec111
# ("spinning black holes.aifc", 11:09, 2026-12-27). Times are the CTC transcript's (video/sources/2026-12-27/rec111.ctc.json).
SOURCES = {"rec111": "spinning black holes.aifc"}
TREATMENT = "plain"
PAUSES = {"word": 0.32, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec111"
EDL = [
 (T,"wrong", 29.96, 34.28, {"cut": [(32.66, 33.96)]}),   # I said something incorrect in the previous videos, and it's about black holes,
 (T,"wrong", 35.04, 37.92, {"gap": 0.25}),   # and I want to clarify it, because the process of learning is fascinating.
 (T,"chart", 56.20, 56.68, {"s": 56.17}),   # So here's a summary.
 (T,"chart", 65.84, 67.34, {}),   # This is a chart of everything that ever existed.
 (T,"chart", 84.42, 89.62, {}),   # It has mass, and size, and wavelength, and energy, and temperature, everything on the same chart
 (T,"chart", 92.64, 94.10, {"gap": 0.12}),   # that also tells the history of the universe.
 (T,"chart", 102.52, 106.28, {}),   # And it's limited by the size of the universe, by quantum mechanics, and by relativity.
 (T,"chart", 108.48, 111.08, {"s": 108.46}),   # That last line, relativity, is the black hole limit.
 (T,"chart", 114.70, 118.04, {}),   # Previously I said that every black hole sits exactly on this line.
 (T,"chart", 135.58, 136.86, {}),   # But this is not really true.
 (T,"planck", 138.78, 139.72, {}),   # But before I tell you why,
 (T,"planck", 162.26, 164.30, {"gap": 0.2}),   # there's another story that I fudged a little bit.
 (T,"planck", 168.30, 169.80, {}),   # Because when we were talking about the Big Bang,
 (T,"planck", 172.54, 173.40, {"gap": 0.25}),   # we started by saying
 (T,"planck", 177.80, 180.30, {"gap": 0.08}),   # this vertex right here is the Planck point:
 (T,"planck", 185.74, 187.72, {}),   # one Planck mass condensed at one Planck length,
 (T,"planck", 208.02, 212.64, {}),   # and that it was sitting exactly on the crossing of the Compton limit and the Schwarzschild radius.
 (T,"planck", 214.14, 215.36, {}),   # But here's the thing: it's not.
 (T,"planck", 240.84, 244.80, {}),   # This is actually wrong by a factor of two. The Schwarzschild radius is over here.
 (T,"planck", 249.74, 251.24, {}),   # I always thought it was not very elegant,
 (T,"planck", 261.22, 262.76, {"gap": 0.25}),   # but thought it was just a matter of units,
 (T,"planck", 265.00, 266.74, {"gap": 0.2}),   # like deciding diameter versus radius.
 (T,"planck", 275.16, 277.52, {}),   # But in reality there is a much more elegant solution here,
 (T,"planck", 290.38, 291.68, {"gap": 0.25}),   # which makes the whole chart whole again,
 (T,"planck", 305.90, 307.06, {"gap": 0.25}),   # and makes a more interesting story.
 (T,"escape", 347.90, 348.78, {}),   # The Schwarzschild radius,
 (T,"escape", 351.86, 352.90, {"gap": 0.2, "e": 353.38}),   # it's a story about escape velocity:
 (T,"escape", 357.84, 362.86, {}),   # that's the speed you need to achieve in order to escape the orbit of a planet. It depends on the mass of the planet
 (T,"escape", 365.62, 366.76, {"gap": 0.15}),   # and the distance you are from its center.
 (T,"escape", 381.08, 384.90, {}),   # And for every mass there is a number for which escape velocity is higher than the speed of light.
 (T,"escape", 387.72, 392.18, {}),   # And because nothing in the universe can travel faster than that, it means that nothing would be able to escape it.
 (T,"escape", 412.90, 417.00, {}),   # For most objects it's not a problem, because that limit is way inside the object itself,
 (T,"escape", 419.52, 421.18, {"gap": 0.25}),   # therefore it doesn't contain all the mass.
 (T,"escape", 429.78, 433.30, {}),   # But if you do compress something beyond that limit, it will become a black hole,
 (T,"escape", 437.12, 439.00, {"gap": 0.3}),   # and then nothing will be able to escape it.
 (T,"spin", 445.88, 447.94, {}),   # But it's not only about mass, it's also energy.
 (T,"spin", 472.60, 478.62, {"cut": [(477.2, 477.86)]}),   # But when we talk about what a black hole contains, we are not talking just about all the mass it contains,
 (T,"spin", 480.86, 481.70, {"gap": 0.2}),   # but also all the energy,
 (T,"spin", 484.72, 486.76, {"gap": 0.25}),   # because in relativity these are the same.
 (T,"spin", 503.46, 506.60, {}),   # And a black hole, like every other object in space, can spin.
 (T,"spin", 507.74, 509.58, {}),   # And a spinning black hole has more mass,
 (T,"spin", 510.82, 510.82, {"gap": 0.25}),   # therefore
 (T,"spin", 531.34, 534.82, {"gap": 0.15}),   # a spinning black hole will be upper in the chart, beyond the Schwarzschild radius.
 (T,"spin", 539.80, 541.70, {}),   # And this sort of contradicts the story I've been saying,
 (T,"spin", 545.08, 546.44, {"gap": 0.2}),   # that nothing can exist beyond this line.
 (T,"limit", 549.20, 550.76, {}),   # There is, however, a second limit.
 (T,"limit", 583.90, 587.30, {}),   # That second limit is the line that I'm calling the black hole limit,
 (T,"limit", 595.90, 598.34, {"gap": 0.3}),   # which, when you cross it with the Compton wavelength,
 (T,"limit", 601.26, 602.68, {"gap": 0.25}),   # matches exactly the Planck point.
 (T,"out", 654.02, 655.40, {}),   # So this is the Triangle of Everything.
 (T,"out", 656.38, 657.82, {}),   # For me it is a journey of discovery,
 (T,"out", 658.84, 659.44, {"gap": 0.3}),   # and I hope you are
 (T,"out", 661.86, 664.22, {"gap": 0.06}),   # enjoying my company as we discover this together.
]

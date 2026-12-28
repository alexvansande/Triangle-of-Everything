# short-13-spinning-black-holes, cut from rec116 ("Big bang and black holes.m4a", Google Drive, 11:12, 2026-12-28): the second half, from 365 s.
# Times are the CTC transcripts' (video/sources/2026-12-28/rec116.ctc.json).
SOURCES = {"rec116": "Big bang and black holes.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec116"
R = "rec112"
EDL = [
 (T,"wrong", 365.18, 371.28, {}),   # I said something incorrect in the previous videos. It's about black holes ... so fascinating.
 (T,"chart", 373.84, 374.38, {}),   # So here's a summary.
 (T,"chart", 379.66, 381.38, {"s": 379.65}),   # This is a chart of everything that has ever existed.
 (T,"chart", 383.76, 386.14, {}),   # It has mass and size and wavelength, energy, temperature,
 (T,"chart", 387.16, 390.14, {"gap": 0.3}),   # everything in the same chart that also tells the history of the universe.
 (T,"chart", 391.66, 395.06, {}),   # And it's limited by the size of the universe, by quantum mechanics, and by relativity.
 (T,"chart", 396.16, 398.94, {}),   # And that last line, relativity, is the black hole limit.
 (T,"chart", 400.28, 404.88, {}),   # Previously, I said that every black hole sits exactly on this line, but that's not really true.
 (T,"planck", 405.68, 409.16, {}),   # But before I tell you why, there's another story that I fudged a little bit.
 (T,"planck", 410.44, 415.30, {}),   # Because when we were talking about the Big Bang ... the Planck point:
 (T,"planck", 416.26, 418.26, {"e": 418.64}),   # one Planck mass condensed at one Planck length,
 (T,"planck", 421.24, 423.80, {"gap": 0.3, "s": 421.05, "e": 424.2}),   # and that it was sitting exactly on the crossing of the Compton line
 (T,"planck", 425.52, 426.30, {"gap": 0.05, "s": 425.5}),   # the Schwarzschild radius.
 (T,"planck", 427.34, 428.22, {}),   # But here's the thing: it's not.
 (T,"planck", 433.36, 435.14, {}),   # This is actually wrong by a factor of two.
 (T,"planck", 435.94, 437.96, {}),   # The Schwarzschild radius is actually over here.
 (T,"planck", 448.72, 454.98, {}),   # I knew that, and thought it was not very elegant, but ... diameter versus radius.
 (T,"planck", 456.02, 460.68, {}),   # But reality is actually much more elegant than I thought, and the solution makes the chart whole again,
 (T,"planck", 461.50, 463.28, {"gap": 0.3}),   # and makes a much more interesting story.
 (T,"escape", 470.22, 470.94, {}),   # The Schwarzschild radius
 (T,"escape", 471.84, 472.64, {"gap": 0.12}),   # is about escape velocity.
 (T,"escape", 473.56, 475.88, {}),   # It's the speed you need to escape the gravity of a planet.
 (T,"escape", 476.86, 479.94, {}),   # It depends on the mass of the planet and the distance you are from the center.
 (T,"escape", 492.06, 495.86, {}),   # And for every mass there is a distance where the escape velocity is higher than the speed of light.
 (T,"escape", 499.50, 502.20, {}),   # Therefore, nothing in the universe will be able to escape that.
 (T,"escape", 504.94, 508.50, {}),   # So if you do compress something beyond that limit, it becomes a black hole.
 (T,"spin", 520.72, 524.76, {}),   # But when we talk about what a black hole contains, we're not talking about just all the mass it has,
 (T,"spin", 525.46, 526.06, {}),   # but also the energy,
 (T,"spin", 530.46, 532.54, {"gap": 0.25}),   # because in relativity these are all the same.
 (T,"spin", 533.42, 536.24, {}),   # And a black hole, like every other object in space, can spin,
 (T,"spin", 537.04, 538.08, {}),   # and that's also energy.
 (T,"spin", 539.58, 542.52, {}),   # And a spinning black hole can pack more mass into the same size,
 (T,"spin", 543.46, 544.34, {}),   # up to twice as much.
 (T,"spin", 547.14, 548.54, {}),   # That puts it higher on the chart,
 (T,"spin", 549.36, 550.56, {}),   # beyond the Schwarzschild radius.
 (T,"spin", 551.74, 555.80, {}),   # And it sort of contradicts this story I've been telling, that nothing can exist beyond here.
 (T,"limit", 557.60, 559.56, {}),   # But there is, however, a second limit.
 (T,"limit", 563.76, 565.28, {}),   # A black hole can only spin so fast.
 (T,"limit", 566.20, 569.18, {}),   # In physics, spin is measured by mass, size and speed,
 (T,"limit", 569.96, 571.78, {}),   # which, of course, is capped by the speed of light.
 (T,"limit", 572.64, 573.88, {}),   # And that draws this line.
 (T,"limit", 574.88, 576.08, {}),   # This is the real limit.
 (T,"limit", 579.94, 582.72, {}),   # So black holes don't sit exactly on the Schwarzschild radius.
 (T,"limit", 583.70, 585.46, {}),   # Really, they live between those two lines.
 (T,"limit", 586.40, 590.22, {}),   # And since Planck units are defined by gravity, quantum mechanics and the speed of light,
 (T,"limit", 590.98, 594.82, {}),   # it's no coincidence that this line and the Compton line cross at the Planck point.
 (T,"end", 625.82, 629.12, {}),   # And that point actually is the starting point of something much bigger.
 (T,"end", 645.10, 649.04, {}),   # And anyone, anywhere in the universe, can measure exactly this point.
 (T,"end", 652.42, 654.26, {}),   # And this allows us to do something very interesting:
 (T,"end", 659.10, 661.28, {}),   # a truly universal set of units.
]

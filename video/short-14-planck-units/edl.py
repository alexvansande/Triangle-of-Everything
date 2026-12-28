# short-14-planck-units, cut from rec115 ("Planck units.m4a", Google Drive, 19:07, 2026-12-28), one take for both parts. Times are the CTC transcript's
# (video/sources/2026-12-28/rec115.ctc.json).
SOURCES = {"rec115": "Planck units.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.4, ".": 0.6}
GAPS = {"same": 0.42, "beat": 0.75}
ROOM = True
SILENCE = {}
T = "rec115"
EDL = [
 (T,"alien", 27.50, 30.24, {}),   # If you wanted to design a system of units that would be universal,
 (T,"alien", 31.80, 34.96, {}),   # one that you could use to communicate to an alien in a far-out galaxy,
 (T,"alien", 36.22, 37.20, {}),   # what would you base it on?
 (T,"alien", 38.44, 41.86, {}),   # Well, I think the answer is one of my favorite objects: tiny black holes.
 (T,"human", 43.90, 47.36, {}),   # Historically, when we start measuring, we base it on things mostly around humans,
 (T,"human", 48.24, 49.90, {"gap": 0.3}),   # like a finger, a foot, or a stride,
 (T,"human", 86.00, 86.96, {"e": 87.13}),   # And mass is based on
 (T,"human", 50.96, 53.16, {"gap": 0.06}),   # everyday objects like a barley grain or a stone.
 (T,"metric", 139.62, 142.94, {}),   # The metric system attempted something universal, but really only for humans.
 (T,"metric", 144.02, 147.56, {}),   # The meter was based on the size of Earth, in a way that anybody could measure it.
 (T,"metric", 96.78, 98.04, {"e": 98.4}),   # The kilogram is based on the meter
 (T,"metric", 98.82, 99.18, {"s": 98.735, "e": 99.68, "gap": 0.09}),   # and on water
 (T,"metric", 99.84, 101.02, {"s": 99.785, "gap": 0.05, "cut": [[100.12, 100.21]]}),   # in Earth's normal conditions.
 (T,"point", 108.30, 110.64, {}),   # But we want one that could work even in another galaxy.
 (T,"point", 111.66, 112.56, {}),   # So we need to find a point
 (T,"point", 189.86, 191.60, {"gap": 0.08}),   # that can be measured by any advanced civilization
 (T,"point", 194.00, 194.66, {"gap": 0.12}),   # anywhere in the universe.
 (T,"point", 195.64, 196.96, {}),   # And luckily, we do have that point.
 (T,"limits", 199.50, 200.82, {}),   # So I love talking about black holes.
 (T,"limits", 201.64, 204.32, {}),   # There is a limit on how much mass you can fit in a given size.
 (T,"limits", 205.40, 207.10, {}),   # Go past it, and it becomes a black hole.
 (T,"limits", 207.92, 209.74, {}),   # The less mass, the smaller the black hole.
 (T,"limits", 211.62, 212.94, {}),   # There is a similar line for particles.
 (T,"limits", 213.94, 216.50, {}),   # The more massive a particle is, the smaller its wavelength.
 (T,"planck", 219.16, 221.78, {}),   # Where the two lines meet, we have an object that is only theoretical.
 (T,"planck", 223.20, 227.30, {}),   # This is the most massive a particle can be before it turns into a black hole.
 (T,"planck", 228.42, 230.30, {}),   # Quantum mechanics forbids it from being lighter,
 (T,"planck", 231.20, 232.90, {}),   # relativity forbids it from being heavier,
 (T,"planck", 233.76, 235.64, {}),   # and the two together forbid it from being smaller.
 (T,"planck", 236.58, 237.56, {}),   # This is the Planck point.
 (T,"units", 239.64, 241.36, {}),   # And from here, we can extract all units:
 (T,"units", 242.20, 244.08, {"gap": 0.3}),   # length, mass, time, energy, temperature.
 (T,"units", 245.14, 249.06, {}),   # And by that definition, the fundamental constants of the universe are all just one.
 (T,"units", 259.74, 263.28, {}),   # It may be impossible for anyone anywhere to actually create such a particle.
 (T,"units", 288.74, 292.94, {}),   # But if you can measure the speed of light, the gravitational constant and Planck's constant,
 (T,"units", 294.94, 296.64, {"gap": 0.3}),   # then you can calculate where it would be.
 (T,"daily", 302.20, 305.40, {}),   # This would be a universal unit, but it's hard to use day to day,
 (T,"daily", 309.74, 311.02, {"gap": 0.15}),   # because we don't even have enough prefixes.
 (T,"daily", 328.76, 329.72, {}),   # The largest one is quetta:
 (T,"daily", 330.48, 332.62, {"gap": 0.3}),   # one followed by thirty zeros. And the inverse
 (T,"daily", 333.94, 334.20, {"gap": 0.05}),   # is the quecto.
 (T,"daily", 349.96, 353.12, {}),   # To measure the size of someone, you'd have to say a hundred thousand quettaplancks.
 (T,"daily", 361.76, 362.44, {}),   # Those are big numbers.
 (T,"daily", 363.46, 365.86, {}),   # But room temperature is just two quectoplancks.
 (T,"daily", 366.62, 367.12, {}),   # That's very small.
 (T,"daily", 368.40, 369.90, {}),   # Food would be measured in milliplancks,
 (T,"daily", 370.76, 371.78, {"gap": 0.3}),   # speed in nanoplancks,
 (T,"daily", 372.64, 373.96, {"gap": 0.3}),   # and your weight in gigaplancks.
 (T,"extremes", 377.40, 379.84, {}),   # This happens because most Planck units represent extremes.
 (T,"extremes", 381.18, 383.42, {}),   # The length is the smallest size anything can be,
 (T,"extremes", 384.08, 385.76, {}),   # the Planck time is the shortest time,
 (T,"extremes", 386.66, 388.06, {}),   # but temperature is actually the maximum,
 (T,"extremes", 392.08, 395.20, {"gap": 0.3}),   # so high that it probably only existed once, in the Big Bang.
 (T,"extremes", 408.34, 410.02, {}),   # Mass, on the other hand, is surprisingly mundane:
 (T,"extremes", 412.46, 413.88, {"gap": 0.3}),   # it's roughly the weight of a grain of sand.
 (T,"extremes", 415.86, 416.56, {}),   # It's right in the middle.
 (T,"end", 443.76, 445.96, {}),   # So why are those universal units so weird,
 (T,"end", 446.86, 448.46, {"gap": 0.3}),   # some at the max, some at the min?
 (T,"end", 460.78, 462.92, {}),   # I would argue it's because we are measuring the wrong things.
 (T,"end", 463.70, 465.94, {}),   # And in fact, the whole chart is upside down.
]

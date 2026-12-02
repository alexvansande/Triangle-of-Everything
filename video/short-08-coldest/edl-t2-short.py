# short-08-coldest, take two, the SHORT cut: edl-t2-full.py trimmed towards 3:00 (the lines in [brackets] in
# draft 3 of the script left out).
# Source: rec81, "Coldest temperature take two" (sent in the chat, 2026-12-02, 13:14, ALAC 48 kHz stereo used as
# mono): the author reading draft 3 of video/scripts/fire-2026-12-01.md back in their own words. Word times are the
# CTC pass's (scripts/narration-verbatim.py). Notes and fact check: video/sources/2026-12-02/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec81": "Coldest temperature take two.m4a"}
TREATMENT = "plain"
PAUSES = {"word": 0.45, ",": 0.45, ".": 0.45}
GAPS = {"same": 0.4, "beat": 0.7}
ROOM = True
EDL = [
 ("rec81","map", 23.94, 32.30, {}),      # We started this journey with a big chart of mass versus size, and saw that most ordinary matter falls on this diagonal line. It's the density of atoms.
 ("rec81","energy", 35.42, 42.34, {}),   # But then, through the speed of light squared, all mass is also energy. And particles don't really have a size, they have a wavelength. (So this is also a map…: left out)
 ("rec81","energy", 48.46, 52.44, {}),   # And because the two are inversely proportional, all particles fall on this line.
#("rec81","energy", 55.08, 59.74, {}),   # This is the lower limit of anything that can be. Nothing can exist under this line.
 ("rec81","light", 91.10, 94.92, {'s': 90.90}),  # And of course, we will also find light, which is both a particle and a wave.
#("rec81","light", 104.74, 106.98, {}),  # And here we have all the wavelengths of light.
 ("rec81","light", 165.96, 168.42, {}),  # So we have a line for matter and a line for light.
 ("rec81","light", 171.68, 174.02, {}),  # And where they meet is where matter becomes light.
#("rec81","light", 183.82, 188.42, {}),  # As radioactive elements decay, they give off gamma rays and X-rays, exactly in this band.
 ("rec81","thermo", 192.06, 199.60, {'cut': [(194.02, 195.52)]}), # But there's yet another twist. (Through the Boltzmann constant: cut out, the author 2026-12-02) Energy is also temperature, so this chart is also a thermometer.
 ("rec81","billion", 201.70, 205.92, {}),# And right here at the gamma rays, the temperature is roughly a billion degrees in any unit.
 ("rec81","billion", 207.24, 213.54, {}),# At this scale, kelvin and Celsius are the same, and on a log scale Fahrenheit isn't very far behind.
("rec81","billion", 229.24, 234.30, {}),# You won't find many things in the universe this hot. That's why the sky is so dark in the gamma rays.
 ("rec81","down", 248.74, 254.22, {}),   # A million degrees, however, is much more common: we will find the outer atmosphere of stars glowing X-rays.
#("rec81","down", 258.34, 262.52, {}),   # At a hundred thousand degrees, we will find the hottest white dwarfs glowing ultraviolet.
 ("rec81","down", 304.70, 310.14, {'cut': [(307.95, 309.63)]}),   # At ten thousand you find blue stars, and at six thousand | you see our Sun (the second try: the first "Sun" sounded like "son", F2 980 Hz against about 1,300)
 ("rec81","down", 321.00, 329.02, {"cut": [(324.10, 324.80)]}),   # glowing brightly in the wavelengths that we evolved to see. At about a thousand degrees, the glow gets bright enough to see.
 ("rec81","fire", 462.80, 465.16, {'e': 465.26}),   # If you take something like wood and heat it up, you are making
 ("rec81","fire", 619.88, 619.88, {'s': 619.89, 'e': 620.13, 'gap': 0.0}),   # its (from "and its glow is…": the take says "this molecules", and it has one try of the line)
 ("rec81","fire", 465.70, 470.60, {'s': 465.49, 'gap': 0.0}),   # molecules shake faster until some pieces break off and fly up as hot gas.
 ("rec81","fire", 472.58, 476.68, {}),   # Some of that gas will clump into tiny specks of soot, and they glow in visible light.
 ("rec81","fire", 477.72, 481.88, {}),   # As they rise, they cool down, stop shining, and turn grey. That's the smoke.
 ("rec81","fire", 487.90, 491.18, {}),   # So fire doesn't make smoke. Fire is the smoke.
#("rec81","fire", 512.02, 514.48, {}),   # It's the soot particles shining in visible light.
 ("rec81","water", 522.74, 526.82, {}),  # Further down, and we have this tiny window between zero and a hundred degrees Celsius.
 ("rec81","water", 531.50, 534.76, {}),  # It's a short interval in which water can be liquid at our air pressure. (the life line: left out)
 ("rec81","water", 542.64, 548.88, {}),  # Look where it falls: in the infrared. You, me, the walls, the ground, everything warm glows in infrared.
 ("rec81","water", 553.58, 555.10, {}),  # We are indeed luminous beings. (Every one of us…, and the thermal camera: left out, the author 2026-12-02)
 ("rec81","cold", 598.94, 604.94, {}),   # Below zero Celsius, things still glow in the infrared, but colder still and it glides into the microwave.
 ("rec81","cold", 613.86, 622.08, {}),   # The whole universe is about three degrees kelvin above absolute zero, and its glow is the cosmic microwave background.
#("rec81","cold", 624.44, 628.60, {}),   # At two degrees, helium turns superfluid. It flows with no friction at all.
#("rec81","cold", 658.38, 662.86, {}),   # And at a fraction of a kelvin, we have a new state of matter called the Bose–Einstein condensate.
 ("rec81","floor", 670.66, 673.32, {}),  # This is a log chart, and we'll never reach absolute zero.
 ("rec81","floor", 678.36, 684.24, {}),  # But there is a floor: it's the bottom corner of the triangle, where a particle's wavelength is as big as the universe itself.
 ("rec81","floor", 688.34, 690.52, {}),  # Nothing in our universe can be colder than that.
 ("rec81","floor", 692.36, 697.02, {}),  # And that's where the universe is heading: so big and so empty that it's barely above zero.
 ("rec81","end", 775.82, 789.30, {'s': 775.50, 'cut': [(777.40, 780.80)]}), # It's the heat death of the universe, a state with so little energy that nothing can ever change anymore. A clock cannot tick, and time in many ways stops existing.
]

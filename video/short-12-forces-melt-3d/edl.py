# short-12-forces-melt-3d, "From zero to bang": from the fish in its water to the Planck temperature.
# Source: rec102, "From zero to bang (2026-12-18).m4a" (sent in the chat 2026-12-18, 6:07; copied to the iCloud
# recordings): read from video/scripts/to-record-2026-12-18.md, in another room than usual; the last finished try of
# each line. From 4:00 a low hum is in the room ("the current just turned on … there's a hum now, you probably need to
# remove that"): about 40 Hz and its octave, taken out by SOURCE_FX. The weak force's line: the author tried four
# wordings; "What can turn one quark into another" is the one kept (the sheet's, and the accurate one); "What decides
# which kind of a quark will be is the weak force" is at 147.4–151.7. The cut before (rec99): edl-rec99.py.
# Notes and the fact check: video/sources/2026-12-18/NOTES.md.
# (source, beat, first-word start, last-word start, {s, e, gap, cut}) in source seconds.
SOURCES = {"rec102": "From zero to bang (2026-12-18).m4a"}
SOURCE_FX = {"rec102": "highpass=f=60:poles=2,highpass=f=60:poles=2,equalizer=f=76:t=q:w=10:g=-9,equalizer=f=88:t=q:w=10:g=-9"}
TREATMENT = "plain"
PAUSES = {"word": 0.4, ",": 0.55, ".": 0.9}
GAPS = {"same": 0.55, "beat": 1.0}
ROOM = True
SILENCE = {}
EDL = [
 ("rec102","fish", 10.8, 12.3, {"s": 11.2, "e": 12.8}),          # What is water to a fish?
 ("rec102","fish", 12.98, 19.38, {"s": 13.28, "e": 19.72}),      # It's made of it. It lives on it. It's also a carrier of every fundamental force that governs its life.
 ("rec102","fish", 26.2, 36.52, {"s": 26.83, "e": 36.93}),       # (and … ) Yet a fish: the author, 2026-12-18, "remove the and"; was: And yet a fish probably doesn't even know it exists. And water only exists in a brief temperature range. Below zero it crystallizes. Above a hundred, that water is gone. (the third try of the fish line)
 ("rec102","fish", 40.92, 43.68, {"s": 41.45, "e": 44.22}),      # So are those forces, and so is that fish.
 ("rec102","fields", 43.96, 50.4, {"s": 45.32, "e": 50.92}),     # Likewise, our universe is made of many fields that carry forces and act differently depending on the temperature.
 ("rec102","em", 56.4, 61.02, {"s": 58.08, "e": 61.65}),         # The force mostly responsible for what state water is (the third try)
 ("rec102","em", 62.5, 65.64, {"s": 63.11, "e": 66.39, "gap": 0.2}),   # and for how atoms and molecules bond is the electromagnetic field.
 ("rec102","em", 66.28, 69.56, {"s": 67.04, "e": 69.96}),        # It's also the field that makes light, from radio to gamma rays,
 ("rec102","em", 72.48, 75.04, {"s": 73.09, "e": 75.33, "gap": 0.25}), # its waves running forever at the speed of light.
 ("rec102","strong", 75.78, 80.14, {"s": 78.68, "e": 80.47}),    # (But not every field runs free…) But not every field runs free like that.
 ("rec102","strong", 80.68, 87.54, {"s": 82.55, "e": 88.2}),     # (If electromagnetis…) If electromagnetism is holding atoms together, what's holding the proton itself is a strong force.
 ("rec102","strong", 89.44, 93.2, {"s": 90.52, "e": 93.75}),     # And if light is water, then the strong force is more like honey. (after "It's light")
 ("rec102","strong", 93.76, 98.54, {"s": 94.23, "e": 99.1}),     # But heat it to two trillion degrees, and now the strong force also flows freely.
 ("rec102","strong", 99.42, 102.28, {"s": 99.76, "e": 102.85}),  # Protons melt away in a soup of quarks and gluons.
 ("rec102","weak", 141.66, 144.62, {"s": 142.23, "e": 145.1}),   # What can turn one quark into another is the weak force.
 ("rec102","weak", 175.96, 182.82, {"s": 176.47, "e": 183.17}),  # Thicker still, its waves can't reach very far, but a thousand times hotter and it flows exactly like light. (the fourth try)
 ("rec102","weak", 189.1, 196.88, {"s": 190.57, "e": 197.4}),     # So exactly that the two forces, the electromagnetic and the weak force, can now be considered one, the electroweak force.
 ("rec102","higgs", 198.18, 202.8, {"s": 198.73, "e": 203.19, "gap": 1.55}),   # (a second more before it: the author, 2026-12-18)  # And the field that decides how hard it is to move anything at all is the Higgs field.
 ("rec102","higgs", 205.62, 206.58, {"s": 205.89, "e": 207.01}), # That's what mass is. (the second)
 ("rec102","higgs", 207.0, 208.72, {"s": 207.54, "e": 209.04}),  # But it's the toughest field of all.
 ("rec102","higgs", 209.16, 214.76, {"s": 212.4, "e": 215.45}),  # (Liquefy it and nothing would…) If you could liquefy it, nothing would weigh anything anymore.
 ("rec102","higgs", 215.52, 227.5, {"s": 215.95, "e": 227.9}),   # It has, however, been frozen solid since the first instants after the Big Bang, except inside the Large Hadron Collider, where for a fraction of a second we hit it hard enough to leave a small dent.
 ("rec102","higgs", 228.42, 229.18, {"s": 228.48, "e": 229.8}),  # That's the Higgs boson.
 ("rec102","lab", 261.94, 265.68, {"s": 262.84, "e": 265.97}),   # This is the highest energy we have ever reached in a lab.
 ("rec102","lab", 265.88, 269.3, {"s": 266.64, "e": 269.64}),    # Beyond this we have no experiments, only theories, and
 ("rec102","lab", 270.24, 277.2, {"s": 270.16, "e": 278.08, "gap": 0.3}),   # our best theories predict that a trillion times hotter the strong force finally joins the other two in one grand unified force.
 ("rec102","gravity", 277.76, 282.06, {"s": 278.83, "e": 282.7}),   # Increase the temperature again and we finally hit the ceiling, made of gravity.
 ("rec102","gravity", 282.86, 287.1, {"s": 283.3, "e": 287.46}),    # Here, any particle that becomes more massive will instantly become a black hole.
 ("rec102","gravity", 287.78, 290.04, {"s": 288.3, "e": 290.77}),   # This is where quantum mechanics and relativity meet.
 ("rec102","gravity", 293.44, 296.5, {"s": 293.93, "e": 297.21}),   # Beyond here, we don't even have theories anymore, just poetry. (after "Beyond this, we don't have any theories")
 ("rec102","bang", 308.74, 314.6, {"s": 306.61, "e": 315.03}),      # It's possible that at this point gravity joins the other three forces into one singularity, made of light, space and time, all in one. (the fifth start)
 ("rec102","bang", 314.96, 317.72, {"s": 315.52, "e": 318.29}),     # It has no up, nor down, or before, or after.
 ("rec102","bang", 337.84, 345.3, {"s": 339.01, "e": 345.65}),      # (The highest…) The highest energy state in the smallest possible space, lasting for the smallest possible unit of time. (the second try)
 ("rec102","bang", 345.52, 348.32, {"s": 346.33, "e": 348.81}),     # From here on it can only do one thing:
 ("rec102","bang", 348.62, 350.74, {"s": 349.34, "e": 352.25}),   # ("bang" runs 351.40-351.80: it was cut at 351.6)      # one very big bang.
]

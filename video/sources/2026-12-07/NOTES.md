# Recordings of 2026-12-07

## rec88: "wavelengthds take 5" (Wavelengths, take six)

AIFF-C, 5:29, **home** (iCloud recordings, 2026-12-07 15:41; the file says "take 5", but it's the sixth Wavelengths
take, after rec87). It's read from the author's doc rewrite of 2026-12-07 ("Wavelengths: what the video says"), with
the fixes that came out of its comments. New in this take:
- a new opening: the mantis shrimp and the bees, the dolphin and the dog;
- a bridge into the log chart ("Something interesting however is happening with the green and red");
- the log part told band by band in the seven colours (radio red, microwave orange, infrared yellow, visible green,
  ultraviolet blue, X-rays, gamma rays violet).

Word times: `rec88.words.json` (Whisper medium.en, word timestamps; no CTC pass yet).

### Fact check

- **Right:**
  - bees see ultraviolet;
  - the mantis shrimp has 12 kinds of colour receptor (16 photoreceptor types in all; we have 3);
  - the Sahara's dust (deep blue, OMI's UV aerosol index) feeds the Amazon;
  - plants reflect much more near-infrared than green;
  - X-rays and gamma rays don't reach the ground;
  - Earth glows in gamma rays (cosmic rays hitting the air), with an X-ray glow at the top: an X-ray aurora is real
    (electrons slowing in the air);
  - the sea in the infrared, blue because it's warm, glowing in the infrared;
  - radio (red) mostly from our own galaxy;
  - continents glow with their own warmth, while the ocean mirrors the cold sky and stays dark;
  - the microwave background, the oldest light, from when light could first travel freely (380,000 years after the
    Big Bang), the outer shell;
  - infrared (yellow), warm dust and cool stars further along the disc;
  - visible light (green), a bubble of a few thousand light-years, because of the dust that glows in yellow;
  - ultraviolet (blue), hot young stars close by, because dust blocks ultraviolet even more than visible light;
  - gamma rays (violet), a cloud round our galaxy where cosmic rays hit gas, with far black holes as dots;
  - the ending.
- **Wrong:**
  - **The colours in the "higher" part (2:08):** "In red we see the X-rays … In green that's our galaxy … the blue
    dots". Since 2026-12-05 the higher picture shows ultraviolet in red, X-rays in green and gamma rays in blue (the
    take-six script, `video/scripts/wavelengths-take6-2026-12-05.md`). These are take five's words. Either the picture
    goes back, or re-word: "In green, we see the X-rays of gas falling on dead stars and black holes … In blue, that's
    our galaxy in gamma rays, where cosmic rays smash into gas. And the brightest blue dots are black holes in galaxies
    far, far away."
  - **"X-rays are coming from black holes falling gas" (4:20):** every try is garbled ("black holes following gas",
    "the black hole falling gas"); it reads as if the black holes fall. Re-word: "X-rays come from gas falling into
    black holes all over the universe, and on Earth, from the auroras."
- **Imprecise:**
  - "Colour isn't real, it's just a label our brain puts on a frequency": most colours we see are mixtures, and some
    (magenta) match no single frequency. Fine for the opening.
  - The last gamma-ray try (5:05: "in violet, finally, we see the gamma rays, where we see the light of black holes in
    galaxies far, far away") leaves out the galaxy's own cloud, which is most of the violet. The 4:51 try ("fill a
    cloud around our galaxy, where cosmic rays hit gas, with black holes in distant galaxies as dots far, far out") is
    the one to use.
  - "Dry land … shiny on every wavelength": "shining in every wavelength" (the 4 December wording).

### Length

The clean tries add up to about 3:20 of voice before the pauses are tightened. A Short has to stay under 3:00, so about
20 seconds have to go. These could be cut:
- the higher part's "the rest of the universe" passage (16 s), which the log part tells again band by band;
- the bridge line ("Something interesting…", 10 s);
- the dolphin and dog line (8 s).

### Cut (draft "as is", 2026-12-07)

`video/short-09-wavelengths/edl.py` (take five's cut kept as `edl-t5.py`): the last clean try of every line, nothing
dropped for length; 2:59 of voice, 3:02 with the credits. Hidden restarts Whisper had smoothed, cut by ear from the
level: the bees ("bees can see in ultraviolet, a mantis…", then "a mantis shrimp can…"), the dolphin ("It's possible
that dolphins…") and "protects us" (said twice, the second time after "with our atmosphere, luckily for us"). The orange
line is pieced from three tries; the X-ray line is the last (still garbled); the gamma line is the 4:36 try (Whisper
heard the 4:51 one as "cosmic gray rate this gas"). Draft 2026-12-07 16:20 (drafts folder), sent in the chat. The cues
take rec88's words; the log part's pictures are still take five's: LOW (radio red, microwaves green, infrared blue)
through the radio, orange and yellow lines, WIDE from "Green is our visible", HIGH_LOG from the X-rays.

Draft 2 (16:43): the log part in seven colours (the author: "It's not my narration but your animation that's incorrect";
"keep leakage at 1.0 bands"): all seven together as the flight comes out (rest 100 %, brightness 1.3×), then each band
on its line (rest 0 %, leak 1.0 band, brightness 3×), all seven again at "We might never know". The explorer's `seven`
mode; the dial shows the seven colours. Earth shares its channels among the groups so all seven don't clip it yellow.

Draft 4 (17:54; draft 3 at 17:46 had the first three fixes), after the author's "milky way is a bit jumpy and there are
at least 3 points (one in the zoom out) in which earth's position suddenly change": found by frame differences.
(1) 0:44, "And if our eyes were tuned": Earth black for a moment (objGain glided from no start value, 0 → 1); the
scene now starts it at 1. (2) 1:39.9, the zoom out: the Cloud drew Earth turned by the universe's TURN0 over the sky
view's Earth; the turn now starts at 0 and reaches TURN0 during the streaks. (3) 1:42, Earth grew in visible steps as the
log scale changed (14 in 1.1 s); now 40 in 2.4 s, the slow pull back after it. (4) The Milky Way's dots jumped at every
band change: the share of points on the background layer followed the weights; held at all seven's.

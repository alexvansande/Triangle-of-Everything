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

## rec89: "Wavelength take 7" (Wavelengths, take seven; uploaded in the chat 2026-12-08, home)
The new script (recording-scripts.md section 9): dolphins first, infrared and ultraviolet, every frequency at once,
out to the log chart, gamma down to radio. 10.5 min raw; cut to 172.8 s (2:56 with the credits), edl.py (take six's
cut: edl-t6.py). Restarts found with narration-verbatim.py (CTC) and levels: "In deep blue you can…" (twice), "and what
if…" (three times), "we are now stretching the rainbow…" (five tries), "gamma rays are…" (three), "they come from…
from a haze", "even our own air…" (a stumble, then the clean try), "was… our visible light", "and because land and…"
(twice), "and on Earth we can see that…" (three), "and radio in leg…".

Notes the author gave while recording (not done in draft 1):
- Visible light: "we show it in green, and then we cut the line in half: on one side … green, on the other …
  grayscale", maybe a thin band of colour between with a gradient, Earth zoomed in closer ("We should experiment both").
- Ultraviolet: an arrow to the hot young stars labelled "hot young stars in your area" (a joke). The explorer's labels
  only draw in the sky view, so this needs labels on the log chart first.

Out for length (the Short with credits must stay under 3:00; it was 3:10 with everything): the mantis shrimp and "And
every frequency is a band of a different colour" (the two the author named as first to cut), "So let's see what
happens if we stretch our vision" (after "so why can't we?"), and "Even our own air glows faintly where the cosmic rays
hit it".

### Fact check
Right:
- Twelve kinds of colour receptors in the mantis shrimp (12–16 photoreceptor types, 12 for colour) (cut for length).
- Plants reflect much more near-infrared than green; Saharan dust crosses the Atlantic and feeds the Amazon.
- The northern lights shine in X-rays (bremsstrahlung from the electrons, seen by Polar's PIXIE); Earth glows in gamma
  rays where cosmic rays hit the air (Fermi's brightest source).
- Each ring 1,000 times farther: the chart's rings are 1 ly, 1,000 ly, 1 million ly, 1 billion ly.
- Gamma rays from the galaxy's diffuse glow (cosmic rays on gas) and blazars; X-rays from gas falling into black holes;
  ultraviolet from hot young stars, nearby only because dust absorbs it; the visible horizon along the disc a few
  thousand light years; infrared through the dust; the microwave background released once light could travel freely;
  low-frequency radio mostly from our own galaxy.
- Land and sea "give off heat at different speeds": imprecise but fair: they heat and cool at different rates (water's
  heat capacity), so in thermal infrared their temperatures differ. A better line: "land and water warm up and cool
  down at different speeds".
- Radio/microwaves: land is bright and the sea dark because water's emissivity is low (about half) and it reflects the
  cold sky: "the oceans stay cold and dark" is right as seen.
Wrong (not in the cut):
- "heated to a millionth of degrees" (the first X-ray try) should be "millions of degrees"; the cut uses the second try.
Slips kept: "make sense on from here" (captions say "of"), "this other side" (captions "the other side"), "was our
visible light" (it is), "radio in red is the longest waves".

### Draft 2 → 3 (the author's notes, 2026-12-08)
- Opening: the bell curves gave way to the rainbow legend (`tunerLegend: "rainbow"`).
- "So let's see what happens when we expand our vision" is back in.
- 1:16 "Gamma rays": the "G" was clipped; the clip now starts at 244.50.
- "A thousand, a million, a billion": each ring and its label turn gold as it is named.
- From 1:24: arrows to the gamma-ray haze, a quasar jet / black holes far away, and hot young stars.
- 1:50: the "uh… ooo" removed from the green line.
- 1:55: the Milky Way label now follows a smooth (parabolic) fit of the outline's lowest point.
- 1:59 green: dimmer (bright 2), the right half in greyscale with a soft edge.
- 2:25 microwaves: the shell read yellow; bright down to 1.6 so it reads orange.
- 2:30 radio: the camera rolls so Earth's north turns slowly up (`northUp`).
- 2:45: a glow-haze still made by hand (blurred screen blend, 55 %), for the author to judge.

### Draft 3 → 4 (the author, 2026-12-08: audio approved, no notes)
- Arrows on the log chart now land on their own distance ring, in the direction the thing lies from the middle ("always
  point using the circles to measure where you're pointing to"): an arrow at a point inside the ball read as pointing at
  Earth or the near stars. The far black holes sit on the 1 billion ly ring, on the frame's right (they're in every
  direction; their true one fell behind the dial).
- The CMB shell was still yellow: its bright dots clipped channel by channel (red stopped at 1, green caught up). The
  explorer now keeps each dot's hue in the seven colours; microwaves back up to bright 2.4.

### Draft 4 → 5 (the author, 2026-12-08)
- "I liked the glow": the explorer has a `glow` (0–1): the chart copied small into a canvas that CSS blurs (36 px) and
  screen-blends over it at 55 %; the labels stay sharp. On from "radio in red" to the end.
- Grey half: no gradient; a white line pulled in from the right edge to the exact middle (2.2 s), greyscale behind it.

### Draft 5 → 6 (the author, 2026-12-08)
- The curtain opens in colour, then the picture behind it turns grey over 3.5 s (explorer `grey`).
- Arrows: "warm dust, cool stars" at the yellow tip of the almond (4.3 = 20,000 ly) as "reaching much further" is said;
  "the cosmic background" on the outer shell from "the cosmic background" to "radio"; "the radio bubble" (4.6) from
  "coming mostly from".
- Radio: the orange let go over 5 s (leak7 0.55 → 0.22), only red left.

### Draft 6 → 7 (the author, 2026-12-08: "the edge and the thickness")
- In gamma rays (from "the highest frequency" to "a haze"): "the galaxy's thickness / about 1,000 light-years" on the
  500 ly ring toward the galactic north pole (where the round gamma ball ends: the gas sheet's half thickness), and "the
  edge: N ly" at the almond's right tip, N its edge point's own distance from us (MW: 50,000 ly radius round a centre
  26,700 ly away), to the nearest 5,000 (35,000 in the draft).

### Draft 9 → 10 (2026-12-08)
- Into the log chart with no flight out (draft 9): Earth held at its sky-view size, the chart's layers stretched out from
  Earth's surface ×20 and eased in (`stretch`). Draft 10 adds the veil back, stretched the same way, so its red, white and
  green dots stream in past the camera ahead of each layer ("it's missing the noise layer of stuff passing through the camera").
- Pauses inside phrases checked (silences under −40 dB, ≥ 0.3 s, not after a full stop): the three over 0.4 s cut down
  as POST_CUTS on the edit (0.79 s out, 173.8 s): "from here, … because", "also heat, … and because", "land and water …
  give off heat". words.json shifted by the cuts (no new transcription), mix re-run.

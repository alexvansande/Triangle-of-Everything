# Recordings of 2026-12-10

## rec93: "Up to the Higgs boson" (Up the thermometer, the take on script four)

Google Drive "Recordings", `Up to the Higgs boson.m4a`, 23:08, recorded in the car. The author reading script four
(`video/scripts/thermometer-take4-2026-12-10.md`) from the storyboard pages, rewording as they go, with restarts and
spoken notes on the pictures between the lines. Word timings: `rec93.words.json` (Whisper medium.en; seven passages
re-timed by hand from short slices where a restart was hidden inside a long word).

Cut: `video/short-10-thermometer/edl.py`, 51 clips, **3:46** (over a Short's 3:00), `enhance.py --plain`, the silence
pass on (29 s of pauses out), no speed-up. Music: "Soaring". The CTC check on the cut finds no restart left. The cut
before it (rec92) is `edl-rec92.py`.

### The author's edit of the transcript (same day)
Marked in https://claude.ai/artifact/Ed3QjjnoqvBWMFNA22NmDu; the cut is now 46 clips, **3:20**. Out: "Even you, we are
luminous beings after all", "A wave in the sea carries a surfer", "A wave of light carries information", "Light is a
wave in a field", "a force that shapes most of the things", "It's how it determines the flows", the proton's first
line, "almost like a solid", "and it melts too". The proton and the Higgs lines stay as said: the author will record
the suggested wordings later ("will record it like this in the future"). The person made of circles left with its line.

### The author's notes on the second draft (same day), and what was done
- "that field is a fff... what holds crystals": the join ran into the next word. Now "It's what holds crystals in ice
  together" said whole, without "That field is".
- A throat sound after "molasses": the clip's end set by hand (571.27). "Another sound cut at 2:22": "hotter" ended on
  the "a" of "and it melts too"; end set by hand (1075.95).
- Captions said "the whole periodic table is a guess": `word-fixes.json` (gas, photon, in ice, chart, electroweak,
  instants, hit, gluons …).
- The wavelength ruler only from "this is also a frequency chart" (the author wrote "wavelength chart"; the voice says
  frequency, the ruler reads wavelength), sliding in from the right; it leaves at "this is also a mass chart".
- "This is also an energy chart": an energy column slides in left of the temperatures, one name a decade; at "mass
  chart" its eV turns to eV/c².
- Fire: the matter's own circles shake until they glow, fly up, cool to grey smoke.
- From 1:03: the circles gather into atoms with letters (the periodic table video's colours), water like Mickey ears,
  hexagons of carbon, held by blue lines; the lines break into dots; closer, the classic atom, electrons on yellow
  strings; at plasma the strings break and the electrons go loose.
- The camera zooms out instead of running up the line (6,000 K and 30,000 K in one frame; 6 billion K by zooming out).
- After the pair: a ring round the electron, which is carried to its mark on the line as the frame closes on
  electron-to-proton. The proton at its own place off the line, two lines at right angles to its mass and its size on
  the line; helium, carbon and iron the same way.
- "At 2:25 the weak field fades and appears again": a change of options inside one scene no longer fades it in again.

## rec94, "From zero to higgs.aifc" (iCloud recordings, 16:18, 11:12): the script recorded again

The author reading the script given back that afternoon, rewording as they went. Words: `rec94.words.json`
(restart passages re-timed in slices). The cut: `video/short-10-thermometer/edl.py`, 54 clips, about 3:50.

### What changed from the script
- The opening: "Most of the life as we know it exists only in this temperature range", then "And, for water creatures,
  things like waves, currents, buoyancies, those are forces that only exist here" (the author, in the take: "so does
  most of life as we know it" "doesn't make sense because it seems like we are talking about water").
- New: "But water is not the only thing that makes waves or carries forces. The universe is made of many kinds of
  fields and each of these carry forces that act differently depending on the temperature. For example, everything
  made of matter gives off light."
- "That wave is happening on the electromagnetic field, and it's called a photon."
- "That field is what holds crystals together. It's what makes the bonds that keep molecules together."
- "And light, like a wave in a perfect fluid, never slows down and just runs forever." (no "friction")
- "So this is also a wavelength chart" (was frequency; it matches the ruler now).
- The proton, in the author's own words (they tried the suggested lines and said "I don't like that phrasing"): "For
  everything we've seen so far [in] this chart, mass and wavelength sat on the same line, but for the proton and for
  things made of protons that's not the case anymore. The proton has a size of its own, so it sits off the line. So
  does every atomic nucleus."
- The Higgs as suggested ("It fills all of space and it froze … how hard it is to get the thing moving"), then "And
  if you liquefy that field, that cost is gone, and then weight doesn't exist anymore."
- The ending: "But that field has been frozen in place since the first moments after the Big Bang. Except once in
  Switzerland, for a fraction of a second. We created a jet of energy strong enough to leave a small temporary dent.
  That little crater was the Higgs boson, from the Large Hadron Collider."

### Restarts cut out (the author on the first cut: "Lots of false starts and words cut in the middle")
The first cut went out without the CTC check. It found seven restarts Whisper had written once: "those are fi… those
are forces", "and each of these carry forces tha… and each…", "that field wha… that field is what", "and in… and in
here", "but… but for the proton", "and then uh… and then weight", "we created… we created a jet". Each clip now starts
at the finished try (`s` in the EDL), five tight clip starts got more room; the check on the result lists only numbers
and mumbles. 3:40.

### The author's spoken note (446 s)
"This is the part where you need to show the proton together, and then it flows into quarks and gluons, and we have
the arrows. I've been asking you about the arrows … you've drawn these arrows before. Those are arrows with
semicircles. I want them to connect to the things." Taken to be the periodic table video's curved arrows between
circles (`narration-elements.js`); built as `meltArrows` in `src/narr-fields.js`: the proton at its place, a curved
arrow to the up quark, the down quark (their marks on the line) and the gluons.

### Fact check
Right:
- Everything in the cut up to the pair; "a perfect fluid" for a field without loss is a fair picture.
- The Higgs passage as re-recorded: the field froze, it sets how hard a thing is to get moving. "Weight doesn't exist
  anymore" is loose for mass, fine in speech.
- The proton has a size of its own and sits off the line; so does every nucleus.

Imprecise (no change needed):
- "Mass and wavelength sat on the same line … not the case anymore": the proton's mass still gives its wavelength; what
  differs is that its size is bigger than that wavelength. The next sentence says it right.
- "At ten thousand(s), atoms lose their electrons": hydrogen is half ionised near 10,000 K, heavier atoms hold their
  inner electrons far higher. The mark stays at 30,000 K.
- "Except once in Switzerland": the LHC has made millions of Higgs bosons since 2012, each for about 10⁻²² s, and its
  ring lies under both Switzerland and France. "Once" reads as "only there".
- "A jet of energy": two protons colliding head on.
- "The whole periodic table is pure gas" past 6,000 degrees: tungsten boils at 5,930 °C, a few carbides hold on a
  little longer; close enough.

Wrong: nothing in this cut.

### The author's notes on the third draft (same day), done
- Waves on any field travel sideways like a sine wave; only the collision and the disturbance spread from a point
  (`thick`'s `push: true`).
- Fire: the hot and rising circles all in the middle, one stream (flame while it glows, smoke when dark).
- The zoom to the electrons starts at 1:06; each electron on a yellow ring of its orbit, not a straight string.
- The colliding photons' waves taller and narrower.
- The other nuclei stay 2 s longer and fade over 2 more.
- "electromagnetic force + weak force" bigger, then "= electroweak".

### Takes chosen
The last clean try of each line, except:
- the proton passage is the last full try (926.6 to 962.2), set where the author said it goes: after "all the
  fundamental particles who have mass", before the strong force;
- "the strong force … thick like molasses" is the first try (561.5): the second drops the word "proton";
- "It's energy you need to spend to change something's movement" (1195.9) is moved after "this is what we call mass";
- "we hit it hard enough to leave a dent" is the first try (1283.5): the later ones say the field was made liquid;
- "We have never melted it" is out (the author: "we can cut that line");
- the ending stops at "the highest energy we have ever reached in a lab" (see the fact check).

### The author's notes on the pictures (spoken in the take)
1. **One set of circles** (101 s): not circles at the bottom and other circles in the middle. The ocean's own circles
   come together into the square, by attraction points, simulated and not keyframed; the same for the person.
2. **The field** (252 s): first the crystal, the real one: a hexagon with the middle missing, which is why ice takes
   more room. Then it flows and becomes water. Then zoom in to one molecule and two, and draw the links between them.
   "I like the wave animation."
3. **Fire** (335 s): the bottom third nearly solid, moving slowly; a few in the middle shaking more; in the very
   centre a bunch flowing upwards; they glow as they shake more, and fade to grey as they float up. See how the fire
   of the other video (Dance of the Forces) does it.
4. **The pair** (498 s): liked. No circle round the electron or the anti-electron: just the dots and the empty space.
5. **Labels** (657 s): everything on the scale named (mesons, gluons and the rest), spoken or not.
6. **The proton** (714 to 971 s): after "all the fundamental particles who have mass", zoom out: the proton is out
   of line. Two lines from it at right angles, 45° up and 45° down, to its mass and to its wavelength. Then a little
   wider: helium and other nuclei, each with its two lines. No turn of the chart.
7. **Protons melt** (632, 1023 s): zoom out a little; arrows from the proton to the quarks and the gluons.

### Fact check
- **Wrong, in the cut:**
  - **The proton** ("the first object in this line whose mass and wavelength are not actually the same thing. For
    most particles, mass and wavelength will be proportional … Its mass and wavelength are orthogonal"). A proton's
    wavelength is set by its mass exactly as an electron's is (and the two go opposite ways: more mass, shorter
    wave). What sets the proton apart is its **size**: it is four times bigger than its own wavelength. To re-record:
    "The proton is the first thing on this chart that is bigger than its own wavelength. For the particles before
    it, the wavelength is all the size they have. The proton has a size of its own, so it sits off the line. So does
    every atomic nucleus." The two lines in the picture then go to its wavelength and to its size.
  - **"Frozen irregularly … That irregular field decides how much energy it costs to move things around."** The
    frozen Higgs field is the same everywhere: perfectly even, not jagged. And moving costs nothing; getting a thing
    moving does. The next line in the cut says it right ("It's energy you need to spend to change something's
    movement"). To re-record: "It fills all of space, and it froze in the first instants of the universe. That frozen
    field decides how hard it is to get a thing moving, and this is what we call mass." (The moonscape picture says
    "jagged" too; "stiff" is the true part.)
- **Wrong, left out of the cut:**
  - "we hit it hard enough to liquify it": a Higgs boson is a ripple in the frozen field, nothing melts;
  - "It might be the highest energy state anywhere in the universe … the most energetic thing that has ever
    happened in the universe for the last 13 billion years": cosmic rays strike the air every day with far more
    energy than the collider's. What may be true is another record: the quark soup of the same collider is the
    hottest matter known since the first instants. That is not the Higgs.
  - "That irregularity sort of works like friction, costing energy to move things" (friction turns motion into heat;
    nothing here does).
- **Imprecise, kept:**
  - "At a thousand degrees, the waves are now in a frequency our eyes evolved to see": the peak is still in the
    infrared; the short end of the glow reaches red.
  - "It's like a liquid with no friction": fine as a picture of a field with a massless carrier.
  - "even the strong force becomes a liquid": the picture of the script; the strong force is short-ranged because
    gluons hold on to each other, not because its carrier is heavy.
  - "Past 6,000 degrees, there are no molecules anymore": a few simple ones last a little longer.
  - "buoyancy only exists here": gases float things too.
- **Right:** water's window; everything made of matter gives off light; a wave of light is called a photon; the
  electromagnetic field holds ice, shapes the flow and bonds two molecules; hotter, faster waves; atoms lose their
  electrons at tens of thousands of degrees; two waves of light make an electron and an anti-electron at six billion;
  the strong force not felt outside the proton; protons melt at two trillion; the weak force flows like light a
  thousand times hotter and the two are one, the electroweak force; the Higgs field fills space and has been frozen
  since the first moments; the dent is the Higgs boson.

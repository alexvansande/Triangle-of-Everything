# 2026-12-12: two new recordings (home, iCloud recordings folder)

- **rec99**, `from zero to bang.aifc`, 8:57: "How the forces melt" / "From zero to bang" recorded again, with new
  lines and spoken notes. Cut: `video/short-12-forces-melt-3d/edl.py` (the 3D take only; the flat take keeps rec98), 30 clips, **3:11** of voice (over a Short's
  3:00 before the end card; the rec98 cut was 2:52). `enhance.py --plain`, the silence pass, no speed-up.
- **rec100**, `This is a temp chart.aifc`, 2:40: "This is a temperature chart" read once through from the script as
  cut from rec95. Cut: `video/short-11-temperature-chart/edl.py`, 22 clips, **2:07**.

Transcripts: `rec99.words.json`, `rec100.words.json` (Whisper large-v3, word times). Whisper smoothed over several
restarts in rec99; they were found by transcribing each slow passage on its own and by the silences, and are cut
with `s` / `cut` in the EDL: "yet a fish probably doesn't know / yet a fish…", "gamma waves, to gamma rays", "its
waves… (7 s) running forever", "proton is holding… what's holding the proton itself", "what decides what a quark…"
(twice), "and the field that decides how…" (three times), "finally join us, the strong force finally joins",
"will instantly become a… will instantly become a black hole", "nothing can be on… nothing can go beyond that",
"and we don't have even beyond here, we don't even have theories", "into a, into one singularity", "made of
light, space, made of light, of space and time".

## Spoken notes in rec99

- 0:25–0:49, an instruction: the fish's forces are no longer named ("like buoyancy, hydrodynamics or waves and
  currents" is gone from the voice). "I just want you to create some 3D arrows. Like a 3D arrow moving up is
  buoyancy. One against the fish, that's hydrodynamics. One to the side of the fish, that's a current. And we should
  just show that instead of saying that."
- 2:29, "I think we can take out that last phrase", said after the first "And their waves, like a perfect fluid,
  never slow down, and just run forever." The author then recorded it three more times ("the waves run forever like
  a fluid with no friction", "their waves run forever", "its waves running forever like a perfect fluid at the speed
  of light"). The cut keeps the last one. **To confirm with the author**: keep it, or take the line out.

## What changed in the script (rec99 against the rec98 cut)

- Fish: "it breathes it" and the list of forces are gone; "Yet" before "a fish probably doesn't even know it exists"
  is cut with the false start it ran into.
- "Below zero it crystallizes" (was "Freeze it and it crystallizes"). "So are those forces and so is that fish."
- "Likewise, our universe is made of many fields that carry forces and act differently depending on the temperature."
- Electromagnetic field: "The one mostly responsible for what state water is, if it's liquid or solid, how atoms bond
  to each other, even how molecules bond, that's the electromagnetic field. It's also the field that makes light, from
  the infrared to radio to gamma rays. Its waves running forever like a perfect fluid at the speed of light."
- Proton: "If electromagnetism is holding atoms together, what's holding the proton itself is the strong force."
- Weak force: "What decides what a quark even is, is the weak force. Thicker still, its waves barely moving at all,
  but a thousand times hotter and it flows exactly like light. So exactly in fact that the electromagnetic and the
  weak force can now be considered one, the electroweak force."
- Higgs: "And the field that decides how hard it is to move anything is the Higgs field. That's what mass is, but it
  is the toughest field of all. Liquefy it and nothing would weigh anything anymore. It has however been frozen
  solid since…"
- "…the strong force finally joins the other two in one grand unified force, and increase the temperature and we'll
  finally hit the ceiling, made of gravity."
- Ending: "It is possible that beyond here, gravity joins the other three forces into one singularity, made of
  light, of space and time, all in one. It has no up, nor down, nor before, nor after. The largest amount of energy
  in the smallest possible space, lasting for the smallest possible unit of time. From here on it can only do one
  thing, one very big bang."

## Fact check: rec99 (From zero to bang)

Right:
- Water liquid in a brief range, ice below zero, gone above a hundred (at one atmosphere).
- The electromagnetic field sets the states of matter and how atoms and molecules bond, and it is the field of
  light from infrared to radio to gamma rays; its waves travel at the speed of light and do not slow down.
- Electromagnetism holds atoms together, the strong force holds the proton.
- 2 trillion K: the quark-gluon plasma (about 150–160 MeV, 1.8–2 × 10¹² K), a soup of quarks and gluons.
- A thousand times hotter (about 10¹⁵ K) the electromagnetic and the weak force are one electroweak force.
- The Higgs field frozen since the first instants (the electroweak transition, about 10⁻¹¹ s); the collider leaves a
  dent for a fraction of a second: the Higgs boson.
- The collider as the highest energy reached in a lab; beyond it no experiments, only theories.
- Grand unification as a prediction of theory, about a trillion times hotter than the collider (10²⁸–10²⁹ K).
- The Planck scale: a particle with more mass-energy in its own wavelength is a black hole; where quantum mechanics
  and relativity meet; no tested theory beyond it. The last passage is flagged as possibility ("It is possible").

Imprecise (fine as said, nothing to re-record):
- "What decides what a quark even is, is the weak force": the weak force is the one that turns one kind of quark
  into another (a down into an up), so it decides which quark it is; it does not make quarks quarks. Tighter, if it
  is ever re-recorded: "What can turn one quark into another is the weak force."
- "the field that decides how hard it is to move anything … that's what mass is": true for the fundamental
  particles; most of a proton's mass comes from the strong force's energy, not from the Higgs field. Same as rec98.
- "Liquefy it and nothing would weigh anything anymore": the fundamental particles would have no mass; composite
  things would keep the mass that is binding energy. Same as rec98.
- "its waves barely moving at all" for the weak force: a picture for its short range (heavy W and Z); fine.
- "The largest amount of energy in the smallest possible space": it is the largest energy one particle can have (or
  the highest density), not the largest amount of energy there is. Tighter: "The highest energy in the smallest
  possible space".
- "one singularity, made of light, of space and time": poetry, flagged by "It is possible"; the chart's own label at
  the apex is "Singularity", so the word matches the picture.

Wrong: nothing.

Language: "relativity meets" (meet); "nothing would weight" sounds like "weigh" in the take.

## Fact check: rec100 (This is a temperature chart)

The script is the one cut from rec95, read again; the fact check in `video/sources/2026-12-11/NOTES.md` stands.
Differences in the wording, all fine: "Most of the life as we know it", "your eyes evolved to see" (rec95: as cut,
the same), "the faster its waves", "The proton, however, is an exception. The mass is up here and its size is down
here" (rec95 had "its size are down here"), "It's a triangle chart and it contains everything" (was "This is a
triangle chart"), "since now we have mass and size".

Right, as before: water's range; heat as infrared light; hotter means a shorter, faster wave; a thousand degrees
reaching visible light; molecules gone past 6,000 degrees, atoms ionised at tens of thousands; pair creation at
6 billion degrees (the electron's 511 keV); a particle's size as its wavelength; the proton off the line.

Imprecise, as before: "the waves are in the frequency your eyes evolved to see" at a thousand degrees: the peak is
still in the infrared, only the tail reaches red; "Past 6,000 degrees and there are no molecules anymore" (a few
survive in cooler stars' air, almost none above that).

Wrong: nothing.

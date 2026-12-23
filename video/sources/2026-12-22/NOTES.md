# 2026-12-22: The Big Bang as a cooldown, take 3 (rec107)

- **rec107**, `big bang take 3.m4a`, 4:49 (uploaded in the chat, copied to the iCloud recordings folder): the 418-word
  script read once through, each line repeated until it came out clean. Transcript: `rec107.words.json` (Whisper
  large-v3, its words moved onto the finished tries by `scripts/narration-verbatim.py --write`).
- The cut: `video/long-04-big-bang/edl.py`, 50 clips, **2:54**, plain treatment, the silence pass, no speed-up. Take 2's
  cut is `edl-rec106.py`.
- The false starts: the CTC check listed 15 places Whisper had left words out. All are out of the cut; the finished
  cut, transcribed again both ways, has no restart left (what differs is spelling: "prodons", "teries").

## Which try was kept

The last finished one, but for two lines where the first is the clean one: "a history of density going down" (the second
stumbles) and "They keep their density whenever the force holding them together is stronger than the heat around them"
(the second, "the energy of the force … the temperature", breaks off in the middle).

## Fact check

**Wrong**
- "Each one stays on the density line **where it formed** the first time". (The script given to read had this idea too, "the
  line where it condensed", and the check of take 2 missed it.) A thing condenses when the *heat* falls below what binds
  it, and by then the universe is usually far thinner than the thing. Only the proton comes close:
  universe at 10 µs ≈ 10^15.7 g/cm³, proton ≈ 10^15; at 3 minutes ≈ 10 g/cm³, nuclei ≈ 10^14; at 380,000 years
  ≈ 10^-20.5, atoms ≈ 1. (Radiation era: ρ ≈ 4.5 × 10^5 / t² g/cm³, t in seconds.) What is true: each keeps its own density while
  the universe thins out. Suggested: "Each one keeps its own density, and stays on its own line."

**Imprecise**
- "anything over this line collapses into a black hole, and space-time becomes a singularity": the singularity is at the
  black hole's centre, not all over the line. The line as scripted had "at its centre".
- "the first thing to come out is not light: it's space and time": philosophy, not a result; "for some reason we don't
  quite understand" is said just before.
- "nothing is really made of anything": meant as "nothing is made of parts yet", and it is heard that way next to the quark.
- "the chemistry will become life", in the future tense while the rest is past or present: style, not fact.

**Right**: the density going down as the universe expands and cools; size losing its meaning past the quantum line; the
theories failing at the corner; fields and ripples; force against heat; quarks, nuclei, atoms, light set free, molecules,
gravity; stars forging new elements; planets after the stars.

## Clipped consonants (found by the author, 2026-12-22: "'space' seems like 'pace'")

The cut, not the recording: the start of "Space is being created" snapped to the closure of the "p" and left out 170 ms of
"s"; the end of "condense into planets" lost its last "s" the same way. Both set by hand in the EDL (`s`, `e`). To check a
cut: any 40 ms or more over 4 kHz within 0.35 s outside a clip's start or end that no other clip holds.

## Re-cut, 2026-12-23

- "I want you to drop that notion and instead think about infinity" comes from take 2 (rec106, 28.22-32.56 s), as the author asked: take 3 says "drop that picture" right after "picture the Big Bang". A light EQ brings it near take 3.
- "And then again," was cut in the middle of "again" (the clip ended at 196.76 s, the second syllable starts at 196.78): the end is now set by hand at 197.19.

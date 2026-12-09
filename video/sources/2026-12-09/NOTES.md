# Recordings of 2026-12-09

## rec90 + rec91: "Planck energy take 2", parts 1 and 2 (Up the thermometer, the first recorded take)

ALAC 48 kHz stereo, 7:26 and 6:15, sent in the chat (not in iCloud or Google Drive yet). The author reading draft 2 of
the script doc (https://claude.ai/artifact/6atjbCcyBXGGUvvPDjbVkA) back in their own words, stopping between lines to
ask the editor questions (answered in the doc, in bold, and below). No opening line was recorded: the take starts at
the water window ("I'm not going to be explaining the chart"). "Take one" was the dictated draft of the same morning
(no audio). Word timings: `rec90.words.json`, `rec91.words.json` (Whisper medium.en, verbatim settings; a few words
moved onto the kept try by hand from the CTC pass) and `rec90.ctc.json`, `rec91.ctc.json` (every try).

Cut: `video/short-10-thermometer/edl.py`, 28 clips, **4:37** (length not a concern yet, the author: "doesn't matter
the length right now"), `enhance.py --plain`, pauses kept (0.4 s after a word, 0.55 after a comma, 0.9 after a
sentence; joins 0.55 / 1.0 s, room tone in the gaps), no speed-up. Music: "Soaring". The CTC pass on the cut finds
no restart left.

### Takes chosen (take seconds)
rec90: the window 30.9 (second try); "some things only exist here" 62.8 + 86.2; infrared 104.5 (second try, with
"luminous beings"); boil 114.7; the glow 172.2 (second try); 6,000 degrees 180.4 (the "the par… the whole periodic
table" restart at 198.2 cut); plasma 228.5 (to "moved on to the ultraviolet"); the Sun's core 280.0 (after the "at a
million" restart); "past a billion degrees" 387.9 (the later try) + "light is so energetic…" 303.3 + the nuclei 316.1
(the first try, without "the weak force"; after the "the force of the…" restart).
rec91: quarks 64.9 (the last try); the lab 219.1 + 226.9 + 240.3 (**moved**, see below); mass 112.3; "every force has
a carrier" 171.4 + the photon 176.3 (from the author's second, looser explanation, set before the scripted one); the
weak force 116.7; "a heavy particle can't travel far" 124.2 (the "can travel force" try cut) to 133.6; above 134.4;
theory 283.9 + 291.5 + 305.5; the Planck temperature 319.6 + 329.2; the ending 353.2 (the "limit of how hot thing…"
restart cut).

### Moved against the take's order
"We have seen this in a lab inside a Large Hadron Collider. That's how we know this is true … it's quite plausible
that both the hottest and the coldest temperature anywhere in the universe happened recently on Earth" was said after
the electroweak step. There it is wrong (see the fact check). It is true of the quark–gluon plasma, so in the cut it
follows "…a soup of quarks and gluons". The author should hear it there and say whether it stays.

### Fact check
- **Right:**
  - water liquid between 0 and 100 °C at our air pressure; most life as we know it lives there;
  - waves, currents and hydrodynamics as things that only exist in the liquid (hydrodynamics is the liquid's word;
    in a gas it is aerodynamics, as the author says in the take);
  - everything in this range gives off infrared light;
  - boiling as how we sterilise; the glow climbing from infrared into visible light as things get hotter;
  - "at about 6,000 degrees we are past the boiling point of every material there is": tungsten, the last, boils at
    about 6,200 K (rhenium at about 5,900 K); the Sun's surface is 5,800 K;
  - heat beating the electromagnetic bonds between atoms; loose atoms, hardly a molecule left;
  - at 10,000 degrees atoms lose their electrons; plasma is what stars are made of, and most ordinary matter;
  - at 10,000 degrees the glow's peak is in the ultraviolet (about 290 nm);
  - the Sun's core shines in X-rays;
  - past a billion degrees only in the core of a giant star in its last seconds (silicon burning, about 3 billion K,
    lasts a day; the collapse reaches 10 billion and more); the glow is gamma rays;
  - light energetic enough to turn into matter: electrons and their antiparticles (fully under way by 6 billion K,
    the electron's place on the line);
  - the shaking beating the force that holds nuclei together, which break into protons and neutrons (in the first
    try, kept);
  - protons and neutrons melting into quarks and gluons at 2 trillion degrees;
  - (as moved) that soup seen in a lab, at the LHC (and first at RHIC, in 2000–2005), at about 5 trillion degrees;
    nothing known in today's universe is that hot, and nothing known is colder than the 38 pK reached in Bremen;
  - the weak force turns a proton into a neutron and is carried by the W and the Z, which are heavy; a heavy carrier
    can't travel far; above this temperature they weigh nothing, like light; every force has a carrier; the photon
    weighs nothing; four forces become three;
  - from here on, theory only; the X and the Y as the much heavier carriers of the next step, as a guess; one force
    plus gravity;
  - the Planck temperature at 10³²; the line of particles meets the black hole line there (at a right angle on the
    chart: with the chart turned 45° it is a flat ceiling); energy and wavelength tied together on that line;
    relativity's limit on energy in a size; a particle with more energy would be a black hole;
  - the ending, with its "maybe" and "if anything was ever this hot".
- **Wrong (left out of the cut):**
  - "the force that holds nuclei together, **the weak force**" (rec90 362–367): it is the strong force (its leftover
    between protons and neutrons, the nuclear force). The weak force holds nothing together. To record: "The shaking
    is now stronger than the strong force, the one that holds nuclei together. They break into protons and neutrons."
  - "This is the last wavelength light can be, because any more energetic than it, and light turns into matter" (rec90
    406–416): gamma rays have no top; light of any energy exists, and pairs turn back into light. The cut uses the
    earlier "Light is so energetic that it turns into matter".
  - "We are now shining in the ultraviolet" right after 6,000 degrees (rec90 214): at 6,000 K the peak is visible
    light (that is the Sun). The cut uses the later "its glow has moved on to the ultraviolet", after 10,000 degrees.
  - "the weak force, the weakest force of all" (rec91 180, dropped by the author): gravity is the weakest.
  - "they melt because of magic reasons, and when they melt they become identical to a photon, and therefore their
    force acts identical to the electromagnetic force" (rec91 194–209): the W and Z lose their mass like the photon,
    but they are not the photon (they carry the weak charge), and the two forces keep two strengths. The cut uses
    the scripted version. What "melts" is the Higgs field: see the answers below.
  - **As placed in the take:** "We have seen this in a lab inside a Large Hadron Collider … the hottest … temperature
    anywhere in the universe happened recently on Earth", after the electroweak step. The LHC reaches that energy in
    one collision of two protons, which has no temperature; nothing was ever heated to 10¹⁵ K. Moved (above).
- **Imprecise (kept):**
  - "a few million degrees, this is the temperature of the core of the Sun": 15 million.
  - "the weak force **barely reaches across a proton**" (the script doc's own wording, so the editor's slip): its
    reach is about a thousandth of a proton's width. To record: "so the weak force reaches less than a thousandth of
    a proton."
  - "this is not happening anywhere in the universe, as far as we know it": said of the quark soup it is fair; the
    hearts of neutron-star collisions may come within reach of it.
  - "the two **were** one force": "are one force" (the captions say "are").
  - "From here up, this is all beyond our experiments": single collisions at the LHC reach about a hundred times
    past the electroweak step; what is beyond experiment is anything from about 10¹⁷ K up, and any hot matter above
    5 trillion degrees.
  - "All we have **are** theory"; "the best guess" for the strong force joining is fair (it is a guess: the simplest
    versions predicted a proton decay that hasn't been seen).

### The author's questions in the take, answered
- **"Which force is that? Is that the weak force now?"** (nuclei, rec90 342) The strong force. The ladder is:
  molecules and atoms are held by electromagnetism (a few thousand to ten thousand degrees); nuclei by the leftover
  of the strong force (billions); the quarks inside a proton by the strong force itself (trillions). The weak force
  never holds anything: it turns one particle into another.
- **"Which force is being melted here?"** (the quark soup, rec91 72) The strong force again: it stops being able to
  lock quarks in threes. Nothing merges at this step.
- **"How does a photon become an electron?"** (rec90 440) One photon alone can't. Two gamma rays that collide with
  enough energy between them (twice the electron's mass, about a million electron-volts) turn into an electron and
  its antiparticle: the energy becomes their mass, E = mc² read backwards, and a pair keeps the charge at zero. They
  meet again and turn back into light, all the time. At 6 billion degrees an ordinary photon has that energy.
- **"Is the Higgs boson where the hottest thing is? I thought the Higgs was higher than the quark–gluon plasma."**
  (rec91 30–55) The Higgs is higher: about 10¹⁵ degrees on the line, beside the W and the Z. But the LHC made it in
  single collisions, not by heating anything. The hottest *matter* ever made is the quark soup, 5 trillion degrees.
- **"Why do the W and Z weigh nothing? Why is it happening right now?"** (rec91 159) Their weight comes from the
  Higgs field, which fills space like water that has frozen: the W and Z drag through it. Above about 10¹⁵ degrees
  that field melts (it goes to zero), there is nothing to drag through, and they weigh nothing. So mass, like
  buoyancy, is a property of a temperature. This is also where the Higgs belongs in the video. To record, in place
  of "because of magic reasons": "Their weight comes from the Higgs field, which fills all of space. Heat it past
  this point, and the field melts. With nothing to drag through, the W and the Z weigh nothing, like light."
- **"We never heated anything this hot? But we made this energy, right?"** (rec91 258) Right. To record: "We have
  never heated anything this hot. But we have reached this energy, in single collisions, and that's how we found
  the W, the Z and the Higgs."
- **"I'm not going to say 'remember the dance of the forces' … I want to show similar things"** (rec90 327). Taken
  out of the script. The picture can echo that video without a word: its simulations (atoms crushed, nuclei pressed
  into neutrons) shown again in a small window as each force lets go. Not built yet.
- **"On the left the temperature scale, on the right the wavelength"** (rec90 140). Built: the right ruler shows
  what a thing that hot glows in (the peak of its glow), so it reads infrared at our temperature, visible at the
  Sun's, gamma rays at billions.
- **"Hydrodynamics only exists here, otherwise it's aerodynamics."** Right.
- **"You can place that phrase anywhere"** ("shining in the ultraviolet"). Placed after the plasma line, where it is true.

### To record next (in the doc)
An opening line (optional; none was recorded); the nuclei line with "the strong force"; the Higgs line; "less than a
thousandth of a proton"; "we have reached this energy in single collisions".

## The author's notes on draft 1 (2026-12-09), checked

- "Two photons are colliding and they are becoming electrons": right (a pair, electron and positron; one photon alone can't).
- "Water carries hydrodynamics the same way that the photon carries electromagnetism": the two sides are swapped. The
  wave is to water what the photon is to the electromagnetic field: a ripple in it. Suggested wording is in the script
  doc (draft 4), tied to the opening: waves exist only while water is liquid, mass only while the Higgs field is frozen.
- "They are the same at the Compton line … same mass as an electron goes on this line, same size on the other, and the
  line of atoms on this other line": right as a picture. The atom is wider than the electron's wave (Bohr radius =
  reduced Compton wavelength × 137) and its nucleus about 1,836 times heavier. Check which wavelength the chart uses for
  the electron before a number is recorded.
- Particle lines: "made of" and "turns into" are two different things; every "turns into" goes through the weak force.

## The author's spoken plan for video 1, "little balls" (2026-12-09, afternoon): fact check

The plan: the thermometer upright, a box of little balls simulated (ice block, water, steam, then what they come apart
into), photons as little waves leaving them, water as the running metaphor for force carriers, a turn of the chart at
the electron (mass one way, size the other), ending near the Higgs. Built as `bare: { balls: true }` (src/narr-balls.js).

Right: 0 to 100 °C is where water is liquid at our pressure; waves, buoyancy, currents need the liquid; everything at
these temperatures glows in infrared (about 10 µm); hotter means more energy per photon and a shorter wave; things glow
visibly from about 500 to 700 °C; quarks join into protons and neutrons at about 2 trillion K (coming down).

Wrong (with the fix):
- "Below it, it melts": freezes. A slip.
- "at a million degrees … free atoms releasing ultraviolet": loose atoms are at about 6,000 K and glow in visible light;
  ultraviolet is the 10,000 to 100,000 K range; at a million degrees it is plasma glowing in X-rays.
- "at billions of degrees the atoms lose their nuclei … a sea of protons … ultraviolet": atoms lose their *electrons*,
  from 10,000 K (all of oxygen's by a few million). At billions of degrees it is the nuclei that break, into protons
  and neutrons, and the glow is gamma rays.
- "a million degrees, only found in the core of the Sun, photons stop existing": the Sun's core is 15 million K and
  nothing happens to light there. Light makes electrons at about 6 billion K (a giant star's last seconds). Photons do
  not stop existing: pairs appear and annihilate back into light, both are there. Say "light starts turning into
  matter, and matter back into light".
- "that force is just gone" (bonds at 10,000 °C): electromagnetism is still there, the shaking is just stronger than
  the bond. Suggested: "the bond is still pulling, it just loses".
- "why are the quarks at 26 million?": the chart has the up quark at 26 *billion* K, the temperature its small mass
  amounts to (2.2 MeV). But quarks do not come out there: they are locked inside protons until 2 trillion K, which is
  the strong force's own energy, not the quark's mass. The story worth telling: the three quarks are 1% of a proton's
  mass, the other 99% is the energy of the gluons holding them.

Imprecise:
- "the faster the wave": light always goes at the same speed; the wave gets shorter and beats faster (higher frequency).
- "fire is a solid that becomes gas and emits light during the transformation": the light is from the heat (glowing
  soot and hot gas), not from the change of state.
- "a boat will not work on a gas": buoyancy does work in a gas (balloons); what needs the liquid is a surface, so waves
  and boats.
- "this is the point in which wavelength, mass and energy diverge": they do not diverge, this is where energy first
  *becomes* mass. Above 6 billion K the heat is worth more than an electron's mass, so electrons can be made.
- water and bosons: the photon is to the electromagnetic field what a wave is to water (the water is the field, not
  the carrier). "A wave carries a push across the sea; a photon carries a push across the field."

## rec92, "From 0 to higgs.aifc" (iCloud, 2026-12-09 14:35): the little-balls script, video 1

7:44 raw, the author reading draft 5 of the script doc with restarts. Cut: video/short-10-thermometer/edl.py, 38 clips,
3:14 (over a Short's 3:00). The first take's cut is edl-first-take.py (its later beats are for video 2).

### Fact check

Wrong, left out of the cut:
- "that's the maximum energy light can reach" (gamma rays): they have no top. Light of any energy exists; from here it
  also makes matter.
- "Get to a billion degrees and light ceases existing": light does not stop existing, pairs and light are both there.
- "gluons have mass, I don't think": right to doubt, gluons have no mass (like photons). An aside, not in the cut.

Imprecise, kept:
- "A wave carries a boat across the sea, a photon carries information across space": a wave does not carry the boat
  along, it lifts it and passes on; what a wave carries is a push (energy). Suggested: "A wave carries a push across the
  sea; a photon carries a push across space."
- "Get to a billion degrees … if two photons collide carrying that energy": pairs start to show past a billion, the
  electron's own temperature is 6 billion. The thermometer's mark says 6 billion.
- "The core of the Sun reaches a few million degrees": 15 million.
- "Up to this point size, energy, mass, it was all the same thing, because a photon carries no mass": the sense is
  right (one number was enough for light), the "because" is loose.
- "everything on this one is as small as its weight" (Whisper's hearing; the script had "its wave"): to listen for.
- Grammar the cut keeps: "its molecule shakes", "and the shaking stronger", "a gluon is to the strong force what the
  photon is to electromagnetic", "where does the small mass of a quark comes from".

Right: the water window; everything glows in infrared here; a photon is a wave on the electromagnetic field (the
author asked "are they part of the electromagnetic spectrum?": the spectrum is the list of all their wavelengths, the
field is what waves); hotter, shorter wave; loose atoms at about 6,000 degrees; plasma from 10,000, glowing in
ultraviolet; X-rays at millions; two photons make an electron and its antiparticle, and back; nuclei break; protons
and neutrons melt at 2 trillion; three quarks are about 1% of a proton's weight, the rest is the gluons' energy.

The author, same hour: "I think we can reuse a lot of the animations in Dance of the Forces, but with a temperature and
wavelength scale … I don't like the little waves wiggling out on the animation": the wave packets are gone (the steady
wave over the box stays); the Dance of the Forces animations are the next step for the box.

### Draft 8 (2026-12-09 evening)

The author on draft 7: repeated words to cut; "everything is moving too fast" (ice a crystal that moves slowly, water that
flows as a fluid, compression waves when the voice says waves, maybe the same for light); "more labels for things. Just
the labels and dots … No icons"; the mass/size part "all too fast. First talk about it and show the two orthogonal
lines. Then after a few seconds we rotate everything 45°".

- CTC check (scripts/narration-verbatim.py) on the cut: two lines said twice that Whisper had hidden, both cut in the
  EDL: "so does most of the life of you know / so does most of the life as you know it" and "so where does the all o /
  where does the small mass". The rest of its list is stumbles inside a word or numbers written as digits. It also
  hears "as small as its **wave**" where Whisper wrote "weight": the line was read right; caption fixed. Cut: 190.4 s.
- Circles (src/narr-balls.js): clock at 1.2 Lennard-Jones times a second (was 4), molecules drawn at their place averaged
  over a moment, ice's molecules only rock, the liquid stirred by a slow current, a sound wave on "waves" (cues'
  `balls: { wave, current, light }`), the glow as rings from "makes little waves" on. One thing of each kind is named.
- Thermometer: `tempNotes` on a bare ruler are a dot and a name (23 of them, dry ice to the Higgs field); lit marks' names back.
- Reveal: lines on "here we have mass / size", each swells on its sentence (`reveal: "massLit" | "sizeLit"`), the turn
  on "all the matter we know" (9 s after the first line), upright for 3 s, back during "the same heat…".
  The SILENCE pass caps any pause at 0.9 s, so a longer hold there can't come from a gap in the EDL.
- Open: 10 s over a Short; the lines to re-record ("carries a boat", "a billion degrees") as before; "as small as its
  weight" is off that list.

# Recordings of 2026-12-02

## rec80: "The coldest temperatures.m4a" (the fire video, told in the author's words)

Google Drive "Recordings", ALAC 48 kHz stereo (used as mono), 22:57, **the car**. The author told the story loosely
after the fire script's draft 2 (down the thermometer), in their own words, with many tries, a mic test, asides, and
a spoken note on the visuals. Word timings: Whisper (`public/narration/rec80-raw/words.json`, verbatim settings) and
the CTC pass (`verbatim.json`, every try; the edits are built on these). The author's plan (2026-12-02): tell the story,
then record reading it back from a script written from the telling; this take gives that script, draft 3 of
`video/scripts/fire-2026-12-01.md`.

### The two cuts (audio only, for the author to choose)
- **Full**, `video/short-08-coldest/edl-full.py`: everything the take says, as one story, the last clean try of each
  line. 47 clips, **4:23**, `enhance.py --plain`, pauses capped at 0.55 s, gaps 0.5/0.9 s, the take's room tone in them.
- **Short**, `edl-short.py`: the same trimmed to **2:56** of voice (about 2:59 with the credits). Pauses 0.45 s, gaps
  0.4/0.7 s. Left out for length: "But then,"; "So this map also turned out to be a map of energy versus
  wavelength"; the lower limit ("which also happens to be the lower limit…", "Nothing can exist under this line");
  "a very special particle that is both particle and wave", "And here we have all its wavelengths"; the radioactive
  decay lines; the gamma-ray sky ("In the universe you won't find a lot of things that are this hot. That's why the
  universe is quite black…"); the white dwarfs; "It's a particle of the soot…" (the shorter fire ending, "Fire is the
  smoke while it's hot enough to glow", used instead); "even more"; "That's also where most of life…"; "Every one of us
  emits light in the infrared radiation"; the superfluid helium; "The bottom corner of our triangle represents a state
  where our universe might be in a hundred trillion years. So cold that nothing can happen anymore."
- The CTC check on both cuts finds no try left twice (only misheard numbers and split words). One join to listen to:
  "Every one of us | emits light" (full cut, 1133.0–1133.6 cut out "lives and"), which Whisper hears as "limits".

### Takes chosen (take seconds)
Opening the third "and we saw that" (54.0); "but then" (79.2) + "through the speed of light squared" the second
(91.0); the lower limit the second (124.7) and "Nothing can exist under this line" the last (134.6); light 190.2,
218.3, 224.3, 239.5; radioactive decay 258.0 + "they emit" 264.3 + 274.2; the twist 376.2, 379.8, 390.8; the billion
degrees the last (417.4), 424.6, 431.3 ("and on a log scale"); the gamma-ray sky 566.4, 578.5; a million degrees
618.0; the stars the last run (689.6–701.6, without Sirius); fire 829.7 (not 916.5, see below), 934.0 with the
"making its molecule" restart cut (937.0–940.3), 952.9, 973.7, 1004.7, then 1029.8 + 1035.5 (full) or 1014.3 (short);
the water window the second time round (1060.7, 1075.8 without "below it", 1096.3, 1101.4, 1111.0, 1132.0); cold 1144.8,
1158.9, 1248.3; the floor 1255.4 (from "this is a log chart"), 1272.2; the ending 1315.4, 1342.2, and the last
"heat death" try (1364.3).

Left out: the mic test and "breathe" (9–23); the visual note (437–492, below); the asides "I don't think fire should
be before that…" (821), "So I think we should first tell about fire…" (1042), "Maybe I can record that again"
(1054); the condensate try and the aside on it (1203–1246); the first water window (717–814), redone after fire.

### The author's note on the visuals (spoken in the take, 437–492)
Don't fade to black between the ideas. Show the mass scale, then a bunch of arrows marked E = mc² pointing to the
other side, where the energy scale is. When temperature comes in, extend the energy scale to show temperature on its
other side: a line with energy labels on one side and temperature labels on the other, with the Boltzmann equation on
a label.

### Fact check
- **Right:** mass is energy through the speed of light squared; particles have a wavelength, not a size; energy and
  wavelength inversely proportional, so all particles fall on one line, the Compton line, the lower limit of anything
  that can exist on the chart; light on that line, both particle and wave; the atoms' line meets it at the X-ray and
  gamma-ray band (about 7 pm), where matter becomes light; radioactive elements giving off gamma rays and X-rays in that
  band; energy is temperature through the Boltzmann constant, so the chart is a thermometer; roughly a billion degrees
  at the crossing (0.4 billion K by Wien's law, 2 billion by kT), and in any unit (kelvin and Celsius 273 apart;
  Fahrenheit a factor of 1.8, a quarter of a decade); very little this hot, so the gamma-ray sky is dark (most gamma
  rays aren't thermal glow, but the point stands); the hottest white dwarfs at 100,000 K in ultraviolet; blue stars at
  10,000; the Sun at 6,000 (5,800 K) in visible light; at about a thousand degrees the glow is bright enough to see;
  heated wood's molecules shaking faster until pieces break off as hot gas (pyrolysis); soot glowing in visible light,
  cooling, turning grey as smoke; 0–100 °C liquid water at one atmosphere; most of life in that window; everything
  warm glowing in infrared, and thermal cameras seeing it; below zero still infrared, colder into microwaves; the
  universe at about 3 K (2.725) and its glow the CMB; helium superfluid at about 2 K (2.17), flowing with no friction;
  a log chart never reaching absolute zero; the floor where a particle's wavelength is as big as the universe (about
  10⁻³⁰ K, the Gibbons–Hawking temperature); nothing in our universe colder; the universe heading there, so big and so
  empty it's barely above zero; the heat death.
- **Imprecise, fine to keep, fixed in the script:**
  - "A million degrees … Lots of stars glow in X-rays": it's stars' **outer atmospheres** (coronas, 1–10 million K)
    that glow in X-rays; their surfaces are thousands of degrees. Script: *"A million degrees, however, is much more
    common: the outer atmospheres of stars, glowing in X-rays."*
  - "But as it heats up, it's emitting visible light" (fire): what glows is the soot, which the full cut says next
    ("It's a particle of the soot glowing in visible light"); the short cut doesn't say soot. Script: *"Some of that
    gas clumps into tiny specks of soot, and they glow in visible light."*
  - "Fire is the smoke": fair for the yellow flame; the blue at the base is light from the reactions themselves, and
    a clean flame burns most of its soot (the smoke is what's left).
  - "The bottom corner … a state where our universe might be in a hundred trillion years": 100 trillion years is when
    the last stars burn out. The leftover light reaches the floor sooner (about a trillion years); black holes go last
    (about 10¹⁰⁰ years). Script: *"Long after the last stars go out, in a hundred trillion years, it gets so cold that
    nothing can happen anymore."*
  - "A state of matter so cold that not even the clock can tick, and time simply stops": a figure of speech. Time
    doesn't stop; nothing is left that changes, so no clock can mark it (Penrose's argument). It's a state of the
    universe more than of matter. Script: *"It's the heat death of the universe: so cold that not even a clock can
    tick, and time, in a way, stops."*
  - "Kelvin Celsius are the same" (said without "and"), "a big short" (chart), spoken grammar.
- **Wrong, in tries left out of both cuts:**
  - "Now at a thousand degrees, that's the peak of visible light" (916.5): at 1,000 °C the glow peaks at about 2 µm,
    in the near-infrared; we see only its red and yellow tail. The cuts use the 829.7 try ("that's where the glow
    gets bright enough to see").
  - "6,000, that's our Sun. It glows in ultraviolet" (645.5): the Sun peaks in visible light (about 500 nm). The cuts
    use the later "glowing in visible light".
- **The condensate aside (1231):** the author wondered why atoms' waves overlap in a Bose–Einstein condensate when
  wavelengths on the chart are already big (radio, a metre). Two different wavelengths: the chart's thermal glow at
  100 nK peaks at about 30 m, in radio, but the condensate is about the atoms' *own* matter waves (de Broglie, h/mv),
  which at 100 nK are about half a micrometre: about the spacing between atoms in the cloud, hence the overlap. Left
  out, as the author chose.

### Captions
"short" → chart; "Kelvin Celsius" → kelvin and Celsius; "the gamma ray" → gamma-ray; "a soot" → the soot; "limits
light" → emits light; "Cold or steel" → Colder still; "a long short" → a log chart; "That's a smoke" → That's the smoke.

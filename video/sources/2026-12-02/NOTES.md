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
  - "A state of matter so cold that not even the clock can tick, and time simply stops": more than a figure of
    speech, but one reading among several. At maximum entropy the arrow of time goes (no records, no clock can run),
    and on Penrose's or relational views time loses its meaning; but space keeps expanding (distances double about
    every 12 billion years) and fluctuations go on, so physics doesn't say time stops. It's a state of the universe
    more than of matter. Take two says it hedged ("time in many ways stops existing"), which is fair.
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

## rec81: "Coldest temperature take two" (the read-back of draft 3)

Sent in the chat, ALAC 48 kHz stereo (used as mono), 13:14; kept in iCloud `Projects/triangle/recordings/Coldest
temperature take two.m4a`. The author reading draft 3 of `video/scripts/fire-2026-12-01.md` in their own words, with
retries, a mic test, and a new line on the Bose–Einstein condensate. Word timings: `rec81.words.json` (Whisper) and
`rec81.ctc.json` (CTC, every try; the cuts are built on these).

### The two cuts
- **Full**, `video/short-08-coldest/edl-t2-full.py`: every line, the last clean try of each. 35 clips, **3:51**,
  `enhance.py --plain`, pauses capped at 0.55 s, gaps 0.5/0.9 s, room tone in them.
- **Short**, `edl-t2-short.py`: **2:55** of voice. Pauses 0.45 s, gaps 0.4/0.7 s. Left out (draft 3's brackets): "So
  this is also a map of energy versus wavelength"; the lower limit; "And here we have all the wavelengths of light";
  the radioactive decay line; the gamma-ray sky; the white dwarfs; "It's the soot particles shining in visible light";
  the life line; "every one of us giving off light all the time"; the superfluid; the condensate. Kept, unlike the
  rec80 Short: "light, which is both a particle and a wave" and "a line for matter and a line for light".
- **Chosen (the author, 2026-12-02): the Short, with changes** (now **2:53**): the gamma-ray sky back in ("A million
  degrees, however, is much more common" needs it); "Through the Boltzmann constant" cut (194.02–195.52); the thermal
  camera line out; "making **this** molecules" fixed with "its" from "and its glow is…" (619.89–620.13), since the
  take has one try of the wood line; the first "Sun" (308.4) out, it sounded like "son" (its vowel's F2 about 980 Hz,
  the other "sun"s and "up"/"us" about 1,300), the repeat at 310.1 used (cut 307.95–309.63); the 3.6 s of room tone
  after "the heat death of the universe" cut (777.40–780.80), and 0.7 s from the pause before "At about a thousand
  degrees" (324.10–324.80): the room there is a little over the build's silence threshold, so the cap missed them.
- The CTC check on both cuts finds no try left twice. To listen for: "most of the **light** as we know it lives" (full
  cut only; both models hear "light" where the line means "life").

### Takes chosen (take seconds)
Opening 23.9 (third try); energy 35.4, 48.5; lower limit 55.1; light 90.9 (from the second "and of course", inside
the 87.8 try), 104.7, 166.0 (last of the "line for matter" tries), 171.7, 183.8; the twist 192.1; a billion 201.7,
207.2; the gamma-ray sky 229.2; a million 248.7; white dwarfs 258.3; the stars 304.7 + the Sun 321.0 (its "glowing
brightly … we evolved to see", then "at about a thousand degrees" in the same breath); fire 462.8, 472.6, 477.7,
487.9, 512.0; water 522.7, 531.5, 542.6, 553.6; cold 598.9, 613.9, 624.4, 658.4; the floor 670.7, 678.4, 688.3,
692.4; the ending 775.5 (the last try).

Left out: the mic test (0–13); the first light tries (70–125); "where the Compton line meets the…" (125, 134); the
"line for matter" restarts (142–162); the Sun's "no coincidence" tries (343–460, wrong, below); "Long after the last
stars go out / in a hundred trillion years it gets so cold" (703–707, unfinished) and "heading in a hundred trillion
years or so" (718; the clean 692 try without the date is used); the earlier heat-death tries (726–770).

### Fact check
- **Right:** everything rec80 got right, said again; and now: "the outer atmosphere of stars glowing X-rays" (the
  coronas, the fix from draft 3); "our Sun glowing brightly in the wavelengths we evolved to see" (the Sun peaks near
  500 nm, our eyes near 555 nm); "a line for matter and a line for light"; superfluid helium at two degrees (2.17 K).
- **Wrong, in tries left out of both cuts:** "it's no coincidence that the range of a thousand degrees Celsius is
  precisely the one we evolved to see, visible light" (and "about a thousand degrees … the glow we evolved to see",
  385–459). A thousand-degree glow peaks at about 2 µm, in the near-infrared; what matches our eyes is the Sun's
  6,000 K. A glow peaks in visible light (400–700 nm) between about 4,000 and 7,000 K, so *"thousands of degrees"*
  would be right. The cuts use "you see our Sun glowing brightly in the wavelengths we evolved to see". Suggested
  re-wording if the author wants the idea: *"And it's no coincidence: the light of a few thousand degrees is the
  light our eyes evolved to see."*
- **Imprecise:**
  - "At a fraction of a kelvin, … the Bose–Einstein condensate": atom condensates form at about 100 nanokelvin, a
    ten-millionth of a kelvin, seven decades below the line's one kelvin; "a fraction" undersells how far down that
    is on a log chart. Suggested: *"At a ten-millionth of a degree, we have a new state of matter: the Bose–Einstein
    condensate."* (Full cut only.)
  - "A state with so little energy that nothing can ever change anymore": what runs out is *usable* energy
    (differences in temperature); dark energy's density stays the same forever. Suggested: *"a state with no usable
    energy left, where nothing can ever change anymore."* Fine to keep: it reads as plain speech.
  - "Time in many ways stops existing": hedged, fair (see rec80's heat-death note above).
  - "Three degrees kelvin" (kelvins aren't degrees); "Further down, and we have…", "we will find … glowing X-rays":
    spoken grammar.

### Captions
"short" → chart; "math" → mass; "this then" / "thisbend" → this band; "blowing" → glowing; "invisible light" → in
visible light; "making its mallec" → making its molecules; "aternal camera" → a thermal camera; "Bose condensate" →
Bose–Einstein condensate; "light as we know it" → life as we know it (if the author re-records it).

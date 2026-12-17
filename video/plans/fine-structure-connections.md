# The fine-structure constant on the chart: connections for a future video

Noted 2026-12-17, from a conversation with the author about the α arrow (the arrow itself is on the
chart: `drawAlphaBracket` in `src/main.js`, article `content/descriptions/fine-structure-constant.md`).
The author: "All other connections just note down somewhere for a future video maybe." Nothing below
is drawn on the chart; `fine-structure-connections.jpg` is a mock-up with all of it overlaid.

![mock-up](fine-structure-connections.jpg)

## The idea in one line

One number, α ≈ 1/137, sets several distances you can measure with a ruler on the chart, all
starting from the Electron dot.

## The connections (chart coordinates: log₁₀ radius in cm, log₁₀ mass in g)

| What | From | To | Step |
|---|---|---|---|
| The atom's size (on the chart now) | Electron (−10.41, −27.04) | Hydrogen (−8.28, −23.78) | × 137 in width: Bohr radius = reduced Compton wavelength / α |
| The atom's mass | electron's row | hydrogen's row | × 1,836 up: the atom is almost all proton |
| The binding energy | electron's rest energy, 511 keV | 13.6 eV, on the Compton limit at (−5.84, −31.62) | × ½α² (1/37,600) down; lands beside the Ultraviolet dot (−5.79, −31.66) |
| The light that ionises the atom | Hydrogen's column | that photon's column | × 2 × 137 in width |
| The classical electron radius | (−12.55, −27.04), in the forbidden zone | Electron | × 137 in width |
| The e² line | — | — | "energy × width = e²": parallel to the Compton limit ("energy × width = ħc"), 2.137 decades inside it. The classical electron radius is where it crosses the electron's row |
| The Stoney point (a point for e) | Planck apex | √137 ≈ 11.7 times smaller and lighter, on the Schwarzschild line past the apex | Stoney's 1881 units from e, G, c: mass ≈ 1.86 × 10⁻⁹ kg, length ≈ 1.38 × 10⁻³⁶ m. Its exact place on the chart needs the chart's own Planck convention (2G, h/τ); not worked out |

## A line for the Periodic Table video (`short-06b-atoms`), asked for by the author, 2026-12-17

The author's draft: "the hydrogen's mass comes from the protons but the size comes from the electron..
actually it's 137 times smaller than the electron. Why? We don't know, that particular number has
haunted physicists for decades and Feynman called it ..."

It would go right after "Here's hydrogen", where the take now says "For any atom, the mass comes almost
all from its nucleus, but the size comes from its cloud of electrons."

Fact check of the draft:

- **Wrong, backwards:** "it's 137 times smaller than the electron". The atom is 137 times *wider* than
  the electron (the electron as the chart plots it: its own quantum size, the reduced Compton wavelength).
- **Imprecise:** "the protons": hydrogen has one proton.
- **Imprecise:** "for decades": the number dates from Sommerfeld, 1916, so "for a century".
- **Right:** the mass from the proton, the size from the electron; nobody knows why the number is 137;
  Feynman's "one of the greatest damn mysteries of physics" (*QED*, 1985).

Suggested wording (about 45 words, 16 to 18 seconds):

> Here's hydrogen. Its mass comes almost all from its proton, but its size comes from its electron.
> In fact the atom is 137 times wider than the electron itself. Why 137? Nobody knows. That number has
> haunted physicists for a century. Feynman called it one of the greatest damn mysteries of physics.

A shorter add-on that keeps the existing sentence (about 25 words, 9 to 10 seconds):

> Hydrogen is 137 times wider than its own electron, and nobody knows why 137. Feynman called it one of
> the greatest damn mysteries of physics.

To settle before recording:

- **Length:** the Short is 2:56, so either version takes it past 3:00 unless something else is trimmed;
  the long video's chapter 2 has room.
- **Picture:** the line needs the Electron and Hydrogen in one frame with the α arrow between them. The
  arrow is switched off in the videos (`IN_VIDEO` in `drawAlphaBracket`); the scene would turn it on for
  that stretch.
- **Not yet in `video/scripts/recording-scripts.md`** (its notes index and the take's script), which lives
  on the `video` branch.

## Lines that could be said

- "The electron sits on the quantum limit. The atom it builds sits 137 times to the right. That gap
  is the strength of electricity."
- "If α were 1, the atom would sit on the Compton limit and chemistry would be as violent as
  particle physics."
- "Electricity alone is 137 times too weak to squeeze a particle to its own quantum size: the e² line
  lies entirely in the forbidden zone."
- "Is it constant? In time, yes. But closer than the electron's own width the charge is less
  screened, and α creeps up to about 1/128 at the Z boson." (Everything right of the electron's
  column sees 1/137.)
- The same e is in the axis: 1 eV is the energy a charge e gains across one volt. Hydrogen's
  13.6 eV is ½α² of the electron's 511 keV.
- The numerology story (Eddington's 136 then 137, the 1931 Bethe parody, Wyler's π formula of 1969,
  Pauli's room 137, Feynman's "greatest damn mysteries") is in the article.

## To check before recording

- The history in the article was checked against sources on 2026-12-17 (Eddington's 136 and the
  *Punch* nickname, the 1931 parody and its formula, Wyler's 1969 note and the 1971 *Physics Today*
  coverage, Pauli's room 137, Feynman's wording). Not confirmed: Feynman's line against a copy of
  *QED* itself (sources differ on "mysteries"/"mystery").
- The left axis's plain numbers are the mass gridlines with a rounded label (the "6" line is
  10^5.75 eV); read energies from the named labels (1 MeV, 1 GeV).
- This note is not yet linked from the "Notes to bring up when you record next" index in
  `video/scripts/recording-scripts.md` (that file is ahead on the `video` branch).

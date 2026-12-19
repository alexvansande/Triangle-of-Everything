# Spinning black holes and the black hole line

The author's question, 2026-12-11: "What are black holes with spin? Does it matter for the chart?", then "if there's a
maximum, why don't we just push the line a little bit forward"; 2026-12-19: "that makes the line more interesting".

## The physics

- The chart's black hole line is the horizon of a hole that doesn't spin: r = 2GM/c² (Schwarzschild).
- A spinning (Kerr) hole of the same mass has a smaller horizon: r = (GM/c²)(1 + √(1 − a²)), with the spin a from 0 to 1.
- At maximum spin the horizon is GM/c², half. Nothing with a horizon is smaller than that.
- On the chart that is a band 0.30 of a decade wide, on the side of the line now drawn as forbidden. Every real black hole
  sits in it. At 90 % spin (the usual estimate for M87* and Sagittarius A*) the horizon is 0.72 of the no-spin radius.
- "Size" is not one number for a spinning hole: the horizon is flattened. By the radial coordinate the limit is 0.5; by
  surface area it is 0.71. The band uses the first.

## The two corners

- **Planck.** The chart's apex is where 2GM/c² meets the reduced Compton line: √2 Planck lengths, Planck mass / √2 (the
  2G convention, on purpose, so the apex is 1 × 1 in the chart's units). The maximum-spin line GM/c² meets the Compton
  line at exactly the standard Planck length and Planck mass, 0.15 of a decade up and to the left. Lineweaver & Patel
  note the same factor of 2 and the same Kerr reading of it (their section III.B).
- **Hubble.** A sphere of the Hubble radius at the critical density has r = 2GM/c² exactly, so the universe lands on the
  no-spin line. The maximum-spin line reaches that radius at twice the mass.
- **One quantum of spin.** The most angular momentum a black hole of mass M can carry is GM²/c. At the Planck mass that
  is exactly ħ: the corner is the black hole whose largest possible spin is one quantum. Its maximum charge is the Planck
  charge, e/√α, about 11.7 electron charges (the 137 again). General relativity only; untested at that scale: theory.
- So each corner fits a different line. Moving the chart's edge to maximum spin would make the apex the textbook Planck
  point and lift the edge off the universe by a factor of two.

## What the chart draws now (the author, 2026-12-19)

"We'll move the true edge to the new outer edge, and add a Schwarzschild no-spin dotted line for the black holes with no
spin. No red area is needed. Black holes are not rectangles on a line anymore but simple dots like the other objects."

- **The edge** is the maximum-spin limit, r = GM/c² (`HORIZON_C`, `horizonR/M` in `src/data.js`), labelled "Black Hole
  Limit". It meets the Compton line at exactly the standard Planck length and Planck mass, so `PLANCK_LOG_R/M` are the
  textbook values now and the old "2G" convention is gone: the Singularity, the Planck guides, the Planck grids and the
  painted background all sit on that vertex. The "Planck (textbook)" grid choice is the same thing and left the menu.
- **The no-spin line**: 0.30 of a decade inside the edge, r = 2GM/c², labelled "Schwarzschild radius (no spin)" when
  the gap is wide enough to read. It, the Hubble radius and the de Sitter radius share one style, the de Sitter line's
  (thin, short dashes, small monospace label; the author, 2026-12-19). `schwarzschildR/M` still mean this line. Our Universe stays on it (a Hubble sphere
  at the critical density has r = 2GM/c²), and so do the Big Bang era lines and the primordial black hole window.
- **Black holes are dots** at their own horizon, (GM/c²)(1 + √(1 − a²)) (`spinHorizonR`), like any other catalogue dot.
  The rug-plot ticks are gone. `src/bh-spin.js` gives each one its spin: the published value where there is one, else a
  value inside the range expected for its kind, fixed by its name (so the catalogue spreads over the band and never
  jumps): merger remnants 0.6 to 0.8, supermassive 0.4 to 0.998.
- **The data**: `docs/data/bh-spins-sources.json`, 130 black holes with a published spin, each with its reference and
  the page it was read from on 2026-12-19: 48 X-ray binaries (Reynolds 2021, Annu. Rev. Astron. Astrophys. 59, Table 2;
  Draghis et al. 2024; Fishbach & Kalogera 2022), 38 supermassive (Reynolds 2021 Table 1, plus M87* and Sgr A*), 44 merger
  remnants (GWOSC per-event records). `src/bh-spins.json` is the trimmed copy the chart loads. 50 of them were already
  catalogue dots; the 51 others that have a mass are added as dots (24 X-ray binaries, 26 active galaxies, one remnant).
  28 have a spin but no mass in the sources read, so they are not drawn.
- **The four chart objects**: Sgr A* and M87* at spin 0.9 (both poorly constrained: published ranges 0 to 0.96 and
  −0.94 to 0.95), Ton 618 and the generic Stellar BH at 0.7 (no measurement; an assumed, typical value).
- **Our Universe and the Hubble Sphere** (the author, 2026-12-19: "it's honest"). Our Universe, at the cosmic event
  horizon, sits at its critical-density mass, logM 56.15: 0.12 of a decade above the no-spin line, under the edge (under
  the old edge that was forbidden, so it had been put on the line). A new object, Hubble Sphere, is at the Hubble radius
  at logM 55.97, exactly where the dashed Hubble line meets the no-spin line. It is a dot with a label, no picture, lowest priority (`z` 5) and `minK` 80: it appears only once the corner is zoomed in far enough for its label to clear Our Universe (the author, 2026-12-19).
- **The wavelength line** (the author, 2026-12-19): the Compton line moved 0.50 of a decade in (`WAVELENGTH_LINE_OFFSET`,
  log π), over the range of light only, gamma rays to radio, in the same style as the other inner lines. Photons stay on
  the Compton line at their reduced wavelength; across from each, on this line, the bottom axis (a width, twice the
  radius) reads its true wavelength. The spectrum's sine wave and its moving dots swing around this line now, not out
  from the edge. It is not the textbook h/mc line, which would be 0.80 in and read twice the wavelength on the axis.
- **The timeline** (the row of era arrows) moved up from logM 56 to the triangle's new top corner, 56.33.

## The density of the universe (2026-12-19)

One more inner line in the same dotted style: the density of the universe today (the critical density), from the cosmic
edge down to the Compton line. It passes through the Hubble Sphere and ends at Our Universe. It meets the Compton line
halfway across the triangle, at a radius of about 56 µm and 3.5 meV, between Far Infrared and Submillimetre. A point
on the Compton line has a density of its own (one quantum of that wavelength in a box of that size), so the crossing is
the wavelength at which the vacuum's waves, summed no further, give the measured dark energy; the Planck corner is the
same sum carried to the end, 122 decades more. Defined in `REFERENCE_LINES` (`src/data.js`).

![The line reaching the Compton limit](figures/universe-density-compton.jpg)

A second line, "Dark energy", runs just under it from zoom 30 on (from afar the two are one line): dark energy alone,
about 70% of today's density, the 3:1 line through the point where the de Sitter radius meets the no-spin line. It is
where the universe's density line stops falling. It is clipped at the cosmic edge, 0.02 decades short of that point.

![The two lines at the Compton limit](figures/dark-energy-compton.jpg)

## Neutrino masses as a range (2026-12-19)

The three neutrinos sat at 0.7, 7 and 70 eV (old upper limits). They are now a range on the Compton line from 0.0086 to
0.06 eV (0.12 eV is the limit on the three together; with the measured mass differences no single one can be above
about 0.06 eV) (`NEUTRINO_RANGE` in `src/data.js`), drawn in the gluon range's style from the `video` branch (a dot stretched
into a line beside the Compton line, round at the heavy end), fading out by 0.001 eV for the lightest one, whose mass
is unknown. The gluon range itself is not in main yet; when `video` is merged the two should share one function. The fading end passes the point where the density of the
universe and the dark energy line land. The three icons keep their names (electron, muon, tau) and sit inside the
band, evenly spaced: those kinds have no mass of their own, so the places are not measured values. Two video scenes
(`short-03-stars`, `long-02-middle`) frame "Neutrino (e)" by name and would follow it in a new render.

![The neutrino range](figures/neutrino-range.jpg)

## Still open

- **Names.** "Black Hole Limit" and "Schwarzschild radius (no spin)" are placeholders for the author to settle.
- **The assumed ranges** are a reading of the sources, not published numbers. The active-galaxy sample is biased to high
  spin (Reynolds 2021: not "fully representative"), which is why the supermassive range reaches down to 0.4.
- **Lower limits** (33 of the 130) are drawn at the limit value.
- **Texts.** Descriptions, the tour and the videos still say black holes are on the Schwarzschild line and that the
  Planck point is where it meets the Compton line. The author plans a correction in a later video
  (`video/plans/spinning-black-holes.md` on the `video` branch).
- **Videos.** `src/narration.js` follows the new edge (LINES.schwarzschild is now the limit). No video was rendered with
  it; merging this into `main` moves the edge and the apex in every later render.
- **Not looked at:** the sine wave itself on its new centre (it only shows on hover or in a video); only its moving
  dots were seen on the line. Videos that show the wave (`_narrSpectrum`) will have it 0.5 of a decade further in.
- **Not run:** `scripts/validate-objects.mjs`, `scripts/mobile-perf.mjs` (the spin table adds 16 kB to the script), the
  poster, the classic view, Planck grid mode, the time scrubber.
- Checked in a browser by applying this branch's change to the working checkout, not by running the branch itself.

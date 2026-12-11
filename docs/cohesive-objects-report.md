# The Cohesive Object Sequence dataset against the chart (2026-12-11)

Steward & Hedman, "The Cohesive Object Sequence: The Mass–Density Distribution of Astronomical
Objects from Asteroids to Stars", PASP 138, 041001 (2026), DOI 10.1088/1538-3873/ae58d1
(arXiv:2604.06029). Their data file is in `docs/data/cohesive-objects/` (CC BY 4.0, accessed
2026-12-11; see `SOURCE.md` there).

## What the dataset holds

2,157 bodies, one per row: name, mass and radius (in Earth units) with upper and lower errors,
a class and the source. Everything in it has mass and volume errors under 50%.

| Class | Rows | Lightest | Heaviest | Main sources |
|---|---|---|---|---|
| Exoplanets | 1,100 | Kepler-138 b (0.19 M⊕) | HR 2562 b (9,540 M⊕) | NASA Exoplanet Archive, pulled 2025-04-15 |
| Stars (+ the Sun) | 764 | LHS 2065 (0.082 M☉) | V3903 Sgr (27 M☉) | Southworth 2015 (DEBCat), Torres 2010, Pineda 2021 |
| Asteroids | 133 | Itokawa (3.5×10¹⁰ kg) | Ceres | Carry 2012, Vernazza 2021 |
| Brown dwarfs | 65 | 3 M_Jup | 0.14 M☉ | Grieves 2021, Limbach 2024 |
| Moons | 33 | Methone | Ganymede | Archinal 2018, Jacobson 2006, Thomas 2020 |
| White dwarfs | 27 | CSS 41177B (0.32 M☉) | Sirius B | Parsons 2017, Bond 2017 |
| Trans-Neptunian objects | 15 | Nix | Eris | Stern 2018, Nimmo 2017 and others |
| Solar System planets | 8 | | | Archinal 2018 |
| Comets | 6 | SL9 | 9P/Tempel 1 | Carry 2012, Pätzold 2016 |
| Neutron stars | 4 | HESS J1731-347 | 4U 1702-429 | Riley 2019 and others |
| Supermassive black holes | 2 | Sgr A* | M87* | Event Horizon Telescope 2019, 2022 |

No stellar-mass black holes, no giants or supergiants (stars are eclipsing-binary and
low-mass-star samples), nothing below Itokawa.

## Our objects against theirs

36 of the hand-placed objects in `src/objects.json` are in the dataset by name, and two more
under other names. Most agree within 0.006 dex in both mass and radius, which is our
two-decimal rounding; Bennu, Juno and PSR J0030+0451 differ by more but inside their errors. The ones
that differ by more than the dataset's own stated error, most different first
(Δ = ours − theirs, in dex; "error" is theirs):

| Object | Quantity | Ours | Theirs | Δ | Their error | Who is right |
|---|---|---|---|---|---|---|
| Deimos | mass | 18.18 (1.51×10¹⁵ kg) | 18.351 (2.24×10¹⁵ kg) | −0.17 | ±0.03 | Ours. Their figure is an old one; current values are 1.48–1.51×10¹⁵ kg (Jacobson 2010; Ernst et al. 2023, both from memory, not re-read). Their radius matches ours, so their Deimos comes out at 2.2 g/cm³ against the usual 1.5. |
| Sgr A* | radius | 12.07 | 11.972 | +0.10 | +0.09/−0.06 | A convention, not an error. We plot the Schwarzschild radius 2GM/c² (the chart's edge); they use a Kerr horizon for spin ≈ 0.9, which is 0.79 of it. Masses agree to 0.001 dex. |
| M87* | radius | 15.28 | 15.185 | +0.10 | +0.04/−0.05 | Same convention difference (0.80). Masses agree. |
| PSR J0437−4715 | radius | 6.06 (11.5 km) | 6.133 (13.6 km) | −0.07 | −0.03 | Ours is newer: they use González-Caniulef et al. 2019; ours matches NICER (Choudhury et al. 2024, 11.4 km). Mass agrees (33.45 vs 33.457). Their name is "PSR J0437 GC". |
| Ida | mass | 19.62 (4.2×10¹⁶ kg) | 19.578 (3.8×10¹⁶ kg) | +0.04 | ±0.02 | Either. Ours is Galileo's 4.2 ± 0.6 (Belton 1995); theirs is Carry 2012's average. Inside Galileo's own error. |
| Sirius B | radius | 8.77 (0.0085 R☉) | 8.750 (0.00810 R☉) | +0.02 | ±0.002 | Theirs (Bond et al. 2017, HST). Ours is the older Holberg 1998 figure. Small fix: logR 8.75. |
| Alpha Centauri A | radius | 10.94 | 10.930 | +0.01 | ±0.001 | Theirs (1.224 R☉). Rounding slip: 10.93. Their name is "alpha Cen". |
| Pallas | mass | 23.32 | 23.310 | +0.01 | ±0.006 | Theirs by a hair (2.04×10²⁰ kg): 23.31. |
| Uranus | radius | 9.41 | 9.404 | +0.006 | tiny | Both: ours rounds the equatorial radius (25,559 km), theirs is the mean (25,362 km). |
| Phobos, Pluto, Eros, Saturn | | | | ≤0.006 | tiny | Rounding only. |

Worth acting on: Sirius B (8.77 → 8.75), Alpha Centauri A (10.94 → 10.93), Pallas (23.32 → 23.31).
None was changed here.

Not in the dataset, so not checked: Halley, Hale-Bopp, Gaspra, Kepler-22b (no measured mass),
Beta Pictoris b, Vega, Procyon A and B, Betelgeuse, R136a1, PSR J0740+6620, SGR 1806−20,
Ton 618 and the class labels (Red Dwarf, White Dwarf and so on).

## The super-puffs

"Super-puff" is Lee & Chiang's word (2016, ApJ 817, 90): planets "especially large (R ≳ 4 R⊕)
and low mass (M ≲ 6 M⊕)". Later papers use a density cut instead (≲ 0.3 g/cm³, Piro &
Vissapragada 2020; ≲ 0.1, Wang & Dai 2019). Steward & Hedman mention them in one sentence and
treat them as ordinary archive points.

Values in Earth masses, Earth radii and g/cm³. "S&H" is the dataset row (which is the Exoplanet
Archive's default row of April 2025). The archive itself answered 503 all afternoon on
2026-12-11, so it was not queried directly; the papers were read on arXiv.

| Planet | Mass | Radius | Density | Source |
|---|---|---|---|---|
| Kepler-51 b | 2.1 +1.5/−0.8 | 7.1 ± 0.3 | 0.03 | Masuda 2014, ApJ 783, 53 |
| | 3.69 +1.86/−1.59 | 6.89 ± 0.14 | 0.064 ± 0.024 | Libby-Roberts et al. 2020, AJ 159, 57 |
| | 6.7 ± 2.8 or 3.5 ± 2.1 | 6.83 ± 0.13 | 0.12 or 0.06 | Masuda et al. 2024, AJ 168, 294 (fourth planet outside or inside the 2:1 resonance with d) |
| | 6.7 ± 2.8 | 6.83 ± 0.13 | 0.12 | S&H |
| Kepler-51 c | 4.0 ± 0.4 | 9.0 +2.8/−1.7 | 0.03 | Masuda 2014 |
| | 4.43 ± 0.54 | 8.98 ± 2.84 | 0.034 | Libby-Roberts 2020 |
| | 6.09 ± 0.41 or 5.65 ± 0.81 | 6.4 ± 1.4 | 0.15 or 0.14 | Masuda 2024 |
| | absent | | | S&H |
| Kepler-51 d | 7.6 ± 1.1 | 9.7 ± 0.5 | 0.046 ± 0.009 | Masuda 2014 |
| | 5.70 ± 1.12 | 9.46 ± 0.16 | 0.038 ± 0.006 | Libby-Roberts 2020 |
| | 6.6 ± 1.0 or 5.6 ± 1.2 | 9.32 ± 0.18 | 0.045 or 0.038 | Masuda 2024 |
| | 5.6 ± 1.2 | 9.32 ± 0.18 | 0.038 | S&H |
| Kepler-79 d | 6.0 +2.1/−1.6 | 7.16 +0.13/−0.16 | 0.09 | Jontof-Hutter et al. 2014, ApJ 785, 15 |
| | 5.3 ± 0.9 | 7.15 ± 0.20 | 0.08 ± 0.02 | Chachan et al. 2020, AJ 160, 201 |
| | 11.3 ± 2.2 | 6.912 ± 0.014 | 0.19 | Yoffe et al. 2021, ApJ 908, 114; also S&H |
| WASP-107 b | 38.1 ± 3.2 | 10.54 ± 0.22 | 0.19 | Anderson et al. 2017, A&A 604, A110; also S&H |
| | 30.5 ± 1.7 | 10.8 ± 0.3 | 0.134 | Piaulet et al. 2021, AJ 161, 70 |
| HIP 41378 f | 12 ± 3 | 9.2 ± 0.1 | 0.09 ± 0.02 | Santerne et al. 2019, arXiv:1911.07355 |
| | absent | | | S&H |
| Kepler-87 c | 6.4 ± 0.8 | 6.14 ± 0.29 | 0.15 | Ofir et al. 2014, A&A 561, A103; also S&H |
| Kepler-223 e | 4.8 +1.4/−1.2 | 4.60 +0.27/−0.41 | 0.28 | Mills et al. 2016, Nature 533, 509; also S&H |
| Kepler-177 c | 14.7 +2.7/−2.5 | 8.73 +0.36/−0.34 | 0.12 | Vissapragada et al. 2020, AJ 159, 108; also S&H |
| TOI-1420 b | 25.1 ± 3.8 | 11.9 ± 0.3 | 0.08 ± 0.02 | Yoshida et al. 2023, AJ 166, 181; also S&H |
| WASP-193 b | 44.2 ± 9.2 | 16.41 ± 0.65 | 0.059 ± 0.014 | Barkaoui et al. 2024, Nat. Astron. 8, 909; also S&H |

Where they disagree:

- **Kepler-51.** The 2024 JWST paper found a fourth, unseen planet, so every earlier mass was
  fitted with the wrong number of planets. c and d hold up (5–7 M⊕ whatever the fourth planet
  does); b now has only an upper limit (≲ 12 M⊕ at 95%). c's radius fell from 9.0 to 6.4 R⊕
  (it grazes the star), which quadruples its density. The dataset's b and d come from two
  different solutions of that paper (b "outside", d "inside").
- **Kepler-79 d.** The dataset's 11.3 M⊕ (Yoffe 2021) is twice the 5.3–6.0 of the other two
  papers, which moves it from 0.08 to 0.19 g/cm³: a super-puff in one, an ordinary puffy
  sub-Saturn in the other. Its ±0.014 R⊕ leaves out the star's radius error.
- **WASP-107 b.** The dataset has the 2017 discovery mass; Piaulet 2021's 30.5 M⊕ replaced it.
  At 30 M⊕ it is too heavy for Lee & Chiang's definition anyway; JWST (Welbanks et al. 2024,
  Sing et al. 2024) explains its size by tidal heating.
- **HIP 41378 f** is missing from the dataset. Its low density may be rings (Akinsanmi et al.
  2020 fit gives a ringed planet of 1.2 g/cm³). Our own catalogue dot for it sits at about
  25 M⊕, twice Santerne's 12 ± 3: worth a look at which archive row the dust build picked.
- The heavier ones (Kepler-177 c, TOI-1420 b, WASP-193 b) match their papers and are called
  super-puffs by some authors and low-density giants by others.

## What was added

- `src/objects.json`: **Super-puff (Kepler-51 d)**, slug `super-puff`, at logR 9.77, logM 28.55
  (9.3 R⊕, 6 M⊕, the middle of Masuda 2024's two solutions; 0.04 g/cm³), category planet /
  exoplanet, z 4 like Kepler-22b, with aliases for search. It sits straight below Saturn,
  between Kepler-22b and Uranus in mass.
- `content/descriptions/super-puff.md`: the description.
- `src/dust.js` and `scripts/build-dust.mjs`: the catalogue's own Kepler-51 d dot (still at the
  2014 values, 7.6 M⊕) is left out, so the planet is not labelled twice. WASP-107 b stays a
  catalogue dot with its "puffy planet" label.
- `content/icons/requests/super-puff.md`: a picture request; the panel shows "Image coming
  soon" until then.
- `docs/data/cohesive-objects/`: the dataset.

`npm run validate` passes (no hard errors, the same 8 standing density warnings) and the 31
script tests pass. Checked on the running chart: one label, on Saturn's column at
3.5×10²⁵ kg, clear of Uranus, Kepler-22b and the catalogue labels around it.

## Suggestions, not done

- **Itokawa** is already on the chart as a named catalogue dot ("Itokawa, rubble-pile
  asteroid", 3.2×10¹⁰ kg, 165 m; the dataset has 3.5×10¹⁰ kg, 160 m from Carry 2012). It
  could be promoted to a hand-placed object with a picture and description: the smallest body
  in the paper, and the first asteroid sampled.
- **The planet kinks.** The paper finds three planet regimes with bends between them: density
  rising with mass up to a few M⊕ (rock), then falling through the volatile-rich worlds
  (Uranus and Neptune are average members), then rising again from about 100 M⊕, where
  Saturn sits and gas giants begin. The catalogue dots already draw this curve. What is
  missing is naming: a super-Earth (55 Cancri e or LHS 1140 b), a sub-Neptune (GJ 1214 b or
  K2-18 b, already a famous dot) and a hot Jupiter as hand-placed objects, or two region
  labels like the existing "Gas Giants". The radius valley could be a line in one description
  rather than an object.
- **As a dust source.** The dataset's 763 stars and 65 brown dwarfs overlap sources the dust
  build already uses (DEBCat, exoplanet hosts); its comets (6, with Churyumov–Gerasimenko)
  and its small Saturnian moons (Methone, Pallene and the rest from Thomas 2020) may be new.
- **Small value fixes** from the table above: Sirius B, Alpha Centauri A, Pallas.
- The dust build has no cached downloads on this machine, so `npm run build:dust` was not
  run; the next rebuild will drop the Kepler-51 d dot itself through the new alias.

## Second round: promotions and additions (2026-12-11, the author: "Promote these to labels and add them if they're not there yet")

**Promoted** (catalogue dots given a hand-ranked label in `src/dust-famous.json`; their
positions are the catalogue's, unchanged): GJ 1214 b (sub-Neptune), LHS 1140 b (super-Earth),
TOI-1853 b (dense Neptune-sized planet), TOI-849 b (bare core of a giant planet),
HD 209458 b (first transiting planet), KELT-1 b (brown dwarf), TOI-569 b (dense brown dwarf),
2MASS J0535−0546 A and B (young brown dwarfs), V3903 Sgr A and B (O-type stars).

**Added** to `src/objects.json`, each with a description; the source is in each entry's `_note`:

| Object | Plotted | Source, and where it departs from the dataset |
|---|---|---|
| Eris | 1,163 km, 1.638×10²² kg | Sicardy 2011; mass from Holler 2021 less Dysnomia (dataset: 1.60×10²²) |
| Haumea | 780 km, 3.95×10²¹ kg | Ball of the same volume as the 1,060 × 840 × 515 km ellipsoid; Proudfoot 2024 mass |
| Makemake | 715 km, 2.69×10²¹ kg | Brown 2013; 2025 moon-orbit mass (dataset: 710 km, 2.5×10²¹ ± 33%) |
| Comet Tempel 1 | 3.0 km, 4.5×10¹³ kg | Deep Impact (Richardson 2007; dataset: 5.5×10¹³) |
| Comet Wild 2 | 2.09 km, 2.3×10¹³ kg | Ball of the Stardust shape's volume; mass is volume × an assumed 0.6 g/cm³. The dataset's 1.04 km is half the real size |
| Shoemaker–Levy 9 | 0.9 km, 1.5×10¹² kg | The parent comet before break-up, from tidal models (Solem 1994); not the string of fragments |
| Methone | 1.45 km, 3.9×10¹² kg | Thomas & Helfenstein 2020; mass inferred from its fluid-like shape, not measured |
| Antiope | 40.3 km, 4.6×10¹⁷ kg | One of the two bodies, half the system mass (Bartczak 2014). The dataset plots the pair as one 61 km body |
| Patroclus | 56.5 km, 8.0×10¹⁷ kg | Patroclus alone, with 56% of the pair's mass (Buie 2015; Brozović 2024) |
| WASP-17 b | 1.93 R_Jup, 0.512 M_Jup | Bonomo 2017 mass; radius is the middle of 1.87–1.99 |
| WASP-193 b | 1.464 R_Jup, 0.139 M_Jup | Barkaoui 2024 |
| PDS 70 b | 2.2 R_Jup, 4 M_Jup | Model fits only (Wang 2020, Müller 2018, later papers): 1.8–2.7 R_Jup, 2–8 M_Jup |
| LHS 2065 | 0.113 R☉, 0.082 M☉ | Pineda 2021 |
| VB 10 | 0.118 R☉, 0.088 M☉ | Pineda 2021 |
| ASAS J180057−2333.8 | 67.6 R☉, 4.875 M☉ | The larger star of the pair (Suchomska 2015) |
| CSS 41177 A | 0.0222 R☉, 0.378 M☉ | Bours 2014 |
| HESS J1731−347 | 10.4 km, 0.77 M☉ | Doroshenko 2022; model-dependent and disputed |
| 4U 1702−429 | 12.4 km, 1.9 M☉ | Nättilä 2017 |

**Left out**: Gonggong (615 km, 1.75×10²¹ kg) falls exactly on Charon, which has a picture, and
its label was hidden behind it; Charon stays. CSS 41177 B is 0.03 dex from A and is described
in A's text. Sgr A* and M87* were not moved.

**On the chart**: Eris, LHS 2065 and VB 10 show only when zoomed in past Pluto's and the red
dwarf's pictures (Eris just above Pluto; LHS 2065 and VB 10 beside TRAPPIST-1). GJ 1214 b sits
under K2-18 b's picture and TOI-849 b beside Neptune's, so their new labels were not seen in
the views checked. The second 2MASS and V3903 Sgr labels appear once zoomed in. None of the
new objects has a picture yet.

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
- So each corner fits a different line. Moving the chart's edge to maximum spin would make the apex the textbook Planck
  point and lift the edge off the universe by a factor of two.

## What the branch draws (`?spin`)

Off by default. With `?spin` in the address: the maximum-spin limit (dashed), the band between it and the black hole
line, cut by the Compton line at the bottom and by the chart's right edge at the top, and eleven black holes at their
own horizon radius. The triangle's bottom vertex moves to the standard Planck length × Planck mass, where the limit
meets the Compton line (the author, 2026-12-19): the Singularity sits there, the painted background and its fractal
layer are anchored there (shifted 0.15 of a decade along the Compton line), and the lit triangle reaches out to the
limit. The chart's own 2G apex, the black hole line and the Planck-unit grids stay where they were. Pictures: `docs/figures/spin-band-*.jpg`; the earlier flat figure:
`docs/figures/black-hole-spin-vs-line.png`.

## Before it goes on by default

- **Check the values.** The spins and masses below were written from memory of published estimates, not read from the
  papers, and several are disputed (Cygnus X-1 and GRS 1915+105 by continuum fitting; Sagittarius A* and M87* have wide
  ranges; NGC 1365 and MCG-6-30-15 are reflection fits). Each needs a source.

  | Black hole | Mass (Suns) | Spin a |
  |---|---|---|
  | A0620-00 | 6.6 | 0.12 |
  | LMC X-3 | 7 | 0.25 |
  | GRO J1655-40 | 6.3 | 0.7 |
  | GW150914 remnant | 62 | 0.67 |
  | GW190521 remnant | 142 | 0.72 |
  | GRS 1915+105 | 12.4 | > 0.98 |
  | Cygnus X-1 | 21 | > 0.998 |
  | NGC 1365 | 2 × 10⁶ | > 0.84 |
  | Sagittarius A* | 4.3 × 10⁶ | ≈ 0.9 |
  | MCG-6-30-15 | 3 × 10⁶ | > 0.98 |
  | M87* | 6.5 × 10⁹ | ≈ 0.9 |

- **Decide what the band says.** The side past the black hole line is called forbidden today; the band is inside it.
  Its name, its colour, and whether the chart's own black holes (drawn on the no-spin line) move into it.
- **The dots as objects.** Now plain circles with a label when zoomed in; they are not chart objects (no panel, no search).
- **Lower limits** (the ">" spins) are drawn as points.
- **The apex.** With the vertex moved, the Planck-unit grids (anchored on the 2G apex) no longer start at the Singularity.
  Whether they follow, and whether the 2G convention goes, is undecided.
- Checked in a browser by applying this branch's change to the working checkout (the patch applies cleanly), not by
  running the branch itself.

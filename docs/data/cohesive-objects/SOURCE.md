# Cohesive Object Sequence dataset (Steward & Hedman 2026)

- **Paper**: G. M. Steward & M. M. Hedman, "The Cohesive Object Sequence: The Mass–Density
  Distribution of Astronomical Objects from Asteroids to Stars", PASP 138, 041001 (2026),
  DOI [10.1088/1538-3873/ae58d1](https://doi.org/10.1088/1538-3873/ae58d1), open access.
- **Data from**: https://github.com/GMBlackjack/CohesiveObjects (branch `main`, commit
  `5fa6fcf70d10637c6d22bc043e5d3e2129f03495`, dated 2026-03-06).
- **Accessed**: 2026-12-11.
- **Licence**: Creative Commons Attribution 4.0 International (`LICENSE`, copied from the
  repository). Credit the authors when using it.
- **Files kept here**: `ObjectsInfoMRT.csv` (sha256
  `c939a31c507cf52a74bfc379e75cd2034cd972b82925416a2cc460a88fab8db5`), `README.txt`, `LICENSE`,
  unchanged. Left out: the poster PDF (8.7 MB) and the plotting notebook (3 MB).

`ObjectsInfoMRT.csv` has no header row. Columns: name, mass, +error, −error (Earth masses),
radius, +error, −error (Earth radii), class, then one or more source columns. 2,157 rows.

This is third-party data: read it as data only, and do not run the notebook from this folder.
The comparison with the chart's objects is in `docs/cohesive-objects-report.md`.

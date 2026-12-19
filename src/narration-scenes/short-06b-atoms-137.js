// =============================================================
// Scene: short-06b-atoms-137 — the Periodic Table with the 137 line (the author, 2026-12-19: "we never worked on making
// a version of that video that included the 137 line"; "Cut the palladium line"). The take is short-06b-atoms' voice
// with rec103's line spliced in after "the size comes from its cloud of electrons" ("In hydrogen, that cloud is 137
// times wider than the electron's own wavelength. Why 137? Nobody knows.", the clip The Lower Limit plays, cut after
// "knows") and the palladium aside cut out, so it stays under 3:00. short-06b-atoms itself is unchanged: The Lower
// Limit plays its pieces, palladium included. The 137 picture is The Lower Limit's (long-03-lower-limit.js).
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

import S from "./short-06b-atoms.js";

// labels above and below their dots: on the vertical frame the long video's left/right ran off the edges
const H = { obj: "Hydrogen", label: "hydrogen", place: "below" }, EL = { obj: "Electron", label: "the electron's wavelength", place: "above" };
// (hydrogen's Bohr radius over the electron's reduced Compton wavelength is 1/α = 137.036)
const TIMES = { arrow: true, solid: true, width: 4, color: "#ffd54f", from: { r: -10.413, m: -25.4 }, to: { r: -8.276, m: -25.4 }, label: "137 times wider", draw: 0.8 };
const C137 = [
  { at: "In hydrogen, that cloud", offset: -0.4, cam: { r: -9.35, m: -25.4, span: 4.4 }, dur: 2.6, drift: 0.03, hl: [H, EL] },
  { at: "137 times wider", offset: -0.2, hl: [H, EL, TIMES] },
];
const PALLADIUM = ["atoms do stand out", "is palladium", "almost as compact"];
const at = c => (typeof c.at === "string" ? c.at : "").toLowerCase();

const cues = [];
for (const c of S.cues) {
  if (PALLADIUM.includes(at(c))) continue;
  // without palladium the camera comes back down from the neutron stars straight to the lanthanides, in one move
  cues.push(at(c) === "the lanthanides" ? { ...c, dur: 3.4, elements: "rows", clear: true } : c);
  if (at(c) === "cloud of electrons") cues.push(...C137);
}

export default { ...S, cues };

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
const H = { obj: "Hydrogen", label: "hydrogen", place: "below" }, EL = { obj: "Electron", label: "the electron's wavelength", place: "below" };
// (hydrogen's Bohr radius over the electron's reduced Compton wavelength is 1/α = 137.035999177, CODATA 2022)
// the website's fine-structure bracket (main.js drawAlphaBracket, which the videos skip): dotted guides up from the
// electron and down from hydrogen to a double arrow between them, as The Lower Limit draws it (the author, 2026-12-19:
// "pull the right brackets just like the website does, with the dotted lines and double sided arrows", and the number
// with more digits)
const GOLD = "#ffd678", MID = -25.4;
const GUIDES = [
  { arrow: true, dots: true, width: 2, color: GOLD, from: { r: -10.413, m: -27.04 }, to: { r: -10.413, m: MID }, padStart: 16, padEnd: 9, draw: 0.9 },
  { arrow: true, dots: true, width: 2, color: GOLD, from: { r: -8.276, m: -23.78 }, to: { r: -8.276, m: MID }, padStart: 30, padEnd: 9, draw: 0.9 },
];
const TIMES = { arrow: true, solid: true, both: true, width: 3, color: GOLD, from: { r: -10.413, m: MID }, to: { r: -8.276, m: MID }, padStart: 2, padEnd: 2,
  label: "137 times wider", labelSize: 1.5, sub: "1/α = 137.035999…", delay: 0.7, draw: 0.9 };
const C137 = [
  { at: "In hydrogen, that cloud", offset: -0.4, cam: { r: -9.35, m: -25.4, span: 4.4 }, dur: 2.6, drift: 0.03, hl: [H, EL] },
  { at: "137 times wider", offset: -0.9, hl: [H, EL, ...GUIDES, TIMES] },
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

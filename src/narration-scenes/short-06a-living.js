// =============================================================
// Scene: short-06a-living — Tiny Worlds, Short 1 (recorded 2026-11-30, "Tiny world part 1" and its ending;
// video/sources/2026-11-30/NOTES.md). From us down the water line: a human measured as a ball, metric units and the
// water line, the small animals and microbes, the centrifuge, then biology above and chemistry below, the molecules of
// life and the viruses right on the line. It opens on the human with big "log of mass" / "log of size" labels (the
// author, 2026-11-30); the map and the three limits moved to Short 3. The shots are short-06-tiny-world's (the October
// take), re-anchored to this take's words.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

import B from "./short-06-tiny-world.js";

const has = (c, at) => [].concat(c.at).includes(at);
const cue = (at) => B.cues.find(c => has(c, at));
const WATER = { line: "water" };
const C = (r, m, span) => ({ r, m, span, glide: true });
const noCam = ({ cam, dur, ...c }) => c;
const DNA_TURN = { clip: "dna-turn", from: [-6.77, -19.95], size: 190, loop: true };
// the sciences as big words on their side of the frame (it holds at r −5.1 on the water line)
const SCI_BIO = { text: "biology", at: [-5.17, -13.75], size: 30, color: "#9fe8a8" };
const SCI_CHEM = { text: "chemistry", at: [-4.75, -15.25], size: 30, color: "#9fd0ff" };
const DOWN = (r, span = 1.8) => C(r, +(3 * r + 0.62).toFixed(2), span);
const HUMAN = { r: 1.58, m: 5.36, span: 2.0 };
// the axes named in big letters while the human is on screen (the author, 2026-11-30)
const AXES = [
  // (on the horizontal frame: along the bottom axis at the right, clear of the captions, and up the mass axis at the
  // right edge: the author, 2026-12-18)
  { text: "log of size →", at: [HUMAN.r + 0.1, HUMAN.m - 1.12], atWide: [HUMAN.r + 2.05, HUMAN.m - 1.3], size: 30, color: "#ffffff", instant: true },
  // up the side, turned 90° to read upwards (the author, 2026-11-30)
  { text: "log of mass →", at: [HUMAN.r - 0.72, HUMAN.m - 0.1], atWide: [HUMAN.r + 2.22, HUMAN.m + 0.55], size: 30, color: "#ffffff", instant: true, rotate: -90 },
];

export default {
  ...B,
  title: "Tiny Worlds, part 1",
  blurb: "From us down the water line: insects, microbes, cells, viruses and the molecules of life.",
  start: HUMAN,
  // the YouTube thumbnail (scripts/narration-poster.mjs; 2026-12-01): the water line from the cells down to DNA,
  // biology above it, chemistry below, the viruses on it (the narration's words)
  poster: { at: 3, cues: [{ t: 0, cam: { r: -5.2, m: -15.4, span: 6.8 }, dur: 0.1, drift: 0, labels: false, hl: [
    { ...WATER, draw: 0.01 },
    { text: "BIOLOGY", at: [-6.55, -13.3], size: 34, color: "#9fe8a8", instant: true },
    { text: "above the line", at: [-6.55, -13.62], size: 20, color: "#9fe8a8", instant: true },
    { text: "CHEMISTRY", at: [-4.15, -19.25], size: 34, color: "#9fd0ff", instant: true },
    { text: "below it", at: [-4.15, -19.57], size: 20, color: "#9fd0ff", instant: true },
    { obj: "Red Blood Cell", label: "red blood cell", place: "left", labelSize: 15, instant: true },
    { obj: "Bacterium", label: "bacteria", place: "right", labelSize: 15, instant: true },
    { obj: "COVID Virus", label: "viruses: on the line", place: "right", labelSize: 15, instant: true },
    { obj: "Ribosome", label: "ribosome", place: "left", labelSize: 15, instant: true },
    { obj: "DNA", label: "DNA", place: "left", labelSize: 15, instant: true },
  ] }] },
  cues: [
    { at: "this is a human", cam: HUMAN, dur: 0.1, drift: 0.15, units: true, unitsUntil: "one gram of water", clear: true,
      hl: [...AXES, { obj: "Human", label: "~2 m · ~100 kg", delay: 0.4 }] },
    { at: "close enough", hl: [...AXES, { obj: "Human", label: "rounded: it's a log chart" }] },
    { at: "measuring everything", hl: [{ obj: "Human", label: false }, { obj: "Cow", label: false, delay: 0.2 }] },
    // the spherical cow pops, unnamed (the author dropped the line, 2026-11-30)
    { at: "perfect sphere", offset: 0.3, swap: { Cow: "cow-spherical" }, pop: true,
      hl: [{ obj: "Human", label: "measured as a ball" }, { obj: "Cow", label: false, delay: 0.35 }] },
    // the ruler's other units lit while they're named, then the metric ones (the author, 2026-11-30)
    { ...cue("we use the metric units"), at: "our ruler shows", unitsUntil: "this diagonal line", unitsHl: ["1 inch", "1 foot", "1 oz", "1 lb"] },
    { ...cue("every unit fits"), at: "in metric it fits", unitsHl: ["1 cm", "1 meter", "1 gram", "1 kg"] },
    { ...cue("one gram of water"), unitsHl: ["1 cm", "1 gram"] },
    { ...cue("one diagonal line"), at: "this diagonal line", unitsHl: false },
    cue("denser and sinks"),
    cue("like a soccer ball"),
    { ...cue("most animals live"), at: "most animals will live" },
    { ...cue("mostly made of water"), at: "we are mostly water" },
    cue("smallest insects"),
    cue("single grain of sand"),
    cue("among the microorganisms"),
    cue("grain of pollen"),
    cue("red blood cell"),
    cue("then bacteria"),
    cue("almost all of microbiology"),
    { ...cue("a little to the left"), at: "a little bit to the left" },
    cue("centrifuge works"),
    cue("denser than water sink"),
    // biology above the line, chemistry below; the molecules; then back up to the viruses, right on the line
    // "Our chart is also a chart of sciences": the camera on its way to the line between them while it's said
    { at: "chart of sciences", cam: { r: -5.1, m: +(3 * -5.1 + 0.62).toFixed(2), span: 2 }, dur: 2.6, clear: true, hl: [WATER] },
    // each science named where it sits as it's said (the author, 2026-11-30): biology up the line, chemistry down it
    { at: "above this line", hl: [WATER, SCI_BIO] },
    { at: "below it we have", hl: [WATER, SCI_BIO, SCI_CHEM] },
    // one move from the line down to the antibodies, not two: the ribosome's flight was still on when the antibodies'
    // waypoint took over, a jump (the author, 2026-11-30: "1:17 there's a cut")
    { ...noCam(cue("kingdom of molecules")), at: "the ribosome" },
    { ...cue("antibodies"), cam: { ...cue("antibodies").cam, glide: false }, dur: 2.0 },
    cue("hemoglobin"),
    // DNA as the Powers of Ten zoom's 3D strand (1BNA), turning on its axis, in place of its faint picture (the author,
    // 2026-11-30: "put it rotating as the object's image"); public/narration/photos/dna-turn.mp4, one turn in 8 s
    // one eased move onto DNA, framed for the strand and its label (two glide waypoints 1.2 s apart overshot and came
    // back: the author, 2026-11-30)
    { ...cue("every one of us"), cam: { r: -6.72, m: -19.75, span: 2.4 }, dur: 2.2, hideIcons: ["DNA"], hl: [{ obj: "DNA", label: false }, DNA_TURN] },
    { ...noCam(cue("us dna")), hl: [...cue("us dna").hl, DNA_TURN] },
    { at: "in between those", hideIcons: null, cam: { r: -5.1, m: +(3 * -5.1 + 0.62).toFixed(2), span: 2 }, dur: 2.4, clear: true,
      hl: [WATER, { obj: "COVID Virus", label: false }, { obj: "Influenza", label: false, delay: 0.3 }, { obj: "Bacteriophage T4", label: "viruses", delay: 0.6 }] },
    { ...cue("far more than just a molecule"), at: "far more than simple chemistry" },
  ],
};

// =============================================================
// Scene: short-13-spinning-black-holes — "The black hole line is two lines" (rec116, the author's take of
// 2026-12-28; the cut is video/short-13-spinning-black-holes/edl.py, notes in video/sources/2026-12-27/NOTES.md, the idea in
// video/plans/spinning-black-holes.md and docs/black-hole-spin.md). A correction of the earlier videos: the line they drew is
// the one of a black hole that doesn't spin. The chart's edge is the horizon at maximum spin, half as wide, and it is that
// one which meets the Compton line at the Planck point.
// The chart is where everything happens; between "The Schwarzschild radius is about" and "a spinning black hole" the
// canvas over it has the escape speeds (src/narr-spin.js), and the black hole made there comes down onto the chart.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.
const FULL = { r: -2.2, m: -4.8, span: 74 }, APEX = [-32.79, -4.66], Q = -32.64;
const RED = "#ff6e6e", GOLD = "#ffd54f";
const nospin = (r) => [r, r + 27.828], edge = (r) => [r, r + 28.129];
const NOSPIN = { trend: [nospin(Q), nospin(26.9)], color: RED }, EDGE = { trend: [edge(APEX[0]), edge(26.9)], color: GOLD };
// (the line as the earlier videos had it, lying on the edge, and its slide to where 2GM/c² is)
const OLD = { trend: [edge(APEX[0]), edge(26.9)], color: RED };
const COMPTON = { line: "compton" };
const real = (names, o = {}) => names.map((obj, i) => ({ obj, delay: 0.15 * i, ...o }));
const PLANCK = { mark: APEX, label: "Planck point", place: "left", color: "#ffffff" };
const guide = (to, label, labelAt, o = {}) => ({ trend: [APEX, to], color: "#ffe9a3", dash: true, label, labelAt, ...o });

export default {
  title: "Spinning black holes",
  blurb: "A correction: black holes don't all sit on one line. They live between two, and the second one crosses the Compton line at the Planck point.",
  start: { r: 8.6, m: 36.4, span: 7.5 },
  icons: "all", pbhWindow: false, credits: 3,
  backing: "Mesmerize",   // (the black hole video's own track: this one goes back to it)
  sound: [
    { at: "Schwarzschild radius is actually over", fx: "drop", offset: 0.4 },
    { at: "become a black hole", fx: "drop", offset: 0.1 },
  ],
  cues: [
    // ── The mistake, and the chart ──
    { t: 0, cam: { r: 7.6, m: 35.4, span: 5.6, glide: true }, dur: 6.8, ease: "gentle", hl: [{ ...NOSPIN, label: "black holes" }] },
    { at: "So here’s a summary", offset: -0.4, cam: FULL, dur: 2.6, clear: true, hl: [{ line: "triangle", delay: 1.2 }] },
    { at: "It has mass", units: true, unitsFor: 5, hl: [{ axis: "right", label: "mass" }] },
    { at: "size and wavelength", hl: [{ axis: "right", label: "mass" }, { axis: "bottom", label: "size · wavelength" }] },
    { at: "energy, temperature", energyAxis: true, tempAxis: true, clear: true },
    { at: "also tells the history", energyAxis: false, tempAxis: false, hl: [{ density: 17.65, label: "a millionth of a second" }, { density: 1.14, label: "3 minutes", delay: 0.4 }, { density: -29.07, label: "now", delay: 0.8 }] },
    { at: "limited by the size", hl: [{ line: "horizon", label: "size of the universe" }] },
    { at: "quantum mechanics, and by", hl: [{ line: "horizon" }, { ...COMPTON, label: "quantum mechanics" }] },
    { at: "relativity. And that", hl: [{ line: "horizon" }, COMPTON, { line: "schwarzschild", label: "relativity" }] },
    { at: "is the black hole limit", hl: [{ line: "schwarzschild", label: "black hole limit" }] },
    // ── The black holes themselves: not on it ──
    { at: "Previously I said", offset: -0.4, cam: { r: 9.6, m: 37.7, span: 9 }, dur: 2.2, hl: [{ ...NOSPIN, label: "every black hole?" }, { dust: "blackhole", ticks: false, r: 3.4, color: "#ffd9a0", sweep: 1.2, delay: 0.9 }] },
    { at: "exactly on this line", cam: { r: 6.55, m: 34.6, span: 1.9 }, dur: 2.4, hl: [NOSPIN, { dust: "blackhole", ticks: false, r: 3.4, color: "#ffd9a0", sweep: 0.01 }] },
    { at: "not really true", hl: [NOSPIN, { dust: "blackhole", ticks: false, r: 3.4, color: "#ffd9a0", sweep: 0.01 }, ...real(["Cygnus X-1", "GRS 1915+105", "A0620-00"])] },
    // ── The Planck point ──
    { at: "But before I tell", offset: 0.2, labels: false, quiet: true, cam: { r: -32.45, m: -4.85, span: 3.4 }, dur: 4.4, ease: "gentle", clear: true },
    { at: "this vertex right", hl: [PLANCK] },
    { at: "one Planck mass", hl: [PLANCK, guide([-30.4, APEX[1]], "1 Planck mass", [-31.75, APEX[1]])] },
    { at: "one Planck length", hl: [PLANCK, guide([-30.4, APEX[1]], "1 Planck mass", [-31.75, APEX[1]], { draw: 0.01 }), guide([APEX[0], -8.4], "1 Planck length", [APEX[0], -6.5])] },
    { at: "exactly on the crossing", quiet: true, cam: { r: -32.4, m: -4.75, span: 2.6, glide: true }, dur: 4, hl: [PLANCK, { ...COMPTON, label: "Compton line", labelAt: [-31.75, -5.7], delay: 0.6 }, { ...OLD, label: "Schwarzschild radius", labelAt: [-32.0, -3.87], delay: 1.4 }] },
    { at: "it’s not", hl: [PLANCK, COMPTON, { ...OLD, draw: 0.01 }, { x: APEX, color: RED }] },
    { at: "it’s not", offset: 0.5, quiet: true, cam: { r: -32.57, m: -4.6, span: 1.6 }, dur: 2.6, drift: 0.02 },
    { at: "wrong by a factor", hl: [PLANCK, COMPTON, { ...OLD, draw: 0.01 }] },
    { at: "Schwarzschild radius is actually over", offset: 0.3, hl: [COMPTON, PLANCK, { ...OLD, draw: 0.01, slide: { dr: 0.301, dur: 1.1 }, label: "Schwarzschild radius", labelAt: [-32.1, -4.272], labelOffset: -34 }, { arrow: true, solid: true, from: { r: -32.68, m: -4.491 }, to: { r: -32.27, m: -4.491 }, color: GOLD, width: 4, label: "× 2", labelSize: 1.8, delay: 1.2 }] },
    { at: "deciding diameter versus", offset: 0.1, spin: "dia" },
    { at: "versus radius", offset: 0, spin: "rad" },
    { at: "But reality is actually", spin: "units-off", quiet: true, cam: { r: -32.1, m: -4.2, span: 4 }, dur: 6, ease: "gentle", hl: [COMPTON, { ...NOSPIN, draw: 0.01 }] },
    { at: "the solution makes", hl: [COMPTON, { ...NOSPIN, draw: 0.01 }, { ...EDGE, label: "?", labelAt: [-31.4, -3.27], size: 34, draw: 2.2 }, PLANCK] },
    // ── What the line is about: the speed needed to escape ──
    { at: "The Schwarzschild radius is about", spin: "esc" },
    { at: "planet. It depends", offset: 0.8, clear: true, cam: { r: 6.45, m: 34.42, span: 1.35 }, dur: 0.05, drift: 0, icons: false },
    { at: "depends on the mass", offset: 0.3, spin: "mass" },
    { at: "the distance you are", spin: "dist" },
    { at: "for every mass there", spin: "deep" },
    { at: "escape velocity is higher", offset: 0.5, spin: "light" },
    { at: "Therefore nothing in the", spin: "trap" },
    { at: "if you do compress", offset: 0, spin: "squeeze" },
    { at: "become a black hole", offset: 0.1, spin: "hole" },
    // ── What it holds ──
    { at: "But when we talk", spin: "talk" },
    { at: "all the mass it", spin: "masses" },
    { at: "also the energy", spin: "energy" },
    { at: "these are all the same", spin: "same" },
    { at: "object in space", offset: 0, spin: "turn" },
    { at: "that’s also energy", spin: "spinen" },
    // ── On the chart: the same size, more mass ──
    { at: "And a spinning black", offset: -0.4, spin: "chart", hl: [{ ...NOSPIN, label: "Schwarzschild radius", labelAt: [6.82, 34.648], labelOffset: -34, delay: 1.0 }] },
    { at: "pack more mass", offset: 0.3, spin: "pack" },
    { at: "the same size", offset: 0, spin: "size" },
    { at: "up to twice", spin: "twice" },
    { at: "exist beyond here", offset: -0.6, hl: [{ ...NOSPIN, draw: 0.01, label: "nothing beyond here?", labelAt: [6.82, 34.648], labelOffset: -34 }] },
    { at: "A black hole can only", spin: "limit", hl: [{ ...NOSPIN, draw: 0.01 }] },
    { at: "spin is measured", spin: "fspin" },
    { at: "mass, size and speed", spin: "fmass" },
    { at: "size and speed", spin: "fsize" },
    { at: "speed, which, of", spin: "fspeed" },
    { at: "the speed of light. And", spin: "c" },
    { at: "that draws this line", offset: 0.2, spin: "line", hl: [{ ...NOSPIN, draw: 0.01, label: "no spin", labelAt: [6.12, 33.948], labelOffset: -34 }, { ...EDGE, trend: [edge(4), edge(26.9)], label: "maximum spin", labelAt: [6.2, 34.329], draw: 1.6 }] },
    { at: "This is the real limit", hl: [{ ...NOSPIN, draw: 0.01, label: "no spin", labelAt: [6.12, 33.948], labelOffset: -34 }, { ...EDGE, trend: [edge(4), edge(26.9)], label: "the real limit", labelAt: [6.2, 34.329], draw: 0.8 }] },
    // ── The real ones, between the two; then all the way down to where they end ──
    { at: "So black holes don’t", offset: 0, spin: "leave", cam: { r: 6.62, m: 34.72, span: 2.1, glide: true }, dur: 3, hl: [{ ...NOSPIN, draw: 0.01, label: "no spin", labelAt: [7.05, 34.878], labelOffset: -34 }, { ...EDGE, draw: 0.01, label: "maximum spin", labelAt: [6.5, 34.629] }, { dust: "blackhole", ticks: false, r: 3.4, color: "#ffd9a0", sweep: 1 }] },
    { at: "they live between", hl: [{ ...NOSPIN, draw: 0.01, label: "no spin", labelAt: [7.05, 34.878], labelOffset: -34 }, { ...EDGE, draw: 0.01, label: "maximum spin", labelAt: [6.5, 34.629] }, { dust: "blackhole", ticks: false, r: 3.4, color: "#ffd9a0", sweep: 0.01 }, ...real(["Cygnus X-1", "LMC X-3"])] },
    { at: "since Planck units", offset: -0.3, icons: true, quiet: true, cam: { r: -32.42, m: -4.85, span: 2.6 }, dur: 5.6, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, { ...NOSPIN, draw: 0.01 }] },
    { at: "by gravity", hl: [{ ...EDGE, draw: 0.01 }, { ...NOSPIN, draw: 0.01 }, { text: "gravity", at: [0.5, 0.12], screen: true, size: 23, color: GOLD }] },
    { at: "quantum mechanics and the", hl: [{ ...EDGE, draw: 0.01 }, { ...NOSPIN, draw: 0.01 }, COMPTON, { text: "gravity", at: [0.5, 0.12], screen: true, size: 23, color: GOLD, instant: true }, { text: "+ quantum mechanics", at: [0.5, 0.165], screen: true, size: 23, color: "#4dd0e1" }] },
    { at: "the speed of light, it’s", hl: [{ ...EDGE, draw: 0.01 }, { ...NOSPIN, draw: 0.01 }, COMPTON, { text: "gravity", at: [0.5, 0.12], screen: true, size: 23, color: GOLD, instant: true }, { text: "+ quantum mechanics", at: [0.5, 0.165], screen: true, size: 23, color: "#4dd0e1", instant: true }, { text: "+ the speed of light", at: [0.5, 0.21], screen: true, size: 23, color: "#ffffff" }] },
    { at: "this line and the Compton", hl: [{ ...EDGE, draw: 0.8, label: "maximum spin", labelAt: [-32.0, -3.87] }, { ...NOSPIN, draw: 0.01 }, { ...COMPTON, draw: 0.8, label: "Compton line", labelAt: [-31.75, -5.7] }] },
    { at: "at the Planck point", hl: [{ ...EDGE, draw: 0.01, label: "maximum spin", labelAt: [-32.0, -3.87] }, { ...NOSPIN, draw: 0.01 }, { ...COMPTON, draw: 0.01, label: "Compton line", labelAt: [-31.75, -5.7] }, PLANCK] },
    // ── That point is the start of something bigger: out to the whole chart with the point on it, then back down to it, with
    // what it measures (the Planck units video follows on from here)
    { at: "And that point actually", offset: 0.1, quiet: true, cam: { r: -16, m: -2, span: 74, glide: true }, dur: 6, ease: "gentle", hl: [{ ...PLANCK, draw: 0.01 }, { line: "triangle", delay: 1.6 }] },
    { at: "allows us to do", offset: -0.3, quiet: true, cam: { r: -32.35, m: -5.6, span: 4.6, glide: true }, dur: 3.4, ease: "gentle", clear: true, hl: [PLANCK] },
    { at: "a truly universal", offset: 0, hl: [PLANCK, guide([-30.2, APEX[1]], "1 Planck mass", [-31.4, APEX[1]], { draw: 0.7 }), guide([APEX[0], -9.4], "1 Planck length", [APEX[0], -7.0], { draw: 0.7, delay: 0.5 })] },
  ],
};

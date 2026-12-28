// =============================================================
// Scene: short-14-planck-units — "A ruler for aliens" (rec115, the author's take of 2026-12-28, first half; the cut is
// video/short-14-planck-units/edl.py, the script video/scripts/planck-units-2026-12-28.md, notes in video/sources/2026-12-28/NOTES.md).
// The chart is built up as the units are: size and mass at our own scale, the Earth, water; then the two limits followed down to
// where they meet. What isn't on the chart is drawn over it by src/narr-planck.js (`spin:` phases, `overlay: "planck"`).
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.
const APEX = [-32.79, -4.66], RED = "#ff6e6e", CYAN = "#4dd0e1", GOLD = "#ffd54f";
const edge = (r) => [r, r + 28.129], EDGE = { trend: [edge(26.9), edge(APEX[0])], color: RED }, COMPTON = { line: "compton" };
const PLANCK = { mark: APEX, label: "Planck point", place: "above", color: "#ffffff", bare: true, gap: 22, dx: -12 };
const v = (r, label, at, o = {}) => ({ trend: [[r, -3.6], [r, 7.2]], color: GOLD, label, labelAt: [r, at], draw: 0.5, ...o });
const text = (s, y, color, o = {}) => ({ text: s, at: [0.5, y], screen: true, size: 26, color, ...o });

export default {
  title: "A ruler for aliens",
  blurb: "If you had to agree on units with an alien, what would you base them on? Tiny black holes.",
  overlay: "planck",
  start: { r: 0.9, m: 2.2, span: 7 },
  // the chart is there from the start, empty and black, and is built up: things as we pull back, water and the grid at the kilogram, the
  // painting, the limits and the rest at "But we want one" (the author, 2026-12-28)
  bgStart: 0, edgesStart: 0, gridStart: 0, thingsStart: 0,
  icons: "all", pbhWindow: false, credits: 3,
  backing: "Mesmerize",
  zoom: { timeline: "planck" },
  sound: [{ at: "tiny black holes", fx: "drop", offset: 0.2 }],
  cues: [
    // ── the powers-of-ten zoom under it: out from Earth to Andromeda, a line between us (tools/powers-of-ten/timeline-planck.js)
    { t: 0, spin: "alien", quiet: true, cam: { r: 0.9, m: 0.95, span: 5.3 }, dur: 14, ease: "gentle", zoom: { show: true, fade: 0.01 } },
    { at: "communicate to an alien", spin: "signal", zoom: { mark: "signal" } },
    { at: "far-out galaxy", spin: "galaxy", zoom: { mark: "galaxy" } },
    { at: "what would you base", spin: "ask", zoom: { mark: "ask" } },
    { at: "I think the answer", spin: "ans" },
    { at: "tiny black holes", spin: "tiny", zoom: { show: false, fade: 0.3 } },
    // (the axes are the chart's own, brought in one at a time)
    // ── us, on black: what we measured with, each at its size; then the mass axis and what we weighed with
    { at: "Historically when we", offset: -0.5, spin: "hist", quiet: true, cam: { r: 0.9, m: 0.95, span: 5 }, dur: 9, ease: "gentle" },
    { at: "Historically when we", offset: 0.5, spin: "axis", units: true, unitsUntil: "But we want one", rulers: { size: 1, dur: 1.2 } },
    { at: "a finger", spin: "finger" }, { at: "a foot", spin: "foot" }, { at: "a stride", spin: "stride" },
    { at: "And mass is based", offset: -0.2, spin: "mass", rulers: { mass: 1, dur: 1.2 }, quiet: true, cam: { r: 0.9, m: 1.2, span: 5.8 }, dur: 3.4, ease: "gentle" },
    { at: "a barley grain", offset: -0.1, spin: "barley" }, { at: "or a stone", offset: 0.1, spin: "stone" },
    // ── the metre and the kilogram: the chart comes up, over to the Earth and into it; then water
    { at: "The metric system attempted", offset: -0.2, spin: "metric", clear: true, things: { to: 1, dur: 1.6 }, quiet: true, cam: { r: 4.4, m: 13.6, span: 18 }, dur: 3.4, ease: "gentle" },
    { at: "The meter was based", offset: -0.9, spin: "earth", quiet: true, cam: { r: 8.805, m: 27.776, span: 3.4 }, dur: 2, ease: "gentle" },
    { at: "based on the size of Earth", offset: 0.4, spin: "metre" },
    // out of the Earth, and the swipe down the water line that took us from the star to the neutron (long-02-middle)
    { at: "And the kilogram", offset: -0.45, spin: "kg" },
    { at: "And the kilogram", offset: 0.1, quiet: true, cam: { r: 1.0, m: 3.1, span: 4.6, whip: true, overshoot: 0.15 }, dur: 0.95 },
    { at: "on the meter and on water", offset: 0.1, quiet: true, cam: { r: 0.95, m: 3.0, span: 4.1 }, dur: 5, ease: "gentle" },
    { at: "and on water", grid: { to: 1, dur: 0.9 }, hl: [{ line: "water", label: "water" }, { obj: "1 Liter of Water", label: false }, { text: "1 liter\n= 1 kilogram", at: [1.75, 2.35], size: 19, color: "#9ff3ff", delay: 0.3 }] },
    // ── somewhere anyone could measure
    { at: "But we want one", offset: 0, spin: "one", bg: { to: 1, dur: 2.6 }, edges: { to: 1, dur: 2.6 }, clear: true, quiet: true, cam: { r: 4, m: 24, span: 26 }, dur: 6, ease: "gentle" },
    { at: "So we need to find", quiet: true, cam: { r: 7.5, m: 35.4, span: 9 }, dur: 7.4, ease: "gentle" },
    // ── the first limit, followed down
    { at: "talking about black holes", hl: [EDGE] },
    { at: "a limit on how much", hl: [{ ...EDGE, draw: 0.01 }, text("too much mass, too small", 0.13, RED, { size: 20 })] },
    { at: "it becomes a black hole", hl: [{ ...EDGE, draw: 0.01 }, text("a black hole", 0.13, RED)] },
    { at: "The less mass", offset: -0.4, quiet: true, cam: { r: -15, m: 9, span: 26 }, dur: 4.4, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, text("less mass, smaller", 0.13, RED)] },
    // ── the second, followed up
    { at: "There is a similar", offset: 0.2, quiet: true, cam: { r: -15.5, m: -17, span: 26 }, dur: 3.2, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, COMPTON] },
    { at: "The more massive", offset: 0.1, quiet: true, cam: { r: -28, m: -6.5, span: 15 }, dur: 4.6, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, text("more mass, shorter wave", 0.13, CYAN, { size: 20 })] },
    // ── the corner
    { at: "Where the two lines", offset: 0.4, quiet: true, cam: { r: -32.1, m: -4.8, span: 4.2 }, dur: 6, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, COMPTON] },
    { at: "only theoretical", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, text("in theory", 0.13, "#ffffff")] },
    { at: "the most massive", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, text("the heaviest particle", 0.13, "#ffffff", { size: 22 })] },
    { at: "Quantum mechanics forbids", quiet: true, cam: { r: -32.2, m: -4.8, span: 3.4 }, dur: 12, ease: "gentle", hl: [{ ...COMPTON, label: "Compton line", labelAt: [-31.9, -5.55] }, text("not lighter", 0.105, CYAN), text("quantum mechanics", 0.15, CYAN, { size: 19 })] },
    { at: "relativity forbids", hl: [{ ...EDGE, draw: 0.4 }, text("not heavier", 0.105, RED), text("relativity", 0.15, RED, { size: 19 })] },
    { at: "and the two together", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, text("not smaller", 0.105, "#ffffff"), text("both", 0.15, "#ffffff", { size: 19 })] },
    { at: "This is the Planck", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, PLANCK] },
    // ── the units it gives
    // (the point stays where it is on the chart: the chart moves over to make room, and dims)
    { at: "And from here we can", quiet: true, cam: { r: -31.23, m: -5.23, span: 4.2 }, dur: 1.9, ease: "gentle", clear: true, spin: "extract" },
    { at: "length mass time energy", spin: "u1" }, { at: "mass time energy", spin: "u2" }, { at: "time energy temperature", spin: "u3" }, { at: "energy temperature And", spin: "u4" }, { at: "temperature And by", spin: "u5" },
    { at: "by that definition", offset: 0.6, spin: "const" },
    { at: "It may be impossible", spin: "imposs", quiet: true, cam: { r: -32.3, m: -4.75, span: 2.2 }, dur: 5, ease: "gentle", hl: [{ ...EDGE, draw: 0.01 }, COMPTON, PLANCK, text("impossible to make?", 0.13, "#ffffff")] },
    { at: "But if you can measure", spin: "calc", quiet: true, cam: { r: -32.1, m: -4.8, span: 4 }, dur: 8, ease: "gentle", clear: true },
    { at: "the gravitational constant", spin: "cG" }, { at: "and Planck’s constant", spin: "ch" }, { at: "then you can calculate", spin: "where" },
    // ── day to day (the chart goes back to our size under it)
    { at: "This would be a", spin: "daily", quiet: true, cam: { r: 1.4, m: 3.4, span: 5.5 }, dur: 5.2, ease: "gentle" },
    { at: "because we don’t even", offset: 0.1, spin: "pre" },
    { at: "The largest one", offset: -0.1, spin: "quetta", cam: { r: 1.4, m: 3.6, span: 4.6 }, dur: 22, ease: "gentle" },
    { at: "one followed by", offset: -0.1, spin: "zeros" },
    { at: "And the inverse", offset: 0.2, spin: "quecto" },
    { at: "To measure the size", offset: 0.2, spin: "person" },
    { at: "room temperature", spin: "room" }, { at: "Food would be", spin: "food" }, { at: "speed in nanoplancks", spin: "speed" }, { at: "your weight", spin: "weight" },
    // ── the four scales
    { at: "This happens because", offset: 0.1, spin: "scales", quiet: true, cam: { r: -6, m: 0, span: 60 }, dur: 20, ease: "gentle" },
    { at: "The length is", spin: "sLen" }, { at: "the Planck time is", spin: "sTime" }, { at: "but temperature is", spin: "sTemp" }, { at: "Mass on the other", spin: "sMass" }, { at: "It’s right in the", spin: "sMid" },
    { at: "So why are those", offset: 0.9, spin: "sOff", labels: false, quiet: true, cam: { r: -2.2, m: -4.8, span: 78 }, dur: 6, ease: "gentle" },
    { at: "some at the max", hl: [{ line: "triangle" }] },
    { at: "And in fact the", offset: 0.1, clear: true, spin: "flip", quiet: true, cam: { r: -2.2, m: -4.8, span: 84 }, dur: 5, ease: "gentle" },
  ],
};

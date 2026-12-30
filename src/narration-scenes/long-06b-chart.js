// Long video 4, chapter 2: the chart (rec117): short-11-temperature-chart on the new words, horizontal, from the size chart on (what
// comes before is the 3D chart since 2026-12-30: long-06a-water); the upright line opens into the chart right after the atomic nuclei
// (the author, in the take), everything finds its place on it, and it turns: the triangle, from which long-06c-forces dives.
import OBJECTS from "../objects.json";
import base from "./short-11-temperature-chart.js";
const AT = { "Most of life": "Most of the life", "Below it freezes": null, "above it boils": null, "Past 6": "Past six", "there are no molecules": "hold molecules", "This is plasma": "This is now plasma",
  "tens of thousands": "At ten thousand", "in here we have": "and in here we have", "The proton, however": "But the proton", "The mass is up": "Its mass is up",
  "here are all the other": "and here it is with", "since we now have": "In fact, since", "Here's hydrogen": null, "Turns out we've": null, "This is the real": null, "a triangle": null, "it contains everything": null, "planets": null, "black holes": null,
  "the whole universe": null, "as it will become": null, "as it was in": null, "because this is also": null };
// the camera of a wide frame: the same temperatures from top to bottom, the line where the wide frame's columns put it (its share of
// the width for each of the tall frame's), so the chart's edge stays under the ruler
const TS = 1.96, R2 = Math.SQRT1_2, FXW = [[0.195, 0.181], [0.315, 0.267], [0.468, 0.38], [0.186, 0.176]];
const wide = (c) => { const d = (c.r + c.m + 37.454) / 2, fx = 0.5 - d * TS / (c.span * R2), f = FXW.reduce((a, b) => (Math.abs(b[0] - fx) < Math.abs(a[0] - fx) ? b : a))[1], span = c.span * (16 / 9) ** 2, e = (0.5 - f) * span * R2 / TS;
  return { ...c, r: +(c.r - d + e).toFixed(3), m: +(c.m - d + e).toFixed(3), span: +span.toFixed(2) }; };
// temperature k at mid-height, `dec` decades from top to bottom, the line at `fx`
const TATW = (k, dec, fx = 0.176) => { const m = Math.log10(k) - 36.81, span = Math.SQRT2 * TS * (16 / 9) * dec, e = (0.5 - fx) * span * R2 / TS; return { r: +(-37.454 - m + e).toFixed(3), m: +(m + e).toFixed(3), span: +span.toFixed(2), glide: true }; };
export const TAT0 = (k, dec, fx = 0.468) => { const m = Math.log10(k) - 36.81, span = Math.SQRT2 * TS * (9 / 16) * dec, d = (0.5 - fx) * span * R2 / TS; return { r: +(-37.454 - m + d).toFixed(3), m: +(m + d).toFixed(3), span: +span.toFixed(2), glide: false }; };
const key = (c) => (Array.isArray(c.at) ? c.at[0] : c.at);
// while the chart lies on its side its names would run over each other: only these, one for each thing the voice names
const SHOWN = new Set(["Hydrogen", "Carbon", "Uranium", "HIV", "Bacterium", "Red Blood Cell", "Pollen Grain", "Ant", "Human", "Blue Whale", "Great Pyramid", "Mt. Everest", "Moon", "Earth", "Jupiter", "Sun", "Betelgeuse", "Milky Way", "Laniakea"]);
const FEW = [...new Set((Array.isArray(OBJECTS) ? OBJECTS : OBJECTS.objects).map(o => o.name).filter(n => !SHOWN.has(n))), "Bosons & Quarks", "Leptons & Quarks", "Leptons, Quarks & Bosons", "Bacteria & Viruses", "Stars", "Bosons"];
const all = base.cues.map(c => { const k = key(c), n = c.cam ? { ...c, camWide: wide(c.cam) } : c; if (!k) return n; if (AT[k] === null) return null; const o = AT[k] ? { ...n, at: AT[k] } : n; return k === "it turns out" ? { ...o, hideLabels: FEW } : o; }).filter(Boolean);
// it takes over from the 3D chart seen from straight above, every ruler named so far already there
const cues = [...all.filter(c => c.t >= 9998), { t: -9, energyAxis: true, tempAxis: true, energyFade: 0, glowAxis: true, energyCol: "energy", massCol: true, dial: null, dialOff: true, field: ["chart"], tempMarks: false },
  ...all.slice(all.findIndex(c => key(c) === "For every particle")).map(c => (key(c) === "For every particle" ? { ...c, cam: TAT0(5e11, 4.6), camWide: wide(TAT0(5e11, 4.6)), offset: 0.7, dur: 5.5, ease: "gentle" } : c))];
const W = (16 / 9) ** 2, OUTW = { r: -2.2, m: -4.8, span: 80 * W }, cw = (c, v) => ({ cam: { ...v, span: v.span / W }, camWide: v, ...c });
const BIGTAG = { arrow: true, solid: true, width: 4, color: "#ffd54f", labelPos: "start", labelSize: 2.1, draw: 0.8 };
const NOW = { ...BIGTAG, from: { r: 12, m: 41 }, to: { obj: "Our Universe" }, label: "the universe now", labelAnchor: "end", labelDx: -6, labelDy: 18 };
const FUTURE = { ...BIGTAG, from: { r: 46, m: -30 }, to: { obj: "Heat Death" }, label: "its future", labelAnchor: "start", labelDx: 8 };
const BEGIN = { ...BIGTAG, from: { r: -50, m: 14 }, to: { r: -32.79, m: -4.66, mark: true }, label: "the beginning", labelAnchor: "middle", labelDy: -10 };
const H1 = { density: 17.65, label: "a millionth of a second" }, H2 = { density: 1.14, label: "3 minutes" }, H3 = { density: -29.07, label: "now" };
export default { ...base, title: "This is a temperature chart", credits: 0, poster: undefined, bare: { ...base.bare, goesOn: true }, start: { ...wide(TAT0(2.5e11, 5)), span: TAT0(2.5e11, 5).span },
  cues: [...cues,
    { at: "In fact, since", offset: 0.5, field: ["chart", { t0: 400, proton: true, own: true, nuclei: "done", fade: true, until: 12.6, names: [["atoms", -8.276, -23.78, 4.8, 46], ["humans", 1.93, 4.9, 7.3, 46], ["animals", 3.13, 8.18, 8.0, 92], ["planets", 8.8, 27.78, 8.5, 62], ["stars", 10.84, 33.3, 9.0, 142], ["galaxies", 22.7, 44.93, 9.45, 72]] }] },
    cw({ at: "Other atoms", offset: -0.4, hideObjects: [], dur: 2, ease: "gentle" }, TATW(1e12, 20)),
    cw({ at: "humans, animals", offset: -0.9, dur: 3, ease: "gentle" }, TATW(3e16, 40)),
    cw({ at: "stars, galaxies", offset: -1.2, dur: 3.2, ease: "gentle" }, TATW(1e4, 70)),
    // ── the whole chart, still on its side, turns upright: the triangle ──
    cw({ at: "This is the real", offset: -1.0, reveal: "turn", hideLabels: null, dur: 2.8, ease: "gentle" }, { r: -2.2, m: -4.8, span: 74 * W }),
    cw({ at: "It contains the whole", offset: -0.2, dur: 3.5, ease: "gentle", hl: [NOW] }, OUTW),
    { at: "as it will become", offset: -0.2, hl: [NOW, FUTURE] },
    { at: "as it was in", offset: -0.2, hl: [NOW, FUTURE, BEGIN] },
    // ── history, forwards, then back: the lines come in as the universe thins, and go again as we roll it back ──
    { at: "Because this is also", offset: -0.2, hl: [BEGIN, H1] },
    { at: "history of a cooling", offset: 0, hl: [BEGIN, H1, H2] },
    { at: "of decreasing density", offset: 0, hl: [BEGIN, H1, H2, H3] },
    { at: "increase temperature", offset: 0, hl: [BEGIN, H1, H2] },
    { at: "we are rolling back", offset: 0, hl: [BEGIN, H1] },
  ] };

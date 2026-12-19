// =============================================================
// Scene: long-03-lower-limit — the picture over the lines the author recorded for the long video on 2026-12-18
// (rec103), which sit in the gaps between the Shorts' pieces (video/cuts/long-03-lower-limit.json; the pieces keep
// their own scenes). Keyed to the cut's own words.
//   · the 137 line, after "the size comes from its cloud of electrons": hydrogen and the electron in one frame, the
//     chart's own fine-structure bracket: dotted guides from the electron's wavelength and from the atom's size, the
//     double arrow between them (the author, 2026-12-19; src/main.js drawAlphaBracket, redrawn here at the videos' size);
//   · the neutron-star line, after "it's called a neutron star": down the neutron-density line, in one move, to the
//     third edge, where the neutron, the proton and the other nuclei sit on it;
//   · the wavelengths' ending and "On the chart, all that light lives on one line": the seven colours apart, then
//     each at its wavelength on the line.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

const COMPTON = { line: "compton" };
const RHO_N = { density: 14.36, label: "neutron density" };
const H = { obj: "Hydrogen", label: "hydrogen", place: "right" }, EL = { obj: "Electron", label: "the electron's wavelength", place: "left" };
// (hydrogen's Bohr radius over the electron's reduced Compton wavelength is 1/α = 137.036)
const GOLD = "#ffd678", MID = -25.4;
const GUIDES = [
  { arrow: true, dots: true, width: 2, color: GOLD, from: { r: -10.413, m: -27.04 }, to: { r: -10.413, m: MID }, padStart: 16, padEnd: 9, draw: 0.9 },
  { arrow: true, dots: true, width: 2, color: GOLD, from: { r: -8.276, m: -23.78 }, to: { r: -8.276, m: MID }, padStart: 30, padEnd: 9, draw: 0.9 },
];
const TIMES = { arrow: true, solid: true, both: true, width: 3, color: GOLD, from: { r: -10.413, m: MID }, to: { r: -8.276, m: MID }, padStart: 2, padEnd: 2,
  label: "137 times wider", labelSize: 1.5, sub: "1/α = 137.0359…", delay: 0.7, draw: 0.9 };
// nuclei at 1.2 fm × A^(1/3): helium-4, carbon-12, iron-56, uranium-238
const NUCLEI = [[-12.72, -23.18, "helium"], [-12.56, -22.70, "carbon"], [-12.34, -22.03, "iron"], [-12.13, -21.40, "uranium"]]
  .map(([r, m, label], i) => ({ mark: [r, m], label, place: "right", color: "#ffd54f", delay: 0.25 * i }));
const NP = [{ obj: "Neutron", label: "neutron", place: "left" }];
const PR = { obj: "Proton", label: "proton", place: "right" };

// the chart's own seven kinds of light, grown, for the split balls to land on (narration.js, drawSpectrum); BALL: the
// explorer's whole ball's width at the wavelengths' end, as a share of the frame's height
const LIGHTS = ["Gamma Ray", "X-ray", "Ultraviolet", "Visible Light", "Infrared", "Microwave", "FM Radio"].map(obj => ({ obj, label: false, grow: 3, instant: true }));
const BALL = 0.62;
const T = (text, at, size, color) => ({ text, at, size, ...(color ? { color } : {}), instant: true });
export default {
  // the thumbnail, in the Upper and Outer Limit's style (their titles are laid over the still afterwards)
  posterWide: { at: 3, set: { iconSize: 34 }, cues: [{ t: 0, cam: { r: -9.0, m: -24.3, span: 16 }, dur: 0.1, drift: 0, bg: { to: 1, dur: 0.01 }, hl: [
    { line: "compton", label: "nothing can be smaller than this", size: 11, labelAt: [-12.5, -24.3], labelOffset: -14, instant: true },
    T("atoms", [-7.1, -22.9], 9, "#e0e0e0"),
    T("atomic nuclei", [-11.2, -22.4], 9, "#ffd54f"),
    { obj: "Hydrogen", label: false, grow: 2, instant: true },
    T("electron", [-9.6, -27.0], 9, "#6fe3ff"),
    T("light", [-8.2, -28.0], 9, "#ffd54f"),
  ] }] },
  keepExplorer: true,   // the explorer stays up past the wavelengths' end: this scene fades it out, on the chart
  cues: [
    { at: "In hydrogen, that cloud", offset: -0.4, cam: { r: -9.4, m: -25.6, span: 3.4 }, camWide: { r: -9.35, m: -25.9, span: 10 }, dur: 2.6, drift: 0.03, hl: [H, EL] },
    { at: "137 times wider", offset: -0.9, hl: [H, EL, ...GUIDES, TIMES] },
    // up the periods, between the pieces' own two shots (short-06b-atoms.js CLIMB): the camera keeps climbing and closing in
    { at: "until a new shell", offset: -0.6, cam: { r: -7.95, m: -22.2, span: 2.5, glide: true }, camWide: { r: -7.98, m: -22.12, span: 1.5, glide: true }, dur: 3.2 },
    { at: "everything is connected", offset: -0.5, hl: [RHO_N, { obj: "PSR J0740+6620", label: "neutron star" }] },
    { at: "if we follow down", cam: { r: -12.5, m: -22.9, span: 1.6 }, camWide: { r: -12.4, m: -22.95, span: 7 }, dur: 5.4, ease: "gentle", drift: 0.02 },
    { at: "you find the neutron", offset: -0.2, hl: [RHO_N, COMPTON, ...NP] },
    { at: "and the proton", offset: -0.1, hl: [RHO_N, COMPTON, ...NP, PR] },
    { at: "all the other atomic nuclei", offset: -0.3, hl: [RHO_N, COMPTON, ...NP, PR, ...NUCLEI] },
    // ── the wavelengths' ending: the ball of all the light comes apart into its seven colours, side by side (the
    // author, 2026-12-18: "separate them in the seven"), which then go to their wavelengths on the third edge as the
    // chart comes back under them, and the next chapter goes on down that line ──
    // out of the chart and into the explorer through black (the author, 2026-12-19: "crossfade to black between these
    // scenes"); the explorer is whole under the black before it lifts
    { at: "leave the chart", offset: 0.5, black: true, fade: 1.3 },
    { at: "Have you ever thought", offset: -1.9, explorer: { show: 1, fade: 0.1 } },
    { at: "Have you ever thought", offset: -1.6, black: false, fade: 1.5 },
    { at: "We might never know", offset: 0, explorer: { split7k: 0.3, split7ball: BALL, dur: 0.05 } },
    { at: "We might never know", offset: 0.4, explorer: { guides: 0, lyNames: 0, dur: 1 } },
    { at: "We might never know", offset: 0.8, explorer: { split7: 1, ease: "inOut", dur: 5 } },
    { at: "On the chart, all that light", offset: -0.6, cam: { r: -4.3, m: -33.15, span: 12 }, camWide: { r: -4.3, m: -33.6, span: 30 }, dur: 0.1, drift: 0, clear: true, hl: [COMPTON, ...LIGHTS] },
    { at: "On the chart, all that light", offset: -0.2, explorer: { split7to: 1, ease: "inOut", dur: 2.6 } },
    { at: "On the chart, all that light", offset: 2.2, explorer: { show: 0, fade: 1.6 } },
  ],
};

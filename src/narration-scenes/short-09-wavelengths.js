// =============================================================
// Scene: short-09-wavelengths — Wavelengths, the Short all in the spectrum explorer (script: video/scripts/
// to-record-2026-12-01.md, part 2; take: Wavelength take 1, rec82, 2026-12-01, cut in video/short-09-wavelengths/).
// Earth and the sky band by band, then the zoom out on a log distance scale, and where each kind of light comes from.
// The explorer's moves are video 7's (short-07-wavelengths), keyed to this take's words; the Compton line stays as the
// explorer's spectrum bar, the camera following the selector along it.
// =============================================================
// Field reference: docs/narration.md, "Scene fields" (the `explorer` cues: src/narration.js, "the spectrum explorer").

// The RGB selector on the sky's bar (29 bands, 0 = 408 MHz … 28 = gamma 3–300 GeV): `c` is the green channel's band
const BAND = {
  radio: 1, cmb: 5, coldDust: 11, heat: 16, nearIR: 19,
  infraredAsRed: 21, visible: 22, uvAsBlue: 23, uv: 24, xray: 25.5, gamma: 27,
};
// the Compton line across the top half, the explorer's Earth in the middle below it (as in video 7)
const lineView = (r, span, glide = false, k = 0.36) => ({ r, m: -r - 37.454 - k * span, span, glide });
const LINEVIEW = lineView(-5, 15);
const ORBIT_RATE = 0.034;   // rad/s: the camera goes round a still Earth, eastward
// (the orbit puts longitude −60°, the Amazon, in front at 19 s, "the forest would light up": the author, 2026-12-02,
// it was over the Pacific; video 7's 5.05 at its own 90 s)
const EARTH = { view: "inside", yaw: -2.5666, pitch: 0.835, orbit: 5.05 - ORBIT_RATE * 19, gmst: 0.035, ezoom: 0.38 };
const LOG_UNIT = Math.log10(1000 / 9.4607e12);   // the Cloud's log radius, from 1,000 km
const ZOOM_OUT_LABELS = (n) => Object.fromEntries([["Earth", "Earth"], ["Proxima Centauri · 4.2 light-years", "nearby stars"],
  ["Milky Way", "Milky Way"], ["edge", "observable universe"]].slice(0, n));

export default {
  title: "Wavelengths",
  blurb: "Earth and the sky in every kind of light, from gamma rays to radio, and how far each kind of light has come to reach us.",
  start: lineView(-5, 15, false, 0.47),
  credits: 3,
  backing: "Relaxing Piano Music",
  // the spectrum as a radio dial up the left edge, not the chart's diagonal (the author, 2026-12-02)
  tuner: true,
  explorer: { ...EARTH, c: BAND.visible, s: 1, exposure: 0.9, rings: false, labels: {}, spin: ORBIT_RATE },

  cues: [
    // ── Earth and the sky, band by band ──
    { at: "Here's Earth", offset: -0.6, explorer: { show: true, fade: 0.5 } },
    { at: "the stars behind it", explorer: { ezoom: 0.62, dur: 18 } },
    { at: "thin slice", cam: lineView(-4.85, 3, false, 0.47), dur: 4 },
    { at: "tuned a little", explorer: { c: BAND.infraredAsRed, dur: 2.2 } },
    { at: "Turned the other way", explorer: { c: BAND.uvAsBlue, dur: 2 } },
    { at: "In ultraviolet", cam: lineView(-6, 6, true), explorer: { c: BAND.uv, s: 0.6, dur: 2 } },
    { at: "Further up", cam: lineView(-8.5, 11, true), explorer: { c: BAND.xray, s: 0.5, ezoom: 1.1, aurora: 1, dur: 3 } },
    { at: "In gamma rays", cam: lineView(-10, 13, true), explorer: { c: BAND.gamma, s: 1, aurora: 0, dur: 3 } },
    { at: "go back down", cam: lineView(-3.5, 9, true), explorer: { c: BAND.heat, ezoom: 0.75, dur: 4 } },
    { at: "And in the sky", explorer: { c: BAND.nearIR, ezoom: 1.25, dur: 3 } },
    { at: "the dust itself", cam: lineView(-2.6, 9, true), explorer: { c: BAND.coldDust, dur: 3 } },
    { at: "In microwaves", cam: lineView(-1, 11, true), explorer: { c: BAND.cmb, ezoom: 0.85, dur: 3 } },
    { at: "afterglow of the Big Bang", explorer: { ezoom: 1.5, dur: 4 } },
    { at: "radio wavelength", cam: lineView(-0.4, 12, true), explorer: { c: BAND.radio, ezoom: 1.2, dur: 3 } },

    // ── How far is the light from? ──
    { at: "very different distances", cam: LINEVIEW, dur: 3, explorer: { c: BAND.visible, ezoom: 0.9, dur: 2.5 } },
    { at: "log scale", explorer: { view: "cloud", xfade: 4, radius: "log", unit: LOG_UNIT, bright: "lin", line: 0.35, dur: 3 } },
    { at: "If Earth is this big", explorer: { rings: "ly" } },   // light-distance rings, the places as dotted rings (the author, 2026-12-02)
    { at: "the Moon", explorer: { ezoom: 1.86, dur: 3 } },
    { at: "The Sun", explorer: { ezoom: 2.5, dur: 2.5 } },
    { at: "nearest stars", explorer: { ezoom: 3.6, dur: 3 } },
    { at: "our galaxy", explorer: { ezoom: 5.6, dur: 2.5 } },
    { at: "observable universe", explorer: { ezoom: 8.8, dur: 4 } },

    // ── Every wavelength from its own place ──
    // zoomed all the way out: only the Milky Way and the 1 ly, 1,000 ly, 1 million ly, 1 billion ly rings keep their names, at half
    // opacity; every other ring to 10% (the author, 2026-12-02 and 12-03)
    { at: "through the spectrum again", explorer: { c: BAND.visible, line: 1, lyNames: 0, dur: 2 } },
    { at: "Infrared reaches further", explorer: { c: BAND.nearIR, dur: 2.5 } },
    { at: "Gamma rays come from", cam: lineView(-8.5, 15), dur: 3, explorer: { c: BAND.gamma, dur: 3 } },
    { at: "microwaves come from", cam: lineView(-1, 11, true), explorer: { c: BAND.cmb, dur: 2.5 } },
    { at: "Every wavelength", cam: LINEVIEW, dur: 4, explorer: { c: BAND.visible, ezoom: 7.5, dur: 4 } },
  ],
};

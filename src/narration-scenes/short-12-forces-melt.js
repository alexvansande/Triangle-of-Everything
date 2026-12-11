// =============================================================
// Scene: short-12-forces-melt — "How the forces melt" (rec98, the author's take of 2026-12-11, 13:47; the cut is
// video/short-12-forces-melt/edl.py, notes and the author's spoken directions in video/sources/2026-12-11/NOTES.md,
// the plan in video/plans/thermometer-two-videos.md). The thermometer's second half as its own video: every force
// is a field of little circles, thick ones thinned by heat, up to the ceiling made of gravity; there the chart turns
// back upright, the two lines meet at the triangle's apex, and it does one thing: one very big bang.
//
// The author's directions in the take: open on the fractal background with "the little circles forming in the shape
// of a fish", the temperature ruler coming only when the temperature range is named; the forces in the Dance of the
// Forces' colours, joining "in one big white wave" with "a little aberration"; the proton as "little color balls that
// sit on a hole" in the strong field, which closes when it melts; at the top the two lines "meet at a right angle,
// and then slowly we turn it 45 degrees and start zooming away as we show the triangle … very slowly in the
// beginning … I want the transition to be very soft"; and after the bang "we zoom out from the triangle and then we
// just shine and glow. Check how we are doing it on the main app" (the app's Big Bang: cue `bang`).
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

const LOGK = 36.81, TURN_SCALE = 1.96;
const mOf = (k) => Math.log10(k) - LOGK;
// a frame of the turned chart: temperature k at mid-height, `dec` decades of temperature from top to bottom of a
// 9:16 frame, the line at `fx` of the frame's width (as short-11-temperature-chart's)
const TAT = (k, dec, fx = 0.195, o = {}) => { const m = mOf(k), span = Math.SQRT2 * TURN_SCALE * (9 / 16) * dec, d = (0.5 - fx) * span * Math.SQRT1_2 / TURN_SCALE;
  return { r: +(-37.454 - m + d).toFixed(3), m: +(m + d).toFixed(3), span: +span.toFixed(2), glide: true, ...o }; };
const M = (k, ruler, label) => ({ k, ruler, label });
const BOIL = M(373.15, "100 °C"), FREEZE = M(273.15, "0 °C");
const FX = 0.195, HOLD = { glide: false };
// the forces' colours, as in the Dance of the Forces (the author, in the take: "we need to see the colors from the
// dance of the forces video … they will all connect together and blend in white")
// (the author, 2026-12-11: "Make electromagnetic force as cyan, strong force is yellow, weak force is magenta … The
// Higgs field is light purple": screened together the three make white)
const EMC = [0, 229, 255], STRONGC = [255, 232, 0], WEAKC = [255, 0, 220], GRAVC = [255, 171, 64], WHITE = [255, 255, 255];
const RGB = { em: EMC, weak: WEAKC, strong: STRONGC, gravity: GRAVC };
const EMF = { thick: 0, rgb: EMC, solid: true };           // the electromagnetic field, running free
const HG = { rgb: [196, 170, 255], solid: true };   // the Higgs field, frozen: light purple
const HIGGS_K = M(1.86e15, "2 × 10¹⁵ K"), LHC = M(1.6e17, "10¹⁷ K"), GUT = M(1.6e29, "10²⁹ K"), PLANCK = M(1.42e32, "10³² K");
const EW = [["electromagnetic force", EMC], ["+ weak force", WEAKC]], GU = [["electroweak force", [150, 190, 255]], ["+ strong force", STRONGC]];
// after the turn: the apex (log r −32.64, log m −4.81) kept at 30% of the frame's width and height while the camera
// pulls away, `span` decades across
const APEX = (span) => ({ r: +(-32.64 + 0.2 * span).toFixed(2), m: +(-4.81 - 0.2 * span * 16 / 9).toFixed(2), span });
const OUT = { r: -2.2, m: -4.8, span: 92 };   // the whole triangle with room round it

export default {
  title: "How the forces melt",
  blurb: "Every force is a field, and heat melts them one by one: from a fish in its water up to the ceiling made of gravity, and one very big bang.",
  start: TAT(263, 1.68, FX, { glide: false }),
  bare: { balls: true, fields: true, wave: false },
  tempNotes: [
    { k: 195, label: "dry ice" }, { k: 273.15, label: "ice melts" }, { k: 310.15, label: "your body" }, { k: 373.15, label: "water boils" },
    { k: 5772, label: "the Sun's surface" }, { k: 1.57e7, label: "the Sun's core" }, { k: 3e9, label: "a star about to explode" }, { k: 2e12, label: "protons melt" },
    { k: 1.86e15, label: "the Higgs field" }, { k: 1.6e17, label: "the Large Hadron Collider" }, { k: 1.6e29, label: "grand unification?" }, { k: 1.42e32, label: "the Planck temperature" },
  ],
  // the end card waits for the bang to finish (3 s after the last word), then stays 2 s: 2:59.3 in all
  credits: 5, creditsAfter: 3,
  chartTemps: false,
  turn: { deg: 45, scale: TURN_SCALE, line: FX, ceiling: "gravity", window: [273.15, 373.15], revealDur: 11 },
  iconBoost: { from: -40, k: 0.6 },
  backing: "Dreamer",   // (the author, 2026-12-11: "Use dreamer for the force melting")
  sound: [{ at: "very big bang", fx: "boom", offset: 1.15 }],
  cues: [
    // ── A fish in its water: no ruler yet, the water's own circles gathering into the fish ──
    { t: 0, energyAxis: true, glowAxis: false, field: ["fish"] },
    { at: "like buoyancy", offset: -0.2, field: ["fish", { form: -9, names: [["buoyancy", 360, 400, 0.2], ["hydrodynamics", 360, 452, 1.45], ["waves and currents", 360, 504, 2.6]] }] },
    { at: "Yet, a fish", offset: -0.1, field: ["fish", { form: -9 }] },
    // ── The temperature range: the ruler slides in ──
    { at: "And water only exists", offset: 0.5, tempAxis: true, energyFade: 0, tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Freeze it", offset: -0.2, field: ["fish", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice" }] },
    { at: "Above a hundred", offset: -0.2, field: ["fish", { phase: "boil", gone: 5.3 }], tempMarks: [{ ...BOIL, label: "steam" }, FREEZE] },
    // ── Fields; the electromagnetic one runs free ── (the camera zooms out, it doesn't run up the line: the author, 2026-12-10)
    { at: "Our universe is made", offset: -0.3, field: ["thick", EMF], tempMarks: [BOIL, FREEZE], cam: TAT(1000, 3.4, FX, HOLD), dur: 7, ease: "gentle" },
    { at: "How molecules and atoms", offset: -0.2, field: ["matter", { stage: "mol" }], tempMarks: false },
    { at: "if they hold", offset: -0.1, field: ["water", { phase: "ice" }] },
    { at: "or flow like", offset: -0.1, field: ["water"] },
    { at: "is all set", offset: -0.1, field: ["thick", { ...EMF, name: "electromagnetic field" }] },
    { at: "It's also the field", offset: -0.2, field: ["thick", { ...EMF, name: "electromagnetic field", push: true }], cam: TAT(3e5, 9, FX, HOLD), dur: 9, ease: "gentle" },
    { at: "Its waves", offset: -0.2, field: ["thick", { ...EMF, name: "electromagnetic field" }] },
    // ── The strong force: thick like honey, the proton three quarks in a dent of it; heat closes the dent ──
    { at: "The proton is held", offset: -1.2, cam: TAT(1e12, 2.5, FX, HOLD), dur: 3, ease: "gentle", field: ["thick", { solid: true, thick: 1, rgb: STRONGC, name: "strong force", proton: 1.0 }] },
    { at: "And if light is water", offset: -0.2, field: ["thick", { solid: true, thick: 1, rgb: STRONGC, name: "strong force", proton: true, push: true }] },
    { at: "But heat it", offset: -0.3, cam: TAT(2.5e12, 2.5, FX, HOLD), field: ["thick", { solid: true, thick: [1, 0.08, 3.6], rgb: STRONGC, proton: true }], tempMarks: [M(2e12, "2 trillion K", "the strong force flows")] },
    { at: "protons melt", offset: -0.3, field: ["thick", { solid: true, thick: 0.08, rgb: STRONGC, proton: true }], tempMarks: [M(2e12, "2 trillion K", "protons melt")] },
    // ── The weak force, then the two as one colour, a little apart ("a single color with a little aberration") ──
    { at: "The weak force", offset: -0.4, cam: TAT(1e13, 3, FX, HOLD), field: ["unified", { solid: true, rgb: RGB, w: 0, strong: 0, names: EW }], tempMarks: false },
    { at: "a thousand times hotter", offset: -0.5, cam: TAT(1.5e15, 3, FX, HOLD), dur: 4.5, ease: "gentle", field: ["unified", { solid: true, rgb: RGB, w: [0, 1, 3.2], strong: 0, names: [...EW, ["= electroweak force", WHITE, 38, 3.6]] }] },
    { at: "can be now considered", tempMarks: [{ ...HIGGS_K, label: "one force: electroweak" }] },
    // ── The Higgs ──
    { at: "The toughest field", offset: -0.3, field: ["higgs", HG], tempMarks: [{ ...HIGGS_K, label: "the Higgs field" }] },
    { at: "what we call mass", tempMarks: [{ ...HIGGS_K, label: "mass" }] },
    { at: "Liquefy it", offset: -0.2, field: ["higgs", { ...HG, u: [0, 1, 2] }], tempMarks: [{ ...HIGGS_K, label: "melted: nothing weighs anything" }] },
    { at: "It has been frozen", offset: -0.2, field: ["higgs", { ...HG, u: [1, 0, 2] }], tempMarks: [{ ...HIGGS_K, label: "frozen since the Big Bang" }] },
    { at: "except inside", tempMarks: [{ ...HIGGS_K, label: "the Large Hadron Collider" }] },
    { at: "we hit it", offset: -0.45, field: ["higgs", { ...HG, hit: 0.6, hold: 6, labels: true, labelAfter: 2.7 }] },
    { at: "That's the Higgs boson", tempMarks: [{ ...HIGGS_K, label: "the Higgs boson" }] },
    { at: "This is the highest energy", offset: -0.2, tempMarks: [HIGGS_K, { ...LHC, label: "the highest energy reached in a lab" }] },
    // ── Only theories: one zoom out, from the Higgs to the ceiling; the marks climb it ──
    { at: "Beyond this", offset: -0.3, cam: TAT(1.2e24, 18.5, FX, HOLD), dur: 3.6, ease: "gentle", field: ["higgs", HG], tempMarks: [{ ...LHC, label: "our experiments end here" }] },
    { at: "only theories", offset: -0.2, tempMarks: [{ ...LHC, label: "from here up: only theories" }] },
    { at: "And our best theories", offset: -0.2, field: ["unified", { solid: true, rgb: RGB, w: 1, s: 0, names: GU }], tempMarks: [LHC, { ...GUT, label: "a trillion times hotter" }] },
    { at: "the strong force will join", offset: -0.3, field: ["unified", { solid: true, rgb: RGB, w: 1, s: [0, 1, 3], names: [...GU, ["= a grand unified force?", WHITE, 34, 2.4]] }], tempMarks: [LHC, { ...GUT, label: "grand unification?" }] },
    // ── The ceiling, made of gravity: a push in to where the two lines meet at a right angle ──
    // (the author, 2026-12-11: "hit the ceiling → don't show the unified field anymore": the fields fade as the camera goes up)
    { at: "And hotter still", offset: -0.3, cam: TAT(1.2e31, 5.5, FX, HOLD), dur: 4.2, ease: "gentle", ceiling: "gravity", fieldsOut: true,
      tempMarks: [{ ...PLANCK, label: "the ceiling" }] },
    { at: "Here, any particle", offset: -0.2, ceiling: "the black hole line", tempMarks: [{ ...PLANCK, label: "any heavier: a black hole" }] },
    { at: "Nothing can go", offset: -0.1, ceiling: "nothing can go beyond it" },
    { at: "This is where quantum", offset: -0.4, cam: TAT(3.5e31, 3.4, FX, HOLD), dur: 3, ease: "gentle", ceiling: "relativity", lineLabel: "quantum mechanics", tempMarks: [{ ...PLANCK, label: "" }] },
    // ── The chart turns back upright, very slowly at first, and the camera starts away from the apex; the fields stay
    //    under it: gravity joins, and all four are one white wave ──
    { at: "Beyond here, we", offset: -0.2, reveal: "turn", cam: APEX(15), dur: 11, ease: "gentle" },
    // ── The apex: the highest energy, the smallest length, the smallest time ──
    { at: "It has no up", offset: 0.9, cam: APEX(26), dur: 8.5, ease: "gentle", hl: [{ obj: "Singularity" }] },
    { at: "probably lasting", offset: -0.2, hl: [{ obj: "Singularity" }, { density: 93.7, label: "the first instant" }] },
    // ── One very big bang: the app's own (white, then the triangle grows out of its apex), the camera pulling right out ──
    // (the camera sets off a second before the white, so the whole triangle is in frame while it grows)
    { at: "very big bang", offset: -0.8, cam: APEX(55), dur: 3.3, hl: [] },
    { at: "very big bang", offset: 1.1, bang: { whiteIn: 0.3, hold: 0.2, grow: 2.4, fade: 1.8 } },
  ],
};

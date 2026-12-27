// "The universe as condensation" (the author; recorded 2026-12-27, take 3; the cut: video/long-05-condensation/edl.py).
// It opens on white paper: an endless grid printed in four inks (src/narr-paper.js) that grows inwards, is flooded black
// past the two limits, and comes apart ink by ink as the forces do; from the soup on it uses what was made for
// long-04-big-bang: the ball pit, the drops on the glass, the gas, the stars. From the stars on everything the chart has a picture
// of stands on it (src/narr-figures.js); in the last act (the author, 2026-12-27) it is seen whole, from afar and at an angle, and
// things go out one after the other, each leaving a ring; the last black holes' ring is followed to the corner where the Compton
// line meets the edge, the density of matter closes on it, and a white grid on black is left, that goes flat.
// The densities are those of the time the clock shows (rho = 4.5e5/t^2).
const UP = 18.435, TILT = 9.2;   // the heading that stands the density lines upright; half of it leans them right, the temperature's left
const STARS = [[12.24, 34.7, 1.15, 2.7, [150, 190, 255]], [11.35, 34.1, 2.0, 1.1, [150, 190, 255]], [13.35, 34.35, 2.25, 1.1, [255, 160, 90]], [10.9, 33.4, 2.45, 1.0, [255, 226, 160]], [12.7, 33.3, 2.7, 1.0, [255, 160, 90]], [11.9, 35.3, 2.85, 1.1, [150, 190, 255]], [14.0, 34.5, 3.0, 1.1, [255, 160, 90]], [10.5, 33.0, 3.1, 0.9, [255, 160, 90]], [11.15, 33.75, 3.2, 0.7, [235, 240, 255]], [14.3, 33.2, 3.3, 1.2, [255, 160, 90]], [10.15, 32.5, 3.45, 0.9, [255, 160, 90]], [13.2, 35.3, 3.6, 0.9, [150, 190, 255]], [11.6, 34.55, 3.7, 0.6, [150, 190, 255]], [12.1, 33.1, 3.8, 0.7, [255, 226, 160]]];
const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });
const K = 0.6, k = (s) => s * K / 0.8;
const SWEEP = [[0.35, -25.6], [1.35, 93.3], [1.5, 93.3], [2.4, 66], [3.1, 27.85], [4.0, 15.05], [5.1, 1.13], [6.7, -20.5], [7.7, -25.6], [8.7, -27.35], [10.4, -28.6]].map(([s, f]) => [K * s, f]);   // (faster than there: today comes on "dark energy")
const corner = (d) => ({ ...uv(-14.79 + 0.165 * d, -29.6 + 0.135 * d), d, yaw: UP, pitch: 68 }), BACK = [92, 138, 152, 162, 174, 180, 186, 192];
const SQUARE = { yaw: 0, pitch: 58 }, LOW = { yaw: TILT, pitch: 34 };
const BIL = (n) => `${n} billion years ago`, AGES = { Quarks: BIL(13.8), Protons: BIL(13.8), Atoms: BIL(13.8), Stars: BIL(13.6), Galaxies: BIL(13.5), Sun: BIL(4.6), Jupiter: BIL(4.6), Earth: BIL(4.5), Moon: BIL(4.5), Bacterium: BIL(3.5), Amoeba: "750 million years ago", Human: "300,000 years ago", "Great Pyramid": "4,600 years ago", "COVID Virus": "2019", "COVID virus": "2019" };
const N = "New forces and new", M = "But in the meantime", DROPS = [[2, -0.3, 0.35], [3.1, 0.5, 0.3], [4.1, -0.17, 0.8], [5.12, -0.39, 0.7], [5.83, -0.67, 0.9], [6.82, 0.8, 1], [7.31, -0.38, 0.95], [8.13, 0.32, 0.7], [8.81, 0.98, 0.6], [9.48, -0.58, 0.6], [10.61, 0.81, 0.85], [11.32, 0.97, 0.5]];

export default {
  backing: { track: "Dreamer", out: "Then everything will be the same" },
  title: "The universe as condensation",
  blurb: "",
  chart3d: true,
  sound: [{ at: N, offset: -0.1, fx: "thumps", sec: 14.6, hits: DROPS }, { at: M, offset: -0.1, fx: "thumps", sec: 11, hits: DROPS.slice(0, 8) }],
  captionBottom: "11.5%",
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- the endless sheet, drawn out from a circle; it grows inwards: every line becomes two
    { t: 0, cam3: { ...uv(5, -12), d: 62, ...LOW }, ripple3: 0, front3: 93.4, paper3: { on: 1, vt: 1, hz: 1, ab: 1, e: 0, ring: 0, dur: 0.01 } },
    { t: 0.05, paper3: { ring: 1, dur: 5 }, cam3: { ...uv(8, -12), d: 74, ...LOW, dur: 8.4 } },
    { at: "It expands by", paper3: { e: 1, dur: 1.5 }, cam3: { ...uv(7, -13), d: 66, ...LOW, dur: 4.4 } },
    { at: "creating space", paper3: { e: 2, dur: 1.7 } },
    { at: "all the time", paper3: { e: 3, dur: 1.7 } },
    // ---- density and time
    { at: "So the history", paper3: { hz: 0, dur: 1.8 }, cam3: { ...uv(-2, -12), d: 50, yaw: UP, pitch: 46, dur: 4.8 } },
    { at: "really a history of decreasing", paper3: { dens: 1, dur: 1.6 } },
    { at: "decreasing density", offset: 0.1, paper3: { time: 1, dur: 1.4 } },
    { at: "And as density", offset: 0.2, paper3: { temp: 1, tax: 1, dur: 1.8 }, cam3: { ...uv(-2, -13), d: 52, yaw: TILT, pitch: 48, dur: 3.2 } },
    // ---- the two limits: the line, the ink, the names
    { at: "But we can’t start", offset: -0.1, cam3: { ...uv(-13, -23), d: 66, yaw: TILT, pitch: 52, dur: 3.2 } },
    { at: "start at infinite", offset: 0.6, paper3: { dens: 0, time: 0, tax: 0, dur: 1.1 }, axes3: { on: 1, side: 1, dur: 1.5 } },
    { at: "There is a line", paper3: { bh: 1, dur: 5 }, cam3: { r: -14, m: 8, d: 66, yaw: TILT, pitch: 56, dur: 5.6 } },
    { at: "too much mass", offset: 0.5, paper3: { bhn: 1, dur: 1.1 } },
    { at: "And there’s a second", axes3: { side: 0, dur: 1.4 }, paper3: { bhn: 0, dur: 1.2 }, cam3: { r: -14, m: -15, d: 70, yaw: TILT, pitch: 56, dur: 4 } },
    { at: "symmetrical line", paper3: { co: 1, dur: 4.6 } },
    { at: "which forbids things", paper3: { con: 1, dur: 1.1 }, cam3: { r: -14.5, m: -21, d: 70, yaw: TILT, pitch: 56, dur: 3.4 } },
    // ---- the corner; the clock; the sheet is a liquid
    { at: "Where those two lines", axes3: { on: 0, dur: 1.1 }, paper3: { apex: 1, bhn: 0, con: 0, dur: 1.2 }, cam3: { r: -29.6, m: -4.2, d: 21, yaw: TILT, pitch: 50, dur: 4.4 } },
    { at: "we’ll start our story", front3: 93.3, dur: 0.5 },
    { at: "At the beginning", paper3: { rip: 0.38, hz: 0.8, temp: 0, apex: 0, dur: 2.4 } },
    { at: "the universe is one with", cam3: { r: -29.2, m: -4.6, d: 17.5, yaw: TILT + 4, pitch: 48, dur: 17.4 } },
    // gravity: the black ink alone slows, sinks in places, and goes; what is left is brown
    { at: "that starts breaking apart", offset: 0.3, paper3: { k: 0.16, dur: 2.6 } },
    // the clock, large: nothing on it yet; gravity separates, and it counts, and goes up to where it stays
    { at: "Right at the zeroth", offset: -0.1, clock3: { on: 1, dur: 0.5 } },
    { at: "gravity separates", paper3: { k: 0.45, dur: 2 }, force3: { grav: 1, dur: 0.7 } },
    { at: "and space-time itself", offset: -0.35, clock3: { go: 1, dur: 0.9 } },
    { at: "and space-time itself", paper3: { mom: 1, dur: 1 }, front3: 88.5, dur: 4.4 },
    { at: "itself is created", offset: 0.3, clock3: { up: 1, dur: 1.5 } },
    { at: "itself is created", offset: 1.65, hud3: { on: 1, low: 0, dur: 0.35 } },
    { at: "itself is created", offset: 2.0, clock3: { on: 0, dur: 0.3 } },
    { at: "time starts to tick", paper3: { kout: 1, dur: 4 } },
    // ---- it cools, and what can hold together stays: the drops come up on the glass over the paper
    { at: "So the history of", front3: 80, dur: 17, force3: { grav: 0, dur: 1.2 }, cam3: { r: -26.4, m: -6.6, d: 19, yaw: TILT, pitch: 50, dur: 4 } },
    { at: "a story of condensation", paper3: { temp: 1, dur: 2 } },
    { at: N, offset: -0.1, glass3: { dur: 13.8 }, cam3: { r: -25.4, m: -7.6, d: 14.5, yaw: TILT - 5, pitch: 54, dur: 15 } },
    // ---- the forces come apart
    { at: "The strong force separates", offset: -0.2, paper3: { y: 0.6, temp: 0, dur: 2.4 }, front3: 77.65, dur: 1.2 },
    { at: "The strong force separates", force3: { strong: 1, dur: 0.7 } },
    { at: "The Higgs field freezes", front3: 27.65, dur: 4.6, paper3: { rip: 0.2, dur: 2.6 }, cam3: { r: -13.6, m: -19, d: 17, yaw: TILT, pitch: 50, dur: 6.2 } },
    { at: "Then electromagnetism", paper3: { cm: 0.6, rip: 0.4, dur: 2.4 }, cam3: { r: -14.1, m: -19.8, d: 14.5, yaw: TILT + 4, pitch: 48, dur: 3.6 } },
    { at: "Then electromagnetism", offset: 0.2, force3: { em: 1, dur: 0.6 } },
    { at: "from the weak force", force3: { weak: 1, dur: 0.6 } },
    // ---- the white goes; the chart's own dark; the soup, and the fields it is a ripple in
    { at: "Right now, the universe", paper3: { on: 0, dur: 1.4 }, force3: { strong: 0, em: 0, weak: 0, dur: 0.9 }, ground3: 0.8, wake3: 1, ahead3: 0, dur: 0.8, lines3: { front: { to: 1, dur: 0.1, w: 1.2 }, bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: -14.6, m: -20.4, d: 13, yaw: UP, pitch: 44, dur: 2.4 }, fs3: { rain: 1, gz: -1.2, gain: 0, flat: 0.75, own: 1, ab: 1, dur: 0.05 }, fcam3: { x: 0, y: 3, d: 15, yaw: 0, pitch: 48 } },
    { at: "the universe is a soup", offset: -0.1, fs3: { on: 1, gz: 0, gain: 1, dur: 1.1 }, fcam3: { x: 0, y: 1, d: 6, yaw: 0, pitch: 58, dur: 3.4 } },
    { at: "the universe is a soup", fs3: { pool: 1, q: 0.62, e: 0.5, l: 0.38, p: 0.56, heat: 0.4, hero: 0.6, dur: 0.05 } },
    { at: "a soup of quarks", offset: -0.1, fs3: { crowd: 1, cells: 1, own: 0, hero: 0, heat: 0.6, rain: 1, flat: 0.28, dur: 1.4 }, front3: 21, dur: 6 },
    { at: "gluons, photons", rail3: { on: 1, dur: 1.2 } },
    { at: "actually things, but ripples", offset: 0.2, fs3: { flat: 0.6, gain: 1.25, dur: 1.4 }, fcam3: { x: 0, y: 1.1, d: 5.6, yaw: 6, pitch: 46, dur: 2.6 } },
    // ---- protons
    { at: "protons condense", fs3: { sp: 1, q: 0.31, dur: 3 }, front3: 15.05, dur: 5, fcam3: { x: 0, y: 1.0, d: 7.0, yaw: -4, pitch: 61, dur: 2.9 } },
    { at: "protons condense", fs3: { e: 0.16, l: 0.15, gain: 0.8, flat: 0.2, dur: 2.6 } },
    { at: "protons condense", fs3: { dip: 0.5, dur: 1.5 } },
    { at: "protons condense", offset: 0.6, fs3: { trio: 1, strong: 1, dur: 0.6 } },
    { at: "temperature of the universe becomes", offset: -0.2, fs3: { dip: 0, push: 0.9, solid: 1, dur: 1.8 } },
    { at: "cooler than the energy", fs3: { q: 0.29, heat: 0.45, rain: 0.8, dur: 2 }, fcam3: { x: 0, y: 0.7, d: 6.0, yaw: 3, pitch: 60, dur: 2.6 } },
    { at: "cooler than the energy", offset: 0.2, flabel3: { of: "hero", txt: "Proton", sub: "held by the strong force", pin: { kind: "proton", name: "Proton", k: 1.8e12, wait: 1.2 } } },
    { at: "The universe is now a plasma", flabel3: null, fs3: { sp: 2, p: 0.28, q: 0.145, dur: 2.4 }, front3: 0, dur: 4.2, fcam3: { x: 0.6, y: 0.8, d: 5.0, yaw: -3, pitch: 60, dur: 3 } },
    { at: "The universe is now a plasma", fs3: { nuc: 1, e: 0.15, l: 0.14, dur: 2.4 } },
    { at: "The universe is now a plasma", fs3: { dip: 0.5, dur: 1.2 } },
    { at: "now a plasma", offset: 0.9, fs3: { dip: 0, dur: 1.4 } },
    { at: "At eleven minutes", flabel3: { of: "helium", txt: "Nucleus", pin: { kind: "nucleus", name: "Helium nucleus", k: 1e9, wait: 0.8 } } },
    // ---- atoms
    { at: "now as dense as water", offset: 0.3, flabel3: null, fs3: { strong: 0, push: 0, lod: 1, dur: 1 }, fcam3: { x: 0.6, y: 0.9, d: 7.4, yaw: 0, pitch: 62, dur: 1.6 } },
    { at: "now as dense as water", offset: 0.6, fs3: { sea: 1, p: 0.32, e: 0.14, l: 0.12, ring: 0.57, em: 1, heat: 0.3, rain: 0.6, dur: 1.1 } },
    { at: "Atoms then condense", front3: -20.508, dur: 3.2, fs3: { atom: 1, dur: 0.1 } },
    { at: "Atoms then condense", offset: 0.1, fs3: { sp: 3, ring: 0.39, p: 0.2, e: 0.1, dur: 2.6 }, fcam3: { x: 0.33, y: 0.78, d: 5.6, yaw: 2, pitch: 60, dur: 3 } },
    { at: "Atoms then condense", offset: 1.2, flabel3: [{ of: "hero", txt: "Hydrogen", side: "down", pin: { kind: "hydrogen", name: "Hydrogen", k: 3000, under: true, wait: 0.5 } }, { of: "helium", txt: "Helium", pin: { kind: "helium", name: "Helium", k: 5000, lane: 1, wait: 0.9 } }] },
    // ---- light runs free, and the furthest of it that has reached us is the edge of what we see
    { at: "light can finally travel", flabel3: null, fs3: { em: 0, dur: 0.8 }, fcam3: { x: 0.02, y: 0.65, d: 13, yaw: 0, pitch: 66, dur: 6.2 }, rail3: { on: 0, dur: 1 } },
    { at: "light can finally travel", offset: 0, fs3: { free: 1, dur: 0.1 } },
    { at: "light can finally travel", offset: 0.05, fs3: { shells: 0.9, dur: 0.9 } },
    { at: "This is where comes", edge3: { on: 1, dur: 0.7 } },
    { at: "This is where comes", offset: 0.1, edge3: { r: 1, dur: 3 } },
    { at: "And as the average", edge3: { on: 0, dur: 0.8 }, rail3: { on: 1, dur: 0.8 }, front3: -21.4, dur: 6.7, fs3: { knock: 1, shells: 0, heat: 0.5, dur: 1 }, fcam3: { x: -0.24, y: 0.35, d: 5.4, yaw: -3, pitch: 60, dur: 3.4 }, cam3: { r: -8.28, m: -22, d: 5, yaw: UP, pitch: 60, dur: 0.1 } },
    // (the binding energy is the point of the video, the author: two atoms meet and are knocked apart again, until the heat is less than what draws them)
    { at: "becomes lower than", fs3: { knock: 0.4, heat: 0.25, dur: 2.6 }, fcam3: { x: -0.24, y: 0.35, d: 4.6, yaw: 0, pitch: 60, dur: 4 } },
    { at: "the binding energy", fs3: { em: 1, bind: 1, dur: 0.7 } },
    { at: "some atoms stick", offset: -0.1, front3: -21.93, dur: 2.2, fs3: { mol: 1, bind: 0, knock: 0, sp: 4, ring: 0.195, p: 0.1, e: 0.04, heat: 0.2, rain: 0.45, dur: 2.2 }, fcam3: { x: -0.24, y: 0.35, d: 4.0, yaw: 2, pitch: 60, dur: 3 } },
    { at: "forming the first molecules", offset: 0.3, flabel3: { of: "mol", txt: "Molecule", pin: { kind: "h2", name: "Hydrogen molecule", lane: 1, k: 1000, wait: 0.5 } } },
    // ---- gravity
    { at: "The universe now is as", offset: 0.2, flabel3: null, fs3: { em: 0, rain: 0.25, dur: 1.4 }, fcam3: { x: 0, y: 1, d: 26, yaw: 0, pitch: 60, dur: 3.2 } },
    { at: "but the force of gravity", fs3: { em: 0, cells: 0, gz: -3.8, gain: 0.2, rain: 0.2, dur: 1.6 }, cloud3: { on: 1, web: 0, dur: 0.6 }, fcam3: { x: 0, y: 3, d: 150, yaw: 0, pitch: 58, dur: 2.6 }, front3: -25.6, dur: 6, grid3: 0.55, ahead3: 0.9, ripple3: 0.25, wake3: 0, lines3: { bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: 12.6, m: 34.6, d: 14, yaw: 0, pitch: 58, dur: 0.1 } },
    { at: "will keep clumps", ground3: 0.1, dur: 0.5, cloud3: { web: 1, dur: 4 } },
    { at: "clumps of gas together", offset: 0.4, fs3: { on: 0, dur: 1 } },
    { at: "together as clouds", cam3: { r: 12.4, m: 34.5, d: 11, yaw: 0, pitch: 60, dur: 5 }, stars3: { C: [12.6, 34.32], k: 0.09333, list: STARS } },
    { at: "And inside those clouds", axes3: { on: 1, side: 1, dur: 1.2 } },
    { at: "Gravity will collapse", offset: 0.4, objs3: { "Blue Supergiant": { size: 34, label: "First stars", above: true } }, boom3: { r: 12.24, m: 34.7, k: 0.3 }, rail3: { on: 0, dur: 1 } },
    // ---- the game in reverse, inside the stars
    { at: "and inside them", offset: -0.4, cam3: { r: 15.2, m: 35.4, d: 20, ...SQUARE, dur: 1.4 }, dust3: { stars: 1.25, big: 1.5, dur: 1.2 }, fig3: { star: 1, galaxy: 1, sun: 1, bh: 1, size: 0.75, tight: 0.95, name: 0, dur: 1.4 }, cloud3: { on: 0, dur: 1.2 }, gas3: { birth: 1, low: 0.9, dur: 1.2 }, ground3: 0.45, dur: 1.2 },
    { at: "inside them new", offset: 0.8, gas3: { swell: 1, dur: 1.2 }, cam3: { r: 14.0, m: 35.2, d: 13.5, ...SQUARE, dur: 2.2 }, objs3: { "Blue Supergiant": false, Betelgeuse: { size: 59, label: "Red supergiant" } }, hl3: "Betelgeuse" },
    { at: "new elements will be forged", offset: 0.1, chips3: { at: [13.95, 34.3], R: 145, list: ["helium", "carbon", "oxygen", "silicon", "iron"], each: 0.24, until: 1.9 } },
    { at: "and exploded, and mixed", offset: 0.1, hl3: null, boom3: { r: 13.95, m: 34.3 }, gas3: { blow: 1, core: 1, mix: 1, dur: 1.3 }, objs3: { Betelgeuse: false, "Crab Nebula": { size: 58, label: "Supernova remnant" } }, cam3: { r: 16.5, m: 35.4, d: 26, ...SQUARE, dur: 1.9 } },
    { at: "and make planets", offset: -0.1, hud3: { on: 0, low: 0, dur: 0.8 }, gas3: { birth: 0, swell: 0, blow: 0, core: 0, mix: 0, low: 0, dur: 1 }, dust3: { stars: 0.8, worlds: 1, dur: 0.8 }, objs3: { "Crab Nebula": false, Earth: { size: 92 } }, fig3: { all: 1, name: 1, size: 1, tight: 0.8, dur: 0.8 }, ground3: 0.8, cam3: { r: 8.9, m: 28, d: 26, ...SQUARE, dur: 1 }, front3: -29.628, dur: 2.4 },
    { at: "rocks, and sometimes", offset: -0.15, objs3: { "Big Rock (Okotoks)": { size: 84, label: "Rock" }, Elephant: { size: 104 }, Earth: false }, cam3: { r: 3.0, m: 8.4, d: 19, yaw: 0, pitch: 50, dur: 0.9 } },
    { at: "sometimes elephants", offset: 0, objs3: { Human: { size: 84 }, Cow: { size: 80 }, Elephant: { size: 104 } }, cam3: { r: 2.1, m: 6.0, d: 5.2, yaw: -5, pitch: 38, dur: 1.15 } },
    // ---- all of it again on the chart, with the drops
    { at: M, offset: -0.1, glass3: { dur: 11 } },
    { at: M, offset: 0.35, hl3: null, hud3: { on: 1, low: 0, dur: 0.6 }, axes3: { side: 0, dur: 1 }, ages3: AGES, sweep3: SWEEP.map(([s, f]) => [Math.max(0.01, s - 0.35), f]).slice(1), lines3: { front: { to: 1, dur: 0.1, w: 1.2 } }, ahead3: 0, wake3: 1, ground3: 1, ripple3: 0.35, grid3: 0.4, dur: 0.8, dust3: { stars: 0, worlds: 0, big: 1, dur: 0.6 }, fig3: { all: 0, star: 0, galaxy: 0, sun: 0, bh: 0, dur: 1.1 }, objs3: { Human: false, Elephant: false, Cow: false, "Big Rock (Okotoks)": false }, cam3: { ...corner(26), dur: 0.9 } },
    { at: M, offset: k(1.16), boom3: { r: -32.79, m: -4.66, k: 0.45 }, dust3: { born: 0, dur: 0.01 } },
    ...SWEEP.slice(3).map(([s], i) => ({ at: M, offset: Math.max(SWEEP[i + 2][0], 0.9), cam3: { ...corner(BACK[i]), dur: s - Math.max(SWEEP[i + 2][0], 0.9) } })),
    { at: M, offset: k(2.48), icon3: { id: "top", kind: "top", r: -15.94, m: -21.51, size: 40, label: "Quarks", lp: 17, side: "left" } },
    { at: M, offset: k(3.2), icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.777, size: 40, label: "Protons", lp: 17, side: "down" } },
    { at: M, offset: k(5.36), icon3: { id: "hydrogen", kind: "atom", r: -8.28, m: -23.777, size: 40, label: "Atoms", lp: 17, side: "right" } },
    { at: M, offset: k(6), axes3: { side: 1, dur: 0.5 } },
    { at: M, offset: k(6.16), objs3: { "Blue Supergiant": { size: 26, label: "Stars", left: true } }, hl3: "Blue Supergiant", dust3: { stars: 1.4, dur: 0.1 } },
    { at: M, offset: k(6.2), dust3: { born: 1, dur: 2.4 }, front3: -28.6, dur: 1 },
    { at: M, offset: k(6.96), objs3: { "Milky Way": { size: 26, label: "Galaxies", left: true } }, hl3: "Milky Way" },
    { at: M, offset: k(8.32), hl3: null, front3: -29.628, ahead3: 1, dur: 0.8, lines3: { edge: { to: 1, dur: 1 } } },
    // ---- today: all of it, from afar, everything standing on it
    { at: "which keeps that expansion", icon3: [{ id: "top", off: 1 }, { id: "proton", off: 1 }, { id: "hydrogen", off: 1 }], dust3: { worlds: 1, rest: 0.9, stars: 1.3, big: 1.3, dur: 1.6 }, fig3: { all: 1, size: 1.65, name: 0, tight: 0.36, dur: 1.6 }, objs3: { "Blue Supergiant": false, "Milky Way": false }, wake3: 0.3, grid3: 0.6, ripple3: 0.2, dur: 1.6, cam3: { r: -1, m: 9, d: 160, yaw: 4, pitch: 56, dur: 3.4 } },
    // ---- what is to come: first the Earth and all that lives on it, then the Sun, the other stars, the galaxies
    { at: "In a few trillion", offset: -0.3, hud3: { on: 0, dur: 0.6 }, years3: { on: 1, n: 9.0, dur: 0.5 }, axes3: { on: 0, dur: 1 }, cam3: { r: 1, m: 17, d: 134, yaw: -6, pitch: 43, dur: 1.9 } },
    { at: "In a few trillion", offset: -0.1, gone3: { groups: ["life"], over: 1.0, dur: 0.9, k: 0.35 } },
    { at: "In a few trillion", offset: 0.75, gone3: { groups: ["earth"], over: 0.2, dur: 0.9, k: 0.8 } },
    { at: "few trillion years", offset: 0.3, years3: { n: 9.75, dur: 0.6 } },
    { at: "trillion years", offset: 0.35, gone3: { groups: ["sun"], over: 0, dur: 1.0, k: 0.9 }, cam3: { r: 8.5, m: 34, d: 84, yaw: -11, pitch: 41, dur: 2.8 } },
    { at: "most of those stars", offset: 0.1, years3: { n: 12.7, dur: 2 }, dust3: { stars: 0.25, worlds: 0.35, dur: 3.4 }, gone3: { groups: ["star"], keep: ["Red Dwarf"], over: 2.4, dur: 1.1, k: 0.5 } },
    { at: "but life might", cam3: { r: 9, m: 35, d: 76, yaw: -14, pitch: 40, dur: 3.4 }, objs3: { "Red Dwarf": { size: 54, label: "Red dwarf" } }, hl3: "Red Dwarf" },
    { at: "And in ten to", offset: -0.1, hl3: null, objs3: { "Red Dwarf": false }, gone3: { names: ["Red Dwarf"], over: 0, dur: 0.6, k: 0.8 }, years3: { n: 100, dur: 3 }, dust3: { stars: 0.0, worlds: 0, rest: 0, dur: 1.8 } },
    { at: "And in ten to", offset: 0.2, gone3: { groups: ["planet", "galaxy"], over: 1.1, dur: 1.0, k: 0.4 }, cam3: { r: 10.5, m: 37, d: 70, yaw: -11, pitch: 42, dur: 3.2 } },
    { at: "ten to the hundred", offset: 0.4, gone3: { groups: ["element", "particle"], over: 1.4, dur: 1.0, k: 0.3 } },
    // the black holes, the light ones first: each goes dim and blurs, and leaves a ring
    { at: "the last black holes", offset: 0.1, gone3: { names: ["Stellar BH", "Sgr A*", "M87*", "Ton 618"], over: 1.7, dur: 1.2, k: 1 } },
    { at: "the last black holes", offset: 0.1, gone3: { groups: ["bh"], over: 0.8, dur: 1.2, k: 0.5 } },
    // ---- their ring, followed down to the corner; the density of matter closes on it
    { at: "have evaporated", offset: 0.35, far3: { r: 15.6, m: 43.6, v: 27, k: 0.85, w: 4.2, hold: 6.5, until: 13 } },
    { at: "have evaporated", offset: 0.9, far3: { r: 15.6, m: 43.6, v: 27, k: 0.55, w: 3.4, hold: 6, until: 13 } },
    { at: "have evaporated", offset: 0.5, cam3: { r: 23, m: -48, d: 62, yaw: -6, pitch: 40, dur: 4.3 }, gone3: { groups: ["light"], over: 1.8, dur: 1, k: 0 }, front3: -84, ahead3: 0.12, wake3: 1, dur: 2.6, lines3: { front: { to: 1, dur: 0.8, w: 1.5 } } },
    { at: "nothing else will", offset: -0.1, front3: -150.4, dur: 2.7 },
    { at: "nothing else will", offset: 0.6, cam3: { r: 25.5, m: -58, d: 40, yaw: -14, pitch: 36, dur: 2.4 } },
    // ---- a white grid on black, without end; the rings die down; the eye goes low
    { at: "The universe, once again", offset: 0.5, bare3: 1, ground3: 0, wake3: 0, grid3: 0, dur: 2.2, lines3: { front: { to: 0, dur: 0.5 }, bh: { to: 1, dim: 0, dur: 2 }, compton: { to: 1, dim: 0, dur: 2 }, edge: { to: 1, dim: 0, dur: 2 } } },
    { at: "once again, will be", offset: 0.2, cam3: { r: 21, m: -40, d: 46, yaw: -30, pitch: 13, dur: 8.6 }, ripple3: 0, dur: 5.6 },
    { at: "for the last time", offset: 0.4, years3: { on: 0, dur: 1.2 } },
    { at: "for the last time", offset: 0.6, bare3: 0.0, dur: 2.2 },
  ],
};

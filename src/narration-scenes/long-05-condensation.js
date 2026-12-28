// "The universe as condensation" (the author; recorded 2026-12-28, rec116, one sentence from take 3; the cut: video/long-05-condensation/edl.py).
// It opens on white paper: an endless grid printed in four inks (src/narr-paper.js) that grows inwards, is flooded black
// past the two limits, and comes apart ink by ink as the forces do; from the soup on it uses what was made for
// long-04-big-bang: the ball pit, the drops on the glass, the gas, the stars. From the stars on everything the chart has a picture
// of stands on it (src/narr-figures.js); in the last act (the author, 2026-12-27) it is seen whole, from afar and at an angle, and
// things go out one after the other, each leaving a ring; the last black holes' ring is followed to the corner where the Compton
// line meets the edge, the density of matter closes on it, and a white grid on black is left, that goes flat.
// The densities are those of the time the clock shows (rho = 4.5e5/t^2).
const UP = 18.435, TILT = 9.2;   // the heading that stands the density lines upright; half of it leans them right, the temperature's left
// the first stars: the chart's own, where they stand on it (the author, 2026-12-27: "make them appear as the icon, make the ripple outwards
// and then keep the 3d icon"), the heavy ones first
const STARS = [[12.24, 34.7, 3.4, 2.7, [150, 190, 255]], [12.47, 35.6, 3.75, 1.3, [150, 190, 255]], [11.54, 34.6, 3.95, 1.1, [170, 200, 255]], [13.6, 34.1, 4.12, 1.3, [255, 160, 90]], [12.67, 33.99, 4.28, 0.8, [255, 170, 100]], [12.85, 33.3, 4.42, 1.0, [255, 160, 90]], [11.54, 33.11, 4.56, 0.9, [255, 226, 160]], [11.07, 33.61, 4.7, 0.9, [220, 232, 255]], [13.14, 33.6, 4.84, 0.6, [255, 160, 90]]];
const NAMES = ["Blue Supergiant", "R136a1", "Wolf-Rayet", "Red Supergiant", "ASAS J180057−2333.8", "Red Giant", "Horizontal Branch", "Sirius A", "AGB Star"];
const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });
const SQUARE = { yaw: 0, pitch: 58 }, LOW = { yaw: TILT, pitch: 34 };
const MICROBES = ["Amoeba", "Paramecium", "Bacterium", "Tardigrade"];
const N = "New forces and new", M = "But in the meantime", DROPS = [[2, -0.3, 0.35], [3.1, 0.5, 0.3], [4.1, -0.17, 0.8], [5.12, -0.39, 0.7], [5.83, -0.67, 0.9], [6.82, 0.8, 1], [7.31, -0.38, 0.95], [8.13, 0.32, 0.7], [8.81, 0.98, 0.6], [9.48, -0.58, 0.6], [10.61, 0.81, 0.85], [11.32, 0.97, 0.5]];

const PUFFS = [[0.23,-0.5,0.3], [0.24,-0.21,0.3], [0.25,-0.13,0.3], [0.25,-0.45,0.3], [0.37,-0.39,0.3], [0.38,-0.09,0.3], [0.38,0.06,0.3], [0.39,-0.31,0.3], [0.4,-0.15,0.3], [0.4,-0.12,0.3], [0.5,-0.02,0.3], [0.54,-0.49,0.3], [0.79,0.22,0.42], [0.83,0.19,0.42], [0.85,-0.04,0.3], [0.96,0.31,0.42], [1.03,-0.26,0.3], [1.08,-0.08,0.3], [1.13,0.0,0.3], [1.16,-0.02,0.3], [1.45,-0.0,0.3], [1.57,-0.34,0.3], [1.65,-0.43,0.3], [1.72,-0.19,0.3], [1.91,0.22,0.3], [2.09,0.67,0.3], [2.45,0.4,0.3], [2.46,0.68,0.3], [2.49,0.61,0.3], [2.81,0.45,0.3], [4.1,0.37,1], [6.84,0.27,0.3], [6.97,-0.26,0.3], [7.22,-0.38,0.3], [7.25,0.19,0.16], [7.27,0.16,0.16], [7.46,0.66,0.16], [7.55,0.8,0.16], [7.58,0.8,0.16], [7.63,0.17,0.16], [7.67,0.77,0.16], [7.69,0.8,0.16], [7.69,0.8,0.16], [7.82,0.72,0.16], [7.94,-0.54,0.16], [7.96,0.1,0.16], [8.07,-0.58,0.16], [8.09,0.25,0.16], [8.11,-0.78,0.16], [8.11,0.08,0.16], [8.18,0.15,0.16], [8.19,0.27,0.16], [8.45,-0.8,0.16], [8.53,-0.56,0.16], [9.02,0.11,0.62], [9.02,-0.66,0.16], [9.07,-0.7,0.16], [9.14,-0.8,0.16], [9.59,0.36,0.62], [10.15,0.51,0.62], [10.72,0.56,0.62]];

export default {
  backing: { track: "Dreamer", out: "The universe will be uniform" },
  title: "The universe as condensation",
  credits: 2.6,   // (with the voice of 12-28 it just fits a Short)
  blurb: "",
  chart3d: true,
  // everything that goes out in the last act goes with a small puff of air, hardly there; the loudest is the end of "life" (the author,
  // 2026-12-28). The times are the pictures' own (`window.__goneTimes()` on this take's page), after "In a few trillion"
  sound: [{ at: N, offset: -0.1, fx: "thumps", sec: 14.6, hits: DROPS }, { at: "In a few trillion", fx: "vanish", sec: 12, hits: PUFFS }],
  captionBottom: "11.5%",
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- the endless sheet, drawn out from a circle; it grows inwards: every line becomes two
    { t: 0, cam3: { ...uv(5, -12), d: 62, ...LOW }, ripple3: 0, front3: 93.4, paper3: { on: 1, vt: 1, hz: 1, ab: 0, e: 0, ring: 0, dur: 0.01 } },
    { t: 0.05, paper3: { ring: 1, dur: 5 }, cam3: { ...uv(8, -12), d: 74, ...LOW, dur: 8.4 } },
    { at: "It expands by", paper3: { e: 1, dur: 1.5 }, cam3: { ...uv(7, -13), d: 66, ...LOW, dur: 4.4 } },
    { at: "creating space", paper3: { e: 2, dur: 1.7 } },
    { at: "creating space", offset: 0.75, paper3: { e: 3, dur: 1.7 } },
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
    { at: "we’ll start our story", offset: -0.1, axes3: { on: 0, dur: 1.1 }, paper3: { apex: 1, bhn: 0, con: 0, dur: 1.2 }, cam3: { r: -29.6, m: -4.2, d: 21, yaw: TILT, pitch: 50, dur: 4.4 } },
    { at: "those two lines meet", front3: 93.3, dur: 0.5 }, { at: "those two lines meet", offset: 0.1, sing3: { k: 1, dur: 1.6 } },   // (the singularity, at the corner, until time starts)
    { at: "At the beginning", paper3: { hz: 0.8, temp: 0, apex: 0, dur: 2.4 } },
    { at: "the universe is one with", cam3: { r: -30.4, m: -6.3, d: 11.6, yaw: TILT + 4, pitch: 48, dur: 17.4 } },
    // the sheet lies still, its four inks in one line, until the zeroth second (the author, 2026-12-27): then it is a liquid, the inks come
    // apart a little, and the black one alone slows, sinks in places, and goes; what is left is brown
    { at: "Right at the zeroth", offset: 0.2, sing3: { burst: 1.3 } },
    { at: "Right at the zeroth", offset: 0.1, paper3: { rip: 0.38, ab: 1, k: 0.16, dur: 1.4 } },
    // the clock, large: nothing on it yet; gravity separates, and it counts, and goes up to where it stays
    { at: "Right at the zeroth", offset: -0.1, clock3: { on: 1, dur: 0.5 } },
    { at: "gravity separates", offset: 0.15, paper3: { k: 0.45, dur: 2 }, force3: { grav: 1, dur: 0.7 }, axes3: { on: 1, side: 0, dur: 1.4 } },
    { at: "and space-time itself", offset: -0.35, clock3: { go: 1, dur: 0.9 } },
    { at: "and space-time itself", paper3: { mom: 1, dur: 1 }, front3: 88.5, dur: 4.4 },
    { at: "itself is created", offset: 0.2, clock3: { on: 0, dur: 0.6 } },
    { at: "itself is created", offset: 0.6, moment3: { on: 1, dim: 1, dur: 0.9 }, eras3: { on: 1, dur: 0.9 }, parts3: { on: 1, dur: 1.2 } },
    { at: "time starts to tick", paper3: { kout: 1, dur: 4 } },
    // ---- it cools, and what can hold together stays: the drops come up on the glass over the paper
    { at: "So the history of", front3: 80, dur: 17, force3: { grav: 0, dur: 1.2 }, cam3: { r: -28.5, m: -9.2, d: 16, yaw: TILT, pitch: 50, dur: 4 } },
    { at: "a story of condensation", paper3: { temp: 1, dur: 2 } },
    { at: N, offset: -0.1, glass3: { dur: 13.8 }, cam3: { r: -28.3, m: -10, d: 13.4, yaw: TILT - 5, pitch: 54, dur: 15 } },
    // ---- the forces come apart
    { at: "The forces separate", offset: -0.3, paper3: { y: 0.6, temp: 0, dur: 2.4 }, front3: 77.65, dur: 2.2, cam3: { r: -27.6, m: -10.6, d: 11.6, yaw: TILT + 1, pitch: 50, dur: 6 } },
    { at: "The strong force first", force3: { strong: 1, dur: 0.7 } },
    { at: "then the Higgs field", front3: 27.2, dur: 5.2, paper3: { rip: 0.2, dur: 2.6 }, cam3: { r: -15.4, m: -21.6, d: 14, yaw: TILT, pitch: 50, dur: 5.2 } },
    { at: "Then electromagnetism", offset: 0.1, front3: 23.6, dur: 3.2 },
    { at: "Then electromagnetism", paper3: { cm: 0.6, rip: 0.4, dur: 2.4 }, cam3: { r: -15.6, m: -22.2, d: 10.5, yaw: TILT + 4, pitch: 48, dur: 3.6 } },
    { at: "Then electromagnetism", offset: 0.2, force3: { em: 1, dur: 0.6 } },
    { at: "the weak force separate", force3: { weak: 1, dur: 0.6 } },
    // ---- the white goes, the chart is under it, dark: one map from here on (the author, 2026-12-27: no theater). The camera follows
    // the moment's line down the Compton line; a thing is there once the universe is down to its density, not before
    { at: "Right now, the universe", paper3: { on: 0, dur: 1.4 }, force3: { strong: 0, em: 0, weak: 0, dur: 0.9 }, split3: { k: 0, dur: 0.1 }, axes3: { on: 1, side: 0, dur: 1.4 }, ground3: 0.8, wake3: 1, ahead3: 0.12, ripple3: 0.5, grid3: 1.3, dur: 0.8, lines3: { front: { to: 1, dur: 0.1, w: 1.3 }, bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: -15.3, m: -21.7, d: 9.5, yaw: UP, pitch: 50, dur: 2.2 } },
    { at: "the universe is a soup", front3: 16.6, dur: 5.6, cam3: { r: -14.1, m: -22.9, d: 9, yaw: UP - 4, pitch: 48, dur: 5.8 } },
    { at: "actually things, but ripples", offset: -0.4, ripple3: 1.5, dur: 1.4, cam3: { r: -14.0, m: -22.9, d: 7.4, yaw: UP - 8, pitch: 38, dur: 3.2 } },
    // ---- protons
    { at: "protons condense", ripple3: 0.5, front3: 14.0, dur: 3, cam3: { r: -13.0, m: -23.5, d: 7, yaw: UP, pitch: 52, dur: 3 } },
    { at: "temperature of the universe becomes", offset: 0.7, icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.777, size: 120, label: "Protons", lp: 21, side: "down" } },
    { at: "The universe is now a plasma", front3: 0, dur: 2.9, icon3: { id: "proton", size: 70 }, cam3: { r: -10.4, m: -25.2, d: 14, yaw: UP, pitch: 54, dur: 4 } },
    { at: "At eleven minutes", offset: 0.5, icon3: [{ id: "proton", quiet: 1 }, { id: "nucleus", kind: "nucleus", r: -12.77, m: -23.175, size: 92, label: "Nuclei", lp: 21, side: "up" }] },
    // ---- atoms
    { at: "Atoms then condense", front3: -20.56, dur: 2.0, cam3: { r: -5.0, m: -26.8, d: 26, yaw: UP, pitch: 54, dur: 3.4 } },
    { at: "Atoms then condense", offset: 1.7, icon3: [{ id: "proton", quiet: 1, size: 34 }, { id: "nucleus", quiet: 1, size: 34 }, { id: "atom", kind: "atom", r: -8.28, m: -23.777, size: 104, label: "Atoms", lp: 21, side: "up" }] },
    // ---- light runs free: the furthest of it that has reached us, turning, by the line of its moment
    { at: "light can finally travel", cam3: { r: -5.2, m: -26.6, d: 26.5, yaw: UP - 4, pitch: 52, dur: 6 } },
    { at: "This is where the light", offset: 0.1, cmb3: { on: 1, dur: 1.3 } },
    { at: "And as the average", offset: 0, cmb3: { on: 0, dur: 1 }, front3: -21.4, dur: 6.7, cam3: { r: -4.9, m: -26.0, d: 25.5, yaw: UP, pitch: 52, dur: 7 } },
    // (a round window on the atoms: the room between them grows, their coats part, and one pair stays: src/narr-atoms-port.js)
    { at: "And as the average", offset: 0.3, icon3: { id: "atom", label: "", size: 112 }, port3: { on: 1, dur: 0.9, from: [-8.28, -23.777] } },
    { at: "And as the average", offset: 0.9, port3: { catch: true } },
    { at: "some atoms stick", offset: -0.1, front3: -21.93, dur: 1.4, cam3: { r: -4.6, m: -25.7, d: 25.5, yaw: UP, pitch: 52, dur: 3.2 } },
    { at: "first molecules", offset: 0.55, port3: { on: 0, dur: 0.8, from: [-7.85, -23.48] } },
    { at: "first molecules", offset: 0.75, icon3: [{ id: "atom", off: 1 }, { id: "h2", kind: "h2", r: -7.85, m: -23.48, size: 118, label: "Molecules", lp: 21, side: "up" }] },
    // ---- the camera goes up along the line of the moment, from the molecules to the clouds
    { at: "The universe now is as", offset: 0.1, front3: -25.6, dur: 7, cam3: { r: 0, m: -8, d: 58, yaw: 9, pitch: 56, dur: 2.7 } },
    { at: "but the force of gravity", offset: -0.4, parts3: { on: 0, dur: 0.6 }, axes3: { side: 1, dur: 1.4 }, icon3: [{ id: "proton", off: 1 }, { id: "nucleus", off: 1 }, { id: "h2", off: 1 }], grid3: 0.55, ahead3: 0.9, ripple3: 0.25, wake3: 0, dur: 2, cam3: { r: 12.6, m: 34.6, d: 15, yaw: 0, pitch: 58, dur: 2.5 } },
    { at: "but the force of gravity", offset: 0.9, cloud3: { on: 1, web: 0, dur: 1.1 } },
    { at: "will keep clumps", offset: 0.6, ground3: 0.1, dur: 1.4, cloud3: { web: 1, dur: 4 } },
    { at: "together as clouds", offset: 0.6, cam3: { r: 12.4, m: 34.5, d: 11, yaw: 0, pitch: 60, dur: 4 }, stars3: { C: [12.6, 34.32], k: 0.09333, list: STARS, names: NAMES }, fig3: { size: 0.5, dur: 0.05 } },
    { at: "opposite will start", offset: 0.1, label3: [{ at: [12.3, 32.5], txt: "First stars", px: 21, dy: 0 }], boom3: { r: 12.24, m: 34.7, k: 0.22 } },
    // ---- the game in reverse, inside the stars
    { at: "And in the core", offset: -0.4, cam3: { r: 15.2, m: 35.4, d: 20, ...SQUARE, dur: 1.4 }, dust3: { stars: 1.25, big: 1.5, dur: 1.2 }, label3: [], fig3: { star: 1, galaxy: 1, sun: 1, bh: 1, size: 0.55, tight: 0.95, name: 0, dur: 1.4 }, cloud3: { on: 0, dur: 1.2 }, gas3: { birth: 1, low: 0.9, dur: 1.2 }, ground3: 0.45, dur: 1.2 },
    { at: "core of stars new", offset: 0.45, gas3: { swell: 1, dur: 1.2 }, cam3: { r: 14.0, m: 35.2, d: 13.5, ...SQUARE, dur: 2.2 }, objs3: { Betelgeuse: { size: 59, label: "Red supergiant" } }, hl3: "Betelgeuse" },
    { at: "new elements will be forged", offset: 0.1, chips3: { at: [13.95, 34.3], R: 145, list: ["helium", "carbon", "oxygen", "silicon", "iron"], each: 0.24, until: 1.9 } },
    { at: "and exploded, and mixed", offset: 0.1, hl3: null, boom3: { r: 13.95, m: 34.3 }, gas3: { blow: 1, core: 1, mix: 1, dur: 1.3 }, objs3: { Betelgeuse: false, "Crab Nebula": { size: 58, label: "Supernova remnant" } }, cam3: { r: 16.5, m: 35.4, d: 26, ...SQUARE, dur: 1.9 } },
    { at: "and make planets", offset: -0.1, gas3: { birth: 0, swell: 0, blow: 0, core: 0, mix: 0, low: 0, dur: 1 }, dust3: { stars: 0.8, worlds: 1, dur: 0.8 }, objs3: { "Crab Nebula": false, Earth: { size: 92 } }, fig3: { all: 1, name: 1, size: 1, tight: 0.8, dur: 0.8 }, ground3: 0.8, cam3: { r: 8.9, m: 28, d: 26, ...SQUARE, dur: 1 }, front3: -29.628, dur: 2.4 },
    { at: "rocks, and sometimes", offset: -0.15, objs3: { "Big Rock (Okotoks)": { size: 84, label: "Rock" }, "Blue Whale": { size: 104, hh: 0.2 }, Earth: false }, cam3: { r: 3.0, m: 8.4, d: 19, yaw: 0, pitch: 50, dur: 0.9 } },
    { at: "sometimes even whales", offset: 0, objs3: { Human: { size: 84 }, Cow: { size: 80 }, "Blue Whale": { size: 175, hh: 0.2 } }, cam3: { r: 2.75, m: 7.1, d: 6.2, yaw: -5, pitch: 38, dur: 1.15 } },
    // ---- time goes on, never back: the line passes today's and keeps going, the camera backs away until the whole chart is
    // there, and what was made begins to go, each leaving its ring (the author, 2026-12-27): life, the Earth, the Sun
    { at: M, offset: -0.1, starsOff3: 1, hl3: null, objs3: { Human: false, "Blue Whale": false, Cow: false, "Big Rock (Okotoks)": false }, fig3: { size: 1.65, name: 0, tight: 0.36, dur: 4.5 }, lines3: { front: { to: 1, dur: 0.1, w: 1.5 }, edge: { to: 1, dur: 2 }, "rho:-29.628": { to: 1, dur: 2 } }, cam3: { r: -0.5, m: 12.5, d: 162, yaw: 5, pitch: 56, dur: 5.2 }, front3: -33.4, dur: 9.5 },
    { at: M, offset: 0.2, years3: { on: 1, n: 8, dur: 0.6 }, axes3: { side: 1, dur: 0.5 }, dust3: { worlds: 1, rest: 0.9, stars: 1.3, big: 1.3, dur: 3 }, wake3: 0.3, ahead3: 1, ground3: 1, grid3: 0.6, ripple3: 0.2, dur: 3 },
    { at: M, offset: 0.9, years3: { n: 9.1, dur: 3 } },
    { at: M, offset: 1.4, label3: [{ at: [6.4, -9.8], txt: "Now", px: 21, rgb: [150, 215, 255], dy: 0, dx: -12, align: "right" }] },
    { at: "will keep decreasing", moment3: { on: 0, dur: 0.8 }, eras3: { on: 0, dur: 0.8 } },
    { at: "Today the universe is mostly", years3: { n: 9.45, dur: 2.4 } },
    { at: "which keeps that expansion", cam3: { r: 0, m: 14.5, d: 150, yaw: -1, pitch: 50, dur: 4 } },
    { at: "expansion going", years3: { n: 9.65, dur: 2.4 } },
    // ---- what is to come: the other stars, the galaxies
    { at: "In a few trillion", offset: -0.3, axes3: { on: 0, dur: 1 }, label3: [], cam3: { r: 1, m: 17, d: 134, yaw: -6, pitch: 43, dur: 1.9 } },
    // now they go, each with its ring: people and what they made, the Earth, the Sun; what lives in the water stays
    { at: "In a few trillion", offset: 0.1, years3: { n: 12.7, dur: 2.2 }, gone3: { groups: ["life"], keep: MICROBES, over: 1.5, dur: 0.8, k: 0.8 } },
    { at: "In a few trillion", offset: 0.5, gone3: { groups: ["earth"], over: 0.3, dur: 0.8, k: 0.9 } },
    { at: "trillion years", offset: 0.3, gone3: { groups: ["sun"], over: 0, dur: 0.9, k: 0.9 } },
    { at: "years most", offset: 0.2, cam3: { r: 4, m: 15, d: 92, yaw: -11, pitch: 43, dur: 2.8 } },
    { at: "most of those stars", offset: 0.1, dust3: { stars: 0.25, worlds: 0.35, dur: 3.4 }, gone3: { groups: ["star"], keep: ["Red Dwarf", "Blue Supergiant"], over: 1.9, dur: 1.0, k: 0.8 } },
    { at: "but life may", cam3: { r: 4.4, m: 15, d: 82, yaw: -14, pitch: 42, dur: 3.4 }, objs3: { Amoeba: { size: 62, label: "Life" } }, hl3: "Amoeba" },
    // (one last star goes out right on "life": its puff is the end of the word, which was said "light" and is clipped)
    { at: "life may still", offset: 0.04, gone3: { names: ["Blue Supergiant"], over: 0, dur: 0.6, k: 1 } },
    { at: "around some red", offset: -0.1, objs3: { "Red Dwarf": { size: 54, label: "Red dwarf" } }, hl3: "Red Dwarf" },
    { at: "And in ten to", offset: -0.1, hl3: null, objs3: { "Red Dwarf": false, Amoeba: false }, gone3: { names: ["Red Dwarf", ...MICROBES], over: 0.5, dur: 0.6, k: 0.8 }, years3: { n: 100, dur: 3 }, dust3: { stars: 0.0, worlds: 0, rest: 0, dur: 1.8 } },
    { at: "And in ten to", offset: 0.2, gone3: { groups: ["planet", "galaxy"], over: 1.1, dur: 1.0, k: 0.4 }, cam3: { r: 10.5, m: 37, d: 70, yaw: -11, pitch: 42, dur: 3.2 } },
    { at: "ten to the hundred", offset: 0.4, gone3: { groups: ["element", "particle"], over: 1.4, dur: 1.0, k: 0.3 } },
    // the black holes, the light ones first: each goes dim and blurs, and leaves a ring
    { at: "the last black holes", offset: 0.1, gone3: { names: ["Stellar BH", "Sgr A*", "M87*", "Ton 618"], over: 1.7, dur: 1.2, k: 1 } },
    { at: "the last black holes", offset: 0.1, gone3: { groups: ["bh"], over: 0.8, dur: 1.2, k: 0.5 } },
    // ---- their ring, followed down to the corner; the density of matter closes on it
    { at: "have evaporated", offset: 0.35, far3: { r: 15.6, m: 43.6, v: 27, k: 0.85, w: 4.2, hold: 6.5, until: 13 } },
    { at: "have evaporated", offset: 0.9, far3: { r: 15.6, m: 43.6, v: 27, k: 0.55, w: 3.4, hold: 6, until: 13 } },
    { at: "have evaporated", offset: 0.5, cam3: { r: 23, m: -48, d: 62, yaw: -6, pitch: 40, dur: 4.3 }, gone3: { groups: ["light"], over: 1.8, dur: 1, k: 0 }, front3: -84, ahead3: 0.12, wake3: 1, dur: 2.6, lines3: { front: { to: 1, dur: 0.8, w: 1.5 } } },
    { at: "nothing else can", offset: -0.1, front3: -150.4, dur: 2.7 },
    { at: "nothing else can", offset: 0.6, cam3: { r: 25.5, m: -58, d: 40, yaw: -14, pitch: 36, dur: 2.4 } },
    // ---- a white grid on black, without end; the rings die down; the eye goes low
    { at: "The universe, once again", offset: 0.5, bare3: 1, ground3: 0, wake3: 0, grid3: 0, dur: 2.2, lines3: { front: { to: 0, dur: 0.5 }, bh: { to: 1, dim: 0, dur: 2 }, compton: { to: 1, dim: 0, dur: 2 }, edge: { to: 1, dim: 0, dur: 2 }, "rho:-29.628": { to: 1, dim: 0, dur: 1 } } },
    { at: "once again, will be", offset: 0.2, cam3: { r: 21, m: -40, d: 46, yaw: -30, pitch: 13, dur: 8.6 }, ripple3: 0, dur: 5.6 },
    { at: "for the last time", offset: 0.4, years3: { on: 0, dur: 1.2 } },
    { at: "for the last time", offset: 0.6, bare3: 0.0, dur: 2.2 },
  ],
};

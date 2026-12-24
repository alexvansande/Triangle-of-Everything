// "The universe as condensation" (the author, 2026-12-24; script: video/scripts/universe-as-condensation-2026-12-24.md).
// It opens on white paper: an endless grid printed in four inks (src/narr-paper.js) that grows inwards, is flooded black
// past the two limits, and comes apart ink by ink as the forces do; from the soup on it uses what was made for
// long-04-big-bang: the ball pit, the drops on the glass, the gas, the stars. At the end the paper comes back.
// The densities are those of the time the clock shows (rho = 4.5e5/t^2).
const UP = 18.435, TILT = 9.2;   // the heading that stands the density lines upright; half of it leans them right, the temperature's left
const STARS = [[12.24, 34.7, 1.15, 2.7, [150, 190, 255]], [11.35, 34.1, 2.0, 1.1, [150, 190, 255]], [13.35, 34.35, 2.25, 1.1, [255, 160, 90]], [10.9, 33.4, 2.45, 1.0, [255, 226, 160]], [12.7, 33.3, 2.7, 1.0, [255, 160, 90]], [11.9, 35.3, 2.85, 1.1, [150, 190, 255]], [14.0, 34.5, 3.0, 1.1, [255, 160, 90]], [10.5, 33.0, 3.1, 0.9, [255, 160, 90]], [11.15, 33.75, 3.2, 0.7, [235, 240, 255]], [14.3, 33.2, 3.3, 1.2, [255, 160, 90]], [10.15, 32.5, 3.45, 0.9, [255, 160, 90]], [13.2, 35.3, 3.6, 0.9, [150, 190, 255]], [11.6, 34.55, 3.7, 0.6, [150, 190, 255]], [12.1, 33.1, 3.8, 0.7, [255, 226, 160]]];
const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });
const SWEEP = [[0.35, -25.6], [1.35, 93.3], [1.5, 93.3], [2.4, 66], [3.1, 27.85], [4.0, 15.05], [5.1, 1.13], [6.7, -20.5], [7.7, -25.6], [8.7, -27.35], [10.4, -28.6]].map(([s, f]) => [0.8 * s, f]);   // (a fifth faster than there: today comes on "today")
const corner = (d) => ({ ...uv(-14.79 + 0.165 * d, -29.6 + 0.135 * d), d, yaw: UP, pitch: 68 }), BACK = [92, 138, 152, 162, 174, 180, 186, 192];
const SQUARE = { yaw: 0, pitch: 68 }, LOW = { yaw: TILT, pitch: 34 };
const BIL = (n) => `${n} billion years ago`, AGES = { Quarks: BIL(13.8), Protons: BIL(13.8), Atoms: BIL(13.8), Stars: BIL(13.6), Galaxies: BIL(13.5), Sun: BIL(4.6), Jupiter: BIL(4.6), Earth: BIL(4.5), Moon: BIL(4.5), Bacterium: BIL(3.5), Amoeba: "750 million years ago", Human: "300,000 years ago", "Great Pyramid": "4,600 years ago", "COVID Virus": "2019", "COVID virus": "2019" };
const M = "Meanwhile, the universe keeps", DROPS = [[2, -0.3, 0.35], [3.1, 0.5, 0.3], [4.1, -0.17, 0.8], [5.12, -0.39, 0.7], [5.83, -0.67, 0.9], [6.82, 0.8, 1], [7.31, -0.38, 0.95], [8.13, 0.32, 0.7], [8.81, 0.98, 0.6], [9.48, -0.58, 0.6], [10.61, 0.81, 0.85], [11.32, 0.97, 0.5]];

export default {
  backing: { track: "Dreamer" },
  title: "The universe as condensation",
  blurb: "",
  chart3d: true,
  sound: [{ at: "New particles emerge", offset: -0.1, fx: "thumps", sec: 13.6, hits: DROPS }, { at: M, offset: -0.1, fx: "thumps", sec: 13.6, hits: DROPS }],
  captionBottom: "11.5%",
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- the endless sheet, drawn out from a circle; it grows inwards: every line becomes two
    { t: 0, cam3: { ...uv(5, -12), d: 62, ...LOW }, ripple3: 0, front3: 93.4, paper3: { on: 1, vt: 1, hz: 1, ab: 1, e: 0, ring: 0, dur: 0.01 } },
    { t: 0.05, paper3: { ring: 1, dur: 6.5 }, cam3: { ...uv(8, -12), d: 74, ...LOW, dur: 11 } },
    { at: "it’s really growing inwards", paper3: { e: 1, dur: 2.3 }, cam3: { ...uv(7, -13), d: 68, ...LOW, dur: 9 } },
    { at: "it’s creating space", paper3: { e: 2, dur: 1.9 } },
    { at: "all the time", paper3: { e: 3, dur: 1.9 } },
    // ---- density and time, then temperature across them
    { at: "So the history", paper3: { hz: 0, dur: 2.4 }, cam3: { ...uv(-2, -12), d: 50, yaw: UP, pitch: 46, dur: 5 } },
    { at: "as a history of decreasing", paper3: { dens: 1, dur: 2.4 } },
    { at: "decreasing density", offset: 0.5, paper3: { time: 1, dur: 2 } },
    { at: "so does the temperature", paper3: { temp: 1, tax: 1, dur: 2.2 }, cam3: { ...uv(-2, -13), d: 52, yaw: TILT, pitch: 48, dur: 4 } },
    // ---- the two limits: the line, the ink, the names
    { at: "But we can’t start", cam3: { ...uv(-13, -23), d: 66, yaw: TILT, pitch: 52, dur: 5 } },
    { at: "In fact, the universe", paper3: { tax: 0, dens: 0, time: 0, dur: 1.2 }, axes3: { on: 1, side: 1, dur: 1.8 } },
    { at: "There is a line", paper3: { bh: 1, dur: 5.5 }, cam3: { r: -14, m: 8, d: 66, yaw: TILT, pitch: 56, dur: 5 } },
    { at: "forbids anything from", offset: 0.8, paper3: { bhn: 1, dur: 1.2 } },
    { at: "And there is also", axes3: { side: 0, dur: 1.6 }, cam3: { r: -14, m: -15, d: 70, yaw: TILT, pitch: 56, dur: 4.5 } },
    { at: "And there is also", paper3: { bhn: 0, dur: 1.4 } },
    { at: "symmetrical line", paper3: { co: 1, dur: 5 } },
    { at: "which forbids things", paper3: { con: 1, dur: 1.2 } },
    // ---- the corner; the clock; the sheet is a liquid
    { at: "Where those two lines", axes3: { on: 0, dur: 1.2 }, paper3: { apex: 1, bhn: 0, con: 0, dur: 1.4 }, cam3: { r: -29.6, m: -4.2, d: 19, yaw: TILT, pitch: 50, dur: 5 } },
    { at: "start our story", hud3: { on: 1, low: 0, dur: 1.2 }, front3: 93.3, dur: 0.5 },
    { at: "At the beginning", paper3: { rip: 1, hz: 0.8, temp: 0, apex: 0, dur: 2.4 } },
    // gravity: the black ink alone slows, sinks in places, and goes; what is left is brown
    { at: "gravity separates from it", paper3: { k: 1, dur: 2.2 }, force3: { grav: 1, dur: 0.7 } },
    { at: "right when space-time", paper3: { mom: 1, dur: 1 }, front3: 88.5, dur: 5 },
    { at: "time starts to tick", paper3: { kout: 1, dur: 4.5 } },
    { at: "As the density of the universe", front3: 77.65, dur: 8.6, force3: { grav: 0, dur: 1.2 }, cam3: { r: -26.4, m: -6.6, d: 17, yaw: TILT, pitch: 50, dur: 9 } },
    { at: "The strong force separates", paper3: { y: 1, dur: 3 }, force3: { strong: 1, dur: 0.7 } },
    { at: "leaving the electroweak", front3: 27.65, dur: 8, cam3: { r: -13.6, m: -19, d: 17, yaw: TILT, pitch: 50, dur: 8.2 } },
    { at: "electroweak separates", paper3: { cm: 1, dur: 2.4 } },
    { at: "into the electromagnetic", force3: { em: 1, dur: 0.6 } },
    { at: "the weak force", force3: { weak: 1, dur: 0.6 } },
    // ---- the white goes; the chart's own dark, and the moment's line across it
    { at: "Right now, particles", paper3: { on: 0, dur: 1.8 }, force3: { strong: 0, em: 0, weak: 0, dur: 1 }, ground3: 0.8, wake3: 1, ahead3: 0, dur: 1, lines3: { front: { to: 1, dur: 0.1, w: 1.2 }, bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: -14.6, m: -20.4, d: 13, yaw: UP, pitch: 44, dur: 3.4 }, fs3: { rain: 1, gz: -1.2, gain: 0, flat: 0.75, own: 1, ab: 1, dur: 0.05 }, fcam3: { x: 0, y: 3, d: 17, yaw: 0, pitch: 46 } },
    { at: "They are just ripples", offset: -0.7, fs3: { on: 1, gz: 0, gain: 1, dur: 1.5 }, fcam3: { x: 0, y: 1.6, d: 11, yaw: 8, pitch: 38, dur: 4.4 } },
    { at: "ripples in those", fs3: { pool: 1, q: 0.62, e: 0.5, l: 0.38, p: 0.56, heat: 0.2, hero: 0.6, dur: 0.05 } },
    { at: "The universe is a soup", fs3: { crowd: 1, cells: 1, own: 0, hero: 0, heat: 0.6, rain: 1, flat: 0.28, dur: 2.2 }, front3: 21, dur: 6, fcam3: { x: 0, y: 1, d: 6, yaw: 0, pitch: 58, dur: 3 } },
    { at: "gluons, photons", rail3: { on: 1, dur: 1.3 }, fcam3: { x: 0, y: 0.8, d: 5.4, yaw: 3, pitch: 59, dur: 4 } },
    // ---- the condensing, seen through a glass that mists over
    { at: "New particles emerge", offset: -0.1, glass3: { dur: 13.6 } },
    { at: "New particles emerge", fs3: { sp: 1, q: 0.31, dur: 4.2 }, front3: 16.6, dur: 10, fcam3: { x: 0, y: 0.7, d: 5.0, yaw: -2, pitch: 60, dur: 4.4 } },
    { at: "New particles emerge", fs3: { e: 0.16, l: 0.15, gain: 0.8, flat: 0.2, dur: 4.4 } },
    { at: "New particles emerge", fs3: { dip: 0.5, dur: 2.8 } },
    { at: "the force binding them", offset: -0.4, fs3: { trio: 1, strong: 1, dur: 0.6 } },
    { at: "binding them together", fs3: { dip: 0, push: 0.9, dur: 2.2 }, fcam3: { x: 0, y: 1.0, d: 7.2, yaw: -4, pitch: 62, dur: 6 } },
    { at: "of the rest of the universe", fs3: { q: 0.29, heat: 0.45, rain: 0.8, dur: 6 }, fcam3: { x: 0, y: 0.7, d: 6.2, yaw: 3, pitch: 60, dur: 5 } },
    { at: "The proton is formed", front3: 15.05, dur: 3 },
    { at: "when the background temperature", fs3: { solid: 1, dur: 2.6 } },
    { at: "becomes lower than", offset: -0.6, flabel3: { of: "hero", txt: "Proton", sub: "held by the strong force", pin: { kind: "proton", name: "Proton", k: 1.8e12, wait: 2.4 } } },
    { at: "The universe is now just", flabel3: null, fs3: { sp: 2, p: 0.28, q: 0.145, dur: 3 }, front3: 0, dur: 4.4, fcam3: { x: 0.6, y: 0.8, d: 5.0, yaw: -3, pitch: 60, dur: 3 } },
    { at: "The universe is now just", fs3: { nuc: 1, e: 0.15, l: 0.14, dur: 3 } },
    { at: "The universe is now just", fs3: { dip: 0.5, dur: 1.8 } },
    { at: "now just a plasma", offset: 1.2, fs3: { dip: 0, dur: 2 } },
    { at: "After eleven minutes", flabel3: { of: "helium", txt: "Nucleus", pin: { kind: "nucleus", name: "Helium nucleus", k: 1e9, wait: 1 } } },
    // ---- atoms
    { at: "Then protons and electrons", flabel3: null, fs3: { strong: 0, push: 0, lod: 1, dur: 1.4 }, front3: -20.508, dur: 9, fcam3: { x: 0.6, y: 0.9, d: 7.6, yaw: 0, pitch: 62, dur: 2 } },
    { at: "protons and electrons", fs3: { sea: 1, p: 0.32, e: 0.14, l: 0.12, ring: 0.57, em: 1, heat: 0.3, rain: 0.6, dur: 1.4 } },
    { at: "rearrange into atoms", fs3: { atom: 1, dur: 0.1 } },
    { at: "rearrange into atoms", offset: 0.2, fs3: { sp: 3, ring: 0.39, p: 0.2, e: 0.1, dur: 5 }, fcam3: { x: 0.33, y: 0.78, d: 5.6, yaw: 2, pitch: 60, dur: 5 } },
    { at: "is lower than the energy", offset: 0.3, flabel3: [{ of: "hero", txt: "Hydrogen", side: "down", pin: { kind: "hydrogen", name: "Hydrogen", k: 3000, under: true, wait: 0.8 } }, { of: "helium", txt: "Helium", pin: { kind: "helium", name: "Helium", k: 5000, lane: 1, wait: 1.7 } }] },
    // ---- light runs free, and the furthest of it that has reached us is the edge of what we see
    { at: "The universe is now transparent", flabel3: null, fs3: { em: 0, dur: 1 }, fcam3: { x: 0.02, y: 0.65, d: 5.8, yaw: -4, pitch: 60, dur: 5 } },
    { at: "now transparent", fs3: { free: 1, dur: 0.1 } },
    { at: "now transparent", offset: 0, fs3: { shells: 0.9, dur: 1 } },
    { at: "light to travel through", rail3: { on: 0, dur: 1 }, fcam3: { x: 0.02, y: 0.65, d: 13, yaw: 0, pitch: 66, dur: 4 } },
    { at: "and this is the edge", edge3: { on: 1, dur: 0.7 } },
    { at: "and this is the edge", offset: -0.2, edge3: { r: 1, dur: 3.4 } },
    { at: "And atoms rearrange", edge3: { on: 0, dur: 0.9 }, rail3: { on: 1, dur: 1 }, front3: -21.93, dur: 3, fs3: { mol: 1, shells: 0, em: 1, sp: 4, ring: 0.195, p: 0.1, e: 0.04, heat: 0.2, rain: 0.45, dur: 3 }, fcam3: { x: -0.24, y: 0.35, d: 4.0, yaw: 2, pitch: 60, dur: 2.8 }, cam3: { r: -8.28, m: -22, d: 5, yaw: UP, pitch: 60, dur: 0.1 } },
    { at: "themselves into molecules", offset: 0.2, flabel3: { of: "mol", txt: "Molecule", pin: { kind: "h2", name: "Hydrogen molecule", lane: 1, k: 1000, wait: 0.7 } } },
    // ---- gravity
    { at: "Finally, all that gas", flabel3: null, fs3: { em: 0, cells: 0, gz: -3.8, gain: 0.2, rain: 0.2, dur: 2 }, cloud3: { on: 1, web: 0, dur: 0.6 }, fcam3: { x: 0, y: 3, d: 150, yaw: 0, pitch: 58, dur: 3 }, front3: -25.6, dur: 7, grid3: 0.55, ahead3: 0.9, ripple3: 0.25, wake3: 0, lines3: { bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: 12.6, m: 34.6, d: 14, yaw: 0, pitch: 58, dur: 0.1 } },
    { at: "start clumping", ground3: 0.1, dur: 0.5, cloud3: { web: 1, dur: 5 } },
    { at: "because the force of gravity", fs3: { on: 0, dur: 1.2 } },
    { at: "the weakest of all", axes3: { on: 1, side: 1, dur: 1.2 }, cam3: { r: 12.4, m: 34.5, d: 11, yaw: 0, pitch: 60, dur: 5 }, stars3: { C: [12.6, 34.32], k: 0.09333, list: STARS } },
    { at: "than the pressure", objs3: { "Blue Supergiant": { size: 34, label: "First stars", above: true } }, boom3: { r: 12.24, m: 34.7, k: 0.3 }, rail3: { on: 0, dur: 1 } },
    // ---- the game in reverse, inside the stars
    { at: "Inside those clouds", cam3: { r: 15.2, m: 35.4, d: 20, ...SQUARE, dur: 2 }, dust3: { stars: 1.25, big: 1.5, dur: 1.5 }, cloud3: { on: 0, dur: 1.5 }, gas3: { birth: 1, low: 0.9, dur: 1.5 }, ground3: 0.45, dur: 1.5 },
    { at: "be high enough", gas3: { swell: 1, dur: 1.4 }, cam3: { r: 14.0, m: 35.2, d: 13.5, ...SQUARE, dur: 2.4 }, objs3: { "Blue Supergiant": false, Betelgeuse: { size: 59, label: "Red supergiant" } }, hl3: "Betelgeuse" },
    { at: "create new elements", offset: -0.7, chips3: { at: [13.95, 34.3], R: 145, list: ["helium", "carbon", "oxygen", "silicon", "iron"], each: 0.28, until: 2.2 } },
    { at: "which will eventually", hl3: null, boom3: { r: 13.95, m: 34.3 }, gas3: { blow: 1, core: 1, mix: 1, dur: 1.3 }, objs3: { Betelgeuse: false, "Crab Nebula": { size: 58, label: "Supernova remnant" } }, cam3: { r: 16.5, m: 35.4, d: 26, ...SQUARE, dur: 1.4 } },
    { at: "condense into planets", hud3: { on: 0, low: 0, dur: 0.8 }, gas3: { birth: 0, swell: 0, blow: 0, core: 0, mix: 0, low: 0, dur: 1.2 }, dust3: { stars: 0.8, worlds: 1, dur: 1 }, objs3: { "Crab Nebula": false, Earth: { size: 92 } }, all3: { planet: 1, star: 1, small: 1, dur: 1 }, ground3: 0.8, cam3: { r: 8.9, m: 28, d: 26, ...SQUARE, dur: 1.6 }, front3: -29.628, dur: 3 },
    { at: "and rocks", offset: -0.15, objs3: { "Big Rock (Okotoks)": { size: 84, label: "Rock" }, Earth: false }, all3: { small: 0, element: 1, molecule: 1, dur: 1 }, cam3: { r: 3.0, m: 8.4, d: 19, ...SQUARE, dur: 1.3 } },
    { at: "and giraffes and people", offset: 0.7, objs3: { Human: { size: 120 } }, hl3: "Human", cam3: { r: 2.1, m: 5.4, d: 13, ...SQUARE, dur: 1.7 } },
    // ---- all of it again on the chart, with the drops
    { at: M, offset: -0.1, glass3: { dur: 13.6 } },
    { at: M, offset: 0.35, hl3: null, hud3: { on: 1, low: 0, dur: 0.6 }, axes3: { side: 0, dur: 1 }, ages3: AGES, sweep3: SWEEP.map(([s, f]) => [s - 0.35, f]), lines3: { front: { to: 1, dur: 0.1, w: 1.2 } }, ahead3: 0, wake3: 1, ground3: 1, ripple3: 0.35, grid3: 0.4, dur: 1, dust3: { stars: 0, worlds: 0, big: 1, dur: 0.6 }, all3: { planet: 0, star: 0, element: 0, molecule: 0, small: 0, dur: 0.6 }, objs3: { Human: false, "Big Rock (Okotoks)": false }, cam3: { ...corner(26), dur: 1 } },
    { at: M, offset: 1.16, boom3: { r: -32.79, m: -4.66, k: 0.45 }, dust3: { born: 0, dur: 0.01 } },
    ...SWEEP.slice(3).map(([s], i) => ({ at: M, offset: SWEEP[i + 2][0], cam3: { ...corner(BACK[i]), dur: s - SWEEP[i + 2][0] } })),
    { at: M, offset: 2.48, icon3: { id: "top", kind: "top", r: -15.94, m: -21.51, size: 40, label: "Quarks", lp: 17, side: "left" } },
    { at: M, offset: 3.2, icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.777, size: 40, label: "Protons", lp: 17, side: "down" } },
    { at: M, offset: 5.36, icon3: { id: "hydrogen", kind: "atom", r: -8.28, m: -23.777, size: 40, label: "Atoms", lp: 17, side: "right" } },
    { at: M, offset: 6, axes3: { side: 1, dur: 0.5 } },
    { at: M, offset: 6.16, objs3: { "Blue Supergiant": { size: 26, label: "Stars", left: true } }, hl3: "Blue Supergiant", dust3: { stars: 1.4, dur: 0.1 } },
    { at: M, offset: 6.2, dust3: { born: 1, dur: 3 }, front3: -28.6, dur: 1 },
    { at: M, offset: 6.96, objs3: { "Milky Way": { size: 26, label: "Galaxies", left: true } }, hl3: "Milky Way" },
    { at: M, offset: 8.32, hl3: null, front3: -29.628, ahead3: 1, dur: 0.8, lines3: { edge: { to: 1, dur: 1 } } },
    // ---- today, and on
    { at: "and that dark energy", icon3: [{ id: "top", off: 1 }, { id: "proton", off: 1 }, { id: "hydrogen", off: 1 }], dust3: { worlds: 0.45, rest: 0.4, stars: 0.6, dur: 2 }, all3: { all: 1, dur: 2 }, objs3: { "Blue Supergiant": false, "Milky Way": false }, grid3: 0.6, dur: 2, cam3: { r: -0.4, m: 5, d: 250, ...SQUARE, dur: 5.5 } },
    { at: "In a few more billion", hud3: { on: 0, dur: 0.6 }, years3: { on: 1, n: 9.0, dur: 0.6 }, all3: { all: 0, dur: 1.4 }, dust3: { stars: 1.3, worlds: 0.5, rest: 0, dur: 1.4 }, lines3: { front: { to: 0, dur: 1 } }, objs3: { Sun: { size: 70 } }, cam3: { r: 11.7, m: 33.1, d: 13, ...SQUARE, dur: 2 } },
    { at: "the Sun will die", offset: -0.6, years3: { n: 9.75, dur: 1.2 } },
    { at: "the Sun will die", objs3: { Sun: false, "Red Giant": { size: 90, label: "The Sun, swollen" } }, hl3: "Red Giant" },
    { at: "In a few trillion", hl3: null, years3: { n: 12.6, dur: 2.6 }, objs3: { "Red Giant": false, "White Dwarf": { size: 34, label: "What is left of the Sun", above: true } }, dust3: { stars: 0.22, worlds: 0.2, dur: 4 }, cam3: { r: 9.9, m: 32.5, d: 11, ...SQUARE, dur: 7 } },
    { at: "around some red", offset: -0.8, objs3: { "Red Dwarf": { size: 84, label: "Red dwarf" }, "White Dwarf": false }, hl3: "Red Dwarf" },
    { at: "In a hundred trillion", hl3: null, years3: { n: 14, dur: 1.8 } },
    { at: "those will be gone", objs3: { "Red Dwarf": false }, dust3: { stars: 0, worlds: 0, dur: 1.6 } },
    { at: "And then, in ten", years3: { n: 100, dur: 4.4 }, objs3: { "Sgr A*": { size: 56, label: "Black hole" }, "M87*": { size: 84, label: "Giant black hole" } }, cam3: { r: 13.7, m: 41.4, d: 15, ...SQUARE, dur: 3 } },
    { at: "will be gone, evaporated", offset: 0.5, objs3: { "Sgr A*": false }, boom3: { r: 11.93, m: 39.9, k: 0.4 } },
    { at: "by Hawking radiation", objs3: { "M87*": false }, boom3: { r: 15.14, m: 43.11, k: 0.6 } },
    // ---- an even haze, going out; then the sheet again, still
    { at: "The universe keeps cooling", years3: { on: 0, dur: 1.5 }, axes3: { on: 0, dur: 1.5 }, cam3: { r: 12.6, m: 34.6, d: 26, ...SQUARE, dur: 9 } },
    { at: "keeps cooling down", offset: -0.8, haze3: { on: 1, dur: 2 } },
    { at: "its entropy increasing", offset: 0, haze3: { same: 1, dur: 6.4 } },
    { at: "And when that happens", offset: -0.6, paper3: { bh: 0, co: 0, k: 0, kout: 0, y: 0, cm: 0, mom: 0, rip: 0, hz: 1, vt: 1, e: 3, ring: 1, dur: 0.02 } },
    { at: "in a very similar state", offset: 0.4, haze3: { on: 0, dur: 2 } },
    { at: "in a very similar state", offset: -0.6, cam3: { ...uv(-6, -19), d: 74, ...LOW, dur: 12 }, paper3: { on: 1, rip: 0.8, dur: 2.6 } },
    { at: "everything united as one", paper3: { ab: 0, rip: 0, dur: 2.6 } },
    { at: "both time and space", paper3: { hz: 0, dur: 1.6 } },
    { at: "will lose their meaning", paper3: { vt: 0, dur: 2 } },
  ],
};

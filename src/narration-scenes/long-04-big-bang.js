// The Big Bang as a cooldown: the chart itself in three dimensions, drawn by src/narr-chart3d.js (the author,
// 2026-12-21: "everything on the video will be done in 3D, similar to the way we did the 0 to Planck … the chart as we
// know it, rendered in 3D. We will reveal the chart slowly by drawing the lines … moving the camera in 3D through the
// line … the lines to have ripples and waves … objects on top of them as if they are floating … separate them in 3
// color channels as different layers and then merge them again … use the empty line parts to show the condensing thing
// … whenever something is new, I want to highlight it").
// The cues sit on the words of take 3 (rec107, 2:54, video/long-04-big-bang/edl.py). The same move plays five times,
// once per force: loose things in the air gather, bind with a flash, and fall to their line as drops.
const APEX = { r: -32.79, m: -4.66 }, UP = 18.4;   // UP: the heading that stands the density lines upright
const QUARKS = [[255, 62, 58], [52, 224, 92], [58, 112, 255]], NUCLEONS = [[255, 120, 70], [120, 160, 255]], ATOM = [[255, 170, 110], [90, 205, 255]], H2 = [[120, 220, 255], [150, 235, 160]], STARS = [[255, 215, 130], [255, 165, 90], [185, 205, 255]];

export default {
  title: "The Big Bang as a cooldown",
  blurb: "",
  chart3d: true,
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- before space: one dot, then everything
    { t: 0, cam3: { ...APEX, d: 3, yaw: UP, pitch: 89 }, dot3: 1, ripple3: 0, front3: 93.4 },
    { at: "drop that picture", white3: 1, dur: 3, dot3: 0 },
    // ---- space, then time: a still lattice, which starts to stretch at the word
    { at: "it starts separating", cam3: { ...APEX, d: 4.6, yaw: UP, pitch: 24, dur: 0.1 } },
    { at: "not light", white3: 0, dur: 2.2 },
    { at: "It's space", space3: { at: [APEX.r, APEX.m], step: 1, k: 1 }, dur: 1 },
    { at: "and time. Space", space3: { run: 1 }, ripple3: 1, cam3: { ...APEX, d: 5.2, yaw: UP + 22, pitch: 30, dur: 9 } },
    // ---- a history of density: the first line, and the number that will fall
    { at: "is really a history", front3: 92.7, rho3: 1, lines3: { front: { to: 1, dur: 2 } } },
    { at: "So let's start", space3: { k: 0 }, dur: 3, cam3: { ...APEX, d: 5, yaw: UP, pitch: 48, dur: 5 } },
    // ---- the two limits, each drawn from the corner as it is named
    { at: "According to relativity", lines3: { bh: { to: 1, dur: 4 } }, cam3: { r: -29.5, m: -4.5, d: 13, yaw: UP + 12, pitch: 42, dur: 5 },
      label3: [{ txt: "relativity: past this line, a black hole", at: [-28.6, -0.47], rgb: [255, 150, 145], px: 15, dy: -22 }] },
    { at: "According to quantum mechanics", lines3: { compton: { to: 1, dur: 4 } },
      label3: [{ txt: "relativity: past this line, a black hole", at: [-28.6, -0.47], rgb: [255, 150, 145], px: 15, dy: -22 }, { txt: "quantum mechanics: size stops making sense", at: [-28.6, -8.85], rgb: [235, 238, 245], px: 15, dx: -10, dy: -58 }] },
    { at: "Where the two lines", label3: [{ txt: "our theories stop here", at: [APEX.r, APEX.m], rgb: [255, 214, 102], px: 16, dy: -26 }], cam3: { r: -31.4, m: -4.6, d: 7, yaw: UP, pitch: 46, dur: 4 } },
    // ---- space is made: the line of the moment's density runs down the chart and the triangle opens behind it
    { at: "as more space is created", label3: [], front3: 30, dur: 9, ground3: 1, cam3: { r: -17, m: -6, d: 46, yaw: UP, pitch: 48, dur: 8 } },
    // ---- the fields: the ground's sheets come apart, move as one again, then go their own ways
    { at: "Think of the universe", cam3: { r: -14.2, m: -12.5, d: 11, yaw: UP + 62, pitch: 24, dur: 4 }, layers3: 1, dur: 3 },
    { at: "they all move as one", layers3: 0, dur: 1.6 },
    { at: "some start acting", layers3: 1, dur: 2.2, ripple3: 1.6 },
    { at: "A ripple in one", cam3: { r: -11.2, m: -26.2, d: 2.6, yaw: UP + 40, pitch: 24, dur: 3.6 }, front3: 17, layers3: 0.35 },
    { at: "This one is a quark", objs3: { Up: { label: "Up quark" } }, hl3: "Up", layers3: 0, ripple3: 1 },
    // ---- the soup: nothing is made of parts yet; loose quarks in the air over an empty stretch of the line
    { at: "So for now", hl3: null, objs3: { Down: true, Electron: true }, cam3: { r: -11.9, m: -25.0, d: 4.2, yaw: -8, pitch: 24, dur: 5 }, soup3: { at: [-12.4, -24.3], span: 6, n: 1500 },
      clump3: { id: "quarks", kind: "quark", at: [-12.35, -25.1], along: "compton", span: 2.3, groups: 7, n: 3, rgb: QUARKS, size: 0.105, high: 0.72 } },
    // ---- the quarks: the camera looks up the line, so the place where the proton belongs is straight ahead
    { at: "They keep their density", objs3: { Up: false, Down: false, Electron: false }, cam3: { r: -12.2, m: -24.78, d: 2.5, yaw: -4, pitch: 20, dur: 6 } },
    { at: "First is the quarks", clump3: { id: "quarks", u: 1, dur: 7.4 } },
    { at: "into protons and", soup3: { k: 0.35 }, dur: 3, front3: 14.6, objs3: { Proton: { size: 88, above: true } }, hl3: "Proton", cam3: { r: -12.72, m: -24.1, d: 2.2, yaw: -12, pitch: 21, dur: 4 } },
    // ---- nuclei
    { at: "Then again", hl3: null, objs3: { Proton: false }, soup3: { k: 0 }, lines3: { "rho:14.4": { to: 1, dur: 2 } }, front3: 1, dur: 4, cam3: { r: -12.53, m: -22.75, d: 2.5, yaw: UP - 58, pitch: 22, dur: 3.4 },
      clump3: { id: "nuclei", at: [-12.53, -22.8], along: "rho", span: 1.7, groups: 6, n: 4, rgb: NUCLEONS, size: 0.085, high: 0.6 } },
    { at: "protons and neutrons stick", clump3: { id: "nuclei", u: 1, dur: 4.2 } },
    // ---- atoms, and the light they let go
    { at: "And then again", cam3: { r: -8.12, m: -23.35, d: 3.0, yaw: UP - 52, pitch: 22, dur: 3 }, front3: -20.5, dur: 5, lines3: { "rho:0.4": { to: 1, dur: 3 } }, soup3: { at: [-8.05, -22.9], span: 6, n: 1500, k: 0.7 },
      clump3: { id: "atoms", kind: "atom", at: [-8.12, -23.4], along: "rho", span: 2.1, groups: 6, n: 2, rgb: ATOM, size: 0.105, high: 0.7 } },
    { at: "the nucleus catches", clump3: { id: "atoms", u: 1, dur: 5.2 } },
    { at: "hydrogen and helium", objs3: { Hydrogen: true, Helium: { above: true } } },
    { at: "light runs free", soup3: { free: 1, k: 2.4 }, dur: 1.2, cam3: { r: -8.05, m: -23.1, d: 4.4, yaw: UP - 34, pitch: 16, dur: 6 } },
    // ---- molecules
    { at: "And again", soup3: { k: 0 }, dur: 2, objs3: { Hydrogen: false, Helium: false }, cam3: { r: -7.0, m: -19.95, d: 2.6, yaw: UP - 56, pitch: 22, dur: 2.8 },
      clump3: { id: "molecules", kind: "bond", at: [-7.0, -20.04], along: "rho", span: 1.8, groups: 6, n: 2, rgb: H2, size: 0.1, high: 0.6 } },
    { at: "atoms bond into", clump3: { id: "molecules", u: 1, dur: 4.2 } },
    // ---- gravity, far up the same line of density
    { at: "And at last", cam3: { r: 6.6, m: 21.9, d: 12, yaw: UP - 56, pitch: 22, dur: 3.6 }, front3: -25, dur: 5,
      clump3: { id: "stars", kind: "star", at: [6.6, 21.6], along: "rho", span: 7.5, groups: 6, n: 26, rgb: STARS, size: 0.5, high: 2.6 } },
    { at: "gathers all that", clump3: { id: "stars", u: 1, dur: 5.5 } },
    // ---- the whole triangle, with what each force left behind
    { at: "So as the universe goes down", front3: -29.5, dur: 6, objs3: { Proton: { size: 40 }, Helium: { size: 34, label: "" }, Human: { size: 44 }, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 2, m: 0, d: 215, yaw: UP, pitch: 62, dur: 6 } },
    // ---- the game in reverse, inside a star; planets; life
    { at: "And inside the stars", rho3: 0, clump3: { id: "stars", out: true }, objs3: { Sun: { size: 150 }, Earth: { size: 74 }, "Milky Way": false, Human: false, Helium: false }, cam3: { r: 10.85, m: 35.0, d: 9, yaw: UP + 25, pitch: 28, dur: 5 }, hl3: "Sun" },
    { at: "They will explode", hl3: "Earth", objs3: { Earth: { size: 110 } }, cam3: { r: 8.8, m: 27.8, d: 6, yaw: UP - 10, pitch: 30, dur: 3 } },
    { at: "one of them", hl3: null, objs3: { Bacterium: true, Human: { size: 90 } }, cam3: { r: 0.4, m: 1.0, d: 22, yaw: UP + 10, pitch: 34, dur: 2.8 } },
    { at: "some of that life", hl3: "Human", objs3: { Human: { size: 52 }, Bacterium: false, Earth: false, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 2, m: 0, d: 215, yaw: UP, pitch: 64, dur: 5 } },
  ],
};

// The Big Bang as a cooldown: the chart itself in three dimensions, drawn by src/narr-chart3d.js (the author,
// 2026-12-21: "everything on the video will be done in 3D, similar to the way we did the 0 to Planck … the chart as we
// know it, rendered in 3D. We will reveal the chart slowly by drawing the lines … moving the camera in 3D through the
// line … the lines to have ripples and waves … objects on top of them as if they are floating … separate them in 3
// color channels as different layers and then merge them again … use the empty line parts to show the condensing thing
// … whenever something is new, I want to highlight it").
// A FIRST PASS to try the pipeline: the cues sit on the words of take 2's cut (rec106), the voice in
// public/narration/long-04-big-bang until the 3-minute script (video/scripts/recording-scripts.md) is recorded.
const APEX = { r: -32.79, m: -4.66 }, UP = 18.4;   // UP: the heading that stands the density lines upright
const QUARKS = [[255, 62, 58], [52, 224, 92], [58, 112, 255]], NUCLEONS = [[255, 150, 120], [200, 205, 215]];

export default {
  title: "The Big Bang as a cooldown",
  blurb: "",
  chart3d: true,
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- before space: one dot, then everything
    { t: 0, cam3: { ...APEX, d: 3, yaw: UP, pitch: 89 }, dot3: 1, ripple3: 0 },
    { at: "drop that notion", white3: 1, dur: 3, dot3: 0 },
    // ---- time and space: the white goes, the grid of space is there, one line of density
    { at: "it starts separating", white3: 0, dur: 3.5, grid3: 1 },
    { at: "it's not light", front3: 91.5, lines3: { front: { to: 1, dur: 2 } }, ripple3: 1 },
    { at: "The history of the universe", cam3: { ...APEX, d: 5, yaw: UP, pitch: 55, dur: 8 } },
    // ---- the two limits, each drawn from the corner as it is named
    { at: "According to relativity", lines3: { bh: { to: 1, dur: 4 } }, cam3: { r: -29.5, m: -4.5, d: 13, yaw: UP + 12, pitch: 42, dur: 5 },
      label3: [{ txt: "relativity: past this line, a black hole", at: [-28.6, -0.47], rgb: [255, 150, 145], px: 15, dy: -22 }] },
    { at: "according to quantum mechanics", lines3: { compton: { to: 1, dur: 4 } },
      label3: [{ txt: "relativity: past this line, a black hole", at: [-28.6, -0.47], rgb: [255, 150, 145], px: 15, dy: -22 }, { txt: "quantum mechanics: size stops making sense", at: [-28.6, -8.85], rgb: [235, 238, 245], px: 15, dy: 30 }] },
    { at: "So anything outside", label3: [{ txt: "where the two meet, our theories give up", at: [APEX.r, APEX.m], rgb: [255, 214, 102], px: 16, dy: -26 }], cam3: { r: -30.5, m: -4.6, d: 9, yaw: UP, pitch: 50, dur: 4 } },
    // ---- space is made: the line of the moment's density runs down the chart and the triangle opens behind it
    { at: "as more space is created", label3: [], front3: 30, dur: 12, ground3: 1, cam3: { r: -17, m: -6, d: 46, yaw: UP, pitch: 48, dur: 11 } },
    // ---- the fields: the line's three layers come apart, move as one again, then one of them goes its own way
    { at: "It's useful to think", cam3: { r: -14.2, m: -12.5, d: 11, yaw: UP + 62, pitch: 24, dur: 5 }, layers3: 1, dur: 3 },
    { at: "they all move as one", layers3: 0, dur: 2 },
    { at: "some of them start acting", layers3: 1, dur: 2.5, ripple3: 1.6 },
    { at: "A ripple in one", cam3: { r: -11.2, m: -26.2, d: 2.6, yaw: UP + 40, pitch: 24, dur: 5 }, front3: 17, layers3: 0.35 },
    { at: "This one is a quark", objs3: { Up: true }, hl3: "Up", layers3: 0, ripple3: 1 },
    // ---- the soup: nothing is made of parts yet; loose quarks in the air over an empty stretch of the line
    { at: "At this point the universe", hl3: null, objs3: { Down: true, Electron: true }, cam3: { r: -11.9, m: -25.0, d: 4.2, yaw: -8, pitch: 24, dur: 6 }, soup3: { at: [-12.4, -24.3], span: 6, n: 1500 },
      clump3: { id: "quarks", kind: "quark", at: [-12.35, -25.1], along: "compton", span: 2.3, groups: 7, n: 3, rgb: QUARKS, size: 0.105, high: 0.72 } },
    // ---- the same move, every time: what was loose gathers up there, and falls to the line as a drop. The camera looks
    // up the line, so the place where the proton belongs is straight ahead, with the lit chart behind it
    { at: "The first", objs3: { Up: false, Down: false, Electron: false }, cam3: { r: -12.2, m: -24.78, d: 2.5, yaw: -4, pitch: 20, dur: 5 } },
    { at: "holds them tighter", clump3: { id: "quarks", u: 1, dur: 10.5 } },
    { at: "just like a cloud", soup3: { k: 0.35 }, dur: 4, front3: 14.6, objs3: { Proton: { size: 88, above: true } }, hl3: "Proton", cam3: { r: -12.78, m: -24.02, d: 2.2, yaw: -14, pitch: 21, dur: 5 } },
    { at: "Then it happens again", hl3: null, objs3: { Neutron: { label: "" } }, soup3: { k: 0 }, lines3: { "rho:14.8": { to: 1, dur: 3 } }, clump3: { id: "nuclei", at: [-12.72, -22.76], along: "rho", span: 1.1, groups: 6, n: 4, rgb: NUCLEONS, size: 0.06 },
      cam3: { r: -12.8, m: -23.0, d: 2.6, yaw: UP - 8, pitch: 28, dur: 3 } },
    { at: "into the first atomic nuclei", clump3: { id: "nuclei", u: 1 }, dur: 2.5, front3: 1 },
    { at: "and then again", cam3: { r: -8.6, m: -23.6, d: 3.2, yaw: UP + 15, pitch: 30, dur: 5 }, front3: -20.5, lines3: { "rho:0.4": { to: 1, dur: 5 } },
      clump3: { id: "atoms", at: [-8.05, -23.1], along: "rho", span: 1.0, groups: 6, n: 2, rgb: [[255, 150, 120], [120, 220, 255]], size: 0.055 } },
    { at: "catches the electrons", clump3: { id: "atoms", u: 1 }, dur: 2.5 },
    { at: "These are the first atoms", objs3: { Hydrogen: true, Helium: true }, hl3: "Hydrogen" },
    { at: "And finally it happens again", hl3: null, cam3: { r: -7.9, m: -22.6, d: 2.6, yaw: UP + 5, pitch: 30, dur: 4 },
      clump3: { id: "molecules", at: [-7.72, -22.1], along: "rho", span: 0.9, groups: 6, n: 2, rgb: [[120, 220, 255], [150, 235, 160]], size: 0.05 } },
    { at: "into the first molecules", atEnd: true, offset: -1.2, clump3: { id: "molecules", u: 1 }, dur: 2 },
    // ---- gravity, far up the same line of density
    { at: "with the weakest force", cam3: { r: 9.5, m: 30, d: 16, yaw: UP, pitch: 34, dur: 6 }, front3: -29.5, dur: 6,
      clump3: { id: "stars", at: [6.2, 20.5], along: "rho", span: 6, groups: 6, n: 5, rgb: [[255, 225, 150], [255, 190, 120], [200, 215, 255]], size: 0.3 } },
    { at: "gathers all that", clump3: { id: "stars", u: 1 }, dur: 3, objs3: { Sun: true, Earth: true }, hl3: "Sun" },
    // ---- the whole triangle: each thing on the line where it condensed
    { at: "So as the universe goes down", hl3: null, objs3: { "Milky Way": true, "Our Universe": true }, cam3: { r: -2, m: 10, d: 150, yaw: UP, pitch: 62, dur: 7 } },
    { at: "But inside the stars", cam3: { r: 10.2, m: 32.4, d: 9, yaw: UP + 25, pitch: 30, dur: 6 }, hl3: "Sun" },
    { at: "and in at least one", hl3: "Earth", cam3: { r: 8.8, m: 27.8, d: 6, yaw: UP - 10, pitch: 32, dur: 4 } },
    { at: "something extraordinary", hl3: null, objs3: { Bacterium: true, Human: true }, cam3: { r: -1.2, m: -3.5, d: 34, yaw: UP + 10, pitch: 38, dur: 7 } },
    { at: "looking back at the sky", hl3: "Human", cam3: { r: -2, m: 10, d: 150, yaw: UP, pitch: 66, dur: 10 } },
  ],
};

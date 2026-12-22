// The Big Bang as a cooldown: the chart itself in three dimensions, drawn by src/narr-chart3d.js (the author,
// 2026-12-21: "everything on the video will be done in 3D, similar to the way we did the 0 to Planck … the chart as we
// know it, rendered in 3D. We will reveal the chart slowly by drawing the lines … moving the camera in 3D through the
// line … the lines to have ripples and waves … objects on top of them as if they are floating … separate them in 3
// color channels as different layers and then merge them again … use the empty line parts to show the condensing thing
// … whenever something is new, I want to highlight it").
// The cues sit on the words of take 3 (rec107, 2:54, video/long-04-big-bang/edl.py). The same move plays five times,
// once per force: loose things in the air gather, bind with a flash, and fall to their line as drops.
const APEX = { r: -32.79, m: -4.66 }, UP = 18.435;   // UP: the heading that stands the density lines upright
const QUARKS = [[255, 62, 58], [52, 224, 92], [58, 112, 255]], NUCLEONS = [[255, 120, 70], [120, 160, 255]], ATOM = [[255, 170, 110], [90, 205, 255]], H2 = [[120, 220, 255], [150, 235, 160]], STARS = [[255, 215, 130], [255, 165, 90], [185, 205, 255]];

const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });   // u up along a density line, v across to the thinner ones

export default {
  backing: "Immersed",
  title: "The Big Bang as a cooldown",
  blurb: "",
  chart3d: true,
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- before space: one dot, then everything, white
    { t: 0, cam3: { ...uv(5, -12), d: 62, yaw: UP, pitch: 90 }, dot3: 1, ripple3: 0, front3: 93.4 },
    { at: "drop that picture", white3: 1, dur: 3, dot3: 0 },
    // ---- space: level lines; time: upright ones. Nothing waves until the fields
    { at: "It's space", open3: { h: 1, dur: 1.6 } },
    { at: "and time. Space", open3: { v: 1, dur: 1.6 }, cam3: { ...uv(4, -11.5), d: 70, dur: 5 } },
    { at: "is being created", open3: { more: 1, dur: 2.6 } },
    // ---- each upright line is a density, and a time
    { at: "So the history", open3: { time: 1, dur: 4 }, cam3: { ...uv(-2, -11), d: 104, dur: 4.5 } },
    { at: "a history of density", open3: { dens: 1, dur: 3 } },
    // ---- the first line: the Planck density, and where it sits on the axes of size and mass
    { at: "So let's start", open3: { planck: 1, dur: 1.8 }, cam3: { ...uv(-13, -26), d: 74, dur: 3.6 } },
    { at: "density. And I mean", open3: { axes: 1, dur: 2.4 } },
    // ---- the two limits, each drawn on those axes; past each, nothing
    { at: "According to relativity", open3: { bh: 1, dur: 4.6 }, cam3: { ...uv(13.5, 9), d: 208, dur: 5.5 } },
    { at: "to relativity, anything", open3: { dens: 0, dur: 0.8 } },
    { at: "According to quantum mechanics", open3: { co: 1, dur: 4.6 } },
    { at: "that other line", open3: { ru: 1, dur: 1.6 } },
    { at: "Where the two lines", open3: { apex: 1, quiet: 1, axes: 0, time: 0, dur: 1.2 }, cam3: { ...uv(-9, -14), d: 104, dur: 5 } },
    { at: "But anyway", open3: { apex: 0, time: 1, dens: 1, dur: 2 }, cam3: { ...uv(13, 8), d: 204, dur: 4 }, ground3: 1, lines3: { front: { to: 1, dur: 0.1, w: 1.2 }, bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } } },
    // ---- space is made: the line of the moment's density runs down the chart; as it cools the white lets the colours through
    { at: "as more space is created", front3: 30, dur: 9 },
    { at: "And as it cools", open3: { paint: 1, dur: 2.4 }, wake3: 1, dur: 1.5 },
    // ---- the fields: flat sheets come apart; at their name they start to wave, move as one, then go their own ways
    { at: "Think of the universe", open3: { time: 0, dens: 0, dur: 0.8 }, cam3: { r: -14.2, m: -12.5, d: 15, yaw: UP + 62, pitch: 26, dur: 4 }, layers3: 1, dur: 3 },
    { at: "We call these fields", ripple3: 1.2, dur: 2, rho3: 1 },
    { at: "they all move as one", layers3: 0, dur: 1.6 },
    { at: "some start acting", layers3: 1, dur: 2.2, ripple3: 1.6 },
    { at: "A ripple in one", cam3: { r: -11.2, m: -26.2, d: 3.38, yaw: UP + 40, pitch: 24, dur: 3.6 }, front3: 17, layers3: 0.35 },
    { at: "This one is a quark", objs3: { Up: { label: "Up quark" } }, hl3: "Up", layers3: 0, ripple3: 1 },
    // ---- the soup: nothing is made of parts yet; loose quarks in the air over an empty stretch of the line
    { at: "So for now", hl3: null, objs3: { Down: { label: "Down quark" }, Electron: true }, cam3: { r: -11.9, m: -25.0, d: 5.46, yaw: -8, pitch: 24, dur: 5 }, soup3: { at: [-12.4, -24.3], span: 6, n: 1500 },
      clump3: { id: "quarks", kind: "quark", at: [-12.35, -25.1], along: "compton", span: 2.3, groups: 7, n: 3, rgb: QUARKS, size: 0.105, high: 0.72 } },
    // ---- the quarks: the camera looks up the line, so the place where the proton belongs is straight ahead
    { at: "They keep their density", objs3: { Up: false, Down: false, Electron: false }, cam3: { r: -12.2, m: -24.78, d: 3.25, yaw: -4, pitch: 20, dur: 6 } },
    { at: "First is the quarks", clump3: { id: "quarks", u: 1, dur: 7.4 } },
    { at: "into protons and", soup3: { k: 0.35 }, dur: 3, front3: 14.6, objs3: { Proton: { size: 88, above: true } }, hl3: "Proton", cam3: { r: -12.72, m: -24.1, d: 2.86, yaw: -12, pitch: 21, dur: 4 } },
    // ---- nuclei
    { at: "Then again", hl3: null, objs3: { Proton: false }, soup3: { k: 0 }, lines3: { "rho:14.4": { to: 1, dur: 2 } }, front3: 1, dur: 4, cam3: { r: -12.53, m: -22.75, d: 3.25, yaw: UP - 58, pitch: 22, dur: 3.4 },
      clump3: { id: "nuclei", at: [-12.53, -22.8], along: "rho", span: 1.7, groups: 6, n: 4, rgb: NUCLEONS, size: 0.085, high: 0.6 } },
    { at: "protons and neutrons stick", clump3: { id: "nuclei", u: 1, dur: 4.2 } },
    // ---- atoms, and the light they let go
    { at: "And then again", cam3: { r: -8.12, m: -23.35, d: 3.9, yaw: UP - 52, pitch: 22, dur: 3 }, front3: -20.5, dur: 5, lines3: { "rho:0.4": { to: 1, dur: 3 } }, soup3: { at: [-8.05, -22.9], span: 6, n: 1500, k: 0.7 },
      clump3: { id: "atoms", kind: "atom", at: [-8.12, -23.4], along: "rho", span: 2.1, groups: 6, n: 2, rgb: ATOM, size: 0.105, high: 0.7 } },
    { at: "the nucleus catches", clump3: { id: "atoms", u: 1, dur: 5.2 } },
    { at: "hydrogen and helium", objs3: { Hydrogen: true, Helium: { above: true } } },
    { at: "light runs free", soup3: { free: 1, k: 2.4 }, dur: 1.2, cam3: { r: -8.05, m: -23.1, d: 5.72, yaw: UP - 34, pitch: 16, dur: 6 } },
    // ---- molecules
    { at: "And again", soup3: { k: 0 }, dur: 2, objs3: { Hydrogen: false, Helium: false }, cam3: { r: -7.0, m: -19.95, d: 3.38, yaw: UP - 56, pitch: 22, dur: 2.8 },
      clump3: { id: "molecules", kind: "bond", at: [-7.0, -20.04], along: "rho", span: 1.8, groups: 6, n: 2, rgb: H2, size: 0.1, high: 0.6 } },
    { at: "atoms bond into", clump3: { id: "molecules", u: 1, dur: 4.2 } },
    // ---- gravity, far up the same line of density
    { at: "And at last", cam3: { r: 6.6, m: 21.9, d: 15.6, yaw: UP - 56, pitch: 22, dur: 3.6 }, front3: -25, dur: 5,
      clump3: { id: "stars", kind: "star", at: [6.6, 21.6], along: "rho", span: 7.5, groups: 6, n: 26, rgb: STARS, size: 0.5, high: 2.6 } },
    { at: "gathers all that", clump3: { id: "stars", u: 1, dur: 5.5 } },
    // ---- the whole triangle, with what each force left behind
    { at: "So as the universe goes down", front3: -29.5, dur: 6, objs3: { Proton: { size: 40 }, Helium: { size: 34, label: "" }, Human: { size: 44 }, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 2, m: 0, d: 172, yaw: UP, pitch: 62, dur: 6 } },
    // ---- the game in reverse, inside a star; planets; life
    { at: "And inside the stars", rho3: 0, clump3: { id: "stars", out: true }, objs3: { Sun: { size: 84 }, Earth: { size: 50 }, "Milky Way": false, Human: false, Helium: false }, cam3: { r: 10.85, m: 35.0, d: 11.7, yaw: UP + 25, pitch: 28, dur: 5 }, hl3: "Sun" },
    { at: "They will explode", hl3: "Earth", objs3: { Earth: { size: 88 } }, cam3: { r: 8.8, m: 27.8, d: 7.8, yaw: UP - 10, pitch: 30, dur: 3 } },
    { at: "one of them", hl3: null, objs3: { Bacterium: true, Human: { size: 90 } }, cam3: { r: -0.6, m: -5, d: 36, yaw: UP + 10, pitch: 34, dur: 2.8 } },
    { at: "some of that life", hl3: "Human", objs3: { Human: { size: 52 }, Bacterium: false, Earth: false, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 2, m: 0, d: 172, yaw: UP, pitch: 64, dur: 5 } },
  ],
};

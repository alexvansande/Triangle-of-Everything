// The Big Bang as a cooldown: the chart itself in three dimensions, drawn by src/narr-chart3d.js (the author,
// 2026-12-21: "everything on the video will be done in 3D, similar to the way we did the 0 to Planck … the chart as we
// know it, rendered in 3D. We will reveal the chart slowly by drawing the lines … moving the camera in 3D through the
// line … the lines to have ripples and waves … objects on top of them as if they are floating … separate them in 3
// color channels as different layers and then merge them again … use the empty line parts to show the condensing thing
// … whenever something is new, I want to highlight it").
// The cues sit on the words of take 3 (rec107, 2:54, video/long-04-big-bang/edl.py). From "So for now" the picture is a
// theater on the chart itself (the author, 2026-12-22; src/narr-chart3d-theater.js): the camera runs along the Compton
// line, drawing back as it goes, over a sheet full of stand-ins that keep shrinking; what forms at its true place lights
// up, ripples the sheet and stays as an icon.
// The front's densities are the real ones for the time the counter shows (ρ = 4.5e5/t²): protons at 10^-5 s, nuclei at a
// few minutes, atoms at 370,000 years, stars at about 200 million, today.
const UP = 18.435;   // the heading that stands the density lines upright
const STARS = [[255, 215, 130], [255, 165, 90], [185, 205, 255]];

const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });   // u up along a density line, v across to the thinner ones
const along = (r, d, k = 0.26) => ({ r: r + k * d * Math.SQRT1_2, m: -37.45 - r + k * d * Math.SQRT1_2, d, yaw: 45, pitch: 42 });   // the Compton line level, low in the frame

export default {
  backing: "Immersed",
  title: "The Big Bang as a cooldown",
  blurb: "",
  chart3d: true,
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- before space: the picture most people have, dropped; everything there is, without end, melting into one white;
    // a clock with no hands, a ruler with no marks; then the white starts to come apart
    { t: 0, cam3: { ...uv(5, -12), d: 62, yaw: UP, pitch: 90 }, ripple3: 0, front3: 93.4, pre3: { burst: 0 } },
    { at: "dot exploding", pre3: { burst: 1, dur: 5 } },
    { at: "drop that picture", pre3: { drop: 1, dur: 1.9 } },
    { at: "think about infinity", pre3: { all: 1, dur: 2 } },
    { at: "Imagine everything", pre3: { one: 1, dur: 5.6 } },
    { at: "forces, all particles", white3: 1, dur: 0.8 },
    { at: "It has always", pre3: { clock: 1, dur: 1 } },
    { at: "time hasn't been", pre3: { noclock: 1, dur: 1.6 } },
    { at: "It's infinite", pre3: { clockout: 1, dur: 0.6 } },
    { at: "infinite in all", pre3: { ruler: 1, dur: 1.4 } },
    { at: "length itself", pre3: { noruler: 1, dur: 1.9 } },
    { at: "Then, for some", pre3: { rulerout: 1, dur: 0.8 } },
    { at: "for some reason", pre3: { split: 1, dur: 4 } },
    { at: "And the first thing", pre3: { split: 0.35, dur: 2 } },
    // ---- space: level lines; time: upright ones. Nothing waves until the fields
    { at: "It's space", open3: { h: 1, dur: 1.6 }, pre3: { off: 1, dur: 1.2 } },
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
    // ---- the fields: the whole chart, its sheets apart; named, they ripple finely, a pond seen from far away
    { at: "Think of the universe", open3: { time: 0, dens: 0, dur: 0.8 }, cam3: { ...uv(11, 11), d: 262, yaw: UP + 10, pitch: 50, dur: 4.4 }, layers3: 1, dur: 3.2, fine3: 0.2, lift3: 0.5 },
    { at: "We call these fields", ripple3: 1.5, dur: 2 },
    { at: "they all move as one", layers3: 0, dur: 1.6 },
    { at: "some start acting", layers3: 1, dur: 2.2, ripple3: 1.9 },
    { at: "we can tell them", front3: 27, dur: 2, ahead3: 0.3, wake3: 0.5 },
    // ---- one ripple: down to the smallest quark's place, rings running out and a drop standing at their middle
    { at: "A ripple in one", cam3: { r: -14, m: -16, d: 74, yaw: UP + 18, pitch: 56, dur: 1.5 }, lift3: 0.35, ripple3: 1.2, dur: 1.5, drop3: { r: -15.94, m: -21.51, size: 0.5, k: 1, tall: 0, dur: 1.4 } },
    { at: "those fields is", cam3: { ...along(-15.94, 4.6, 0.1), pitch: 50, dur: 2 }, fine3: 0.7, lift3: 0.6, wake3: 0.3, ripple3: 0.45, ahead3: 0.85, dur: 2 },
    { at: "is what we call a", drop3: { tall: 1, dur: 1.4 } },
    { at: "This one is a quark", layers3: 0, dur: 1.4, ripple3: 0.4, front3: 24.7, ahead3: 0.12, cam3: { ...along(-15.94, 4), dur: 1.6 }, drop3: { tall: 0, k: 0.35, dur: 0.9 }, hud3: { on: 1, dur: 1.2 }, grid3: 0.9,
      icon3: { id: "top", kind: "top", r: -15.94, m: -21.51, size: 88, label: "Top quark", sub: "an icon of the quark", read: ["10⁻¹⁶ cm", "173 GeV"] } },
    // ---- the theater. Dense with loose quarks and light; all of it shrinks as the camera draws back along the line
    { at: "So for now", th3: { on: 1, light: 1, dur: 1.8 }, cam3: { ...along(-15.45, 4.1), dur: 5.5 }, front3: 20, dur: 5, drop3: { k: 0, dur: 2 }, ripple3: 0.3, fine3: 1 },
    { at: "as everything thins", th3: { q: 0.027, dur: 9.5 }, cam3: { ...along(-13.95, 4.7), dur: 9.6 }, front3: 14.5, dur: 9 },
    // ---- quarks into protons and neutrons; one of them stands where the chart has the proton
    { at: "First is the quarks", th3: { trio: 1, dent: 0.018, dur: 4.6 }, cam3: { ...along(-13.4, 5), dur: 5 }, front3: 12.4, dur: 4 },
    { at: "protons and neutrons like", icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.78, size: 98, label: "Proton", sub: "three quarks", read: ["10⁻¹³ cm", "938 MeV"], fadeRead: 4.5 } },
    { at: "like a cloud", th3: { p: 0.036, dur: 4.5 } },
    // ---- nuclei
    { at: "Then again", cam3: { ...along(-11.3, 7.6), dur: 5 }, front3: 1.2, dur: 4.4, th3: { nuc: 1, dur: 4 } },
    { at: "into the first atomic", th3: { p: 0.02, solid: 1, ele: 1, dent: 0.02, dur: 2.4 } },
    // ---- atoms, just behind the wave: it reaches the density of their moment, 370,000 years in
    { at: "And then again", cam3: { ...along(-10.45, 16.5, 0.31), dur: 5 }, front3: -20.508, dur: 5, wake3: 0.2 },
    { at: "the nucleus catches", th3: { atom: 1, p: 0.011, dent: 0.032, dur: 3.8 } },
    { at: "hydrogen and helium", icon3: [{ id: "hydrogen", kind: "atom", r: -8.28, m: -23.78, size: 86, label: "Hydrogen", sub: "10⁻⁸ cm", side: "down" }] },
    { at: "helium. Now", icon3: [{ id: "helium", kind: "helium", r: -8.52, m: -23.18, size: 60, label: "Helium", side: "up" }] },
    { at: "Now with the free", th3: { ele: 1, a: 0.036, dur: 7 }, cam3: { ...along(-10.25, 17, 0.31), dur: 7 } },
    { at: "light runs free", th3: { free: 1, dur: 4.5 } },
    { at: "for the first time", th3: { light: 0, dur: 3 } },
    // ---- molecules: the first of all was helium hydride
    { at: "And again", front3: -20.75, dur: 3, cam3: { ...along(-10.0, 16, 0.33), dur: 3.4 }, icon3: [{ id: "helium", size: 34, quiet: 1 }, { id: "hydrogen", size: 62 }] },
    { at: "atoms bond into", th3: { mol: 1, a: 0.03, dent: 0.022, dur: 1.9 } },
    { at: "first molecules", icon3: [{ id: "heh", kind: "bond", r: -8.02, m: -23.05, size: 84, label: "Helium hydride", sub: "the first molecule", side: "up" }, { id: "hydrogen", quiet: 1 }] },
    // ---- gravity: the wave leaves the frame, the stand-ins fade, the chart's own things come up; along the same line of
    // density the gas gathers into stars
    { at: "And at last", th3: { on: 0, dur: 1.6 }, front3: -25.6, dur: 4, hud3: { low: 0, dur: 1 }, grid3: 0.25, all3: 1, ahead3: 0.7, ripple3: 0.45, allTo3: 31, cam3: { r: 4.5, m: 12, d: 60, yaw: UP + 8, pitch: 50, dur: 4.2 }, icon3: [{ id: "heh", size: 30, quiet: 1, dur: 2 }, { id: "helium", off: 1 }, { id: "hydrogen", off: 1 }, { id: "top", off: 1 }, { id: "proton", size: 40 }],
      clump3: { id: "stars", kind: "star", at: [11.2, 34.4], along: "rho", span: 17, groups: 7, n: 40, rgb: STARS, size: 1.5, shine: 0.25 } },
    { at: "Gravity gathers", clump3: { id: "stars", u: 1, dur: 4.6 }, cam3: { r: 11.4, m: 33, d: 50, yaw: UP + 4, pitch: 54, dur: 4 } },
    // ---- the whole triangle, with what each force left behind
    { at: "So as the universe goes down", front3: -29.628, dur: 6, allTo3: 99, clump3: { id: "stars", out: true }, icon3: [{ id: "heh", off: 1 }, { id: "proton", label: "Proton", sub: "", lp: 15 }], objs3: { Human: { size: 44 }, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 5.5, m: 14, d: 205, yaw: UP, pitch: 62, dur: 6 } },
    // ---- the game in reverse, inside a star; planets; life
    { at: "And inside the stars", hud3: { on: 0, dur: 0.8 }, all3: 0, dur: 1.5, icon3: { id: "proton", off: 1 }, objs3: { Sun: { size: 84 }, "Milky Way": false, Human: false }, cam3: { r: 10.85, m: 35.0, d: 11.7, yaw: UP + 25, pitch: 28, dur: 5 }, hl3: "Sun" },
    { at: "They will explode", hl3: "Earth", objs3: { Earth: { size: 88 } }, cam3: { r: 8.8, m: 27.8, d: 7.8, yaw: UP - 10, pitch: 30, dur: 3 } },
    { at: "one of them", hl3: null, objs3: { Bacterium: true, Human: { size: 90 } }, cam3: { r: -0.6, m: -5, d: 36, yaw: UP + 10, pitch: 34, dur: 2.8 } },
    { at: "some of that life", all3: 1, dur: 3, hl3: "Human", objs3: { Human: { size: 52 }, Bacterium: false, Earth: false, Sun: { size: 46 }, "Milky Way": { size: 54, above: true } }, cam3: { r: 2, m: 0, d: 172, yaw: UP, pitch: 64, dur: 5 } },
  ],
};

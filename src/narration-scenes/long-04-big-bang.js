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
// The camera of the theater stands in the future and looks back at the Big Bang, a little across (the author, 2026-12-22:
// "keep the camera slightly towards the big bang, our backs to the future looking back … but a bit more on the diagonal,
// so we can still see the quark when we are at the proton"): the place asked for low in the frame, right of the middle.
const YB = -27, FB = [Math.sin(YB * Math.PI / 180), Math.cos(YB * Math.PI / 180)];
const back = (r, m, d, x = 0.075, y = 0.24) => ({ r: r - x * d * FB[1] + y * d * FB[0], m: m + x * d * FB[0] + y * d * FB[1], d, yaw: YB, pitch: 40 });
const line = (r, d, x, y) => back(r, -37.45 - r, d, x, y);   // a place on the Compton line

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
    { at: "Think of the universe", open3: { time: 0, dens: 0, dur: 0.8 }, cam3: { ...uv(11, 11), d: 262, yaw: UP + 10, pitch: 50, dur: 4.4 }, layers3: 1, own3: 0, dur: 3.2, fine3: 0.2, lift3: 0.5 },
    { at: "We call these fields", ripple3: 1.7, dur: 2, own3: 0 },   // (they stay apart; hot, their waves run in step: the author, 2026-12-22)
    { at: "some start acting", own3: 1, dur: 2.4, ripple3: 2 },
    { at: "we can tell them", front3: 27, dur: 2, ahead3: 0.3, wake3: 0.5 },
    // ---- one ripple: down to the smallest quark's place, rings running out and a drop standing at their middle
    { at: "A ripple in one", cam3: { r: -14, m: -16, d: 74, yaw: 4, pitch: 56, dur: 1.5 }, lift3: 0.35, ripple3: 1.2, dur: 1.5, drop3: { r: -15.94, m: -21.51, size: 0.5, k: 1, tall: 0, dur: 1.4 } },
    { at: "those fields is", cam3: { ...line(-15.94, 4.6, 0, 0.08), pitch: 50, dur: 2 }, fine3: 0.7, lift3: 0.6, wake3: 0.3, ripple3: 0.45, ahead3: 0.85, dur: 2 },
    { at: "is what we call a", drop3: { tall: 1, dur: 1.4 } },
    { at: "This one is a quark", layers3: 0, own3: 0, dur: 1.4, ripple3: 0.4, front3: 24.7, ahead3: 0.12, cam3: { ...line(-15.94, 4, 0.02, 0.2), dur: 1.6 }, drop3: { tall: 0, k: 0.35, dur: 0.9 }, hud3: { on: 1, dur: 1.2 }, grid3: 0.9,
      icon3: { id: "top", kind: "top", r: -15.94, m: -21.51, size: 88, label: "Top quark", sub: "an icon of the quark", sub2: "10⁻¹⁶ cm · 173 GeV", read: 1 } },
    // ---- the theater. Dense with loose quarks and light; all of it shrinks as the camera draws back along the line
    { at: "So for now", th3: { on: 1, light: 1, dur: 1.8 }, cam3: { ...line(-15.5, 4.1), dur: 5.5 }, front3: 20, dur: 5, drop3: { k: 0, dur: 2 }, ripple3: 0.3, fine3: 1 },
    { at: "as everything thins", th3: { q: 0.027, dur: 9.5 }, cam3: { ...line(-14.0, 4.7), dur: 9.6 }, front3: 14.5, dur: 9 },
    // ---- quarks into protons and neutrons; one of them stands where the chart has the proton
    { at: "First is the quarks", icon3: { id: "top", sub: "", sub2: "", side: "right", lp: 17 }, th3: { trio: 1, dent: 0.018, dur: 4.6 }, cam3: { ...back(-13.06, -23.78, 5.2), dur: 5 }, front3: 12.4, dur: 4 },
    { at: "protons and neutrons like", icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.78, size: 98, label: "Proton", sub: "10⁻¹³ cm · 938 MeV", read: 1 } },
    { at: "like a cloud", th3: { p: 0.036, dur: 4.5 } },
    // ---- nuclei
    { at: "Then again", cam3: { ...back(-11.6, -24.2, 8), dur: 5 }, front3: 1.2, dur: 4.4, th3: { nuc: 1, dur: 4 } },
    { at: "into the first atomic", th3: { p: 0.02, solid: 1, ele: 1, dent: 0.02, dur: 2.4 } },
    // ---- atoms, just behind the wave: it reaches the density of their moment, 370,000 years in
    { at: "And then again", cam3: { ...back(-8.28, -23.78, 16), dur: 5 }, front3: -20.508, dur: 5, wake3: 0.2 },
    { at: "the nucleus catches", hud3: { low: 0, dur: 1.5 }, th3: { atom: 1, p: 0.011, dent: 0.032, dur: 3.8 } },
    { at: "hydrogen and helium", icon3: [{ id: "hydrogen", kind: "atom", r: -8.28, m: -23.78, size: 86, label: "Hydrogen", sub: "10⁻⁸ cm", side: "down" }] },
    { at: "helium. Now", icon3: [{ id: "helium", kind: "helium", r: -8.52, m: -23.18, size: 60, label: "Helium", side: "up" }] },
    { at: "Now with the free", th3: { ele: 1, a: 0.036, dur: 7 }, cam3: { ...back(-8.2, -23.7, 16.8), dur: 7 } },
    { at: "light runs free", th3: { free: 1, dur: 4.5 } },
    { at: "for the first time", th3: { light: 0, dur: 3 } },
    // ---- molecules: the first of all was helium hydride
    { at: "And again", front3: -20.75, dur: 3, cam3: { ...back(-8.0, -23.3, 15.5), dur: 3.4 }, icon3: [{ id: "helium", size: 34, quiet: 1 }, { id: "hydrogen", size: 62 }] },
    { at: "atoms bond into", th3: { mol: 1, a: 0.03, dent: 0.022, dur: 1.9 } },
    { at: "first molecules", icon3: [{ id: "heh", kind: "bond", r: -8.02, m: -23.05, size: 84, label: "Helium hydride", sub: "the first molecule", side: "up" }, { id: "hydrogen", quiet: 1 }] },
    // ---- gravity: nothing on the chart that is not there yet (the author, 2026-12-22): up the same line of density there is
    // only gas; it gathers into the first stars, and they into galaxies
    { at: "And at last", th3: { on: 0, dur: 1.6 }, front3: -25.6, dur: 4, hud3: { low: 0, dur: 1 }, grid3: 0.25, ahead3: 0.7, ripple3: 0.45, cam3: { r: 3.5, m: 9, d: 58, yaw: UP - 6, pitch: 46, dur: 3.6 }, icon3: [{ id: "heh", size: 30, quiet: 1, dur: 2 }, { id: "helium", off: 1 }, { id: "hydrogen", size: 34 }, { id: "top", size: 34, quiet: 1 }, { id: "proton", size: 34, quiet: 1 }],
      clump3: { id: "gas", kind: "star", at: [3.5, 11], along: "rho", span: 42, groups: 9, n: 34, rgb: [[140, 170, 255], [190, 160, 255], [120, 210, 255]], size: 1.3, shine: 0.1, glow: 0.25 } },
    { at: "last, the weakest", clump3: { id: "stars", kind: "star", at: [12.3, 35.2], along: [3, 1], span: 11, groups: 6, n: 40, rgb: STARS, size: 1.3, shine: 0.22 } },
    { at: "Gravity gathers", clump3: { id: "stars", u: 1, dur: 3.4 }, cam3: { r: 17.5, m: 39.6, d: 35, yaw: 40, pitch: 54, dur: 3.4 } },
    { at: "gas into galaxies", all3: { galaxy: 1, star1: 1, dur: 1.4 }, clump3: { id: "stars", out: true, dur: 1.6 } },
    { at: "galaxies and stars", clump3: { id: "gas", out: true, dur: 2 } },
    // ---- the whole triangle, with what each force has left behind so far
    { at: "So as the universe goes down", front3: -27.35, dur: 6, icon3: [{ id: "heh", off: 1 }, { id: "top", label: "Quarks", sub: "", sub2: "", lp: 15, side: "left" }, { id: "proton", label: "Protons", sub: "", lp: 15, side: "down" }, { id: "hydrogen", label: "Atoms", sub: "", lp: 15, side: "right" }], cam3: { r: 3, m: 12, d: 196, yaw: UP, pitch: 62, dur: 5.5 } },
    { at: "leaves things behind", icon3: [{ id: "top", quiet: 0 }, { id: "proton", quiet: 0 }] },
    // ---- the game in reverse: a star's whole life, along the ways the chart has for it
    { at: "And inside the stars", hud3: { on: 0, dur: 0.8 }, icon3: [{ id: "top", off: 1 }, { id: "proton", off: 1 }, { id: "hydrogen", off: 1 }], all3: { galaxy: 0, star1: 0, dur: 1 }, cam3: { r: 14.2, m: 34.6, d: 18, yaw: 76, pitch: 52, dur: 2.4 }, front3: -28.4, dur: 8,
      objs3: { "Stellar Nursery": { size: 80, label: "Gas cloud", above: true } }, path3: { from: [19, 35.5], to: [14.5, 34.5], dur: 1.3, wait: 1, until: 7.2 } },
    { at: "that game will run", objs3: { Protostar: { size: 58 } }, path3: { from: [14.5, 34.5], to: [12.24, 34.7], dur: 1.1, wait: 0.5, until: 5.7 } },
    { at: "again in reverse", objs3: { Protostar: false, "Blue Supergiant": { size: 74, label: "Star" } }, hl3: "Blue Supergiant" },
    { at: "Gravity will be crushing", path3: { from: [12.24, 34.7], to: [13.95, 34.3], dur: 1.6, wait: 0.3, bend: 0.5, until: 3.4, rgb: "255,150,110" }, cam3: { r: 11.9, m: 34.1, d: 19.5, yaw: 80, pitch: 52, dur: 4 } },
    { at: "crushing atoms", objs3: { "Blue Supergiant": false, Betelgeuse: { size: 112, label: "Red supergiant" } }, hl3: "Betelgeuse" },
    { at: "forging new elements", chips3: { at: [13.95, 34.3], R: 170, list: ["helium", "carbon", "oxygen", "silicon", "iron"], each: 0.28, until: 1.9 } },
    { at: "They will explode", hl3: null, boom3: { r: 13.95, m: 34.3 }, objs3: { Betelgeuse: false, "PSR J0030+0451": { size: 54, label: "Neutron star" }, "Crab Nebula": { size: 104, label: "Supernova remnant" } },
      path3: [{ from: [13.95, 34.3], to: [6.1, 33.5], dur: 0.9, until: 2.6, bend: 0.1, rgb: "150,190,255" }, { from: [13.95, 34.3], to: [18.7, 33.9], dur: 0.9, until: 2.6, bend: -0.12 }] },
    { at: "mix, and", path3: { from: [18.7, 33.9], to: [19, 35.5], dur: 0.8, until: 2.2, bend: 0.4 } },
    // ---- what they made: planets, and the new elements at the other end of the same line; then down it to life
    { at: "condense into planets", objs3: { "PSR J0030+0451": false, "Crab Nebula": false, "Stellar Nursery": false }, all3: { planet: 1, star: 1, dur: 1 }, cam3: { r: 8.9, m: 28, d: 17, yaw: UP + 6, pitch: 50, dur: 1.6 }, front3: -29.628, dur: 3 },
    { at: "on at least one", objs3: { Earth: { size: 92 } }, hl3: "Earth", all3: { element: 1, atom1: 1, molecule: 1, dur: 1.2 }, cam3: { r: 1.4, m: 5, d: 66, yaw: UP, pitch: 54, dur: 1.7 } },
    { at: "chemistry will become", hl3: null, all3: { micro: 1, dur: 1 }, cam3: { r: -4.8, m: -14.8, d: 20, yaw: UP - 4, pitch: 50, dur: 1.7 } },
    { at: "some of that life", objs3: { Earth: false }, cam3: { r: 1.9, m: 4.4, d: 14, yaw: UP - 8, pitch: 50, dur: 1.9 } },
    { at: "of that life is", objs3: { Human: { size: 120 } }, hl3: "Human" },
    // ---- and out, to the chart as everyone knows it, seen from above
    { at: "wondering how", hl3: null, all3: { all: 1, dur: 2 }, wake3: 0, ahead3: 1, grid3: 0.6, dur: 2, objs3: { Human: { size: 40 } }, lines3: { edge: { to: 1, dur: 1.5 }, front: { to: 0, dur: 1.5 } }, cam3: { r: -1.6, m: 9.5, d: 152, yaw: 0, pitch: 82, dur: 2.5 } },
  ],
};

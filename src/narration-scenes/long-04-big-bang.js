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
// the first star, and those that follow it: size, mass, when it lights, how far round it the gas falls in, its colour
const STARS = [[12.24, 34.7, 1.15, 2.7, [150, 190, 255]], [11.35, 34.1, 2.0, 1.1, [150, 190, 255]], [13.35, 34.35, 2.25, 1.1, [255, 160, 90]], [10.9, 33.4, 2.45, 1.0, [255, 226, 160]], [12.7, 33.3, 2.7, 1.0, [255, 160, 90]], [11.9, 35.3, 2.85, 1.1, [150, 190, 255]], [14.0, 34.5, 3.0, 1.1, [255, 160, 90]], [10.5, 33.0, 3.1, 0.9, [255, 160, 90]], [11.15, 33.75, 3.2, 0.7, [235, 240, 255]], [14.3, 33.2, 3.3, 1.2, [255, 160, 90]], [10.15, 32.5, 3.45, 0.9, [255, 160, 90]], [13.2, 35.3, 3.6, 0.9, [150, 190, 255]], [11.6, 34.55, 3.7, 0.6, [150, 190, 255]], [12.1, 33.1, 3.8, 0.7, [255, 226, 160]]];

const uv = (u, v) => ({ r: (u + 3 * v) / Math.sqrt(10), m: (3 * u - v) / Math.sqrt(10) });   // u up along a density line, v across to the thinner ones
// the replay: seconds after "So as the universe", and the density (log10 g/cm³) the line stands at: back to the Planck
// density, then out: the quarks' moment (10^-11 s), the protons', three minutes, the atoms', the first stars', galaxies, 4 Gyr
const SWEEP = [[0.35, -25.6], [1.35, 93.3], [1.5, 93.3], [2.4, 66], [3.1, 27.85], [4.0, 15.05], [5.1, 1.13], [6.7, -20.5], [7.7, -25.6], [8.7, -27.35], [10.4, -28.6]];
// a camera that keeps the first corner at one place of the frame (left, below the middle) from any distance: as it draws
// back, the line runs away from that corner across the frame
const corner = (d) => ({ ...uv(-14.79 + 0.165 * d, -29.6 + 0.135 * d), d, yaw: UP, pitch: 68 }), BACK = [92, 138, 152, 162, 174, 180, 186, 192];
// from the replay to the end the camera never turns (the author, 2026-12-23: "keep the direction fixed and just pan and zoom
// with the graph slightly angled"): density lines upright, the sheet leaning back a little
const SEE = { yaw: UP, pitch: 68 };
// and from "inside the stars" it stands square to the chart: size across, mass up, still seen from above (the author, 2026-12-23)
const SQUARE = { yaw: 0, pitch: 68 };
// The camera of the theater stands in the future and looks back at the Big Bang, a little across (the author, 2026-12-22:
// "keep the camera slightly towards the big bang, our backs to the future looking back … but a bit more on the diagonal,
// so we can still see the quark when we are at the proton"): the place asked for low in the frame, right of the middle.
const YB = -27, FB = [Math.sin(YB * Math.PI / 180), Math.cos(YB * Math.PI / 180)];
const back = (r, m, d, x = 0.075, y = 0.24) => ({ r: r - x * d * FB[1] + y * d * FB[0], m: m + x * d * FB[0] + y * d * FB[1], d, yaw: YB, pitch: 40 });
const line = (r, d, x, y) => back(r, -37.45 - r, d, x, y);   // a place on the Compton line

// how long ago the first of each was made (the author, 2026-12-23: "under each object name we could add a label of how long
// ago they were created"). The universe is 13.79 billion years old: quarks, protons and atoms are from its first 380,000
// years; the first stars some 150 million years in, the earliest galaxies seen some 290 million; oldest sure traces of
// bacteria 3.5 billion, amoebas' shells 750 million, Homo sapiens at Jebel Irhoud 300,000, Khufu's pyramid about 2600 BC
const BIL = (n) => `${n} billion years ago`, AGES = { Quarks: BIL(13.8), Protons: BIL(13.8), Atoms: BIL(13.8), Stars: BIL(13.6), Galaxies: BIL(13.5), Sun: BIL(4.6), Jupiter: BIL(4.6), Earth: BIL(4.5), Moon: BIL(4.5), Bacterium: BIL(3.5), Amoeba: "750 million years ago", Human: "300,000 years ago", "Great Pyramid": "4,600 years ago", "COVID Virus": "2019", "COVID virus": "2019" };

export default {
  backing: { track: "Dreamer", echo: { from: "I want you to drop", to: "Imagine everything in", gain: -12 } },   // (the author, 2026-12-23: "use Dreamer"; the line said as the white opens has more room round it, so the music goes into one too, and comes back)
  title: "The Big Bang as a cooldown",
  blurb: "",
  chart3d: true,
  // small dull thumps, one as each big drop on the glass lets go (the times of glass3's heavy ones): [second, side, size]
  sound: [{ at: "So as the universe goes down", offset: -0.1, fx: "thumps", sec: 13.6, hits: [[2, -0.3, 0.35], [3.1, 0.5, 0.3], [4.1, -0.17, 0.8], [5.12, -0.39, 0.7], [5.83, -0.67, 0.9], [6.82, 0.8, 1], [7.31, -0.38, 0.95], [8.13, 0.32, 0.7], [8.81, 0.98, 0.6], [9.48, -0.58, 0.6], [10.61, 0.81, 0.85], [11.32, 0.97, 0.5]] }],
  captionBottom: "11.5%",   // clear of the size axis
  start: { r: -2.2, m: -4.8, span: 92 },
  cues: [
    // ---- before space: the picture most people have, dropped; everything there is, without end, melting into one white;
    // a clock with no hands, a ruler with no marks; then the white starts to come apart
    { t: 0, cam3: { ...uv(5, -12), d: 62, yaw: UP, pitch: 90 }, ripple3: 0, front3: 93.4, pre3: { burst: 0 } },
    { at: "dot exploding", pre3: { burst: 1, dur: 4.5 } },
    { at: "drop that notion", pre3: { flood: 1, dur: 1.1 } },
    { at: "drop that notion", white3: 1, dur: 0.8 },
    // "infinity": a space with no end, seen from inside, one room after another; its lines come together as the clock
    { at: "instead think about", pre3: { space: 1, dur: 2.6 } },
    { at: "think about infinity", offset: -1.0, pre3: { trip: 6, dur: 8.8 } },
    { at: "all particles", offset: 0.1, pre3: { morph: 1, dur: 1.7 } },
    { at: "has always existed", offset: 0, pre3: { clock: 1, dur: 0.02 } },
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
    { at: "density. And I mean", axes3: { on: 1, side: 0, dur: 2.2 }, open3: { axes: 1, dens: 0, dur: 3 } },
    // ---- the two limits, each drawn on those axes; past each, nothing
    { at: "According to relativity", open3: { bh: 1, dur: 4.6 }, cam3: { ...uv(-3, -14.1), d: 108, dur: 5.5 } },
    { at: "to relativity, anything", open3: { dens: 0, dur: 0.8 } },
    { at: "According to quantum mechanics", open3: { co: 1, dur: 4.6 } },
    // (the triangle's third side is never drawn or cut here: "it's distracting and we should be only focusing on the
    // beginning of the universe anyway", the author, 2026-12-23: the white runs on out of the frame, and the camera stays near)
    { at: "Where the two lines", open3: { apex: 1, quiet: 1, axes: 0, time: 0, dur: 1.2 }, cam3: { ...uv(-11, -19.6), d: 72, dur: 5 } },
    { at: "But anyway", open3: { apex: 0, time: 1, dens: 1, dur: 2 }, cam3: { ...uv(-4, -16.6), d: 94, dur: 4 }, ground3: 1, wake3: 1, ahead3: 0, lines3: { front: { to: 1, dur: 0.1, w: 1.2 }, bh: { to: 1, dur: 0.1, grow: 1 }, compton: { to: 1, dur: 0.1, grow: 1 } } },
    // ---- space is made: the line of the moment's density runs down the chart; as it cools the white lets the colours through
    // (from here the triangle goes back into the dark, the author, 2026-12-23; the moment's line stays, and the fields come out of it)
    { at: "But anyway", offset: 0.1, open3: { fade: 1, dur: 3 }, front3: 30, dur: 9.6 },
    // (by 1:12 no white is left: only the new triangle, the chart's own colours in it and the moment's white light along its edge, the author, 2026-12-23)
    { at: "But anyway", offset: 1.3, open3: { paint: 1, dur: 2.5 } },
    { at: "the forces start", ground3: 0.05, wake3: 0.1, dur: 2.8, lines3: { bh: { to: 1, dim: 0, dur: 2.8, grow: 1 }, compton: { to: 1, dim: 0, dur: 2.8, grow: 1 } } },
    // ---- the fields, a simulation (src/narr-fieldsim.js; the author, 2026-12-23): down into the middle of the chart until
    // there is only black, and in it a grid of light, rained on; three fields that ripple as one white one
    { at: "Think of the universe", axes3: { on: 0, dur: 0.7 }, open3: { time: 0, dens: 0, dur: 0.6 }, front3: 27, dur: 6, hud3: { low: 0, dur: 0.05 }, cam3: { ...uv(-6, -14), d: 1.6, yaw: UP + 8, pitch: 62, dur: 3.2 }, fs3: { rain: 1, gz: -2.6, gain: 0, flat: 0.75, dur: 0.05 }, fcam3: { x: 0, y: 3, d: 17, yaw: 0, pitch: 50 } },
    { at: "the universe as layers", fs3: { gz: 0, gain: 1, dur: 3 } },
    { at: "as layers, one", fs3: { on: 1, dur: 1.3 }, fcam3: { x: 0, y: 2.5, d: 15, yaw: -6, pitch: 42, dur: 4.5 } },
    { at: "When it's hot", fcam3: { x: 0, y: 2, d: 14, yaw: 4, pitch: 38, dur: 3 } },
    // cooler, each goes at its own speed: red quick and loose, green thick and slow, blue stiff
    { at: "But as they cool", fs3: { own: 0.12, ab: 1, dur: 1.2 } },
    { at: "some start acting", fs3: { own: 1, dur: 2.2 }, fcam3: { x: 0, y: 1.5, d: 13, yaw: 12, pitch: 36, dur: 3.6 } },
    // one crest, running: down to it; it is a particle. Then one on every crest, each in its own field's colour
    { at: "can tell them apart", fs3: { hero: 1, follow: 1, dur: 0.8 } },
    { at: "A ripple in one", fs3: { flat: 1, dur: 1.6 }, fcam3: { x: 0, y: 0.25, d: 4.6, yaw: 6, pitch: 32, dur: 2.2 } },
    // (it is under the sheet, and was what pushed it up: the sheet's light goes, and there it is)
    { at: "we call a particle", fs3: { pool: 1, q: 0.62, e: 0.5, l: 0.38, p: 0.56, heat: 0.2, dur: 0.05 } },
    { at: "call a particle", fs3: { gain: 0.3, dur: 1.6 } },
    { at: "This one is", hud3: { on: 1, low: 0, dur: 1.2 }, front3: 27.85, dur: 1.4, rail3: { on: 1, dur: 1.3 } },
    { at: "one is a quark", flabel3: { of: "hero", txt: "Quark", pin: { kind: "quark", name: "Top quark", k: 1.86e15 } }, fs3: { hero: 0.6, flat: 0.7, dur: 1.6 }, fcam3: { x: 0, y: 0.7, d: 5.6, yaw: 2, pitch: 46, dur: 2.2 } },
    // ---- the ball pit, one ball deep, lying nearly flat, over fields that move as one again; then all thins
    { at: "So for now", flabel3: null, fs3: { crowd: 1, cells: 1, own: 0, hero: 0, heat: 0.6, follow: 0, rain: 1, flat: 0.28, dur: 2.2 }, front3: 21, dur: 4.4, fcam3: { x: 0, y: 1, d: 6, yaw: 0, pitch: 58, dur: 3 } },
    // space is made, and only then: every line of the grid becomes two, a new cell opens between them, and what is in the old
    // cells stays in them and is carried apart (the author, 2026-12-23: "expanding by creating more space and making new
    // particles this way"). `sp` counts the times: 1 quarks, 2 nuclei, 3 atoms, 4 molecules; what is drawn halves with it.
    // `dip`: the electrons go with their cells first, then run into the new ones
    { at: "as everything thins", fs3: { sp: 1, q: 0.31, dur: 3.4 }, front3: 16.6, dur: 9, fcam3: { x: 0, y: 0.7, d: 5.0, yaw: -2, pitch: 60, dur: 3.6 } },
    { at: "as everything thins", fs3: { e: 0.16, l: 0.15, gain: 0.8, flat: 0.2, dur: 4 } },
    { at: "as everything thins", fs3: { dip: 0.5, dur: 2.6 } },
    // what is held together does not thin: three by three they stay touching while the rest draws apart. The forces as the
    // Dance of the Forces has them: yellow arrows pull in, blue ones push apart
    { at: "thins out, some", fs3: { trio: 1, strong: 1, dur: 0.6 } },
    { at: "things stay behind", offset: 0.5, fs3: { dip: 0, dur: 2.2 }, fcam3: { x: 0, y: 1.0, d: 7.6, yaw: -4, pitch: 62, dur: 6 } },
    { at: "They keep their", fs3: { push: 0.9, dur: 1.2 } },
    { at: "First is the quarks", fs3: { q: 0.29, heat: 0.45, rain: 0.8, dur: 6 }, front3: 15.05, dur: 3, fcam3: { x: 0, y: 0.7, d: 6.6, yaw: 3, pitch: 60, dur: 4 } },
    { at: "protons and neutrons like", flabel3: { of: "hero", txt: "Proton", sub: "held by the strong force", pin: { kind: "proton", name: "Proton", k: 1.8e12, wait: 1.2 } } },
    // and the three balls press into one another and become the one three-coloured proton (the author, 2026-12-23: "we can
    // squish the 3 colored quark balls into our little 3 color squished proton")
    { at: "protons and neutrons like", offset: -1.3, fs3: { solid: 1, dur: 2.6 } },
    // ---- the same again: out, thinner, and some protons and neutrons stay together
    { at: "Then again", flabel3: null, fs3: { sp: 2, p: 0.28, q: 0.145, dur: 3 }, front3: 1.13, dur: 3.3, fcam3: { x: 0.6, y: 0.8, d: 5.0, yaw: -3, pitch: 60, dur: 3 } },
    { at: "Then again", fs3: { nuc: 1, e: 0.15, l: 0.14, dur: 3 } },
    { at: "Then again", fs3: { dip: 0.5, dur: 2.2 } },
    { at: "Then again", offset: 2.2, fs3: { dip: 0, dur: 2.2 } },
    { at: "the first atomic nuclei", flabel3: { of: "helium", txt: "Nucleus", pin: { kind: "nucleus", name: "Helium nucleus", k: 1e9, wait: 0.7 } } },
    // ---- and the electrons: shell against shell, as close as they go
    { at: "And then again", flabel3: null, fs3: { strong: 0, push: 0, lod: 1, dur: 1.4 }, fcam3: { x: 0.6, y: 0.9, d: 7.6, yaw: 0, pitch: 62, dur: 1.8 } },
    { at: "then again the nucleus", fs3: { sea: 1, p: 0.32, e: 0.14, l: 0.12, ring: 0.57, em: 1, heat: 0.3, rain: 0.6, dur: 1.4 } },
    { at: "the nucleus catches", front3: -20.508, dur: 3.3, fs3: { atom: 1, dur: 0.1 } },
    // (what is stuck together stays as it is, and all else, the grid with it, opens out from between: the camera goes in as
    // the atoms shrink against the room they have, so that on the frame they keep their size. An atom is a cell and a quarter wide (the author, 2026-12-23: "larger than
    // one grid but smaller than 1.5 so that we can clearly see why it separates when it doubles"): 2.1 × ring = 1.3 cells.
    // `sea`: how strong the electrons are; half as strong until they are what it is about)
    { at: "the nucleus catches", offset: 0.2, fs3: { sp: 3, ring: 0.39, p: 0.2, e: 0.1, dur: 4.6 }, fcam3: { x: 0.33, y: 0.78, d: 5.6, yaw: 2, pitch: 60, dur: 4.6 } },
    { at: "hydrogen and helium", flabel3: [{ of: "hero", txt: "Hydrogen", side: "down", pin: { kind: "hydrogen", name: "Hydrogen", k: 3000, under: true, wait: 0.8 } }, { of: "helium", txt: "Helium", pin: { kind: "helium", name: "Helium", k: 5000, lane: 1, wait: 1.7 } }] },
    // ---- nothing is left in the light's way
    { at: "Now with the free", flabel3: null, fs3: { em: 0, dur: 1 }, fcam3: { x: 0.02, y: 0.65, d: 5.8, yaw: -4, pitch: 60, dur: 6.6 } },
    // (the shells push once they have parted: until then the threads between them are what there is to see)
    { at: "Now with the free", offset: 0.1, fs3: { shells: 0.9, dur: 1 } },
    { at: "light runs free", fs3: { free: 1, dur: 0.1 } },
    // ---- the atoms were packed; they thin out, and some stay in pairs. (H₂, the one the first stars needed: it is what let the gas cool. The very first molecule was helium hydride, a little earlier)
    { at: "And again", front3: -21.93, dur: 2.6, fs3: { mol: 1, shells: 0, em: 1, sp: 4, ring: 0.195, p: 0.1, e: 0.04, heat: 0.2, rain: 0.45, dur: 3.2 }, fcam3: { x: -0.24, y: 0.35, d: 4.0, yaw: 2, pitch: 60, dur: 3.2 }, cam3: { r: -8.28, m: -22, d: 5, yaw: UP, pitch: 60, dur: 0.1 } },
    { at: "first molecules", flabel3: { of: "mol", txt: "Molecule", pin: { kind: "h2", name: "Hydrogen molecule", lane: 1, k: 1000, wait: 0.6 } } },
    // ---- gravity (the author, 2026-12-23): straight back from the atoms until they are dots, and the dots a gas that runs
    // into threads; the same gas, point for point, over the chart (black, a grid: "a more classic spacetime diagram"), falls
    // together into the first star; then stars light one after the other and fill the top of the chart. No loose balls, shallow hollows, small things close to the sheet, one slow camera
    { at: "And at last", flabel3: null, fs3: { em: 0, cells: 0, gz: -3.8, gain: 0.2, rain: 0.2, dur: 2 }, cloud3: { on: 1, web: 0, dur: 0.6 }, fcam3: { x: 0, y: 3, d: 150, yaw: 0, pitch: 58, dur: 2.7 }, front3: -25.6, dur: 4.6, grid3: 0.55, ahead3: 0.9, ripple3: 0.25, wake3: 0, lines3: { bh: { to: 1, dur: 0.1 }, compton: { to: 1, dur: 0.1 } }, cam3: { r: 12.6, m: 34.6, d: 14, yaw: 0, pitch: 58, dur: 0.1 } },
    { at: "last, the weakest", ground3: 0.1, dur: 0.5, cloud3: { web: 1, dur: 3.2 } },
    { at: "Gravity gathers", fs3: { on: 0, dur: 0.9 } },
    { at: "gathers all that", axes3: { on: 1, side: 1, dur: 1.2 }, stars3: { C: [12.6, 34.32], k: 0.09333, list: STARS } },
    { at: "that gas into", offset: 0.1, objs3: { "Blue Supergiant": { size: 34, label: "First stars", above: true } }, boom3: { r: 12.24, m: 34.7, k: 0.3 } },
    { at: "gas into galaxies", offset: 0, dust3: { stars: 1.3, big: 1.5, dur: 0.1 }, ground3: 0.7, dur: 2.5, cam3: { r: 15.4, m: 37.4, d: 41, yaw: 0, pitch: 58, dur: 2.6 } },
    { at: "gas into galaxies", offset: -0.05, dust3: { born: 0, dur: 0.01 } },
    { at: "gas into galaxies", offset: 0.3, dust3: { born: 1, dur: 2.9 } },
    { at: "into galaxies", pin3: { r: 12.24, m: 34.7, kind: "star", name: "", k: 60, wait: 0.2 } },
    { at: "galaxies and stars", dust3: { stars: 2.4, dur: 1.6 }, all3: { small: 1, dur: 0.05 } },
    { at: "galaxies and stars", offset: 0.2, all3: { galaxy: 1, star1: 1, dur: 1 }, cloud3: { on: 0.7, dur: 3 } },
    // ---- the whole thing again (the author, 2026-12-23: "replay the animation of the big bang and the density expanding but
    // this time we follow the density line expanding but keep the origin in view as we zoom out and we highlight the objects
    // condensed out of the density line either right as it passes or a few seconds later when the clock reaches the correct
    // moment"): the clock and the line run back to the first corner; a burst; then out, everything at its own time
    // (drops on the glass from here to the stars, the author, 2026-12-23: "it should start as soon as you start the whole
    // section, and it should last a few more seconds": src/narr-droplets.js)
    { at: "So as the universe goes down", offset: -0.1, glass3: { dur: 13.6 } },
    { at: "So as the universe goes down", offset: 0.35, axes3: { side: 0, dur: 1 }, ages3: AGES, sweep3: SWEEP.map(([s, f]) => [s - 0.35, f]), rail3: { on: 0, dur: 0.6 }, ahead3: 0, wake3: 1, ground3: 1, ripple3: 0.35, grid3: 0.4, dur: 1, dust3: { stars: 0, big: 1, dur: 0.6 }, cloud3: { on: 0, dur: 0.6 }, all3: { galaxy: 0, star1: 0, small: 0, dur: 0.6 }, objs3: { "Blue Supergiant": false }, cam3: { ...corner(26), dur: 1 } },
    { at: "So as the universe goes down", offset: 1.45, boom3: { r: -32.79, m: -4.66, k: 0.45 }, dust3: { born: 0, dur: 0.01 } },
    ...SWEEP.slice(3).map(([s], i) => ({ at: "So as the universe goes down", offset: SWEEP[i + 2][0], cam3: { ...corner(BACK[i]), dur: s - SWEEP[i + 2][0] } })),
    { at: "So as the universe goes down", offset: 3.1, icon3: { id: "top", kind: "top", r: -15.94, m: -21.51, size: 40, label: "Quarks", lp: 17, side: "left" } },
    { at: "So as the universe goes down", offset: 4.0, icon3: { id: "proton", kind: "proton", r: -13.06, m: -23.777, size: 40, label: "Protons", lp: 17, side: "down" } },
    { at: "So as the universe goes down", offset: 6.7, icon3: { id: "hydrogen", kind: "atom", r: -8.28, m: -23.777, size: 40, label: "Atoms", lp: 17, side: "right" } },
    { at: "So as the universe goes down", offset: 7.5, axes3: { side: 1, dur: 0.5 } },
    { at: "So as the universe goes down", offset: 7.7, objs3: { "Blue Supergiant": { size: 26, label: "Stars", left: true } }, hl3: "Blue Supergiant", dust3: { stars: 1.4, dur: 0.1 } },
    { at: "So as the universe goes down", offset: 7.75, dust3: { born: 1, dur: 3 }, front3: -28.6, dur: 1 },
    { at: "So as the universe goes down", offset: 8.7, objs3: { "Milky Way": { size: 26, label: "Galaxies", left: true } }, hl3: "Milky Way" },
    { at: "So as the universe goes down", offset: 10.2, hl3: null, ahead3: 1, dur: 1, lines3: { edge: { to: 1, dur: 1 } } },
    // ---- the game in reverse: down into the stars themselves, every one the catalogue has, and the gas that goes round
    // between them (src/narr-stardust.js): a cloud falls together into a star, the star swells, bursts, and its gas joins others
    { at: "And inside the stars", hud3: { on: 0, low: 0, dur: 0.8 }, icon3: [{ id: "top", off: 1 }, { id: "proton", off: 1 }, { id: "hydrogen", off: 1 }], all3: { galaxy: 0, star1: 0, small: 0, dur: 1 }, lines3: { front: { to: 0, dur: 1 } }, cam3: { r: 17.3, m: 35.9, d: 28, ...SQUARE, dur: 3 }, front3: -28.4, dur: 8 },
    { at: "inside the stars", dust3: { stars: 1.25, dur: 2 }, gas3: { birth: 1, low: 0.9, dur: 2.6 }, objs3: { "Blue Supergiant": false, "Milky Way": false, "Stellar Nursery": { size: 48, label: "Gas cloud", above: true } } },
    { at: "inside the stars that", ground3: 0.42, wake3: 0, dur: 2 },
    { at: "that game will run", objs3: { Protostar: { size: 29 } } },
    { at: "again in reverse", objs3: { "Blue Supergiant": { size: 37, label: "Star" }, Protostar: false }, hl3: "Blue Supergiant" },
    { at: "Gravity will be crushing", gas3: { swell: 1, dur: 1.6 }, cam3: { r: 14.0, m: 35.2, d: 13.5, ...SQUARE, dur: 3.4 } },
    { at: "crushing atoms", objs3: { "Blue Supergiant": false, Betelgeuse: { size: 59, label: "Red supergiant" } }, hl3: "Betelgeuse" },
    { at: "forging new elements", chips3: { at: [13.95, 34.3], R: 145, list: ["helium", "carbon", "oxygen", "silicon", "iron"], each: 0.28, until: 1.9 } },
    { at: "They will explode", hl3: null, boom3: { r: 13.95, m: 34.3 }, gas3: { blow: 1, core: 1, dur: 1.7 }, objs3: { Betelgeuse: false, "PSR J0030+0451": { size: 27, label: "Neutron star" }, "Crab Nebula": { size: 58, label: "Supernova remnant" } }, cam3: { r: 18.0, m: 35.6, d: 29, ...SQUARE, dur: 1.9 } },
    { at: "mix, and", gas3: { mix: 1, dur: 1.2 } },
    // ---- what they made: planets, and the new elements at the other end of the same line; then down it to life
    { at: "condense into planets", gas3: { birth: 0, swell: 0, blow: 0, core: 0, mix: 0, low: 0, dur: 1.4 }, dust3: { stars: 0.8, worlds: 1, dur: 1 }, objs3: { "PSR J0030+0451": false, "Crab Nebula": false, "Stellar Nursery": false }, all3: { planet: 1, star: 1, small: 1, dur: 1 }, ground3: 0.8, cam3: { r: 8.9, m: 28, d: 28, ...SQUARE, dur: 1.6 }, front3: -29.628, dur: 3 },
    { at: "on at least one", objs3: { Earth: { size: 92 } }, hl3: "Earth", all3: { element: 1, atom1: 1, molecule: 1, dur: 1.2 }, cam3: { r: 1.4, m: 5, d: 66, ...SQUARE, dur: 1.7 } },
    { at: "chemistry will become", hl3: null, dust3: { rest: 0.8, dur: 1.4 }, all3: { micro: 1, small: 0, dur: 1 }, cam3: { r: -4.8, m: -14.8, d: 20, ...SQUARE, dur: 1.7 } },
    { at: "some of that life", objs3: { Earth: false }, cam3: { r: 1.9, m: 4.4, d: 14, ...SQUARE, dur: 1.9 } },
    { at: "of that life is", objs3: { Human: { size: 120 } }, hl3: "Human" },
    // ---- and out, to the whole chart, square to it
    { at: "wondering how", hl3: null, ground3: 1, dust3: { stars: 0.45, worlds: 0.45, rest: 0.4, dur: 2 }, all3: { all: 1, dur: 2 }, wake3: 0, ahead3: 1, grid3: 0.6, dur: 2, objs3: { Human: { size: 40 } }, lines3: { edge: { to: 1, dur: 1.5 }, front: { to: 0, dur: 1.5 } }, cam3: { r: -0.4, m: 5, d: 250, ...SQUARE, dur: 2.5 } },
  ],
};

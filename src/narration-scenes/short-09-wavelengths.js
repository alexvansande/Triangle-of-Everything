// =============================================================
// Scene: short-09-wavelengths — Wavelengths, the Short all in the spectrum explorer. Take three (rec84, 2026-12-03,
// "Wavelengths take three", sent in the chat; script video/scripts/wavelengths-take3-2026-12-03.md, from the author's
// ramble rec83): the kids' question, then three stages around the light we see, wider (infrared to ultraviolet),
// higher (X-rays and gamma rays), lower (radio and microwaves), and the log scale through them again.
// Take one's scene (band by band) is in git history.
// =============================================================
// Field reference: docs/narration.md, "Scene fields" (the `explorer` cues: src/narration.js, "the spectrum explorer").

// The RGB selector on the sky's bar (29 bands, 0 = 408 MHz … 28 = gamma 3–300 GeV): `c` is the green channel's band
const VISIBLE = { c: 22, s: 1, gainG: 1 };
// infrared as red, all we see as green, ultraviolet as blue; green toned down so the red forest and the blue dust read
// (the author, 2026-12-03, in the take: "tone down the green … we are seeing a lot of yellow")
const WIDE = { c: 22, s: 1.5, gainG: 0.6 };
// X-rays as red, gamma rays as green and blue (c 26.75 keeps Earth's ultraviolet out of the red)
const HIGH = { c: 26.75, s: 1.25, gainG: 1 };
const RADIO = { c: 1, s: 1, gainG: 1 };
// the afterglow (1.4 mm) as red, cold dust (0.85, 0.55 mm) as green and blue: the picture the author chose
const MICRO = { c: 8, s: 1, gainG: 1 };
const lineView = (r, span, glide = false, k = 0.36) => ({ r, m: -r - 37.454 - k * span, span, glide });
// the camera goes slowly round a still Earth the whole video, the log scale too (the author, 2026-12-03: "slowly orbiting
// around so everything is moving … it helps see the 3D better"), timed so the orbit is 5.4 for the Amazon and the
// Sahara (24–34 s: the Amazon low on the left, the dust over the Atlantic in the middle, the Sahara on the right) and
// about 5.75–5.95 for the X-ray and gamma-ray sky (52–68 s: Vela, 3C 273 and 4C +21.35 in frame)
const SPIN = 0.0145;   // rad/s
const EARTH = { view: "inside", yaw: -2.5666, pitch: 0.835, orbit: 4.98, gmst: 0.035, ezoom: 0.75 };
// the dial zooms out while the tuning jumps, and back in on the new slices (the author: "we will be zooming into it")
const dialOut = { tz: 0.15, marksA: 0, dur: 1.2 }, dialIn = { tz: 1, dur: 1.8 };
// each new tuning glides slowly through the bands between, so the picture is seen changing (the author, 2026-12-03:
// "when you change the tune of your eyes, make it slower … now it's almost instantaneous"; was 1.2 s)
const TUNE = 5;
const marks = (...m) => ({ marks: m, marksA: 1, dur: 0.6 }), marksOff = { marksA: 0, dur: 0.5 };
// the Cloud's log radius from 3,000 km (was 1,000): Earth smaller on the scale, so the camera can start inside the Milky
// Way's disc (radius 0.57–0.71) and fly out through it
const LOG_UNIT = Math.log10(3000 / 9.4607e12);

export default {
  title: "Wavelengths",
  blurb: "Is the blue I see the blue you see? Earth and the sky with eyes tuned to infrared, X-rays and radio, and how far each kind of light has come.",
  start: lineView(-5, 15, false, 0.47),
  credits: 3,
  backing: "Relaxing Piano Music",
  // the spectrum as a radio dial up the left edge, each colour's slice named beside it (the author, 2026-12-02, 12-03)
  tuner: true,
  explorer: { ...EARTH, ...VISIBLE, show: 1, tz: 0, exposure: 0.9, rings: false, labels: {}, spin: SPIN },

  cues: [
    // ── what our eyes are tuned to: the dial shows the whole spectrum, then zooms in on what we see ──
    // (shown from the first frame: a fade-in cue before the first word, at 0.0, landed at 0 and left one frame of the chart)
    { at: "Red, green", explorer: { tz: 1, dur: 2.5 } },
    // ── wider: infrared to ultraviolet; the Amazon red low on the left, the Sahara's dust blue over the Atlantic ──
    { at: "Imagine we could extend", explorer: { ...WIDE, dur: TUNE } },
    { at: "the Amazon glowing", offset: -0.3, explorer: marks("amazon") },
    { at: "the dust coming", offset: -0.6, explorer: marksOff },
    { at: "the dust coming", offset: 0, explorer: marks("dust", "sahara") },
    // ── higher: X-rays and gamma rays; Earth dark but for the aurora ──
    { at: "If we turn our eyes", explorer: { ...HIGH, ezoom: 1.1, aurora: 1, dur: TUNE } },
    { at: "If we turn our eyes", explorer: dialOut },
    { at: "If we turn our eyes", offset: TUNE - 1.6, explorer: dialIn },
    { at: "Only this one ring", explorer: marks("aurora") },
    { at: "But the sky lights up", explorer: { ezoom: 1.6, dur: 5 } },
    { at: "But the sky lights up", offset: 0.2, explorer: marksOff },
    { at: "In red, X", explorer: marks("velax1", "vela") },
    { at: "In green", explorer: marksOff },
    { at: "the blue dots", explorer: marks("c273", "c2135") },
    // ── lower: radio, then microwaves ──
    { at: "If we now tune down", explorer: { ...RADIO, ezoom: 1.2, aurora: 0, dur: TUNE - 0.5 } },
    { at: "If we now tune down", explorer: dialOut },
    { at: "If we now tune down", offset: TUNE - 2, explorer: dialIn },
    { at: "dry land", explorer: marks("land") },
    { at: "What glows over it", offset: -0.5, explorer: marksOff },
    { at: "What glows over it", offset: 0, explorer: marks("vapour") },
    { at: "Now in red", explorer: { ...MICRO, dur: TUNE - 1 } },
    { at: "Now in red", explorer: dialOut },
    { at: "Now in red", offset: TUNE - 2.6, explorer: dialIn },
    // into the galaxy's plane (pitch 0.01: the camera's direction in the disc, solved for the orbit at 1:40), so the flight
    // out runs along the disc (the author, 2026-12-03: "align the galactic disk so it passes through the camera")
    { at: "behind all the dust", explorer: { pitch: 0.01, dur: 7 } },
    // ── the log scale, tilted (the author: "the tilted version, not the edge on, the face on"); only the Milky Way's disc
    // and the 1 ly, 1,000 ly, 1 million ly, 1 billion ly rings (the author, 2026-12-03) ──
    // We fly out of the cloud of light (the author, 2026-12-03: "like the powers of 10 video … it feels we are getting
    // OUT of the cloud of light, and it crosses our view"): the Cloud starts with the camera inside the afterglow's
    // shell (ezoom 1.2: 0.8 of its radius from Earth, the same Earth as Inside's), so the sky dissolves into the same sky
    // drawn as points around us; then one move out, even in powers of ten, through the shell (ezoom 3.6) at about 2.5 s (quick at first: ease "out"),
    // and on until the whole cloud is in front of us. The rings wait until we're out.
    // From inside, the same points are spread over the whole view and come out near black, so they start 4× the size
    // (as bright each: then the cloud matches the sky we leave) and shrink back to 1× on the way out.
    // (The unit set just before, at once: gliding with the move, it passed Earth's size and hid it.)
    { at: "So let's place them", offset: -0.8, explorer: { guides: 0, unit: LOG_UNIT, dot: 4, dur: 0.05 } },
    // (the author, 2026-12-03: "we see the background for a long time": the cross-fade 0.8 s, was 2.2, and the move quick at
    // first, out through the shell in about 2.5 s, was 5)
    { at: "So let's place them", explorer: { view: "cloud", xfade: 0.8, radius: "log", bright: "lin", rings: "ly", lyNames: 0, ezoom: 21, dot: 1, ease: "out", dur: 11 } },
    // out past the afterglow's shell (about 2.5 s in): tilt to the view the author likes, the rings in, the turn faster
    // (the author: "increase the rotation speed of the whole ball on the log scale, it's almost imperceptible")
    { at: "So let's place them", offset: 3, explorer: { pitch: 0.4, guides: 1, dur: 4 } },
    // (the ball turns about the galaxy's own axis, `spinA`, so the tilt stays; a faster camera orbit tumbled it edge-on):
    // up to 0.08 rad/s over 4 s, then steady to the end, about two-thirds of a turn
    { at: "So let's place them", offset: 3.5, explorer: { spinA: 0.16, ease: "in", dur: 4 } },
    { at: "So let's place them", offset: 7.5, explorer: { spinA: 0.16 + 0.08 * 64, ease: "linear", dur: 64 } },
    { at: "In the light we can see", explorer: { ...WIDE, dur: TUNE - 1 } },
    { at: "In the light we can see", explorer: dialOut },
    { at: "In the light we can see", offset: TUNE - 2.6, explorer: dialIn },
    { at: "And high up", explorer: { ...HIGH, dur: TUNE - 1 } },
    { at: "And high up", explorer: dialOut },
    { at: "And high up", offset: TUNE - 2.6, explorer: dialIn },
  ],
};

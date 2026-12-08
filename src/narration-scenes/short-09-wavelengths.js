// =============================================================
// Scene: short-09-wavelengths — Wavelengths, the Short all in the spectrum explorer. Take three (rec84, 2026-12-03,
// "Wavelengths take three", sent in the chat; script video/scripts/wavelengths-take3-2026-12-03.md, from the author's
// ramble rec83): the kids' question, then three stages around the light we see, wider (infrared to ultraviolet),
// higher (X-rays and gamma rays), lower (radio and microwaves), and the log scale through them again.
// Take one's scene (band by band) is in git history.
// Take six (rec88, 2026-12-07, from the author's doc rewrite; a draft "as is"): new opening (bees, mantis shrimp,
// dolphin, dog), a bridge into the log part ("Something interesting…"), and the log part told band by band. The cues
// take rec88's words first and take five's as the fallback; the log part is in the seven colours the words name, all
// together first, then each band on its line (the author, 2026-12-07).
// =============================================================
// Field reference: docs/narration.md, "Scene fields" (the `explorer` cues: src/narration.js, "the spectrum explorer").

// The RGB selector on the sky's bar (29 bands, 0 = 408 MHz … 28 = gamma 3–300 GeV): `c` is the green channel's band
// (pr, pg, pb: each channel's band; hr, hg, hb: how many bands either side it takes in full)
const VISIBLE = { pr: 21, pg: 22, pb: 23, hr: 0, hg: 0, hb: 0, s: 1, gainR: 1, gainG: 1, gainB: 1 };
// the near infrared (about 1 µm) as red, the light we see as green, the ultraviolet as blue, each a curve (the author,
// 2026-12-04: all of the infrared made Earth red all over, and "when a band is so large that the curve is clipped …
// it's just almost a plateau"; "the infrared moment needs to be just like the trees, the Amazon"); green toned down so
// the red forest and the blue dust read (the author, 2026-12-03, in the take: "tone down the green … yellow")
const WIDE = { pr: 20.5, hr: 0, pg: 22, hg: 0, pb: 23.5, hb: 0, s: 1, gainR: 1, gainG: 0.6, gainB: 1 };
// the opening's dial: one window from the ultraviolet to the near infrared, so widening our eyes moves only the curves
const OPEN_DIAL = { tfix: 1, tmid: -4.6, tspan: 1.15 };
// X-rays (both X-ray bands) as red, gamma rays 0.3–1 GeV as green, 3–300 GeV as blue, each a narrow curve (the author,
// 2026-12-04: "why does the green reach all the way down?" With c 26.75, s 1.25 the green sat between the hard X-rays
// and the gamma rays and took in both, its tail drawn down into the ultraviolet on the dial)
// Since 2026-12-05 (the author, on the stills: "this is good"; "high is down to ultraviolet, low is up to infrared"):
// the ultraviolet (TD-1's hot stars; Earth's OMI UV layer) as red, both X-ray bands as green, both gamma-ray bands as
// blue; in the log part the red eight times brighter (HIGH_LOG: there each point averages a few of the map's pixels and
// the stars, a pixel or two each, come out faint next to the whole galaxy's gamma rays). It was:
// const HIGH = { pr: 25.5, hr: 0, pg: 27, hg: 0, pb: 28, hb: 0, s: 0.78, gainG: 1, gainB: 1, tfix: 0 };
const HIGH = { pr: 24, hr: 0, pg: 25.5, hg: 0.5, pb: 27.5, hb: 0.5, s: 1, gainR: 1.5, gainG: 1, gainB: 1, objGain: 1, tfix: 0 };
// (Earth's own red held at ×4, objGain: the author approved Earth at ×4, not at ×10, where it was a flat pink ball)
const HIGH_LOG = { ...HIGH, gainR: 8, objGain: 0.5 };
// one view for the long waves (the author, 2026-12-03: "why do we need to go up from the low frequency radio to see the
// microwave background? … can it be seen in green?"): radio (1.4 GHz) as red, where dry land glows; the afterglow
// (100–143 GHz, where it outshines all else; Earth's 89 GHz) as green; cold dust (353–545 GHz) as blue, toned down
// Since 2026-12-05 (the author): radio (408 MHz and 1.4 GHz) as red, all the microwaves (30–857 GHz) as green, the
// infrared (160 µm to 1.25 µm) as blue. It was:
// const LOW = { pr: 1, hr: 0, pg: 5.5, hg: 0.5, pb: 8.5, hb: 0.5, s: 1, gainG: 1, gainB: 0.7, tfix: 0 };
const LOW = { pr: 0.5, hr: 0.5, pg: 6, hg: 4, pb: 15.5, hb: 4.5, s: 1, gainR: 1, gainG: 1, gainB: 1, tfix: 0 };
const lineView = (r, span, glide = false, k = 0.36) => ({ r, m: -r - 37.454 - k * span, span, glide });
// the camera goes slowly round a still Earth the whole video, the log scale too (the author, 2026-12-03: "slowly orbiting
// around so everything is moving … it helps see the 3D better"), timed so the orbit is 5.4 for the Amazon and the
// Sahara (24–34 s: the Amazon low on the left, the dust over the Atlantic in the middle, the Sahara on the right) and
// about 5.75–5.95 for the X-ray and gamma-ray sky (52–68 s: Vela, 3C 273 and 4C +21.35 in frame)
const SPIN = 0.0112;   // rad/s (take four: 0.0145 for take three; its lines came closer together)
// the opening (the author, 2026-12-04: "start the earth much closer and zoom in and rotate fast, and then slow down and
// when I start talking about extending the rainbow its already quite slow"): the camera starts close (ezoom OPEN_Z) and
// going round fast (OPEN_SPIN rad/s), both easing out over OPEN_T s to the framing and turn above; the start orbit is
// set back by the extra turn ((OPEN_SPIN - SPIN) * OPEN_T / 3, the quadratic ease-out's), so from "We are stretching
// the rainbow" on the orbit is where it was
const OPEN_SPIN = 0.5, OPEN_T = 12, OPEN_Z = 0.22;
const EARTH = { view: "inside", yaw: -2.5666, pitch: 0.835, orbit: 5.064 - (OPEN_SPIN - SPIN) * OPEN_T / 3, gmst: 0.035, ezoom: OPEN_Z };
// each new tuning glides slowly through the bands between, so the picture is seen changing (the author, 2026-12-03:
// "when you change the tune of your eyes, make it slower … now it's almost instantaneous"; was 1.2 s); the dial
// follows it in one move, pulling back only as far as the jump needs (src/narration.js, drawTuner)
const TUNE = 5;
// the log part's seven colours (the explorer's `seven`): all together (every group in full, a little brighter), or one
// in focus, its neighbours one group either side faded in (leak 1.0), the rest dark, three times as bright (the author's
// settings, 2026-12-07)
const ALL7 = { rest7: 1, leak7: 1, bright7: 1.3 };
// (leak 0.55 since 2026-12-08, the neighbours at a fifth: at 1.0 they were at 60 %, and the brighter one read as the
// colour being named, the author: "when we talk about green, you see a lot of yellow")
const ONE7 = (g, bright7 = 3) => ({ tune7: g, rest7: 0, leak7: 0.55, bright7, dur: 2.5 });
const marks = (...m) => ({ marks: m, marksA: 1, dur: 0.6 }), marksOff = { marksA: 0, dur: 0.5 };
// the Cloud's log radius from 3,000 km (was 1,000): Earth smaller on the scale, so the camera can start inside the Milky
// Way's disc (radius 0.57–0.71) and fly out through it
const LOG_UNIT = Math.log10(3000 / 9.4607e12);
// after the flight out, the log scale from 1.6 m instead (the author, 2026-12-05, from the thumbnail: "I really like that
// new log scale where we can see Earth better and we can see the almond bulge better … use that for the whole log
// part"): Earth a quarter of the gamma-ray ball's radius (from 3,000 km it was 1.6 %, a few pixels). The flight keeps
// 3,000 km (from 1.6 m the camera would start outside the ball, nothing to fly through); then, in UNIT_T s, the scale
// changes while the ball stays the size it is on screen: ezoom is Earth's size (bigger is further), so the ball's is
// ezoom × Earth's share of the radius, held constant in UNIT_N linear steps (one glide of each made the ball breathe)
const LOG_UNIT2 = Math.log10(0.0016 / 9.4607e12), L_EARTH = Math.log10(6371 / 9.4607e12);
const share = (u) => (L_EARTH - u) / (10.66 - u), K = share(LOG_UNIT) / share(LOG_UNIT2);   // K ≈ 0.065
// (2.4 s in 40 steps since 2026-12-07: in 1.1 s and 14 steps Earth grew in visible jumps, the author: "points in which
// earth's position suddenly change")
const UNIT_T = 2.4, UNIT_N = 40;
const unitSteps = (at, offset, ez) => Array.from({ length: UNIT_N }, (_, i) => {
  const p = d3ease((i + 1) / UNIT_N), u = LOG_UNIT + (LOG_UNIT2 - LOG_UNIT) * p;
  return { at, offset: offset + i * UNIT_T / UNIT_N, explorer: { unit: u, ezoom: ez * share(LOG_UNIT) / share(u), ease: "linear", dur: UNIT_T / UNIT_N } };
});
function d3ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }   // cubic in-out
// when the flight out into the log scale starts, s after "So let's zoom out" (it ends 2.1 s later, with "distance")
const F = 1.75;   // (take five, "So let's zoom out and put everything in a log chart of distance": 1.2)
// the line the flight hangs on (take six, rec88: "So let's change the view so that we can see every wavelength,
// separated by a log of distance"; take five: "So let's zoom out …")
const ZOOM = ["So let's step out", "So let's change the view", "So let's zoom out"];
// the universe's turn as the log part opens (see the spinA cues)
const TURN0 = 3.58;
// out of the flight, Earth not pole-on (the author, 2026-12-08: "we are not looking at the poles directly, because the
// poles are like the ugliest bit of Earth … an angle in which you can see … the Milky Way … not head on"): the turn
// about the galaxy's axis starts LOG_A from TURN0 (Earth's north facing us, the camera 23° above the disc and the
// north celestial pole 27° above it, 4° apart) and sweeps LOG_DA through the log part, never back within a radian of
// TURN0 (the south pole never faces us: it's at least 50° off)
const LOG_A = 1.2, LOG_DA = 3.9;

const scene = {
  title: "Wavelengths",
  blurb: "Is the blue I see the blue you see? Earth and the sky with eyes tuned to infrared, X-rays and radio, and how far each kind of light has come.",
  start: lineView(-5, 15, false, 0.47),
  credits: 3,
  backing: "Relaxing Piano Music",
  // the spectrum as a radio dial up the left edge, each colour's slice named beside it (the author, 2026-12-02, 12-03)
  tuner: true,
  // the eyes' tuning as a rainbow down the dial, as the seven colours are later (the author, 2026-12-08)
  tunerLegend: "rainbow",
  // (objGain and the seven colours' fields start where they rest: a glide from a field with no start value began at 0,
  // and Earth went black for a moment as the eyes tuned higher, objGain 0 → 1)
  explorer: { ...EARTH, ...VISIBLE, ...OPEN_DIAL, show: 1, tz: 0, exposure: 0.9, rings: false, labels: {}, spin: OPEN_SPIN,
    objGain: 1, seven: 0, tune7: 0, leak7: 1, rest7: 1, bright7: 1.3 },

  cues: [
    // ── what our eyes are tuned to: the dial shows the whole spectrum, then zooms in on what we see ──
    // (take seven, rec89, opens on the dolphin; the dial and the turn start on "Colour isn't real", as before)
    // (the opening spin settles from the first word, as when "Colour isn't real" opened the take: from its line, 9 s
    // in, the faster opening turn had carried the Amazon round to the far side by the time it's named)
    { at: ["Have you ever thought", "Colour isn't real", "Color isn't real", "Color is just"], explorer: { spin: SPIN, ezoom: 0.75, ease: "out", dur: OPEN_T } },
    { at: ["Colour isn't real", "Color isn't real", "Color is just"], explorer: { tz: 1, dur: 2.5 } },
    // ── wider: infrared to ultraviolet; the Amazon red low on the left, the Sahara's dust blue over the Atlantic ──
    { at: ["Blue now goes", "stretching the rainbow so"], explorer: { ...WIDE, dur: TUNE } },
    { at: ["the dust from the Sahara", "clouds of dust"], offset: -0.3, explorer: marks("dust") },   // only the dust named (the author, 2026-12-03)
    { at: "the Amazon", offset: -0.6, explorer: marksOff },
    { at: "the Amazon", offset: 0, explorer: marks("amazon") },
    // ── every frequency at once, around Earth (the author, 2026-12-07: "and then we keep showing the Earth, but then
    // with all frequencies visible"): the seven colours as on the log chart, dimmer here (bright7 0.7, was 0.45: the
    // author, 2026-12-08, "increase the brightness a little bit"; at the log chart's 1.3 the near sky washed out white), the dial out to the whole spectrum, Earth's gamma-ray glow and the
    // northern lights on ──
    { at: "what if you could see all", offset: 1, explorer: marksOff },
    { at: "stretching the rainbow from", explorer: { ...ALL7, bright7: 0.7, seven: 1, tz: 0, ezoom: 1.1, dur: TUNE } },
    { at: "stretching the rainbow from", explorer: { gammaE: 1, aurora: 1, dur: TUNE } },
    { at: "the northern lights", explorer: marks("aurora") },
    { at: "whole sky lights up", explorer: { ezoom: 2.5, dur: 5 } },
    { at: "whole sky lights up", offset: 0.8, explorer: marksOff },
    // into the galaxy's plane (pitch 0.01: the camera's direction in the disc), so the flight out runs along the disc
    // (the author, 2026-12-03: "align the galactic disk so it passes through the camera")
    { at: ["hard to make sense", "Something interesting"], explorer: { ezoom: 1.6, dur: 4 } },
    { at: ["hard to make sense", "Something interesting"], explorer: { pitch: 0.01, dur: 7 } },
    // ── the log scale, tilted (the author: "the tilted version, not the edge on, the face on"); only the Milky Way's disc
    // and the 1 ly, 1,000 ly, 1 million ly, 1 billion ly rings (the author, 2026-12-03) ──
    // The flight out through the layers (the author, 2026-12-04, from the zoom videos: "as it's passing through the local
    // stars, they are passing through the camera, and it creates this motion blur effect … as if you are going at light
    // speed"; then, on draft 8: "the camera is passing through the nearby stars. It's passing through the galaxy disk.
    // It's passing through the cosmic microwave background … I want to see all those layers … pass through us"). The
    // camera starts inside the Cloud (log scale from 3,000 km: Earth as big as in the sky view, the nearest light at
    // radius 0.52, the camera at 0.44) and pulls back steadily through the dust and the stars (0.52–0.6), the galaxy's
    // disc (0.6–0.71) and the afterglow's shell (1), each crossing a third of a second or so, the points brighter and streaking
    // (shutter) as they pass the camera (nearB), the whole Cloud brighter while we're inside it (boost: spread over the
    // whole sky it was dim, then bright again as a small ball: "they get darker … then brighter again"), the shell
    // thickened while we cross it (shellJ: met close up, its even points made a lattice). The sky fades underneath
    // while the first layer covers it.
    // The whole flight in about two seconds (the author, 2026-12-04, on the third blurred clip: "the zoom still last
    // almost 8 seconds, I think we can drop the whole transition to maybe 2 seconds"), over "…a log chart of distance":
    // from F s after "So let's zoom out" the camera speeds up from rest through the veil's red, white and green (to its
    // end, 1.7, ezoom 6.2, in 1.1 s) and from there slows straight into the whole ball in one more second, the two
    // glides meeting at the same speed (2.5 powers of e a second), so there's no step and no lull after the streaks
    // ("no long after the streak zoom ends we are already decelerating at the furthest zoom out"). Until then the sky
    // view stays, turning as before and backing off a hair. Everything keyed to the flight is on F.
    { at: ZOOM, offset: F - 0.8, explorer: { guides: 0, unit: LOG_UNIT, cloudA: 0, dot: 1.3, near: 0.06, nearB: 0.2, shellJ: 0.15, boost: 3.2, veil: 0, dur: 0.05 } },
    { at: ZOOM, offset: -0.25, explorer: { ezoom: 1.66, ease: "linear", dur: F + 0.25 } },
    // The sky's photo stays whole until 1.45 s in (was 0.45: the author, 2026-12-04, "fade out the background sky 1
    // second later"), then fades under the dots in 0.7 s (it was:)
    // The sky's photo stays whole until the dots are streaking all over it (0.45 s in), then fades under them in 0.7 s
    // and is gone as the camera crosses the green, before they thin out (the author, on the first blurred clip: "I can
    // still see the transition in the background … fade out the background when we have like lots of dots passing
    // over it and we slowly transition"). The Cloud's own points less enlarged than they were (dot 1.3, near 0.06,
    // nearB 0.2; once 1.6, 0.08, 0.3): their even lattice arriving over the photo was part of the change one could see,
    // and the veil carries the flight.
    { at: ZOOM, offset: F, explorer: { view: "cloud", under: true, xdelay: 1.45, xfade: 0.7, radius: "log", bright: "lin", rings: "ly", lyNames: 0, ezoom: 6.2, ease: "in", dur: 1.1 } },
    { at: ZOOM, offset: F + 1.1, explorer: { ezoom: 21, ease: "out", dur: 1 } },
    { at: ZOOM, offset: F, explorer: { cloudA: 1, dur: 0.4 } },
    // the Cloud's own streaks short (0.05 s, a frame and a half; once 0.25): the render's motion blur draws the rest (the
    // author: "you don't actually need to make the streaks … when we record it with motion blur, then we'll see those
    // streaks"), and at this speed anything longer smears the veil's dots into a haze
    { at: ZOOM, offset: F, explorer: { shutter: 0.05, dur: 0.2 } },
    // the veil in as the camera picks up speed: while it's still slow its dots would sit there as blobs
    { at: ZOOM, offset: F, explorer: { veil: 1, dur: 0.3 } },
    { at: ZOOM, offset: F + 0.9, explorer: { nearB: 0, near: 0, shellJ: 0, dur: 0.5 } },
    // the Cloud kept bright until the whole ball is in view: just past the shell we see only its far side and the
    // almond, spread over the screen, and it read as "darker and empty" (the author, 2026-12-04, on draft 9: "it should
    // be the opposite so we see the stuff pass by")
    { at: ZOOM, offset: F + 1.2, explorer: { boost: 1, dur: 0.7 } },
    { at: ZOOM, offset: F + 1.3, explorer: { shutter: 0, dot: 1, dur: 0.5 } },
    // the veil (the explorer's fake dots along the way out: red for the near stars, white for the disc, green for the
    // afterglow; the author, 2026-12-04) fading once the camera is through
    { at: ZOOM, offset: F + 1.1, explorer: { veil: 0, ease: "out", dur: 1.5 } },
    // out past the afterglow's shell: tilt to the view the author likes, the rings in (settled a good half second
    // before "On this scale, each circle"), the turn faster
    // (the author: "increase the rotation speed of the whole ball on the log scale, it's almost imperceptible")
    { at: ZOOM, offset: F + 1.1, explorer: { pitch: 0.4, guides: 1, dur: 1.6 } },
    // (the ball turns about the galaxy's own axis, `spinA`, so the tilt stays; a faster camera orbit tumbled it edge-on):
    // up to 0.08 rad/s over 2 s, then steady to the end, about two-thirds of a turn (ending where it did, at 7.5 + 64 s)
    // the whole universe (and Earth with it) turned by TURN0 before it shows, so Earth's north faces us through the log
    // part, the visible light's above all: its June maps have no light south of about 60°S, polar night, and from the old
    // turn that black cap faced the camera (the author, 2026-12-05: "rotate whole universe so we see the northern
    // hemisphere during the log vision")
    // (the universe's turn starts at 0, as Earth is in the sky view, so the globe doesn't snap round as the Cloud comes in
    // over the sky (the author, 2026-12-07: "at least 3 points (one in the zoom out) in which earth's position suddenly
    // change"); it turns to TURN0 while the streaks cross, hidden in the flight)
    { at: ZOOM, offset: F - 0.8, explorer: { spinA: 0, dur: 0.05 } },
    { at: ZOOM, offset: F, explorer: { spinA: TURN0 + LOG_A, dur: 3 } },
    { at: ZOOM, offset: F + 3, explorer: { spinA: TURN0 + LOG_A + Math.sign(LOG_A) * LOG_DA, ease: "linear", dur: 113 - (F + 3) } },   // (take seven: the log part runs 113 s, from 60 s to the end)
    // a slow pull back while the low frequencies show (radio and microwaves: the galaxy, the afterglow at the edge), then
    // a slow push in on the high ones (the gamma-ray cloud, the X-ray volume) to the end (the author, 2026-12-04: "a slow
    // zoom out on the log scale as we see the low frequencies then a slow zoom in in the high frequencies")
    ...unitSteps(ZOOM, F + 2.12, 21),
    // the seven colours, all together, as the flight comes out past the shell (the sky's photo gone by then), the dial
    // showing the whole spectrum
    { at: ZOOM, offset: F + 1.1, explorer: { ...ALL7, seven: 1, tz: 0, dur: 1.2 } },
    // ── the log part in seven colours, from the highest frequency to the lowest (the author, 2026-12-07: "I just go
    // through all the things from the highest to the lowest"): gamma rays violet, X-rays indigo, ultraviolet blue,
    // visible light green, infrared yellow, microwaves orange, radio red (the explorer's `seven`, leak 1.0). A slow push
    // in through the high ones, then a slow pull back through the low ones (the author, 2026-12-04: "a slow zoom out on
    // the log scale as we see the low frequencies then a slow zoom in in the high frequencies") ──
    // the rings lit as they're named (the author, 2026-12-08: "highlight the labels and the circles as I say them")
    { at: "One light year", explorer: { lyHi0: 1, dur: 0.3 } },
    { at: "a thousand", explorer: { lyHi0: 0, lyHi1: 1, dur: 0.3 } },
    { at: "a million", explorer: { lyHi1: 0, lyHi2: 1, dur: 0.3 } },
    { at: "a billion", explorer: { lyHi2: 0, lyHi3: 1, dur: 0.3 } },
    { at: "a billion", offset: 1.6, explorer: { lyHi3: 0, dur: 1 } },
    { at: ["Gamma rays are in"], explorer: ONE7(6) },
    { at: ["Gamma rays are in"], explorer: { ezoom: 17 * K, dur: 30 } },
    // arrows on the log chart (the author, 2026-12-08: "we need more arrows pointing to the haze or the black holes far out")
    // the galaxy's edge and thickness while gamma rays are named (the author, 2026-12-08)
    // one after the other, the haze's own label gone to make room (the author, 2026-12-08: "the arrows to the edge of the
    // galaxy are too fast. Remove the gamma ray haze label so we can show the two arrows one after the other")
    { at: ["Gamma rays are in"], offset: 0.6, explorer: marks("mwedge") },
    { at: "from a haze", offset: -0.4, explorer: { marks2: ["mwthick"], marks2A: 1, dur: 0.6 } },
    { at: "from black holes", offset: -0.3, explorer: { ...marksOff, marks2A: 0 } },
    { at: "from black holes", offset: 0.2, explorer: marks("farbh") },
    { at: ["in indigo"], explorer: marksOff },
    { at: ["in indigo"], explorer: ONE7(5) },
    { at: "into black holes", offset: -0.2, explorer: marks("farbhx") },
    { at: "the northern lights", offset: 0.3, explorer: marksOff },
    { at: ["Ultraviolet in blue", "Ultraviolet, in blue"], explorer: ONE7(4) },
    // (Earth's gamma-ray glow and the aurora off below the X-rays)
    { at: ["Ultraviolet in blue", "Ultraviolet, in blue"], explorer: { gammaE: 0, aurora: 0, dur: TUNE - 1 } },
    // the author's joke, 2026-12-08: "an arrow to the stars and saying like, hot young stars in your area"
    { at: "hot young stars", explorer: marks("hotyoung") },
    { at: "we can see that dust", offset: -0.4, explorer: marksOff },
    // visible light dimmer, so Earth shows (bright7 2), and the right half of the picture in greyscale: green is only
    // the visible light's brightness (the author, 2026-12-08: "cut the right half of the video and make it grayscale so
    // we can clearly see how it's just visible light in grayscale")
    { at: ["And green", "see in green"], explorer: ONE7(3, 2) },
    { at: ["And green", "see in green"], explorer: { ezoom: 27 * K, dur: 45 } },
    { at: ["And green", "see in green"], offset: 0.6, explorer: { split: 1, splitTrue: 1, grey: 0, ease: "inOut", dur: 2.2 } },
    // behind the line in true colour first, then slowly grey (the author, 2026-12-08)
    { at: ["And green", "see in green"], offset: 3, explorer: { grey: 1, dur: 3.5 } },
    { at: ["Infrared in yellow", "Infrared, in yellow"], offset: -0.4, explorer: { split: 0, dur: 1 } },
    { at: ["Infrared in yellow", "Infrared, in yellow"], explorer: ONE7(2) },
    // Earth dimmer in the low bands, so its continents show (the line: "we can clearly see the division of the continents
    // and the oceans"): at full gain its infrared and microwaves clipped to a flat yellow disc
    { at: ["Infrared in yellow", "Infrared, in yellow"], explorer: { objGain: 0.3, dur: 2.5 } },
    { at: "reaching much further", explorer: marks("irdisk") },
    { at: "Infrared is also heat", offset: -0.3, explorer: marksOff },
    // (the shell came out yellow, the author, 2026-12-08: "why is the outer shell yellow and not orange?" and "still
    // yellow": its dots clipped channel by channel; the explorer now keeps their hue in the seven colours)
    { at: ["microwaves in orange", "microwaves, in orange"], explorer: ONE7(1, 2.4) },
    { at: "the cosmic background", explorer: marks("cmb") },
    { at: ["radio in red", "radio, in red"], offset: -0.3, explorer: marksOff },
    { at: ["radio in red", "radio, in red"], explorer: ONE7(0) },
    // the orange let go slowly, until only the red is left (the author, 2026-12-08: "when we reach radio, slowly fade
    // out orange so we only see red now")
    { at: ["radio in red", "radio, in red"], offset: 1.5, explorer: { leak7: 0.22, dur: 5 } },
    // and the picture turns, slowly, until Earth's north is up (the author, 2026-12-08: "start rotating the view so north
    // is moving towards up slowly")
    { at: ["radio in red", "radio, in red"], explorer: { northUp: 1, ease: "linear", dur: 22 } },
    // a soft glow over the last part (the author, 2026-12-08: "I liked the glow")
    { at: ["radio in red", "radio, in red"], explorer: { glow: 1, dur: 3 } },
    { at: "coming mostly from", explorer: marks("radio") },
    { at: "On Earth, the continents", offset: -0.3, explorer: marksOff },
    // and all seven together again for the ending
    { at: ["We might never know"], explorer: { ...ALL7, dur: 3 } },
    { at: ["We might never know"], explorer: { objGain: 1, dur: 3 } },
  ],
};
// the YouTube thumbnail (scripts/narration-poster.mjs; the author, 2026-12-05: "what would real X-ray vision look like?",
// the log universe with Earth in its ball and the dial at the side): the X-ray and gamma-ray Cloud, the log scale from
// 1.6 m so Earth is a quarter of the gamma-ray ball (in the video, from 3,000 km, it's a few pixels and dark: its glow
// is off by then), Earth's gamma-ray glow and aurora on, the green raised and the dots a little bigger so the blazars'
// green shows in the outer shell, turned so Africa and Europe face us, the dial from gamma rays to visible light with
// its names twice the size (tunerNames), "visible light" and no "infrared" (tunerLabels). Then, on the still: the continents laid over Earth in overlay blending, white over the land (from the same
// shot with every channel on the 1.4 GHz radio map, land bright: video/thumbnails/src/short-09-wavelengths-land.jpg,
// short-09-wavelengths-continents.py) and the title (short-09-wavelengths-title.py, Barlow Condensed)
scene.poster = { at: 166, set: { tunerNames: 2, tunerLabels: { visible: "visible light", infrared: "" } }, cues: [...scene.cues, { t: 165.5, explorer: { unit: Math.log10(0.0016 / 9.4607e12), ezoom: 1.45, gainG: 2, dot: 1.35, gammaE: 1, aurora: 1, spinA: 12.6, tfix: 1, tmid: -9.85, tspan: 5.95, dur: 0.1 } }] };
export default scene;

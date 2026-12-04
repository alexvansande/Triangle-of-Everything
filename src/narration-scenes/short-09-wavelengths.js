// =============================================================
// Scene: short-09-wavelengths — Wavelengths, the Short all in the spectrum explorer. Take three (rec84, 2026-12-03,
// "Wavelengths take three", sent in the chat; script video/scripts/wavelengths-take3-2026-12-03.md, from the author's
// ramble rec83): the kids' question, then three stages around the light we see, wider (infrared to ultraviolet),
// higher (X-rays and gamma rays), lower (radio and microwaves), and the log scale through them again.
// Take one's scene (band by band) is in git history.
// =============================================================
// Field reference: docs/narration.md, "Scene fields" (the `explorer` cues: src/narration.js, "the spectrum explorer").

// The RGB selector on the sky's bar (29 bands, 0 = 408 MHz … 28 = gamma 3–300 GeV): `c` is the green channel's band
// (pr, pg, pb: each channel's band; hr, hg, hb: how many bands either side it takes in full)
const VISIBLE = { pr: 21, pg: 22, pb: 23, hr: 0, hg: 0, hb: 0, s: 1, gainG: 1, gainB: 1 };
// the near infrared (about 1 µm) as red, the light we see as green, the ultraviolet as blue, each a curve (the author,
// 2026-12-04: all of the infrared made Earth red all over, and "when a band is so large that the curve is clipped …
// it's just almost a plateau"; "the infrared moment needs to be just like the trees, the Amazon"); green toned down so
// the red forest and the blue dust read (the author, 2026-12-03, in the take: "tone down the green … yellow")
const WIDE = { pr: 20.5, hr: 0, pg: 22, hg: 0, pb: 23.5, hb: 0, s: 1, gainG: 0.6, gainB: 1 };
// the opening's dial: one window from the ultraviolet to the near infrared, so widening our eyes moves only the curves
const OPEN_DIAL = { tfix: 1, tmid: -4.6, tspan: 1.15 };
// X-rays (both X-ray bands) as red, gamma rays 0.3–1 GeV as green, 3–300 GeV as blue, each a narrow curve (the author,
// 2026-12-04: "why does the green reach all the way down?" With c 26.75, s 1.25 the green sat between the hard X-rays
// and the gamma rays and took in both, its tail drawn down into the ultraviolet on the dial)
const HIGH = { pr: 25.5, hr: 0, pg: 27, hg: 0, pb: 28, hb: 0, s: 0.78, gainG: 1, gainB: 1, tfix: 0 };
// one view for the long waves (the author, 2026-12-03: "why do we need to go up from the low frequency radio to see the
// microwave background? … can it be seen in green?"): radio (1.4 GHz) as red, where dry land glows; the afterglow
// (100–143 GHz, where it outshines all else; Earth's 89 GHz) as green; cold dust (353–545 GHz) as blue, toned down
const LOW = { pr: 1, hr: 0, pg: 5.5, hg: 0.5, pb: 8.5, hb: 0.5, s: 1, gainG: 1, gainB: 0.7, tfix: 0 };
const lineView = (r, span, glide = false, k = 0.36) => ({ r, m: -r - 37.454 - k * span, span, glide });
// the camera goes slowly round a still Earth the whole video, the log scale too (the author, 2026-12-03: "slowly orbiting
// around so everything is moving … it helps see the 3D better"), timed so the orbit is 5.4 for the Amazon and the
// Sahara (24–34 s: the Amazon low on the left, the dust over the Atlantic in the middle, the Sahara on the right) and
// about 5.75–5.95 for the X-ray and gamma-ray sky (52–68 s: Vela, 3C 273 and 4C +21.35 in frame)
const SPIN = 0.0112;   // rad/s (take four: 0.0145 for take three; its lines came closer together)
const EARTH = { view: "inside", yaw: -2.5666, pitch: 0.835, orbit: 5.064, gmst: 0.035, ezoom: 0.75 };
// each new tuning glides slowly through the bands between, so the picture is seen changing (the author, 2026-12-03:
// "when you change the tune of your eyes, make it slower … now it's almost instantaneous"; was 1.2 s); the dial
// follows it in one move, pulling back only as far as the jump needs (src/narration.js, drawTuner)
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
  explorer: { ...EARTH, ...VISIBLE, ...OPEN_DIAL, show: 1, tz: 0, exposure: 0.9, rings: false, labels: {}, spin: SPIN },

  cues: [
    // ── what our eyes are tuned to: the dial shows the whole spectrum, then zooms in on what we see ──
    // (shown from the first frame: a fade-in cue before the first word, at 0.0, landed at 0 and left one frame of the chart)
    { at: "Color is just", explorer: { tz: 1, dur: 2.5 } },
    // ── wider: infrared to ultraviolet; the Amazon red low on the left, the Sahara's dust blue over the Atlantic ──
    { at: "We increase the rainbow", explorer: { ...WIDE, dur: TUNE } },
    { at: "clouds of dust", offset: -0.3, explorer: marks("dust") },   // only the dust named (the author, 2026-12-03)
    { at: "the Amazon rainforest", offset: -0.6, explorer: marksOff },
    { at: "the Amazon rainforest", offset: 0, explorer: marks("amazon") },
    // ── higher: X-rays and gamma rays; Earth dark but for the aurora ──
    { at: "If our eyes were", explorer: { ...HIGH, ezoom: 1.1, aurora: 1, dur: TUNE } },
    // the air glows in gamma rays, brightest at the edge (the author, 2026-12-04: "maybe we should make Earth glow in
    // gamma rays there"): cosmic rays hitting the top of the air; from orbit the brightest thing in the gamma-ray sky
    { at: "If our eyes were", explorer: { gammaE: 1, dur: TUNE } },
    { at: "If our eyes were", explorer: marksOff },
    { at: "you could see an", explorer: marks("aurora") },
    { at: "the rest of the universe", explorer: { ezoom: 2.5, dur: 5 } },   // (wide enough that 3C 273 and 4C +21.35 clear the dial: at 1.6 they sat under it, unlabelled)
    { at: "the rest of the universe", offset: 0.2, explorer: marksOff },
    { at: "In red we see", explorer: marks("velax1", "vela") },
    { at: "In green it's", explorer: marksOff },
    { at: "the blue dots", explorer: marks("c273", "c2135") },
    // ── lower: radio, then microwaves ──
    { at: "And now if you tune", explorer: { ...LOW, ezoom: 1.2, aurora: 0, gammaE: 0, dur: TUNE } },
    { at: "And now if you tune", explorer: marksOff },
    { at: "dry land", explorer: marks("land") },
    { at: "the sea works", explorer: marksOff },   // (take four names no water vapour: its mark left out)
    // (no second tuning: the afterglow is already in the picture, green; the camera pulls back to show the sky)
    { at: "the green you're seeing", explorer: { ezoom: 1.6, dur: 4 } },
    // into the galaxy's plane (pitch 0.01: the camera's direction in the disc, solved for the orbit at 1:40), so the flight
    // out runs along the disc (the author, 2026-12-03: "align the galactic disk so it passes through the camera")
    { at: "the green you're seeing", explorer: { pitch: 0.01, dur: 7 } },
    // ── the log scale, tilted (the author: "the tilted version, not the edge on, the face on"); only the Milky Way's disc
    // and the 1 ly, 1,000 ly, 1 million ly, 1 billion ly rings (the author, 2026-12-03) ──
    // The flight out through the layers (the author, 2026-12-04, from the zoom videos: "as it's passing through the local
    // stars, they are passing through the camera, and it creates this motion blur effect … as if you are going at light
    // speed"; then, on draft 8: "the camera is passing through the nearby stars. It's passing through the galaxy disk.
    // It's passing through the cosmic microwave background … I want to see all those layers … pass through us"). The
    // camera starts inside the Cloud (log scale from 3,000 km: Earth as big as in the sky view, the nearest light at
    // radius 0.52, the camera at 0.44) and pulls back steadily through the dust and the stars (0.52–0.6), the galaxy's
    // disc (0.6–0.71) and the afterglow's shell (1), each crossing a second or so, the points brighter and streaking
    // (shutter) as they pass the camera (nearB), the whole Cloud brighter while we're inside it (boost: spread over the
    // whole sky it was dim, then bright again as a small ball: "they get darker … then brighter again"), the shell
    // thickened while we cross it (shellJ: met close up, its even points made a lattice). The sky fades underneath
    // while the first layer covers it.
    { at: "So let's zoom out", offset: -0.8, explorer: { guides: 0, unit: LOG_UNIT, cloudA: 0, dot: 1.3, near: 0.06, nearB: 0.2, shellJ: 0.15, boost: 3.2, veil: 0, dur: 0.05 } },
    // (1.25 s: a cue with no offset starts a quarter second before its words, and the next glide, at offset 1, a second
    // after them; at 1 s the camera stood still in between, and the dots it was passing hung there as round blobs)
    // The sky's photo stays whole for a second and a half, until the dots are streaking all over it, then fades over
    // 2.3 s under them and is gone as the camera crosses the afterglow, before they thin out (the author, 2026-12-04, on
    // the first blurred clip: "I can still see the transition in the background … fade out the background when we have
    // like lots of dots passing over it and we slowly transition"; it faded from 0.4 s, under the first few). The
    // Cloud's own points come in slower too (1.4 s) and less enlarged (dot 1.3, near 0.06, nearB 0.2; they were 1.6,
    // 0.08, 0.3): their even lattice arriving over the photo was part of the change one could see, and the veil
    // carries the flight now.
    { at: "So let's zoom out", explorer: { view: "cloud", under: true, xdelay: 1.5, xfade: 2.3, radius: "log", bright: "lin", rings: "ly", lyNames: 0, ezoom: 1.85, ease: "in", dur: 1.25 } },
    { at: "So let's zoom out", explorer: { cloudA: 1, dur: 1.4 } },
    // the Cloud's own streaks short (0.1 s; they were 0.25): the render's motion blur draws the rest (the author: "you
    // don't actually need to make the streaks … when we record it with motion blur, then we'll see those streaks"), and
    // with the veil's many dots a quarter second smeared them into a haze
    { at: "So let's zoom out", explorer: { shutter: 0.1, dur: 0.6 } },
    // the veil in as the camera picks up speed: while it's still slow its dots would sit there as blobs
    { at: "So let's zoom out", explorer: { veil: 1, dur: 0.9 } },
    { at: "So let's zoom out", offset: 1, explorer: { ezoom: 2.7, ease: "linear", dur: 1.6 } },     // the dust, the stars, the disc
    { at: "So let's zoom out", offset: 2.6, explorer: { ezoom: 4, ease: "linear", dur: 1.2 } },     // the afterglow's shell (3.5–3.7)
    { at: "So let's zoom out", offset: 3.6, explorer: { nearB: 0, near: 0, shellJ: 0, dur: 1.5 } },
    // the Cloud kept bright until the whole ball is in view (about 6 s in): just past the shell we see only its far side
    // and the almond, spread over the screen, and it read as "darker and empty" (the author, 2026-12-04, on draft 9:
    // "it should be the opposite so we see the stuff pass by")
    { at: "So let's zoom out", offset: 4.6, explorer: { boost: 1, dur: 2 } },
    // Out of the green the camera keeps speeding up (0.24, 0.33, then 0.7 powers of e a second through the last of the
    // veil, to 1.7 at ezoom 6.2), and from there it is already slowing down into the whole ball, there 6.6 s in (the
    // author, 2026-12-04, on the second blurred clip: "we see the streaks then they're gone and then we zoom out. So
    // maybe accelerate the zoom out so that no long after the streak zoom ends we are already decelerating at the
    // furthest zoom out"; it was one glide 4 → 21 over 5.5 s, most of it after the streaks)
    { at: "So let's zoom out", offset: 3.8, explorer: { ezoom: 7, ease: "linear", dur: 0.8 } },
    { at: "So let's zoom out", offset: 4.6, explorer: { ezoom: 21, ease: "out", dur: 2 } },
    { at: "So let's zoom out", offset: 4.8, explorer: { shutter: 0, dot: 1, dur: 1.2 } },
    // the veil (the explorer's fake dots along the way out: red for the near stars, white for the disc, green for the
    // afterglow; the author, 2026-12-04) fading very slowly once the camera is through (from 4.4 s: the green runs to
    // 1.7, which the camera passes then)
    { at: "So let's zoom out", offset: 4.4, explorer: { veil: 0, ease: "out", dur: 5.5 } },
    // out past the afterglow's shell: tilt to the view the author likes, the rings in, the turn faster
    // (the author: "increase the rotation speed of the whole ball on the log scale, it's almost imperceptible")
    { at: "So let's zoom out", offset: 4, explorer: { pitch: 0.4, guides: 1, dur: 3 } },   // (3 s, was 4: the zoom out ends sooner)
    // (the ball turns about the galaxy's own axis, `spinA`, so the tilt stays; a faster camera orbit tumbled it edge-on):
    // up to 0.08 rad/s over 4 s, then steady to the end, about two-thirds of a turn
    { at: "So let's zoom out", offset: 3.5, explorer: { spinA: 0.16, ease: "in", dur: 4 } },
    { at: "So let's zoom out", offset: 7.5, explorer: { spinA: 0.16 + 0.08 * 64, ease: "linear", dur: 64 } },
    { at: "back to visible light", explorer: { ...WIDE, dur: TUNE - 1 } },   // (the dial zooms to fit: tfix 0 since HIGH)
    { at: "back to visible light", explorer: marksOff },
    { at: "And higher up still", explorer: { ...HIGH, dur: TUNE - 1 } },
    { at: "And higher up still", explorer: marksOff },
  ],
};

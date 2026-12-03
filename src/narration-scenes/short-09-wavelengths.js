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
const SPIN = 0.006;   // rad/s: the camera drifts round a still Earth, slowly enough to keep the Amazon and the Sahara in view
// orbit 5.4: the Amazon low on the left, the Sahara's plume over the Atlantic in the middle, the Sahara on the right
const EARTH = { view: "inside", yaw: -2.5666, pitch: 0.835, orbit: 5.4, gmst: 0.035, ezoom: 0.75 };
const LOG_UNIT = Math.log10(1000 / 9.4607e12);   // the Cloud's log radius, from 1,000 km

export default {
  title: "Wavelengths",
  blurb: "Is the blue I see the blue you see? Earth and the sky with eyes tuned to infrared, X-rays and radio, and how far each kind of light has come.",
  start: lineView(-5, 15, false, 0.47),
  credits: 3,
  backing: "Relaxing Piano Music",
  // the spectrum as a radio dial up the left edge, each colour's slice named beside it (the author, 2026-12-02, 12-03)
  tuner: "named",
  explorer: { ...EARTH, ...VISIBLE, exposure: 0.9, rings: false, labels: {}, spin: SPIN },

  cues: [
    // ── what our eyes are tuned to ──
    { at: "Every kid", offset: -0.6, explorer: { show: true, fade: 0.8 } },
    // ── wider: infrared to ultraviolet; the Amazon red low on the left, the Sahara's dust blue over the Atlantic ──
    { at: "Imagine we could extend", explorer: { ...WIDE, dur: 3 } },
    // ── higher: X-rays and gamma rays; Earth dark but for the aurora ──
    { at: "If we turn our eyes", explorer: { ...HIGH, ezoom: 1.1, aurora: 1, dur: 3 } },
    { at: "But the sky lights up", explorer: { ezoom: 1.6, dur: 5 } },
    // ── lower: radio, then microwaves ──
    { at: "If we now tune down", explorer: { ...RADIO, ezoom: 1.2, aurora: 0, dur: 3 } },
    { at: "A little higher to microwaves", explorer: { ...MICRO, dur: 3 } },
    { at: "behind all the dust", explorer: { ezoom: 2.6, dur: 6 } },
    // ── the log scale, tilted (the author: "the tilted version, not the edge on, the face on"), one move out ──
    { at: "So let's place them", explorer: { view: "cloud", xfade: 3, radius: "log", unit: LOG_UNIT, bright: "lin", line: 0.35, rings: "ly", pitch: 0.4, dur: 3 } },
    { at: "On this scale", explorer: { ezoom: 8.8, dur: 8.5 } },
    // zoomed all the way out: only the Milky Way and the 1 ly, 1,000 ly, 1 million ly, 1 billion ly rings keep their names
    { at: "In microwaves, the red", explorer: { lyNames: 0, line: 1, dur: 2 } },
    { at: "In the light we can see", explorer: { ...WIDE, dur: 2.5 } },
    { at: "And high up", explorer: { ...HIGH, dur: 2.5 } },
  ],
};

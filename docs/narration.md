# Narrated tour: player, scene script and video render

The app can play a recorded narration and drive itself to it: camera moves,
highlighted objects and lines, unit rulers, karaoke captions, and the opening
cross-fade from the classic Lineweaver–Patel figure to the map.

| Piece | File |
|---|---|
| Player / engine | `src/narration.js` (loaded only with `?narrate=`) |
| What happens when | `src/narration-scenes/<scene>.js` (a take picks one with `"scene"` in its words.json; default `tour`) |
| A recording ("take") | `public/narration/<take>/audio.m4a` + `words.json` |
| New take from an audio file | `scripts/narration-take.py` |
| Video render (1080×1920 MP4) | `scripts/narration-render.mjs` |

**Audio and video files are not in git** (`.gitignore`): recordings get
re-recorded and renders get regenerated. Only `words.json` (the word timings)
is committed per take. To play a take, put its `audio.m4a` back in
`public/narration/<take>/`, or regenerate both files with `narration-take.py`.

**Where the recordings live:** the raw recordings and final renders are kept
in the author's iCloud, not in git. Each editing session gets the recording by
direct upload into the chat, then `narration-take.py` (or the EDL tools in
`video/<take>/tools/`) rebuilds `audio.m4a` and `words.json` from it. The
committed `words.json` and EDLs are enough to recreate any cut once the same
source recording is uploaded again.
The exceptions are the shorts' audio and mix, so the player and the preview
work from a clean checkout.

## Watch it live

```bash
npm run dev
open "http://localhost:5173/?narrate=short-01-hook"
```

Tap or press Space to play and pause. Drag the scrubber (just above the bottom edge, clear of the phone's home-bar swipe) to seek, or use ←/→ for ±5 s.
On a desktop it runs in the 9:16 phone stage. Add `&stage=landscape` for 16:9
or `&stage=none` for the plain window, and `&captions=0` to drop the captions.

**Autoplay** (on by default, remembered per browser): a take starts on load if
the browser allows it (otherwise it waits for a tap), and at the end it counts
down 5 s and starts the next short **in place**, on the same audio element, so
phones keep playing without another tap. The "Autoplay on/off" chip on the
pause screen switches it; `&autoplay=0` starts with it off.

**Speed**: from video 7 (2026-10-27) on, takes are **not** sped up: they play as recorded (the author no
longer wants it). Before that, the shorts' audio was sped up with the pitch kept, to **1.2×** for the 2026-10-07 recordings and **1.1×** from the 2026-10-19 ones (`--tempo 1.1`)
(`scripts/narration-tempo.py`, with ffmpeg's atempo: rubberband made the voice sound like a phone or a tin can; it also scales the word timings and writes
`"tempo": 1.2` into words.json), so renders come out at 1.2× too. The pause
screen's 1× to 1.5× (`[` and `]` on a keyboard, `&speed=` in the URL) count
from the pace it was spoken at: 1.2× plays the file as-is and is the default,
and 1× slows it back to natural speed. A choice is remembered per browser and
carries over to the next short.

## End credits

Every video ends on a credits card for 3 seconds after the last
word (scene `credits: <seconds>`; 0 for none): design and narration, the
Lineweaver–Patel paper, the music (the take's backing track) and
triangleofeverything.com. The AI-use note goes in the published description
instead (`video/DESCRIPTION.md`). The text is `creditsHTML` in `src/narration.js`.
The mix (`narration-sound.mjs`) is that much longer, with the music carrying on
under the card and fading out by the end, and it writes `"credits"` into
words.json so the renderer includes them.

## Sound design

Keep it light: most of a short is the plain voice. Three kinds of moments,
each a phrase-anchored cue in the scene's `sound` list (fields under
[Scene fields](#scene-fields)):
- **Voice effects** (in the code, but none in use for now: on the voice they
  read as a recording glitch), for a few highlighted phrases: `echo`, `hall`, `radio`,
  `wide`, `liquid`, `deep`.
- **Small sound effects** when the narration names something you could hear:
  `bubble`, `glug`, `wind`, `hiss`, `drops` (condensation), `ignite`, `boom`,
  `drop`, `static`.
- **Music, rarely**, only under an emotional passage, made of quiet rhythms:
  `pulse` (a soft beat and plucked notes) or `heartbeat` (a lub-dub that
  quickens). It steps back 4 dB while the voice talks, and `stop: "cut"` ends
  it dead (the heartbeat stops on the supernova's "boom").

- **A music bed** (off by default for now; `bed: true` in a scene turns it
  on) under the whole take, quiet and rhythmic (soft plucked
  arpeggios at 92 BPM on a D – Bm – G – A loop), to fill the gaps between
  phrases. It follows the camera: the scale at the screen centre sets its
  character (atoms: quick 16ths, high and glassy, with faint ticks; human
  scale: warm 8ths; stars: slower, rounder notes; galaxies: sparse, low and long, with a pad
  and more reverb), a wide overview of the chart counts as spacious, and
  density sets the mood (left of the water line, dense: the minor loop; airy:
  major), switching only on a chord change. The tempo never changes, so it
  stays one piece. It sits about 19 dB under the voice, drops 8 dB while the
  voice talks, and steps aside for cue music (and stays out a few seconds
  after a `stop: "cut"`). - **A backing track**: `backing: "Dreamer"` (or `{ track, offset, gain }`) puts
  one of Kevin MacLeod's pieces under the whole take (incompetech.com, CC BY 4.0:
  credit it in the video's description; `video/music/CREDITS.md` has the text,
  and `video/music/fetch.sh` downloads the mp3s, which aren't in git). It's
  normalised to sit about 19 dB under the voice while it talks (ducked 8 dB),
  fades in and out, and steps aside for cue music.
- **Drama**: `{ at: "phrase", intensity: 2 }` cues set the bed's energy from
  that phrase on, until the next one: 0 silent, 0.5 hushed, 1 normal, 2 a
  build (twice the notes, a bass pulse on every beat), 3 the peak (a soft kick
  and a sustained pad, about 6 dB fuller than normal). It ramps over `ramp`
  seconds (default 2). No intensity cues are set yet, and they only act when the bed is on.

```bash
npm run dev    # keep running
node scripts/narration-sound.mjs short-01-hook short-02-density …
```

The player resolves the cues to times (`window.__narr.timeline()`), and
`scripts/narration-sound.py` synthesizes every sound in numpy (no samples, so
nothing needs a licence), mixes it with the voice at the voice's loudness
(−16 LUFS) under a −1 dBFS ceiling, and writes `mix.m4a` next to `audio.m4a`
(the voice file stays as it is) and `"mix"` in words.json. The player plays the
mix, and a "Sound design on/off" chip on the pause screen switches to the bare
voice in place. The renderer muxes the mix too (`--voice-only` for the bare
voice). Run it again after changing a take's audio or its scene.

Where it's used now:

| Short | Sound effects | Music |
|---|---|---|
| hook | – | pulse from "and then you realize" to the end |
| density | bubble on "float", glug on "sink" and the hippo's "sinks" | – |
| planets | wind on "atmosphere", hiss on "hydrogen just cannot escape" | – |
| stars | ignite on fusion, boom on the supernova, a sub drop on "black hole" | heartbeat through the life cycle, cut at "boom" |
| black holes | a sub drop on "collapse into a black hole", bubble on "float on a pool" | – |

**Moving dots.** The connection paths' dots (a star's life, what things are
made of, the spectrum) are drawn at 2.4× size and 1.7× opacity while narrating
(`app.setDots`; a scene can set `dots: { size, opacity }`): at the app's own 1.6 px
they vanish in a phone video.

## A new recording

**Fact-check it.** Every new recording gets a fact-check against the chart and
the physics before it ships: what's right, what's wrong (with a suggested
re-wording to record), and what's only imprecise, written in that recording's
`video/sources/<date>/NOTES.md` under "Fact check".

```bash
pip install faster-whisper
python3 scripts/narration-take.py ~/Desktop/recording.m4a short-05-example
open "http://localhost:5173/?narrate=short-05-example"
```

The scene script doesn't change. Each cue fires when its **phrase is spoken**,
so the same script fits any recording that says roughly the same things. Phrases
that the new take doesn't contain are skipped and listed in the console
(`window.__narrMissing`). Edit those cues, or give them alternatives
(`at: ["first wording", "second wording"]`).

## The scene script

```js
{ at: "reach pluto", cam: { obj: "Pluto", span: 4 }, hl: [{ obj: "Pluto", label: "Pluto · round" }] },
{ at: "this line right here", cam: { r: 5, m: 33, span: 16 }, hl: [{ line: "schwarzschild", label: "schwarzschild radius" }] },
```

- `cam`: where to fly. `r` and `m` are log radius [cm] and log mass [g] at the screen centre, and `span` is decades across the screen width; or use `{ obj: "Name", span }`. Flights take a duration based on distance, then the camera drifts slowly inward while it holds.
- `hl`: what to highlight until the next cue that has `hl` or `clear`. That can be objects, the lines (`schwarzschild`, `compton`, `hubble`, `water`, `darkmatter`, `luminous` (the galaxies' line without dark matter), `mainsequence`, `chandrasekhar`, `tov`, `triangle`), one side of the water line, or arrows between objects or points.
- The unit rulers fade in for every camera move and out once it settles. Add `units: true` to pin them. Mass is on the right, as in the map; the left side is kept for energy and temperature.
- `classic: "out"` cross-fades from the classic figure to the map. The narration starts on the classic figure.

The full field list is under [Scene fields](#scene-fields) below.

## Check a take

```bash
node scripts/narration-frames.mjs short-02-density 4 30 61.5 --out /tmp/frames
```

This lists any cue whose phrase isn't in the take, and saves a 9:16 still at
each time given.

## Preview without rendering

Rendering takes about an hour, so to check an edit, watch the player live
instead. It plays the audio and runs every camera move, highlight and caption
in real time. To watch it away from a dev server (for example on a phone,
through a private claude.ai page), build the trimmed preview:

```bash
node scripts/narration-preview.mjs short-01-hook short-03-stars   # takes with audio; default: the shorts
```

`dist-preview/` is the app with relative paths, so it runs from any folder. It
holds only what the player needs: map tiles to zoom level 4, woff2 fonts only,
no object pages. `index.html` is the normal page, and `page.html` is the same
page without `<html>`/`<head>`/`<body>` for hosts that add their own. It opens on a
grid of the takes: each card shows a still, the length, and the `title` and
`blurb` from the take's scene. `#<take>` plays one, with an "All videos"
button back to the grid; "Play all" starts the first and autoplays through the
rest. A card opens its take without a reload, so the tap that chose it also
starts the sound. The stills come from a running dev server, so keep
`npm run dev` up while building. In this build mode (`--mode narration-preview`), the app leaves
the address bar alone and skips the service worker.

## Render the video

```bash
npm run dev    # keep running
node scripts/narration-render.mjs short-01-hook --workers 3 --out short-01-hook.mp4
# a slice for checking: --from 100 --to 120 --workers 1
```

The page runs on a virtual clock that the script steps one frame at a time, so
every frame is exact no matter how slow the machine is. That's about 10 frames
per second per worker on a 4-core box, so a 13-minute take needs roughly an hour
(without motion blur; with it, see below).

The fractal background (`src/bg-noise.js`, the WebGL layer that takes over from the
painting when you zoom past its pixels) needs WebGL2 in the render's Chrome. Until
2026-10-28 a Chrome without it rendered the plain painting with no warning: every
rendered video so far lacked the fractal (blocky painting at the deepest zooms). The
renderer now launches Chrome with `--ignore-gpu-blocklist --enable-unsafe-swiftshader`
(software GL when there's no GPU to use; recent Chromes no longer fall back to it by
themselves), logs the GL it got (`[w0] WebGL2: …`), and stops if there's none
(`--no-fractal` renders anyway). The layer's clouds evolve by the narration's t, not by
real frames, so the live player and every worker draw the same picture for the same t,
and `window.__narr.pending()` counts the layer until it has drawn.

The stars are drawn live in the videos (2026-10-31), as Laniakea and the Hopf particles are:
`src/star-icons.js` hides each catalogued star's picture while a take plays (and catalogue dots shown
as a star's picture, and a scene's `pic` of one) and draws the Star Forge star (`src/star-forge.js`) on
a transparent canvas over it, its disc on the old picture's disc, turning, evolving and flaring by the
take's t, with a little parallax as it crosses the frame. The site's chart keeps the pictures, and the
brown dwarfs keep theirs in the videos too. The stars are tuned in `tools/star-forge.html` (the engine
is shared, so what's tuned there is what the videos show); `?stars=0` turns the live stars off.

### Batches and publishing

- `scripts/narration-render-stale.sh [take …]` renders each take whose full render
  (`output/videos/<take>.mp4`, never in git) is older than the last commit touching its
  audio, captions or scene, or the code and pictures every short draws with. Then it makes
  the web copy (`video/web/<take>.mp4`, ~19.5 MB) and a dated copy in iCloud
  `output videos/`. The old render stays until the new one finishes.
- `scripts/narration-overnight.sh [take …]` does that take by take and publishes each one as it
  finishes: merges main, renders, commits the web copy, runs the site build and pushes to main
  (the videos page's "Rendered video" switch picks it up on deploy). A merge that conflicts is
  undone, not forced. Run it as `caffeinate -i nice -n 10 scripts/narration-overnight.sh`, from a
  session that stays open, with the "shorts" dev server (:5184) up.
- **Every night at 23:50** (`scripts/narration-nightly.sh`, a launchd agent installed with
  `scripts/launchd/install.sh`): it merges main, renders every take listed in
  `video/render-queue.txt` or out of date, publishes them, and clears the queue. Sessions add a
  take to the queue whenever they change it (CLAUDE.md). A note `# <take> changed: 1:20-1:45, …` re-renders
  only those stretches and splices them into the last render, when the audio hasn't changed
  (`scripts/narration-render-partial.py`); otherwise the whole take renders. With nothing to render for 14 days it
  uninstalls itself; `scripts/launchd/install.sh` puts it back. It renders the most changed first (a whole take by its length, a
  partial one by its noted seconds). Before rendering, `scripts/narration-render-diff.mjs` diffs the take against the commit
  of its last render (`output/videos/<take>.commit`): nothing shown changed keeps the render; only
  the sound swaps the audio track (seconds, no frames); changed cues or captions re-render from
  each changed cue to the end of the one after it, spliced in; a changed timing, a scene-wide
  field or more than 70% changed renders it whole. A take is out of date when a commit since its render's
  commit touched its own audio, captions or scene, or the code and pictures every short draws with
  (`src/` outside the scenes, `content/`, the photos, `public/hopf`, `public/spectrum`); a shared change
  renders it whole unless a queue note pins it to stretches (the author, 2026-10-30). Log: `output/videos/nightly.log`.
  It waits for an open render job (`narration-overnight.sh.*`) only while that job is really rendering: one that has
  only slept for 15 minutes is passed by, and the log says so. After each take the Hexagon session has 5 minutes to
  take its turn, none after the last one (the author, 2026-12-29: "it's a waste to do nothing when there's a queue").
- Pace (2026-10-27, M1 Max): about one 5-minute video per hour or two with motion blur. The
  author releases about one video a week, so one or two renders a night is plenty; render in
  number order.

### The YouTube upload file: the sound encoded once

The committed sound is AAC three times over before YouTube encodes it again: `audio.m4a`, then
`mix.m4a` (decoded and mixed), then the render's track (decoded and muxed). Early YouTube
processing of video 1 (2026-10-30) sounded metallic, so uploads get their sound rebuilt from
the original recordings and encoded once, at YouTube's recommended AAC-LC 384 kbps, 48 kHz
stereo. On the Mac, from the shorts checkout, after the render:

```bash
python3 scripts/narration-master.py short-02-up-the-line   # a Python with numpy; the "shorts" dev server up
#   BASE=http://localhost:5184 CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

1. **voice**: rebuilds the cut from the raw recordings (Google Drive "Recordings", iCloud
   `Projects/triangle/recordings`; `NARRATION_RECORDINGS=dir:dir…` for others) through the
   take's EDL and `video/tools/build.py`, its treatment, `POST_CUTS` and tempo (1.1× for the
   older takes, as `narration-tempo.py` did it, 1.0× from video 7), into
   `output/narration/<take>/voice.wav`. The EDL names the raw files and the treatment:
   `SOURCES = {"rec33": "Video 2 new take (1).m4a", …}`, `TREATMENT = "plain"` (`enhance.py
   --plain`) or `"peak"` (the 2026-10-26 test: 80 Hz high-pass, one gain to a −1 dBFS peak).
2. **mix**: the sound design on that voice (`narration-sound.mjs --wav`, the same cues, effects
   and music), into `output/narration/<take>/mix.wav`. `mix.m4a` and words.json stay as they are.
3. **mux**: the render's picture, copied, with `mix.wav` encoded once and padded with silence to
   the render's exact length, into `output/videos/<take>.youtube.mp4`.
   `scripts/youtube-publish.py` uploads that file (`--render-audio` falls back to the render).

Each step is checked against the committed file it replaces and stops if they differ: no
shift, the same level (±0.3 dB), the same length, and the difference at least 30 dB under the
sound (only the codec's noise). So a rebuild that isn't the approved cut, or a render older than
the take's sound, never reaches the upload. Video 2 (2026-10-30): the voice matched `audio.m4a`
to −45 dB and the mix matched `mix.m4a` to −37 dB, both −24.80 LUFS and the same length to the
sample. The upload's sound is −44.5 dB from the lossless mix, against −33.9 dB for the render's.
A take without `SOURCES`/`TREATMENT` in its EDL can't be rebuilt yet: add them (and check the
step passes) before its upload. Takes with steps outside the EDL can't either until the EDL
records them (`short-03-stars` has one second of silence added after its tempo).

### Rendering faster: what we measured (2026-10-27, M1 Max, 1080×1920, 12 sub-frames)

- **The capture is the cost, not the drawing.** Per sub-frame: `renderAt` 16 ms; a PNG capture
  (`Page.captureScreenshot`) 295 ms; JPEG at q95 106 ms; WebP 169 ms. With 12 PNG sub-frames
  a frame took ~3.6 s, 95% of it encoding and decoding pictures.
- **Blur only what moves** (`--adaptive`, on by default): two tiny captures (1/8 size) at the
  shutter's ends; if under 0.1% of pixels differ by more than 12 levels, the frame gets one
  capture instead of 12. 40–70% of a video's frames are still. Everything that moves (whips,
  dives, the explorer turning, karaoke words changing) still gets full blur.
- **JPEG q95 captures** (`--capture jpeg`, the default): ~3× faster than PNG, and averaging the
  sub-frames hides the JPEG grain. Together: ~4× faster per worker on a stretch with a dive
  (10 s of video in 229 s with 2 workers).
- **More workers stop helping early.** Each worker is a whole Chrome drawing WebGL and
  compositing a 1080×1920 page; they share one GPU. 2 workers made ~1.3 frames/s in all,
  8 workers ~1.6. More than 3–4 mostly adds contention (load average in the 20s–40s).
- **Start workers apart.** Eight Chromes loading the dev server's unbundled modules at once
  all timed out (120 s). They now start 6 s apart and get 10 minutes to load.
- **Stopping a render must close its Chromes.** Killing the node process left its puppeteer
  Chromes running, orphaned, still drawing: the next run crawled (load average ~300) until
  they were killed. The renderer now closes its browsers on SIGINT/SIGTERM; after a crash,
  look for `puppeteer_dev_chrome_profile` processes whose parent is 1 and kill them.
- **Render overnight, with the Mac idle.** The night of 2026-10-27 (adaptive blur, JPEG, 4 workers):
  12–19 s of rendering per second of video with nobody at the Mac (video 3, 2:16, in 30 min;
  video 5, 6:15, in 78 min); about 24 s/s that evening while the author was using it. Whatever
  is on screen shares the same GPU.
- **Run one heavy job at a time.** Whisper transcriptions, other sessions' renders and sound
  mixes all slow a render a lot; the first hook render of the day took 67 minutes for 113 s
  under that load.
- Ideas not tried yet: fewer sub-frames for slow motion (6 is likely enough for glides; 12 for
  whips), a static production build served instead of the dev server (faster page loads), and
  capturing at a lower JPEG quality for the sub-frames only.

## Thumbnails

Each short's YouTube thumbnail is a shot of the live chart, written in its scene as `poster`
(see [Scene fields](#scene-fields)): a camera, highlights and labels, as cues, with no captions or
narration. To change one, edit the scene's `poster` and run

```
node scripts/narration-poster.mjs short-01-hook [short-02-up-the-line …]
```

with the dev server up (`BASE`, default `http://localhost:5184`, the "shorts" preview; Chrome
from `CHROME`). It stills each shot at 1080×1920 into `video/thumbnails/<take>.jpg`, which
`scripts/youtube-publish.py` uploads, and sends again for videos already up with `--update --only <take>`. A video over 3:00 isn't a Short on YouTube: it shows as a regular video, with a 16:9 thumbnail.
For those, `posterWide` (same fields) is the 16:9 shot, and `npm run thumbnails -- --wide <take>`
stills it at 1920×1080 into `video/thumbnails/<take>-wide.jpg` (through a 720×405 window, so the map
keeps its phone look: no axis frames or hints); the upload picks it by the video's length.
To look at a shot live, open
`/?narrate=<take>&poster=1&captions=0&autoplay=0` and pause at the poster's `at`.
Editing a scene hot-reloads every page of that dev server, a render's too: while a render runs,
work on thumbnails in a second checkout with its own dev server (`git worktree add`, a
`node_modules` symlink, `npx vite <dir> --port 5190`, `BASE=http://localhost:5190`).

What the shots use, besides the usual highlights (the author's thumbnails, 2026-10-30):
- `{ text: "Where do\nthese meet?", at: [r, m], size, instant: true }`: a free label, "\n" stacks it;
- `{ line, label, size, labelAt: [r, m], labelOffset }`: a line's label, along it, at that point
  (any point: off the line it's still turned to the line's angle), `labelOffset` px further off it;
- `{ side, of, label, labelX, labelY, labelSize, color }`: one side of the water (or `of: "air"`)
  line shaded, its label at those shares of the screen;
- `{ obj, label, place, labelSize }`: an object's tag, bigger;
- `{ arrow: true, from, to, via: [[r, m] | { obj, dr, dm }, …], width, color }`: a curved arrow
  through the `via` points;
- `set: { iconDensity, forceIcons, hideLabels, … }` in `poster`: scene fields for the shot alone.

## Notes for the next take (from the take 2 review)

What worked: the condensed caption style, the new mic, and the bottom-edge ruler.
Keep those.

**Recording**
- Keep the intro on the classic figure shorter, so we reach our own chart sooner.

**Classic figure facts** (the hook scene must match these)
- The top axis is log radius too (Mpc), and the bottom is log radius (cm).
  Time is *not* on an axis: it's written on the diagonal lines (the ones
  labelled "now" or ending in "s"). So on "time…", highlight those diagonal
  labels instead of the top axis.
- The app draws the classic figure's vertical axes **differently from the
  paper**, so it reads like the map: the left axis is mass in GeV (the energy
  side), and the right axis is mass in g. The paper's second mass axis, in
  M☉, is left out.

**Axis highlight** (`swellAxisNumbers` in `src/narration.js`): done. Over the
classic figure, `{ axis: side }` makes that axis's own tick numbers swell one
after another along it, then stay about 30% larger over blurred yellow disks.
There's no box. On the map, which has no tick numbers in the narration view,
a soft glow runs along that edge.

## Output plan: one long horizontal cut, many short vertical ones

The same recordings feed two kinds of video:

- **Long horizontal** (16:9, `&stage=landscape`): one or two long videos
  covering the whole tour.
- **Short vertical** (9:16, the default stage): many 2–6 minute videos, one
  topic each. **These are the current focus.**

They share material but are edited separately, because some things suit one
format and not the other:
- Vertical shorts each need their own small introduction and ending, which the
  long video doesn't.
- The long video has connecting parts that aren't worth a short of their own.

**How to save edits.** Keep one recording, but give it **several scripts**.
Each video gets its own cut list (an EDL like `video/<cut>/edl.py`) and its own take folder under `public/narration/`, with that cut's
`words.json` and `"scene"`. For example:
- `short-01-hook`, `short-02-density`, `short-03-black-holes`… (vertical)
- `long-01` (horizontal)

A clip can appear in several cuts. When you transcribe a new recording, note
which lines are short-only (intros, endings), which are long-only, and which
are shared, and keep the scene scripts per cut. They usually share their cues,
so a short's scene can import the matching section from another scene.

### Cuts: shorts split from a take, long videos joined from several

A cut with `"insertInto": "<take>"` is that take with a passage added: its first render is only the new stretch, spliced
into that take's render (`scripts/narration-render-insert.py`).

`video/cuts/<take>.json` lists pieces of existing takes by phrase (see `scripts/narration-cut.py`);
`python3 scripts/narration-cut.py <take>` joins their voice and mix into
`public/narration/<take>/` with a `words.json` that records each piece's source (`segments`). The
player plays each piece with its own scene's cues, resolved on its own take's words and moved into
place, and opens each piece on the camera and highlights its source had there. A long cut asks for
`"stage": "landscape"`: 16:9, edge to edge, laid out at 960×540 (the app's `video` stage), the
labels twice the size and the pictures at 70%. A piece can have its own `gap` before it and a `say` line: words shown
in the captions over that gap with no voice (a suggested line; words.json lists them in `said`). With `voice` (a recorded clip's path in the repo) the line is spoken: the clip plays 0.7 s into the gap, the gap grows to hold it, and it is not listed in `said`. A piece with a `voice` gets its gap after a piece of the same take too (a line said in the middle of a chapter), and `<clip>.words.json` beside the clip ([word, start, end], as many words as the line) gives the captions and the cues the clip's real word times. The picture over such lines is the cut's own scene (`src/narration-scenes/<cut>.js`, cues on the cut's words); its `keepExplorer: true` leaves the spectrum explorer up past its piece's end, for the scene to fade out itself. On the horizontal frame: a text mark's `atWide` is its place there, a camera cue's `wideZoom` (under 1) a closer shot, the elements' circles are half the size and the fire is the vertical frame's picture in the middle. The explorer's `split7` (0-1) draws the seven colours apart in a row and `split7to` (0-1) moves each onto the chart's own picture of that kind of light (Gamma Ray … FM Radio), at that picture's size as drawn (`split7ball`: the whole ball's width as a share of the frame's height). A highlight's `wide: { … }` holds fields for the horizontal frame only (`wide: { grow: 3 }`: the named kind of light's picture grown on the thermometer); the explorer's `wideBall` (0.4) makes the Cloud's ball that much bigger there. A long cut plays one track under the whole video (the cut's `music`), mixed whole by `narration-sound.mjs`: joined from the pieces' own mixes, the music stopped at every recorded join (the author, 2026-12-18). A piece whose
scene opens on the explorer (`explorer.show`) brings it in only for its own stretch. Each shot is fitted to a rectangle: the vertical
video's whole frame (its framing was tuned by hand), grown to take in any named object, arrow end,
mark or cross outside it, so 16:9 shows the short's shot wider sideways; a cue's
`frame: [r0, m0, r1, m1]` (log cm, log g) gives a rectangle known to hold what matters, fitted
tighter to the frame's clear area (clear of the captions and the mass ruler); `camWide` overrides
both. The classic figure's shots keep spans × (16/9)². The videos page lists long cuts in their own
16:9 row. A cut's own scene (`src/narration-scenes/<cut>.js`) adds cues on the cut's words and can
set `cover` (fields over the first piece's cover; at 16:9 `from` is a share of the frame's height)
and `classicWide: [from, to]` (seconds: the classic figure's frame opens out to the full 16:9
width, keeping its scale). The nightly render skips the whole takes `video/render-skip.txt` lists
(those replaced by their cuts). The first cuts (2026-10-30): `short-02a-things` and
`short-02b-planets` (video 2 split where it turns to planets) and `long-01-intro` (the hook to
"…this series of videos", a 2 s pause while the camera moves on to Eois stantonae, then video 2
whole). Recording nothing again; re-run the tool when a source take changes.

**False starts and restarts.** Whisper writes what the speaker meant: a line said twice comes out once, the dropped
try glued into one long word, so a cut by phrase can't find it. `scripts/narration-verbatim.py <take>` runs a CTC
model with no language model (wav2vec2, `uv run --with torch --with transformers --with soundfile --with numpy`,
about a minute for ten minutes of voice) that writes every try, lines it up against Whisper's words and lists each
run Whisper left out, with its time in the take (numbers spelt out and names misheard show up too: read the list).
With `--write` it moves Whisper's words onto the try the speaker finished, so the words of the line that stays
survive the cut. A piece's `"drop": [[t0, t1], …]` (take seconds) then cuts each false start out, from its first
word to just before the clean try: the piece plays on in sub-pieces with no gap, and the player brings any cue
inside a dropped stretch to the next sub-piece. A sim or a zoom keyed on seconds after its cue loses those seconds:
check its timing (long video 2's weak force, 2026-11-22). Run the script on the cut afterwards: a run left over is
a restart still in.
It's a standing step now (the author, 2026-11-23, after long video 2's draft: it caught all but one false start): `narration-cut.py` warns for every take in a cut that hasn't had `--write` run
on it, and the check on the finished cut is read in full before the draft goes out.

## Reference figures

- **What has been ruled out as dark matter**: [`img/dark-matter-constraints.png`](img/dark-matter-constraints.png)
  (SVG alongside) marks every primordial-black-hole limit (by mass, along the
  Schwarzschild line) and every macro dark-matter limit (mica, human injuries, white
  dwarfs, CMB) on the chart's axes; [`dark-matter-constraints.md`](dark-matter-constraints.md)
  explains each with sources. Use it to check narration about dark matter and
  primordial black holes (video 4 and after).

## Scene fields

Scene-level: `pbhWindow: false` hides the map's own primordial black hole window
(and its "ruled out by" labels) for a scene that draws the window itself.
`cover: { src, size: [w, h], frame: [x0, y0, x1, y1], r: [r0, r1], m: [m0, m1], hole: [x0, y0, x1, y1], from, dur, fade, bg, surround }`
opens a take over the classic figure on a picture of the page it comes from (`src` in
`public/narration/photos/`, `size` its pixels) with the figure's box (`hole`) cut out,
so the live figure shows through it, whole and as laid out. Both start at `from` of
the stage's width (default 1), centred on `surround` (the stage's dark), and zoom in together for `dur` s until the picture's plot
(`frame`, spanning log radius `r` and log mass `m`) fills the screen; then the picture
fades over `fade` s and the figure's camera eases into the scene's (the hook's AJP cover).

`posterWide` (same fields) is the 16:9 one, `&poster=wide`, for a video over 3:00.
`poster: { at, set?, cues }` is the take's YouTube thumbnail (see [Thumbnails](#thumbnails)):
`&poster=1` plays those cues in place of the scene's (no cover), with `set` merged into the scene,
and `scripts/narration-poster.mjs` stills it at `at` seconds.

A scene is `src/narration-scenes/<take>.js`; a take picks it with `"scene"` in its
words.json (default: the take's own name).

```
Cue fields
  at       phrase (or [alternatives]) that triggers the cue
  offset   seconds relative to the phrase's first word (default -0.25)
  atEnd    anchor to the phrase's last word instead
  cam      { r, m, span } — log radius [cm], log mass [g], decades across
           the screen width — or { obj: "Name", span, dr, dm }
           cam.whip: a fast straight move at close zoom (no zoom out on the way),
           with a small elastic overshoot (default dur 0.6 s; the render's
           sub-frames blur it;
           cam.overshoot sets the bump, default 0.7, about 1.5 % of the move)
  dur      flight seconds (default: from the distance travelled)
           "end": fly until the end card covers the picture (the last word, + 0.65 s)
  ease     "gentle": sine easing, a near-even pace for long moves (default cubic in-out)
  swap     { "Name": "icon-file" }: from this cue on, the object is drawn with that
           picture from content/icons/ instead of its own (video 6's spherical cow);
           false puts the objects' own pictures back
  pop      true, with swap: the picture pops into the new one (shrinks, swaps at its
           smallest 0.14 s after the cue, springs back past its size and settles in
           ~1.2 s) with a white ring and rays bursting out of it (video 6's cow)
  periodic true: the map's periodic table (rows, columns, type rings, family
           names) fades in once the cue's camera arrives; false fades it out
  spectrum true: the spectrum's sine wave, likewise (it isn't redrawn while the
           camera moves, so end it with a cue before the next flight)
  explorer the spectrum explorer (public/spectrum/, ?video=1) over the chart, set
           as a pure function of t (the scene's `explorer` is its state at t = 0):
             show: true|false (fade s, default 1.2); view "inside"|"cloud",
             radius "custom"|"log"|"linear", bright "lin"|"log", rings (or
             "labelled": only the rings and discs named in labels), labels
             ({ "ring or marker name": "shown as" }: only those labels, renamed;
             "edge": a ring at the observable universe's edge, "Earth": one on
             Earth's surface): switch at the
             cue, and xfade: s with a view switch cross-fades from the old view;
             c, s (RGB selector, in bands of the sky's bar: natural colour c 22,
             s 1), yaw, pitch, orbit, ezoom (one camera for Inside and the Cloud:
             ezoom is Earth's size as Inside's field of view, orbit turns the
             camera about Earth's axis, so Earth stays put across a switch),
             gmst, unit, lz, exposure, contrast, lift, aurora (0–1: Earth's
             auroral X-ray ovals, a model), guides (0–1: the rings,
             discs and names faded so the dots show), names (0–1: the names alone,
             once set in place of guides), dot (the dots' size ×, each as bright):
             glide over dur s (default 2.5; ease "in"|"out"|"linear" chains glides
             into one move, default cubic in-out); spin: rad/s, added to the orbit with ezoom (the camera going
             round a still Earth); without, turns Earth (Inside) or the Cloud
           (short-07-wavelengths is the worked example; in the explorer page,
           spectrumVideo.mix() lists the bands under each channel, to check the
           words against the picture)
  zoom     the powers-of-ten zoom (tools/powers-of-ten.html, in the zoom's own checkout:
           not on main) full-frame under the captions; render only. The scene's
           `zoom: { timeline }` picks the zoom's script for the take (?timeline=,
           e.g. "05c": tools/powers-of-ten/timeline-05c.js), and the take is listed
           in video/zoom-takes.json with the checkout it renders from
           (scripts/render-zoom-queued.mjs freezes and serves it; the renderer
           draws its frame at each t). A cue's zoom: { mark: "name" } hands the
           phrase's time to the zoom's script (use offset: 0), so a new take
           re-keys it; zoom: { show: true|false, fade } fades it in or out
           (default 1.2 s). The chart's rulers hide while it shows. Previews:
           ?zoom=<origin of a server on the zoom's checkout>&render=1
           (short-05c-observable-universe is the worked example)
  header   false: the classic figure's title block fades out from the cue; true
           fades it in (hidden from the start if the first header cue is true)
  drift    slow zoom-in while holding, as a fraction (default 0.05)
  hl       highlights, shown until the next cue with hl/clear:
             { obj: "Name", label?, place?: "left"|"below", color? }
             (no tag when its text, or the name by default, only repeats the
             object's own label on the chart while that label shows)
             { line: "schwarzschild"|"compton"|"hubble"|"water"|
                     "darkmatter"|"mainsequence"|"triangle"|
                     "chandrasekhar"|"tov"|"eventhorizon"|"horizon", label? }
               (eventhorizon: the cosmic event horizon, a vertical line like the
               Hubble line, at 16.7 billion ly; horizon: the triangle's right edge,
               the event horizon since 2026-11-08, from the Compton line to the
               black-hole line; hubble: the Hubble radius, 0.06 of a decade inside it)
             { side: "left"|"right", of?: "water", label? }
             { side: "above"|"below", mass: logM, label?, note? } — one side of a level
               of constant mass, the level drawn dashed (video 2's round-world line);
               labelCenter: true puts the label (and note) in the middle of that side's
               rectangle as it is on screen, at labelSize px (default 22)
             { poly: [[r, m], …], fill?, opacity?, label?, note?, labelAt?: [r, m],
               labelCenter?, labelSize? } — a region; labelCenter: its label in the middle
               of the region as it is on screen (video 2's Goldilocks zone)
             { trace: name, step, grow?, shapes: [{ at?: { rho } | { r }, holes?, lattice?,
               label?: [line, small line], place? }, …], draw?, move? } — a close-up that
               measures one thing several ways (video 2's Eiffel Tower), over consecutive
               cues, one step each: step -1 every other chart element fades but the grid,
               the density diagonals and the catalogue dots, the picture grows to `grow`;
               step 0 its outline (from the picture's alpha) is traced and the picture fades;
               step n a faint copy slides to shape n's place (same mass, at.rho a bulk density
               in g/cm³) and draws its openings (holes) or the tower's lattice. Everything
               comes back after the last of those cues
             { squeeze: { mode, from?, speed?, seed?, P? } } — the Squeeze Lab's simulation
               full screen (src/squeeze-sim.js; tuned in tools/squeeze-lab.html): mode 1
               the electron shells crushed, 2 fusion, 3 the neutrons, with the lab's
               settings (P overrides some). `from` seconds into its run when the cue
               starts, then `speed` × the time since; give the cue a `hold` for as long
               as it should run (a highlight lasts 14 s by default)
             { card: "E = mc²", hold?: 2, bg?: "#fff", arrow?, caption? } — the
               screen (over the classic figure, its plot frame, so the axes stay)
               fades to a card with the text, holds, and fades back; arrow: a
               double arrow between the side axes, caption under it
             { density: logRho, label? } — a line of constant density (log g/cm³);
               "\n" in a line label stacks it
             { arrow: true, from: {obj}|{r,m}, to: {obj}|{r,m,mark}, label? }
               from/to with obj take dx, dy (px on screen: the arrow keeps its
               size through a zoom); labelPos: "start" puts the label over the start
             { x: [r, m], plus: true } — a + instead of the X (a centre marked)
             { pixels: { photos: ["a.png", …], blocks: [200, …], steps } } — the
               author's own pixelated versions of a photo, coarsest first (files in
               public/narration/photos/ with their extension; blocks: each one's pixel
               size, 1 for the original), cropped to the stage's shape; a white grid,
               its new lines sliding in to cut the pixels as each finer one comes in
             { pixels: { photo: "name", crop: [x, y, w, h], cell, steps } } — the
               resolution picture as a real photograph (public/narration/photos/
               <name>.jpg, the crop as shares of it, 9:16) through pixels 3 × 3
               finer at each step, each exposed on its own, the grid white
             { swing: [{obj}|{r,m}, {obj}|{r,m}], period?, label? } — a star
               swinging back and forth between two points, further each time
             { dust: "blackhole", label?, labelX?, labelY?, sweep?, ticks? } —
               every catalogue dot of that category, lit in a sweep up the
               chart (black holes as ticks beside the Schwarzschild line)
             { ellipse: [r, m, rx, ry], rot?, label?, place? } — a loop round a
               cloud of dots (centre and half-axes in decades); leans with the
               3 : 1 density diagonals unless rot (screen degrees) is given
             { window: [lo, hi], from?, trace?, label?, cuts: [{ m: [lo, hi], label?, dash? }] }
               — masses (log g) still open along the Schwarzschild line, in red;
               each cut is a survey's own range, kept drawn and given its own lane
               where it overlaps an earlier one; the one with a label is the new
               one and grows in. trace: a faint line along the first window
             { cross: { r, m }, mass?, size? } — a dot with dashed guides to the
               mass ruler (right) and the size ruler (bottom), labelled
             { path: "DNA" | "stellar-high-mass" | [..], from?, to?, label?, color? } — moving-dot
               connection paths lit up (CONNECTION_PATHS and the "made of" paths in
               src/data.js): by id, or every path building that whole (DNA ← its four
               bases); drawn on under the pictures with the named objects' halo treatment
               (a lavender stroke, blurred, two overlay passes; discreet) over a thin line
               in the path's own colour at 10%, and the chart's own moving dots on it grown 3× and
               brighter (app.setDotBoost; kept visible at any zoom while lit). Not dots of
               its own: evenly spaced ones read as a subway line (the author, 2026-10-29). from / to (object names): only the stretch of the path
               between them (the low-mass life `to: "Protostar"` for "nursery → protostar").
               Use it whenever the narration talks about what a path shows (a star's life,
               a decay, what a thing is made of), in place of an arrow along the same path
             { clip: "name", from: [r, m], to?, move?: [s0, s1], lead?: s, size?: px } — a short video
               (public/narration/photos/<name>.mp4) on the chart, its black made see-through, sliding from
               `from` to `to` between s0 and s1 s after it starts, playing `lead` s in, frame-exact in the
               renderer (video 3: hydrogen's electron cloud collapsing onto its proton, into a neutron)
             { fly: { from: [r, m], to: [r, m] }, dur?, color?, label? } — a dot with a trail flying across
               (the neutrino leaving)
             { text: "Dark matter?", at: [r, m], color?, size? } — a big free-standing word ("\n" stacks lines),
               a hub for arrows to point out from
             { wave: true, chain: "wave", on: [r, m], up?, move?, wait?, measure?, size?, label?, slope? } — the
               wavelength-and-energy animation (short-06c-compton): a panel over the top of the frame where a
               particle bobs and its wave runs left, tied to a ring on the Compton line that starts at `on`.
               Repeat it in back-to-back cues (same `chain`); each cue can add `measure` (the bracket over one
               wavelength), `size` (the ring's guide down to the size ruler), `up` (slide the ring to that many
               decades of energy above `on`, along the line, over `move` s after `wait` s: the wave tightens or
               lengthens, the energy reads out), a new `label` (the heading), and last `slope: true` (the panel
               goes; the stretch the ring swept stays lit with an arrow down it). The panel's wavelength is not
               to scale (energy^-0.25, `squeeze` on the first cue).
             { pic: "deuterium", at: [r, m], size?, label?, sub? } — a particle's picture anywhere on
               the chart (size in px, default 140), its label and a smaller sub-line under it.
               The still is content/icons/<pic>.webp; the videos draw it live from the Hopf
               particle of that id (src/hopf-icons.js), turning with the parallax as the camera pans
             { key: [["microwave", "#ff6b5e"], …], title? } — a colour key near the
               top, for a false-colour view (the explorer's RGB)
             { pixels: { steps: [s, …], n?, cell?, seed? } } — expansion as an image gaining
               pixels: a black n×n image (9) with a few lit pixels; at each step every pixel
               becomes 3×3, the old one in the centre, so the lit ones spread apart
               fixed: true keeps the picture's size instead: every pixel splits 3×3 in place,
               a lit one shrinking to the middle one (cell = the pixels' size at the end)
           any item can take delay (s) to stagger
  clear    end the current highlights
  density  from this cue on, the pictures' density (Settings → Icons; above 100 they
           may overlap more: video 5's pan up the galaxies); null back to the scene's
  units    pin the unit rulers on (they also show during every move)
  classic  "out" — cross-fade from the classic figure to the map (fade s)
  icons    from this cue on: false (no pictures), true (the scene's set) or a
           list of names. By default only objects some cue highlights keep their
           picture (a scene's `icons: [...]` replaces that set)
  energyAxis  true: from this cue on, the energy ruler on the left (eV, the mass ruler's heights
           read as E = mc²), false to take it away
  forceIcons / firstIcons / hideIcons / hideLabels   from this cue on, replace the scene's
           lists (names; [] for none, null back to the scene's): video 2 hides the 1 mL ball
           until "ball" and puts the animals first at "most animals". firstIcons: ranked first,
           so other pictures give way where they overlap (and show where there's room).
           Both take catalogue pictures by their label too ("Lion")
  hideObjects   the same for the scene's hideObjects: objects left off the chart altogether
           (dot, name and picture) until a cue lets them in with hideObjects: []. Videos 5 and
           long 2 keep the Observable Universe off (outside the triangle's corner since
           2026-11-08) until the voice gets to it

Scene-level: dots: { size, opacity } for the paths' moving dots (default 2.4, 1.7);
iconBoost: { from: log r, k } pictures of things that big and up drawn k× larger, on top of
the chart's own size curve (main.js iconSizeCurve, which already draws nebulae 1.6–1.8× and
galaxies 2.1–2.3×; no scene uses it now: video 5's 1.4× came off with that curve); deSitter: false leaves off the de Sitter radius's dotted line (the horizon's far-future size); hideLabels: [names] objects whose own chart label never shows; hideObjects: [names] objects not drawn at all (a cue's hideObjects changes it)

`turn: { deg, scale, ceiling?, window?, glow? }` (short-10-thermometer; the author, 2026-12-09) turns the whole chart about
the stage's centre (45° clockwise, scaled 1.96 so a 9:16 frame stays covered): the Compton line stands upright, hotter is
up, the black hole line lies flat across the top. Over a turned chart only the thermometer is drawn (`energyAxis`,
`tempAxis`, `tempMarks` follow the turn): the chart's own words are hidden, the unit rulers stay off, and chart-space
highlights (`hl`) would be drawn unturned, so leave them out and name things with tempMarks. `ceiling`: a label under
the black hole line at the apex; `window: [k0, k1]`: a band between two temperatures; the right ruler ("glows in":
the peak wavelength of a thing that hot, with the bands' names) shows unless `glow: false`. The scene's `TAT(k, dec, fx)`
makes a camera frame from a temperature, the decades of temperature down the frame and the line's place across it.
The chart is drawn at about half resolution under the turn (the scale-up).
- `bare: true` (with `turn`; short-10-thermometer, the author 2026-12-09): nothing of the chart but its background fractal. The thermometer then draws its own log sub-ticks and faint grid lines (°C up to 10,000, kelvins above; 1-2-5 named first), the wavelength ruler gets the same sub-ticks, `tempMarks` become labels by the ruler, and a wave runs between the rulers at the frame's middle temperature (`bare: { wave: false }` to leave it out).

Sound cues (optional `sound: [...]`, read by scripts/narration-sound.mjs;
keep them rare). Each names a phrase like a cue does:
  { at, voice }  (none in use: they read as recording glitches) an effect on the voice for that phrase: "echo" (repeats
                 that fade off), "hall" (a long tail), "radio" (a tuned-in
                 radio with static), "wide" (spreads out in stereo),
                 "liquid" (a watery wobble), "deep" (sinks and drags)
  { at, fx }     a small effect from the phrase's first word: "static",
                 "bubble", "glug", "wind", "hiss", "drops", "ignite",
                 "boom", "drop"; offset (s), atEnd, gain (dB)
  { at, music, to?, toEnd? }  quiet rhythm from the phrase to the `to`
                 phrase (or the end): "pulse" (a soft beat and plucks) or
                 "heartbeat"; stop: "cut" ends it dead instead of fading
  { at, intensity, ramp? }  the music bed's energy from this phrase on, until
                 the next one: 0 silent, 0.5 hushed, 1 normal, 2 a build
                 (twice the notes, a bass pulse), 3 the peak (a soft kick and
                 a pad, about 6 dB fuller); ramps over `ramp` s (default 2)
bed: true         a quiet rhythmic music bed under the whole take, shaped by
                 where the camera is: small scales quick and high, galaxies
                 slow and low; dense things minor (off by default for now)
``` `bare: { balls: true, wave: false }` swaps the wave for a simulated box of water at the mid-frame temperature (src/narr-balls.js): its balls melt, boil and come apart as the thermometer climbs, and its photons are the wave. `labels: false` leaves the marks' labels out. `bare.panels: true` (short-11-temperature-chart) stands every ruler on a dark panel (black, 80%) at the frame's side, each new one cutting the chart narrower: left of the temperatures `energyCol`, then mass in eV/c² and grams (cues' `massCol: true`); right, the wavelengths (`glowAxis`) and sizes (`sizeCol: true`); `openChart: true` slides all but mass and size away. The camera's `fx` follows the line: xL / 432 − 0.032. `turn.fit: true` lets the turned chart's scale follow its angle (cos a + H/W · sin a), so it ends upright at its own size with the chart's usual label sizes; `turn.open: true` shows the chart's own dots, pictures and lines from the `openChart` cue on, turned with it, its objects' names kept upright, so the turn back is only a turn. On a bare thermometer with circles the reading at mid-frame shows in a small box on the line (temperature large, energy and mass under it; on panels each once its axis is in); `bare.dial: false` keeps the old little triangle. `tempNotes` with `p: true` are the particles, the only names on a narrow strip; `strip: true` ones show on the strip alone. On a turned chart, cues with `reveal: "mass" | "size" | "turn" | "back"` draw the lines of equal mass and equal size out of `turn.point` ({ r, m }, named by `turn.pointName`), turn the chart back upright over `turn.revealDur` s with its own drawing fading in, and turn it again on "back".
- On a bare thermometer the other scales come when the voice names them (the author, 2026-12-10), each sliding in
  from its side: a cue's `glowAxis: true|false` brings the right ruler (wavelength) in or sends it out (`glowExact: true` slides its scale over 3 s from Wien's peak, 0.29 cm·K / T, to ħc/kT, 0.229 cm·K / T, the size the chart gives that energy, so it reads the same as the size ruler beside it; the `chart` field's `atomAt: [s, s, s]` times its three atoms, drawn as plain named dots) (it is there
  from the start if no cue names it); `energyCol: "energy"|"mass"|false` slides a column of decades in left of the
  temperatures (1 eV, 10 eV … one name a decade), and `"mass"` turns its eV to eV/c² and its title to MASS. The ruler
  moves right by the column's width (70 px of the 432), so cameras from then on stand the line at fx 0.357, not 0.195.
- `bare: { fields: true }` and a cue's `field: [scene, options]` (src/narr-fields.js): one set of 870 circles, pulled
  by springs to wherever the scene of the moment puts them. Scenes: `water` (`phase: "ice"|"boil"`), `shape`, `fire`
  (the matter's own circles shake, glow, fly up and cool to grey smoke), `matter` (`stage: "mol"|"atoms"|"atom"|"plasma"`:
  atoms with letters held by blue lines, the lines breaking, the atom with its electrons on yellow strings, the
  electrons loose), `pair`, `chart` (the electron carried to its mark; `proton: true` and `nuclei: true` draw them off
  the line with their two lines at right angles; a later cue of the same scene takes `t0` so the earlier part stays
  done), `thick`, `electroweak`, `higgs`. `field: null` hands the frame back to narr-balls.
- More field scenes (short-12-forces-melt, 2026-12-11): `fish` (some of the water's circles gather into a fish that
  swims; `phase: "ice"|"boil"`, `gone` s until it falls apart, `names: [[text, x, y, since]]`); `thick` takes
  `proton: true | seconds` (three quarks and their gluons in a dent of the thick field, which closes as `thick` falls)
  and `rgb`; `unified` (`w`, `s`, `g` from 0 to 1: the weak, strong and gravity layers go from stiff to flowing with
  light's, whitening; `strong`, `grav` show a layer; `rgb: { em, weak, strong, gravity }`; `names`); `higgs` takes `rgb`.
  The circles show before any ruler does (`energyAxis: true` with no `tempAxis` yet) and through the chart's turn back
  upright, until a cue's `fieldsOut: true`. On a turned chart a cue's `ceiling: "text"` renames the black hole line
  and `lineLabel: "text"` names the upright line; `turn.point` is optional (none: no lines drawn at the turn).
- `bang: { whiteIn, hold, grow, fade }` on a cue runs the app's own Big Bang frame by frame (`app.setBigBang`): the
  chart goes white, then the triangle grows out of its apex, holding the things that fit inside its horizon. Scene
  `creditsAfter: s` holds the end card back so the picture can finish (make `credits` that much longer).
- A take's `video/<take>/word-fixes.json` lists the words Whisper misheard; `scripts/narration-word-fixes.py <take>`
  puts them right in words.json (captions and cue phrases) after `narration-take.py`.

- 3D fields (src/narr-fields3d.js), the apex: a cue's `edge3: { left, right, top }` (a text or [text, rgb, px, distance]) writes names along the two edges that meet at the apex and over it, in the frame, turned to lie along each edge; `marksOut3: true` fades the axis marks; the `bang` field is the settled field with a front of spheres lighting up and rising from the apex (BANG_V, BANG_H), the camera backing off to ZOUT.

### To black and back; the fine-structure bracket (2026-12-19)

- `{ at, black: true, fade: 1.3 }` and later `{ at, black: false, fade: 1.5 }`: the whole picture (chart, drawings, the
  explorer) to black and back, under the captions only. For a change of scene that would otherwise cross-fade two
  pictures (The Lower Limit, chart → explorer: the explorer is switched on whole under the black before it lifts).
- An arrow highlight takes `dots: true` (a fine dotted guide, no head, not marching), `padStart` (like `padEnd`),
  `sub` (a second line under the label, as written) and `raw: true` (the label not in capitals). The Lower Limit's
  137 line is drawn with them as the chart's own bracket: guides from the two compared values, a double arrow between.

### Building the chart up, and small windows on it

- `grid`, `things` (cue: 0..1, or `{ to, dur, after }`) with `gridStart`, `thingsStart` (scene): the grid, and the objects, fade on their own, beside `bg` and `edges` (short-14-planck-units starts from black).
- `port3: { on, dur, from: [r, m] }` and `port3: { catch: true }` (3D map): a round window with the atoms' simulation in it, out of a place on the map and back into it (`src/narr-atoms-port.js`, long-05-condensation).
- `fx: "vanish"` with `sec` and `hits: [[s, pan, size], …]`: a small puff of air for each thing that goes out. The times for a scene are `window.__goneTimes()` on its page.
- `rulers: { size, mass, dur }` (0..1): the chart's own two rulers brought in one at a time, each drawn along as it comes; with `units: true` to have them up (short-14).
- `old: ["inch", …] | "size" | "mass" | false`: the rulers in the measures people used before the metric system (`OLD_SIZE`, `OLD_MASS` in narration.js), no metric label until `old: false`. A list lights those in gold with the thing they come from; `"size"` / `"mass"` brings in the rest of that ruler (long-07b: inch, foot, yard, furlong, stone… until the word "metric"; the author, 2026-12-30).

## Long videos in chapters (horizontal)

Long videos 4 and 5 (`long-06-temperature`, `long-07-pixels`) are made of the Shorts' scenes, whose settings can't share one page. Each
chapter is its own take (`public/narration/<take>`, `"stage": "landscape"`, credits 0.01 except the last) with a scene that imports its
Short's scene. `video/chapters/<name>.json` lists the takes, the music and the dissolves between them.

    PYTHON=<python with numpy> node scripts/narration-chapters.mjs <name> --mix       # the sound of the whole film
    node scripts/narration-chapters.mjs <name> --render [--full]                      # each chapter's picture, then the film
    node scripts/narration-chapters.mjs <name> --join                                 # only the joining again

A chapter over the powers-of-ten zoom goes in `video/zoom-takes.json`. The last chapter's scene names every track in `backings` (credits).
What draws over the chart reads its size from `src/narr-frame.js` (or `W > H` in a file narration.js imports at its top), so that it fits
both shapes. The nightly queue does not know these films yet.

**Songs that end and begin** (the author, 2026-12-30: "time musics so one ends and the other begins at this point instead of just
cutting them"). A track in `music` takes `parts: [[from, to], [from, null]]` (s into the track): the song made to fit by leaving out a
stretch where it repeats itself, so it still ends on its own ending; `ring: true` lets its last notes die under the next song's first.
The breaks between chapters go where the songs change. `endGain: dB` brings a track up once the last word is said; `lift: [[take, from, to, dB]]`
brings it up in a pause between two lines ("2 seconds of pure music": left alone it stays as low as under the voice).

**A long video's ending** (the author, 2026-12-30: "Leave some seconds with no narration just music, then fade the triangle chart again
(still on the same angle) and zoom out slowly then fade to black then credits"): about 20 s without words after the last one, which is also
the most YouTube's end screen can take. Make the last take longer (`duration` in its words.json, its audio padded with silence), give it 5 s
of credits, and let the song reach its own end over them. In long 5 the pixel screen does it with `spin: "away"` (it leans back and draws away) and a `black` cue. In long 4 (draft 5) the picture never goes to black: `creditsSide: true` stands the credits at the right over it, `creditsAfter: -5.6` brings them in that much before the last spoken take's end; the text is left-aligned from the middle of the screen, so the picture has to end in the left half. The 5 s of `credits` still come on top of the take's length: don't lengthen the take for them. `back3: true` (chart3d) lets pictures that had gone (`gone3`) stand again.

**The 3D temperature line in long 4** (`src/narr-fields3d.js`, wide frames only), new cues: `top3: { view, from, to, dur }` turns the
camera to look straight down on the line (`view`: `k` or `apex`, `sx`, `sy`, `h`, `roll`), so a flat chart can take over from the 3D one or
hand back to it, with no fade; `decal3` (scene) lays the flat chart's picture on the ground for that; `rail3: "wavelength" | "energy" | "mass"`
brings in one more ruler; `big3: [text, x, rgb]` writes a name on the ground; `range3: [K, K]` marks a stretch; field scenes `glow` (a warm
block, `fire`), `bonds` (atoms held in the dents of the blue sea, `stage` 0 molecules, 1 atoms, 2 plasma) and `pair` (light into matter).
Negative `t` cues are already done when the chapter starts.

Draft 3 (the author, 2026-12-30: "you transition to a completely flat chart. Not so much … keep some perspective") has no flat chart: the
line's engine carries the picture to the nuclei and `src/narr-chart3d.js` (chapter 2) takes over with the same camera under a 0.8 s dissolve.
`cam4: { r, m, d, yaw, pitch, dur }` puts the line's camera where chart3d's `cam3` would be (same numbers, same frame) and `home4: s` brings
it back to the line; `axes3` draws the same two rulers in both (`src/narr-axes.js`). `dive3: { dur }` starts under water and rises through
the surface; the field scene `lake` freezes and boils it with the fish inside; `nuclei` lifts the proton off the line. `decal3` is now the 3D
chart seen from straight above (`flat.webp`: `cam3` r 0, m −5, d 190, pitch 90, `ripple3: 0`, a 2048 × 1152 capture): make it again when the
end of chapter 2 changes. In the chapters' JSON, `tail: [s, …]` is how much of the next chapter's sound a take runs on for, so that its
picture still moves under the dissolve.

**Digits that turn** (`counter` in `src/narr-planck.js`): a constant's digits stop one after another from the left; the last `loose` ones,
which nobody knows, keep wandering. c and ħ are exact by definition (SI, 2019); G is 6.67430 ± 0.00015 × 10⁻¹¹ (CODATA 2022).

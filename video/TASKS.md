# Current tasks and projects

Kept by the Triangle video session (the author, 2026-12-02: "keep a document with the current tasks and working
projects"). One entry per project: where it stands, the next step, and who it waits on. Items waiting on the author
get asked about; items that don't need the author just get done.

Updated 2026-12-28.






### 2026-12-19: spinning black holes (an idea for a later video)
- The thread of 2026-12-11 picked up again: the band between the black hole line (no spin) and the maximum-spin limit, shown on the chart to the author, who found it "more interesting". Chart side: draft PR https://github.com/alexvansande/Triangle-of-Everything/pull/23 (off by default, `?spin`). Video side: `video/plans/spinning-black-holes.md`, nothing scheduled or recorded. **Decided the same day:** the edge moves to the maximum-spin limit, a dotted no-spin line inside it, black holes as dots by spin (130 published spins with sources); done on the PR, not in `main`. A later video corrects the earlier ones (not all black holes are on the line; the Planck length; 137). **Open:** the two line names; descriptions and tour texts that still describe the old edge; when to merge (every later render gets the new edge).

### 2026-12-20: The Lower Limit rendered and uploaded
- **Rendered** overnight (1080p, 12:32, done 06:14); the 137 Short (`short-06b-atoms-137`) after it, done 08:39.
- **Uploaded** on the author's word ("Upload it"): https://youtu.be/WVEiClbc6XI, private, public Tue 2027-01-26 06:00; thumbnail set twice, captions and playlist done. Sent with `--render-audio` (the render's own sound): `narration-master.py` can't rebuild it, the video is cut from chapters and clips and has no `edl.py`.
- **Title and blurb** went up as proposed, still **waiting on the author** (`--update` changes them without a re-upload).
- **X:** the 2027-01-26 queue entry has the link and the id, `approved: true`.

### 2026-12-19, later: The Lower Limit approved for tonight's render
- **Approved** (the author: "The video is approved to the be rendered tonight"), with "1/α = 137.0359…" on the bracket (the author: "Change the number to 137.0359... on the text"). In `video/render-queue.txt`.
- **YouTube entry added** (`video/youtube.json`): "The Triangle of Everything: The Lower Limit", Tue 2027-01-26 06:00, the date kept for it. Title and blurb are proposals: **waiting on the author**.
- **Thumbnail approved** by the author, 2026-12-19 ("Thumb and text approved"): `video/thumbnails/long-03-lower-limit-wide.jpg` (the Upper and Outer Limit's style; scene `posterWide`, title laid on by `video/thumbnails/src/long-03-lower-limit-title.py`: don't re-run narration-poster over it without laying the title on again).
- **X text approved** by the author, 2026-12-19: in the queue for 2027-01-26 as a link post, held (`approved: false`) only because the link doesn't exist yet. **After the upload:** add the youtu.be link and the id to the entry and set `approved: true`. The upload after tonight's render needs the author to allow the upload command.

### 2026-12-19: The Lower Limit, the author's notes on draft 5 → draft 6
- **"Use the longer 137 quote that mentions Feynman":** the 137 line is now rec103's second take, "In hydrogen, that cloud is 137 times wider than the electron's own wavelength, and nobody knows why that number. Feynman called it one of the greatest damn mysteries of physics." (clip `c137-feynman.m4a`; "exactly" cut out again, two false starts of "Feynman called it" left out).
- **"Use the visualisation on the chart" for it:** the chart's own fine-structure bracket (src/main.js `drawAlphaBracket`: dotted guides from the electron and from hydrogen, a double arrow between them), redrawn in the scene at the videos' size (`dots`, `padStart`, `sub` on an arrow highlight). The Periodic Table Short with the 137 line (`short-06b-atoms-137`, another session's) still draws the plain arrow.
- **"Remove the line 'let's go down towards the atoms'":** taken to be "But let's go back down, below the atoms." after the neutron line (the only join that says it; "Now let's keep going down, below the molecules. Here we have the atoms" stays). Clip `neutron.m4a` ends on "all the other atomic nuclei." **To confirm with the author.**
- **"We have to leave the chart for a moment: crossfade to black between these scenes":** a new cue, `black: true | false` (with `fade`), takes the whole picture to black under the captions; the chart goes to black over the line, the explorer comes up out of it.

### 2026-12-18, late: The Lower Limit, the author's notes on draft 4 → draft 5
- **Silences at 0:24, 2:00, 5:00:** the mix was joined from the chapters' own mixes and the music stopped at each recorded join. Now one track (Relaxing Piano Music, most chapters' own) under the whole video, mixed whole.
- **"Let's keep go.. keep going down" and the 137 line:** both clips had the take's false start in them ("Now let's keep go—", "Why one—"). Re-cut from the complete takes (rec103 53.48–56.12; 251.66–253.19 + 256.54–260.9 + 262.24–266.95). "Exactly" is still cut out of the 137 line (137.036): ask the author if they'd rather keep it.
- **Periodic table:** up the periods the camera climbs and closes in on the heavy elements (was backing off to hold them all); the stand-outs (palladium, lanthanides, radioactive ones) framed closer.
- **Log ball** 40% bigger on the horizontal frame. **The join into the thermometer:** the seven balls land on the chart's own seven pictures of light, at their size (grown 3×), then the chart takes over.
- **Thermometer:** 1 billion °F now shows (closer shot); the picture of each kind of light grows as it is named (gamma rays, X-rays, visible, infrared, microwaves); the "microwaves" label that lay on "the whole universe" is gone on the horizontal frame (the chart's own label names it); "E = kT" moved off the top tick; "blue stars" and "the Sun's surface" no longer on each other.

### 2026-12-18, night: The Lower Limit, the author's notes on draft 3 → draft 4
- **In:** the re-recorded opening (take `long-03-opening`, "cosmic event horizon"); the 137 line after "its cloud of electrons" ("exactly" cut out); the neutron-star line (down the neutron-density line to the neutron, the proton and four nuclei) before "But let's go back down, below the atoms"; the "third edge" line whole (my first cut had dropped "one line": it was the take's restart).
- **Picture:** "log of mass / log of size" placed for the horizontal frame; the elements' circles half the size and the helium-lithium shots closer; the fire fitted to the frame's height (flame and smoke in view); the wavelengths' ending: the ball of all the light splits into seven in a row, each then goes to its wavelength on the Compton line as the chart comes back (`src/narration-scenes/long-03-lower-limit.js`, the explorer's `split7`).
- **To record, with full context** (the author: "give me the full context … I want to think about the transition"): `video/scripts/to-record-2026-12-19-lower-limit-transitions.md`, every join with the passages round it, and the place for "the 137 again" where the line of ordinary matter lands next to the electron (nothing recorded there yet).
- Not checked by ear. The periodic-table shots where everything must stay in frame are no closer than before (only the circles are smaller).

### 2026-12-18, evening: From zero to Planck scheduled
- **From zero to Planck:** thumbnail approved by the author (the Higgs boson frame, yellow arrow, "Where mass itself melts"; `video/thumbnails/short-12-forces-melt-3d.jpg`, drawn by hand over the 104 s frame: don't re-run narration-poster.mjs on it). In `video/youtube.json` for **Tue 2027-02-02 06:00** (my choice of date, after the temperature chart on 2027-01-26; the author asked only to "schedule that video"). To do after tonight's full render: upload (the upload command was refused by the permission check on 2026-12-13: the author has to allow it), set the thumbnail twice, add the X queue entry once the text is agreed.
- **The Lower Limit draft 3** sent (12:10, 0 warnings).

### 2026-12-18, later: From zero to Planck approved; thumbnails
- **Tonight's full renders, all approved by the author:** `short-11-temperature-chart`, `short-08-coldest`, `short-12-forces-melt-3d` (in `video/render-queue.txt`).
- **From zero to Planck** (was "From 0 to Bang"; `short-12-forces-melt-3d`): the author's title "From zero to Planck, the highest temperature in the universe" (in the scene). X text proposed by the author: "Just like a fish can't exist in a temperature above the boiling point of water, so are all the fundamental forces that govern the universe. Past some points everything boils: the atom, the proton, the eletromagnetic force, maybe even gravity." (my notes to the author: "electromagnetic"; in the video the weak force is the one that melts into the electromagnetic one). Thumbnail: `scene.poster` at 155.5 s (the singularity with the three Planck labels) for now; five candidates sent (fish, proton, Higgs boson, singularity, the wave); waiting for the pick.
- **This is a temperature chart:** thumbnail chosen by the author: the electron and anti-electron (poster at 59.6 s). Title still open.
- **Neither video has a `video/youtube.json` entry yet** (free Tuesdays: 2027-01-26, 2027-02-02): to add once the titles are settled.

### 2026-12-18, evening: approvals and what is open
- **Tonight's full renders (approved by the author):** `short-11-temperature-chart` and `short-08-coldest` (re-render for the new photon colours); both in `video/render-queue.txt`.
- **This is a temperature chart, to publish:** no `video/youtube.json` entry yet (the next free Tuesday is 2027-01-26). Title open: the author's ideas "The temperature of light" / "THIS IS A TEMPERATURE CHART (But also energy, mass, wavelength etc etc)". Thumbnail: `scene.poster` added, four candidates sent (38.3 s the molecules, 59.6 s the electron and anti-electron, 76.2 s the five rulers, 103.3 s the atoms); waiting for the author's pick. X text proposed by the author: "Did you know that everything made of matter emits light? And that if you increase the temperature on light high enough it will spontaneous become matter (an electron)? We are indeed luminous beings" (my notes to the author: "spontaneously"; it makes an electron and an anti-electron, when two photons collide).
- **The Coldest Temperatures:** thumbnail exists (`video/thumbnails/short-08-coldest.jpg`, the fire); no X text and no X queue entry yet; YouTube Tue 2027-01-19 06:00, not uploaded (the upload was refused by the permission check on 2026-12-13; the author said "Not yet" then).
- **From 0 to Bang, draft 4:** the bang's spheres in a wedge that fills the frame, front 16 units/s, the camera backing off with it to ZOUT 2.5 (the author: "we actually lose the wave on the view and we actually see the end of the balls on the bottom").
- **The Lower Limit, draft 3:** the five joins the author recorded in rec103 are spoken now ("To get there, we start with us.", "Now let's keep going down, below the molecules.", "But let's go back down, below the atoms.", "To hear it, we have to leave the chart for a moment." before the wavelengths chapter, "On the chart, all that light lives on one line, the third edge."): `voice` clips in `video/cuts/long-03-lower-limit-joins/`, played in the gaps by `scripts/narration-cut.py`. Not in yet, waiting for the second recording (the joins sheet): the new opening (its picture is keyed to the old opening's words), the neutron-star line, the 137 line ("about 137", not "exactly"), the ending without cliffhanger. Not heard by me: whether the last clip says "On the chart" (Whisper hears "On the short").
- **The Coldest Temperatures' title** (the author, 2026-12-18): "What's the coldest possible temperature in our universe? (it's not zero)", with the fire thumbnail; in `video/youtube.json`.

### 2026-12-18, second round of notes (drafts 3 sent)
- Temperature chart: "the universe now / its future / the beginning" large, gold, at their arrows' tails; no dark column under the big axis names.
- From 0 to Bang: 1.5 s pause before "And the field that decides" (build.py: a clip's "gap" of 1 s or more is left alone by the SILENCE pass); the bang's spheres rise one sphere height, come down slowly, as bright as they are high and keeping their colour; front faster (BANG_V 15), camera further out (ZOUT 1.25).
- The Coldest Temperatures: the author asked for a re-render with the photon colours of 2026-12-10 (the render of Dec 3 predates them). Draft rendered and sent; the full-resolution render and the upload still wait for the author's word.

### 2026-12-18, the author's notes on the From 0 to Bang draft (done, draft 2 sent)
- Voice: "Yet a fish…" (the "and" and its pause out); "bang" whole.
- Picture: edge names at the apex, the 10³² K mark fades, three Planck labels, the bang as a wave of spheres seen close.
- Open: does the author want a plasma line? (the script has none; only the PLASMA border on the chart)

### 2026-12-18, the author's notes on the temperature chart draft (done, draft 2 sent)
- Big axis names (WAVELENGTH, ENERGY, MASS, SIZE) now drawn over everything on their axis (ticks and the dial were on top of them).
- "electron" / "anti-electron" inside the strip between the panels: one left of its circles, one under its hole (the hole sinks less, clear of the captions).
- Wavelength vs size ruler: the wavelength ruler was Wien's peak (0.29 cm·K / T), the size ruler ħc/kT (0.229 cm·K / T), 0.10 decade apart. From "billion degrees" the wavelength ruler slides (3 s) onto ħc/kT, so both read the same. Before that (visible light, glowing things) it stays Wien's peak, where it is right.
- "Here's hydrogen, here's helium, here's a single molecule of water": the app's own atoms and molecules left off there (hideObjects), no lines to the rulers, each of the three a white dot with its name on its word.

### 2026-12-28, evening: the two long videos, to record
- `video/scripts/long-04-05-to-record-2026-12-28.md` (sent to the author as a page): which video goes into which long one, the two scripts from the recorded words, and what to record. **Needed:** four joins and the red dwarfs line (under a minute). **Suggested:** the Big Bang of the fourth video whole, as one take (it changes take five times in 3:30). **Waiting on the author:** the recording; whether the fifth video ends the series (its closing line says so).
- **X:** `scripts/x-publish.py queue --run` no longer posts (the author: "Make sure the script does not posts anything again. It should just keep the reply with a youtube link"); posting needs `--post`, which the login job doesn't pass. A post still starting with the warning sign is found all the same.

### 2026-12-28, night: the slots after 16 February (the author: a long video goes "the next slot after the last short they include")
Tuesdays 06:00 on YouTube, 08:30 on X. Nothing already scheduled moves: the Tuesdays were free from 23 February on.
- 2027-02-23 Big Bang as condensation (`long-05-condensation`, a Short)
- 2027-03-02 **the fourth long video** (the climb, the Big Bang, the heat death)
- 2027-03-09 Spinning black holes (`short-13-spinning-black-holes`)
- 2027-03-16 Universal units (`short-14-planck-units`)
- 2027-03-23 Into the Planck realm (`short-15-planck-pixels`)
- 2027-03-30 **the fifth long video** (spinning black holes and Planck)
Not yet in `video/youtube.json` nor on X: each needs its upload, and its X text from the author.
The author confirmed these dates (2026-12-28). **Maybe, in April** (first free Tuesday 2027-04-06): one last long video combining all the long ones (the author: "if nothing else comes up I might end all up with another long video that combines all the other long videos as the last to go in April"). Not decided. If it happens, the farewell line written for the end of the fifth video belongs there.

## In progress

- **The Coldest Temperatures** (`short-08-coldest`, the fire video). **Approved 2026-12-02 night**; full render done
  2026-12-03 01:28 (2:48, `output/videos/short-08-coldest.mp4`), phone copy sent. **Waiting on the author:** a look at
  the full render and an upload date (next free Tuesday 2027-01-12).
- **Wavelengths** (`short-09-wavelengths`, all in the spectrum explorer). **Take three recorded 2026-12-03** (rec84,
  from the script `video/scripts/wavelengths-take3-2026-12-03.md`, itself from the author's ramble rec83): cut to 2:46
  without the bees (the author's call in the take) and without the mumbled "A little higher, to microwaves" (1:24),
  the three-stage scene, the wide picture's green toned down, the Milky Way as a tilted disc. Draft 2 sent 2026-12-03
  14:13 with the author's notes: the dial full height, zooming in on each tuning with numbers (nm, GHz, keV…) and a
  coloured curve per channel; the side labels gone; labels and arrows (the Amazon, the Sahara and its dust, the
  northern lights, Vela X-1, Vela, 3C 273, 4C +21.35, dry land, water vapour; Cygnus X-1 is out of frame); only the
  Milky Way and 1 ly…1 billion ly on the log scale; a slow orbit all the way through. Draft 3 sent 2026-12-03 14:56:
  plain bell curves on the dial, the values inside it at tick size, the pause and tongue click at 0:21 cut, and a
  fly-out at 1:40 (the Cloud starts inside the afterglow's shell with big dots, so the sky dissolves into the cloud
  of light, and the shell crosses the view on the way out). Draft 4 sent 2026-12-03 15:20: band names in a column left
  of the dial on a panel fading from 50 % black; the fly-out runs along the galaxy's disc (pitch 0.01, log unit from
  3,000 km so the camera starts inside the disc); the ball turns about the galactic axis at 0.08 rad/s on the log
  scale. Draft 5 sent 2026-12-03 17:30: the tuning glides over 5 s (was 1.2), the switch to the log scale quicker (cross-fade
  0.8 s, out through the shell in about 2.5 s), the explorer from the first frame (one frame of the chart showed). The
  author likes the video and may re-record the voice. Draft 6 sent 2026-12-03 21:22: the dial moves as one through a
  tuning (curves and window straight across in wavelength, pulling back only mid-jump), each curve as wide as its own
  side's bands (the blue no longer reaches the infrared), only "Sahara dust" named. Draft 7 sent 2026-12-03 22:05: the dial full height (panel too), wider
  around its curves, one fixed window for the opening; each colour can be a whole region (the wide view: ultraviolet
  blue, visible green, all the infrared red); one long-wave view (radio red, the afterglow green at 100–143 GHz, dust
  blue): the microwave retune dropped, so the take's "Now in red … the sky glows a faint red" and the log scale's "the red
  is the afterglow" now need "green" (re-record); a flash across the galaxy's disc hides the switch to the log scale.
  Draft 8 sent 2026-12-04 06:20 (the author's notes of 12-04): the switch to the log scale is a flight out through the
  near stars, streaking past (motion trail, the sky photo fading under them; no flash); the wide view's red only the
  near infrared, each colour a curve, no plateaus; the microwaves stay green. Script for the re-record:
  `video/scripts/wavelengths-take4-2026-12-04.md` (the microwave lines green, the log almond red radio).
  Draft 10 (2026-12-04, 09:00; draft 9 at 08:46 was dark just past the shell): the flight out through the layers (dust, disc, afterglow streak past, kept bright), Earth's air glowing in gamma rays; take-four script updated (gamma line, radio as warmth, optional dog line). Take four (rec85, 2026-12-04) cut: 2:56 of voice, the Dawkins opening, the blue question at the end; two wrong lines left out (see video/sources/2026-12-04/NOTES.md). Draft 11 from it; its audio sent alone first. Draft 12: the sky view a little wider so the blue-dot marks (3C 273, 4C +21.35) clear the dial (they hadn't shown since draft 8 or before). **Waiting on the author:** draft 13 has "Famous biologist" back; draft 14 adds the veil (fake dots crossing the camera on the way out: red, white, green); draft 15 (14:42) has the whole flight in about 2 s (blurred clip approved: "Much better") and the Milky Way's name under its disc; draft 16 (16:21) has each Cloud dot at one band's distance (the fake gamma-ray shell between 1,000 ly and a million ly gone; the far shell now fainter, can be brightened); editable transcript with suggestions: https://claude.ai/artifact/15zWzsoJ84sjxgZbuza5jX; take five (rec87, 2026-12-04 16:40) cut, 2:54 of voice; draft 17 (17:12) from it; draft 18 (17:45) opens on "Color is just a label…" with the bats and dogs, no Dawkins (2:53); draft 19 (18:26): one "an" in "we could see an X-ray glow"; suggested an optional line on the far shell's red and green patches ("In red, it's the glow of countless black holes. The green patches are the few that point their jets right at us.", ~5 s); draft 20 (18:46): the cosmic X-ray background spread from 4 to 21 Gly, a volume; draft 21 (19:06): a slow zoom out on the low frequencies, in on the high ones; queued for the full render the night of 2026-12-04; draft 22 (19:25): "stars" (2:10) and "but we do know" (2:50) joins fixed; draft 23 (21:22): opens close on Earth turning fast, slowing and pulling back to the old framing by "We are stretching the rainbow". **Approved 2026-12-04**; full render 23:13 (after Hexagon's diary 02), **uploaded 2026-12-05: https://youtu.be/FSoNtlTr4vw, public Tue 2027-01-12 06:00**, "What If We Could Extend Our Vision?", thumbnail (frame at 24 s) set twice; 2026-12-05: new thumbnail ("What would real X-ray vision look like?", set twice); draft 25 (07:33): the log part from 1.6 m after the flight, Earth's glow and auroras coloured by the dial, the universe turned so Earth's north faces us. 2026-12-05: the ultraviolet band filled from TD-1 (31,215 hot stars); the author: "we'll have to re-render the whole movie … it's so much better now": high is ultraviolet red, X-rays green, gamma rays blue (the UV ×8 in the log part, Earth's at ×4); low is radio red, microwaves green, infrared blue. Draft 26 from that; the words now name some wrong colours: suggested re-wordings in bold in `video/scripts/wavelengths-take6-2026-12-05.md`. **Waiting on the author:** a re-record (or keep take five's words), then the full render and a re-upload over FSoNtlTr4vw for Jan 12. 2026-12-06: the 408 MHz glow now spread along the line of sight (it sat on one hull just outside the 21 cm hydrogen's, a false double hull in the radio); the log part's radio changes a little, no draft made of it yet.

## Waiting on the author

- **The Big Bang as a cooldown (2026-12-21)**: the author wants to record it now. The tour's ten Big Bang texts, the
  paper's intro (the author: "the reason I decided to do it all") and a suggested script (about 590 words, five
  minutes, ends at the present) are in an editable doc: https://claude.ai/artifact/BYperdCvQYTTyozoT4knR3. Open: the
  length (a Short needs about 380 words) and whether the future steps go in. Nothing recorded or built yet.
  **Spoken draft recorded 2026-12-21** (rec104 15:15 and rec105 4:49, a ramble with notes on what to draw, "a coherent
  story that you can record later"): cut into one story, `video/long-04-big-bang/edl.py`, 5:13, the audio sent in the
  chat; fact check and the author's drawing notes in `video/sources/2026-12-21/NOTES.md` (nothing wrong, six lines
  imprecise, with re-wordings); a storyboard of 26 panels (14 for part 1, 12 for part 2) in `video/plans/big-bang-storyboard.html`. No scene, no take
  folder under public/narration yet. **Waiting on the author:** the storyboard, and the take to record properly.
  **The author's direction, 2026-12-21 (dictated after the first storyboard):** dot on the dark, into white for
  infinity, the grid, the grid separating to black, one thin Planck density line; then the real triangle turned so
  every density line is vertical and time runs across them, the black hole line and the Compton line drawn at "nothing
  can be beyond this line", and the triangle itself expanding (black outside, the chart's background only inside, a
  very bright front edge); then the 3D fields of little balls as in zero-to-Planck (layers first, then the expansion),
  a ripple named a quark, and **the same clumping animation several times, zooming out**: quarks, protons, nuclei,
  atoms (light comes out), molecules (bonds), stars and planets; then the triangle in 3D, along the Compton line to the
  proton and up the density line; ends with biology, "the first part". Script draft 2 (about 540 words) is in the doc
  and the storyboard has 22 panels in that order. Told the author: quarks sit in the strong field, not the
  electromagnetic one (each clumping gets its own force); the first molecules (HeH+, H2) need no stars.
  **The chart in 3D, first pass (2026-12-21, the author: "everything on the video will be done in 3D, similar to …
  the 0 to Planck … the chart as we know it, rendered in 3D"):** `src/narr-chart3d.js` (three.js; a scene asks for it
  with `chart3d: true`; cues `cam3`, `lines3`, `front3`, `ground3`, `grid3`, `ripple3`, `layers3`, `objs3`, `hl3`,
  `clump3`, `label3`, `dot3`, `white3`, all described in the module's header), the scene
  `src/narration-scenes/long-04-big-bang.js` and the take folder `public/narration/long-04-big-bang` (take 2's cut as
  a stand-in voice, landscape). Twelve stills in `video/long-04-big-bang/shots/`, also in the storyboard. Works: lines
  drawing from the corner and rippling at any zoom, the three colour layers, the front of the moment's density with
  the chart lit behind it, live particles and atoms floating over their places, the ring and name on a new thing, the
  clumping move (quarks, nuclei, atoms, molecules, stars). Not done: the grid of space separating in the opening, the
  whole-chart framing (pictures pile up far away), words lying flat on the ground, sound and music, any draft render.
  **The ground in four sheets (the author, later 2026-12-21: "I want the background itself to be in a ripple … separate
  those in 3 different layers at different heights, and each of them is a separate channel on the CMYK. The K … being
  the furthest down … and then we merge them again"):** the chart's ground is four rippling sheets (cyan, magenta,
  yellow, black lowest) that add up to the chart when together; `layers3` lifts them apart, each in its ink's colour,
  and the lines ride the top three. Stills `shots/04a…04c`. From straight above the top sheet covers the others: the
  camera has to look at an edge (the corner, or the front) for the four to read.
  Take 2's cut still has a restart at 0:38 ("and then for some reason we can't quite and then from so"): it goes with
  the re-record. **The 3-minute script (418 words) is in `video/scripts/recording-scripts.md`: waiting on the author's
  take 3.**
  **Take 2 recorded 2026-12-21** (rec106, 15:30): cut to 4:15 (`video/long-04-big-bang/edl.py`; the draft's cut is
  `edl-rec104.py`), the audio sent in the chat, fact check and the take's drawing notes in NOTES.md, the script as cut
  in `recording-scripts.md`, the storyboard's triangle redrawn at its real angles. **Told the author, waiting:** two
  lines worth a re-take ("space-time simply breaks down anything over this line"; "anything outside this triangle is
  beyond our comprehension"). No scene built yet.
- **This is a temperature chart, recorded again 2026-12-18** (rec101, sent in the chat, another room): cut to 2:05,
  restarts out, the mix sent, four cues re-anchored (the plasma mark now at 10,000 K), a draft rendered and sent.
  Notes and fact check: `video/sources/2026-12-18/NOTES.md`. **Waiting on the author:** the draft; "the same" or the
  earlier try's "basically the same" for Celsius and Kelvin.
- **From zero to bang, recorded again 2026-12-18** (rec102, sent in the chat): cut to 2:40 (about 2:54 with the end
  card, inside a Short), restarts out, a hum in the second half of the take filtered (about 40 Hz and its octave), the
  cues re-anchored, the mix sent, a draft rendered. **Waiting on the author:** the draft; whether the hum is gone to
  the ear; "What can turn one quark into another" (kept) or the last try's "What decides which kind of a quark will be".
- **The Lower Limit's lines and the 137 line, recorded 2026-12-18** (rec103): the opening is usable; the author asked
  for the joins again with context (`video/scripts/to-record-2026-12-18-joins.md`, sent), no cliffhanger at the end,
  and a new line following the neutron star's density down to the proton and neutron. "Exactly 137" is wrong (137.036):
  "about 137" on the sheet. **Waiting on the author:** the second recording of the joins; then the cut
  `long-03-lower-limit` gets the voice in place of the captions. The Wavelengths re-record is dropped (the author,
  2026-12-18: the version on YouTube is correct).
- **Recording sheet of 2026-12-18**: `video/scripts/to-record-2026-12-18.md` (This is a temperature chart; From 0 to
  Bang trimmed to about 435 words; The Lower Limit's opening, four joins and closing; the 137 line for The Periodic
  Table in two lengths, with what comes out of the Short for it: palladium, oganesson's "fraction of a second", "And
  that keeps happening"; Wavelengths with the new colours, optional; one Hexagon diary line). The Hexagon diary
  recording "sent while travelling" was not found. On main (f959172a): electron and hydrogen positions with three
  decimals, so the fine-structure arrow's ends are 137 times apart.

(nothing else)

## Done recently

- (done 2026-12-02) **Powers of Ten, the fresh take**: approved by the author; the upload scheduled for Tue 12-15
  (rZKoOkt1ujg, rendered 2026-12-01 02:26 from the re-timed zoom) already plays it, so no re-render.

## Later

- **"Up the thermometer", first take cut (2026-12-09)**: `short-10-thermometer`, the author's take of the same day
  (rec90 + rec91), 4:37, audio sent in the chat; a first scene on a **turned chart** (the scene's `turn`: the Compton
  line upright, the black hole line a flat ceiling, a "glows in" wavelength ruler on the right, the author's asks).
  Notes, fact check and the answers to the questions asked in the take: `video/sources/2026-12-09/NOTES.md` and the
  script doc. **Waiting on the author:** the "seen in a lab … hottest and coldest on Earth" lines moved to the quark
  soup (true there, wrong at the electroweak step); the lines to re-record (strong force, the Higgs, "a thousandth of
  a proton", "reached this energy in collisions", an opening line); Short or long. **Not built:** the sample window
  (matter coming apart), echoes of the forces video's simulations, the W/Z losing their weight, the force count.
  - **Draft 2, bare view (2026-12-09, sent in chat)**: the author on draft 1: remove the grid, density lines, dots; keep
    only the fractal background, the temperature axis and the wavelength axis, a sine wave; start close on 0 to 100 °C
    with the log sub-lines, zoom out a little, climb slowly. Built as the scene's `bare: true` (docs/narration.md),
    commit 6c1b08dc. The author also wants in the script: the photon as a particle, two photons becoming an electron,
    the lines of equal mass and equal size through the electron (and the atoms' line: the chart as a map of density),
    how particles turn into each other (the chart's decay / made-of lines), carriers of forces with the water metaphor,
    the Higgs; "probably two different videos". Proposed in the script doc (draft 4): video 1 ends at the quark soup
    (already recorded, about 2:50), video 2 starts again at the electron and climbs to the Planck temperature (a first
    script to record is in the doc). **Waiting on the author**: is the split right; °C up to 10,000 then kelvins, or °C
    all the way. Not built yet: the chart coming back for video 2 (electron point, the two lines, particle lines).
  - **Draft 3 (2026-12-09, sent in chat), commit 986bf7b6**: the author on draft 2: "this is not a log scale" (0 to
    100 °C alone reads as an even scale: the opening now shows about −70 to 330 °C so the steps close up), "the axis
    should be on the point between dark and lighter background" (done, the chart's own edge sits under the axis), and
    "lots of long silences between and inside phrases, add to the pipeline to remove them" (`video/tools/build.py`
    has a last `SILENCE` pass now, on by default: 4:37 became 4:03). The author will record again anyway.
    Two images made for the author in `video/plans/up-the-thermometer/`: `ladder.png` (states of matter melting and
    freezing up the axis) and `particles.png` (how particles turn into each other, arcs up on the left and down on
    the right; drawn by `particles-chart.py`). **Waiting on the author**: the two-video split, °C or kelvins, and
    whether the particle chart is what they meant.
- **"Up the thermometer"** (the forces merging): outlined 2026-12-07 in `video/plans/up-the-thermometer.md` (the
  author's plan: from the water window up to the apex, things coming apart and the forces merging; then the Big Bang
  as a cooldown; then Planck units). Not recorded, nothing built. **Draft 2 (2026-12-09)** is the author's spoken draft made into one script, in the doc, with its fact check; about 780 words (six minutes), length open. Editable script draft:
  https://claude.ai/artifact/6atjbCcyBXGGUvvPDjbVkA. **Waiting on the author:** the outline's open
  questions (the opening, Short or longer, the heat-capacity line) and whether to fix the chart's LHC temperature
  arrow (1.5 × 10¹⁷ K is a collision energy; the hottest matter made is about 5 × 10¹² K).
- **Atoms as orbital clouds** (the author, 2026-12-08: "we're going to have to re render everything that uses
  atoms now"; then "let's switch it … schedule the full render for tonight"). The model: `public/hopf/atom-cloud.js`
  (dots and fibres on the orbitals' shapes, a nucleus of three-colour protons and grey neutrons inside), on by default
  (`?atomclouds=0` the old atoms): the chart's atoms (`src/hopf-icons.js`), the Periodic Table's 118 elements
  (`src/narration-elements.js`: clouds on the chart at the icons' size, the plain coloured circles on the tables, where
  the talk is about the colours), the site's eight stills (`scripts/atom-cloud-icons.mjs --apply`, on `video` only), and
  the zoom's DNA strand and hydrogen (`tools/powers-of-ten/guanine-approach.js` in the zoom's checkout, uncommitted
  there like the rest of the zoom; `?atomstyle=0` the fuzzy balls). **Tonight's full render, in release order:** the zoom
  (Dec 15), The Periodic Table (Dec 29), The Smallest Anything Can Be (Jan 5). **Then:** a look at each render, and the
  three uploads replaced (dno0OV3thpA / F19Tu9LWj-w / AThvq9voosc) once the author approves. Not redone: the
  chromatin pictures further out in the zoom (generated plates), the molecules on the chart (water, glucose, DNA).
  **After the drafts (the author, 2026-12-08):** the Periodic Table's elements are dots again unless an atom is over
  about 64 px on screen ("every atom looks like a ball … too crowded … use dots here"; the chart's own named atoms
  are still clouds, to ask); the zoom's hydrogen shows through the atoms in front and grows into view, its lines fade
  and its dots shrink and go round the proton on the way in (to ask: enough dots once inside?).
- **Publishing on X** (the author, 2026-12-08, has Premium): Shorts as videos on X, long ones as links to YouTube,
  the post's text decided at each scheduling. `scripts/x-publish.py` (OAuth 2.0, keys and token in
  `~/.config/x-publish/`) is signed in as @avsa with posting and media permission (2026-12-08; the app's callback is
  `http://127.0.0.1:8721/callback`). Nothing posted yet: each post needs an agreed text and the author's go-ahead.
  **For the author:** rotate the Client Secret and Consumer Key after the first post (they passed through the chat).
- **This is a temperature chart** (`short-11-temperature-chart`, the split's first video): rec95 cut to 2:14. Second
  draft after the author's notes of 2026-12-11: rulers on dark panels (black 80%) that cut the chart with each "also
  a … chart" (temperature, wavelength, energy, mass in eV/c² and grams, size); the chart opens at "never a
  one-dimensional chart" (only mass and size stay); proton, nuclei, hydrogen, helium, a water molecule off the line;
  the turn; humans; the three corners pointed at (now, heat death, the beginning); history diagonals. Draft 7 (2026-12-11): voice re-cut (life "in this range", "its size was proportional to its wavelength", "rotated chart"
  out; 2:10); a magnifier dial on the line that goes to what is mentioned; one mass axis; big axis names; only
  particles named after "mass chart"; the chart's own axes back after the turn; Space X-plorers. Waiting for the
  author's look.
- **How the forces melt** (`short-12-forces-melt`, the split's second video): recorded again 2026-12-11 (rec98) and
  cut to 2:52, voice sent. Its scene is built from the author's spoken directions in the take
  (`src/narration-scenes/short-12-forces-melt.js`: a fish of circles, the proton in the strong field's dent, the fields
  joining in white, a slow turn into the triangle at the ceiling, the app's Big Bang at the end) and a 720p draft sent.
  To confirm: the fields' colours (the scene uses the Dance of the Forces': strong yellow, weak violet; the take also
  says "red is the strong, yellow is the weak"). Rough: the last pull-out stops short of the whole triangle.
  Asked: a phrase on what the weak force does.
- **2026-12-12, both recorded again.** This is a temperature chart: rec100 cut to 2:07, in place, draft sent. From
  zero to bang (`short-12-forces-melt-3d`, the 3D take; the flat take keeps rec98): rec99 cut to 3:10, cues anchored
  to the new wording, the fish's forces as three arrows, draft 19 sent (3:17 with the end card). **Waiting for the
  author:** which lines come out to fit a Short's 3:00 (about 19 s), and whether "Its waves running forever…" stays
  (the take says "I think we can take out that last phrase" before re-recording it). The mixer now de-esses every
  new mix (a viewer's note on The Black Hole Slope); the three videos queued for X carry it, YouTube uploads untouched.
- **Pinned 2026-12-13: From zero to bang and This is a temperature chart.** The author likes the script and draft 20
  (flat 3D arrows and names for the fish, nine borders with their names lying over the waves), finds the recording
  "terrible" and will record again: nothing more on either until the new take. Still open then: the length (3:17,
  over a Short's 3:00) and the "Its waves running forever…" line.
- **Long video 3, The Triangle of Everything: The Lower Limit** (the author, 2026-12-13: planned from the Shorts,
  from The Microscopic World to the heat death; the two videos above begin the next part). Plan and one transcript:
  `video/scripts/long-03-lower-limit-from-shorts.md` (five chapters, 12:31, about 11:25 without the Shorts' intros).
  The author, 2026-12-13: joined from the cuts, wavelengths in, out after The Coldest Temperatures. **Draft 1 sent**
  (12:04: the Shorts' intros and end cards out, four suggested lines as captions only, each chapter's music running
  into the next). The author: "Long videos are horizontal not vertical": **draft 2** is the 16:9 cut
  `long-03-lower-limit` (`video/cuts/`, the same joins and lines). **Waiting on the author:** draft 2.
- **The Coldest Temperatures: ready to upload, not uploaded** (2026-12-13). It had no entry in `video/youtube.json`
  and no thumbnail, so nothing ever uploaded it. Both made now (title "The Coldest Temperatures", the scene's blurb,
  the fire as the thumbnail, Tue 2027-01-19 06:00, the Tuesday after Wavelengths). The upload itself was refused by
  the session's permissions: **waiting on the author** to allow it or run
  `~/.config/youtube-upload/venv/bin/python scripts/youtube-publish.py --only short-08-coldest --render-audio --upload`.
- **Up to the Higgs boson** (`short-10-thermometer`): rec94 ("From zero to higgs.aifc"), restarts out, now cut to 2:55
  to fit a Short (13 lines out: the proton off the line, life, "many kinds of fields", bonds, fire's second line;
  the 3:40 cut is `edl-rec94-full.py`). Circles go to their nearest place between water, ice and the square.
  The author's other plan, two videos (the chart's four rulers; the forces, up to the Planck temperature): scripts in
  `video/plans/thermometer-two-videos.md`. **The author chose the split (2026-12-10)**: A ends with the proton breaking
  the one-line chart, which opens, turns 45° and becomes the triangle (second script and storyboard in that file); B
  is the waves and forces. Waiting for the author: their edits to the scripts, then a recording of each. To build for
  A meanwhile: rulers that stay and narrow the window, grams beside eV/c², the two-marks proton, the 45° turn.
- **Up the thermometer, new script** (the author's three spoken plans, 2026-12-10): the current one is
  `video/scripts/thermometer-take4-2026-12-10.md` (fields: free, thick, frozen; ends on the Higgs dent), waiting for the
  recording. Storyboard `video/plans/thermometer-storyboard.md`, first pictures in `src/narr-fields.js` (seen in
  `tools/thermo-storyboard.html`, not wired into the scene; weak spots listed in the storyboard). Before it:
  `video/scripts/thermometer-take3-2026-12-10.md` (four times "this is also a … chart", ends on the Higgs, no turn;
  take2 is the earlier version) (water to the Higgs in one video, the plan's numbers corrected, the
  pictures listed). **Waiting for:** the author's recording. Then: the new ball scenes (liquid with a surface wave,
  crystal, boiling top, blue force arrows, boat, nucleus, quarks).
- **Gluon range on the chart** (the author, 2026-12-10: "add the gluon range. It starts as a line and it goes up until
  one reasonable point and we just fade it … soft gluon or hard gluon label"). `GLUON_RANGE` in `src/data.js`,
  `drawGluonRange` in `src/main.js`: drawn as an object's dot stretched into a line (the author, 2026-12-10: "same
  thickness as every other dot … one rounded cap … the other fades out … a little above or below the line"; before
  that a band, then a dashed line), in the particles' colour, just beside the Compton line, from where protons melt
  (155 MeV) up, full to 5 GeV, faded out by 1 TeV; named like an object, "Soft gluons" / "Hard gluons" zoomed in;
  a click opens `content/descriptions/gluon.md`
  (my text, for the author to edit). Not drawn in videos. On `video` only, **not deployed**.
- **Photon icons in the video's seven colours** (the author, 2026-12-10: "update the site's icons for the wavelengths
  based on the wavelength video, the seven rainbow pieces (with a bit of leak)"). All fourteen photon icons redrawn by
  `scripts/spectrum-icons.mjs` (the take's own explorer at 134 s, each band's colour in focus, leak 0.55; the seven
  spoken ones on their colour, the six in between leaning to a neighbour; X-rays twice as bright), sources in
  `content/icons/src/spectrum/`, converted with `unscreen-icons.mjs --again`. On `video` only: the site shows them
  once `video` is merged into `main`. To ask: the six in-between ones (the author named seven).
  2026-12-10, the author: "Visible light icon can be just visible light": that one is now the sky and Earth in their
  own colours, not the seven colours' green.
- **States of water opened off screen** (the author, 2026-12-10: "not clickable, or the click isn't working"): the
  tap did open the panel, but it sits in map space left of the bracket, out of view (all of it on a phone). The pill
  now flies the view to the panel (`frameWaterPhasePanel` in `src/main.js`). On `video`; live with the next deploy.
- **X: "Also on YouTube:" reply** (the author, 2026-12-09: "always add a second comment with a link to the YouTube
  video saying 'Also on YouTube:'"). Each entry of `~/.config/x-publish/queue.json` carries `youtube` (the video's id);
  `x-publish.py queue --run` (launchd `com.triangle.x-queue`, daily 8:30) posts the entry, then the reply under it. A
  post whose text already has the link gets none; a video not public yet gets its reply on a later run. Done for the
  Dec 9 Super-Jupiter post. Open: the hexagon coastline entry (Dec 16) has no YouTube id yet.
- **X: the author's own scheduled posts get the reply too** (the author, 2026-12-10: "write a script to add the
  YouTube link"). A queue entry with `find` (how the text starts) posts nothing: once X has sent the post, the run finds
  it among the account's latest posts and replies "Also on YouTube: …". Entries: Dec 17 (Is Our Universe a Black
  Hole?), Dec 18 (The Furthest Light), Dec 29 (The Periodic Table). The launchd agent now runs at 8:30 and 10:30, the
  second run for posts X sends after 8:30.
- **X: no weekend posts** (the author, 2026-12-09). The queue never posts an entry dated a Saturday or Sunday (it lists
  it as "weekend"). Moved: dark matter Dec 12 → Mon 14, Largest Structures Dec 13 → Tue 15, the zoom Dec 19 → Mon 21.
  2026-12-10, the author: Dance of the Forces to the next day and the rest pushed forward, one post a day: hexagon
  coastline Wed 16, Dance Thu 17, Upper Limit Fri 18, Outer Limit Mon 21, the zoom Tue 22.
  **The order (the author, 2026-12-10):** "There's a canonical order for the posts … the one we use in the long and
  it's how we ordered them in YouTube": the order of `video/youtube.json`. So: Black Hole Slope Fri 11, dark matter
  Mon 14, Largest Structures Tue 15, (hexagon coastline Wed 16), Is Our Universe a Black Hole? Thu 17 and The Furthest
  Light Fri 18 (the author's own scheduled posts on X, moved there from Dec 14 and 15 on 2026-12-10; they get no automatic "Also on YouTube:" reply), Dance Mon 21, Upper Limit Tue 22,
  Outer Limit Wed 23, the zoom Thu 24.
  **Open:** which of the author's two posts "Meet our second edge of our triangle…" replaces; "Tiling a sphere"
  (public Dec 9) has no X post or text.
- **X catch-up** (the author, 2026-12-08: "Post a new one every day on the order they were published on youtube
  until they sync", and the author chooses each text). Daily from Dec 9: Super-Jupiter Vertical, Dec 10 Life and Death
  of Stars, Dec 11 Black Hole Slope, Dec 12 dark matter, Dec 13 Largest Structures, Dec 14 Is Our Universe a Black
  Hole? and Dec 15 Furthest Light (both the author's own scheduled posts, moved), Dec 16 Dance of the Forces, Dec 17
  Upper Limit and Dec 18 Outer Limit (YouTube links), Dec 19 the zoom; then same day as YouTube (Periodic Table post
  moved to Dec 29; swap in the new render). The published masters of the early Shorts are not on disk (only 720p
  previews, Super-Jupiter's an older 1:43 cut): each needs its file from YouTube or a re-render before posting.
- **Two iCloud files (0.85 GB)** for the author to remove by hand.
- **Draft 4** (2026-12-09, 8284b9c2): every decade of kelvins in blue, 0/100/1,000/10,000 °F in orange, the opening 90 to 1,200 K.
- **Draft 5, the little balls** (2026-12-09): the author's spoken plan for video 1: a simulated box of water under the mid-frame
  reading (src/narr-balls.js, `bare: { balls: true }`): ice block, puddle, steam, atoms, plasma, nucleons, quarks, photons as wave
  packets, pairs past 3 billion K. Fact check of the plan in video/sources/2026-12-09/NOTES.md. Waiting on the author: the look of
  the balls, the script in the doc (draft 5), then the new recording. Not built yet: the chart's turn at the electron (mass one way,
  size the other), the water-wave picture for force carriers.
- **Draft 6, the new recording** (2026-12-09 14:35, rec92 "From 0 to higgs", iCloud): video 1 recut from it, 3:14, 38 clips
  (edl.py; the first take's cut kept as edl-first-take.py for video 2). No wave packets ("I don't like the little waves wiggling
  out"). Fact check in NOTES.md. To do, the author's ask: reuse the Dance of the Forces animations in the box, with the temperature
  and wavelength scales. Also open: the chart's turn at "climbing a diagonal of a chart of mass and size"; 14 s over a Short.
- **Draft 7, circles and the reveal** (2026-12-09, the author: "no cup, no red wave, no labels on top, just the thermometer line,
  the wavelength axis and the infinite circles in the background … Cold ice shakes too much"; "two diagonal lines coming out of the
  electron wavelength then we rotate it to reveal the real chart"): the simulation fills the frame behind the rulers in the Dance of
  the Forces' look (src/narr-balls.js), ice nearly still; on "Here we have mass / size" the two lines leave the electron's point and
  the chart turns upright (cues' `reveal`, `turn.point`), then turns back for the nuclei. Waiting on the author's look.
- **Draft 8, slower circles, labels, the held lines** (2026-12-09 evening, the author: "everything is moving too fast … flow into
  each other as a fluid … waves of compression … more labels … first show the two orthogonal lines, then after a few seconds
  rotate"): commit 48be0ba4, draft sent in the chat (3:10). Two repeated tries cut (CTC check). Waiting for the author's look.
  Open: 10 s over a Short; two lines to re-record ("carries a boat", "a billion degrees"). Notes: `video/sources/2026-12-09/NOTES.md`.

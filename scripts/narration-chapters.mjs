// A long video made of chapters, each its own take with its own page (scenes whose settings can't share one): one mix over all of
// them, each chapter's picture rendered apart, then the pictures joined under it.
//
//   node scripts/narration-chapters.mjs long-06-temperature --mix             # the sound: output/narration/<name>/mix.m4a
//   node scripts/narration-chapters.mjs long-06-temperature --render [--full]  # the pictures (a 720p draft unless --full), and the film
//   node scripts/narration-chapters.mjs long-06-temperature --join            # only the last step again
//
// video/chapters/<name>.json: takes, and the music ({ track, take, at, offset, fadeIn, fadeOut, gain }, `at` seconds into that take).
// The dev server on :5184 (URL=), Google Chrome (CHROME=), PYTHON as for narration-sound.mjs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import puppeteer from "puppeteer-core";
const name = process.argv[2], has = (k) => process.argv.includes(k), URL = process.env.URL_BASE || "http://localhost:5184";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", FPS = 30;
const spec = JSON.parse(fs.readFileSync(`video/chapters/${name}.json`)), dir = `output/narration/${name}`, full = has("--full"), pics = full ? "output/videos" : "output/videos/drafts";
fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(pics, { recursive: true });
const run = (c, a, o = {}) => execFileSync(c, a, { stdio: "inherit", ...o });
// each chapter lasts a whole number of frames, in the sound as in the picture
const W = spec.takes.map(t => JSON.parse(fs.readFileSync(`public/narration/${t}/words.json`))), last = W.length - 1;
// (`tail: [s, …]`: a take that runs on that long under the dissolve, so its picture does not stop there)
const len = W.map((w, i) => (i === last ? w.duration : Math.round((w.duration - (spec.tail?.[i] || 0)) * FPS) / FPS)), at = len.map((_, i) => len.slice(0, i).reduce((a, b) => a + b, 0));
if (has("--mix")) {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--use-angle=metal", "--mute-audio"] });
  const TL = await Promise.all(spec.takes.map(async t => { const p = await b.newPage(); await p.goto(`${URL}/?narrate=${t}&render=1`, { waitUntil: "load", timeout: 120000 }); await p.waitForFunction("window.__narr", { timeout: 120000 }); return p.evaluate("window.__narr.timeline()"); }));
  await b.close();
  const sound = TL.flatMap((tl, i) => (tl.sound || []).map(c => ({ ...c, s: c.s + at[i], e: c.e + at[i] })));
  const music = spec.music.map(({ take = 0, lift, ...m }) => ({ ...m, at: Math.max(0, at[take] + m.at), ...(lift ? { lift: lift.map(([k, from, to, dB]) => [at[k] + from, at[k] + to, dB]) } : {}) }));
  fs.writeFileSync(`${dir}/timeline.json`, JSON.stringify({ credits: TL[last].credits, sound, music }));
  run("ffmpeg", ["-v", "error", "-y", ...spec.takes.flatMap((t, i) => ["-i", `public/narration/${t}/${W[i].audio}`]), "-filter_complex",
    spec.takes.map((_, i) => `[${i}]apad,atrim=0:${len[i]},asetpts=N/SR/TB[a${i}]`).join(";") + ";" + spec.takes.map((_, i) => `[a${i}]`).join("") + `concat=n=${W.length}:v=0:a=1[o]`, "-map", "[o]", "-c:a", "aac", "-b:a", "256k", `${dir}/audio.m4a`]);
  fs.writeFileSync(`${dir}/words.json`, JSON.stringify({ audio: "audio.m4a", duration: at[last] + len[last], words: W.flatMap((w, i) => w.words.map(([x, a, e]) => [x, +(a + at[i]).toFixed(3), +(e + at[i]).toFixed(3)])) }));
  run(process.env.PYTHON || "python3", ["scripts/narration-sound.py", dir, `${dir}/timeline.json`]);
}
if (has("--render")) for (const t of spec.takes) run("node", [JSON.parse(fs.readFileSync("video/zoom-takes.json"))[t] ? "scripts/render-zoom-queued.mjs" : "scripts/narration-render.mjs", t, "--url", URL, "--workers", process.env.WORKERS || "4", ...(full ? [] : ["--subframes", "1", "--dpr", "1.6666667"]), "--chrome", CHROME, "--out", `${pics}/${t}.mp4`]);
if (has("--render") || has("--join")) {
  const n = len.map(l => Math.round(l * FPS)), out = `${pics}/${name}.mp4`;
  // `dissolve: [s, s, …]`: the last picture of a chapter melts into the next over that long, after the join (0: a plain cut); the length stays
  const D = spec.dissolve || [], v = spec.takes.map((_, i) => `[${i}:v]${i === last ? "" : `tpad=stop=90:stop_mode=clone,trim=end_frame=${n[i] + Math.round((D[i] || 0) * FPS)},`}settb=1/${FPS},setpts=N,fps=${FPS},format=yuv420p,setsar=1[v${i}]`);
  let prev = "v0", frames = n[0]; for (let i = 1; i <= last; i++) { const d = D[i - 1] || 0, o = `j${i}`; v.push(d ? `[${prev}][v${i}]xfade=duration=${d}:offset=${frames / FPS}[${o}]` : `[${prev}][v${i}]concat=n=2:v=1:a=0,settb=1/${FPS},fps=${FPS}[${o}]`); prev = o; frames += n[i]; }
  run("ffmpeg", ["-v", "error", "-y", ...spec.takes.flatMap(t => ["-i", `${pics}/${t}.mp4`]), "-i", `${dir}/mix.m4a`, "-filter_complex", v.join(";"),
    "-map", `[${prev}]`, "-map", `${W.length}:a`, "-c:v", "libx264", "-preset", "medium", "-crf", full ? "16" : "20", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", out]);
  console.log(out);
}

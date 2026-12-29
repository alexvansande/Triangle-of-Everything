// Render a narrated tour (src/narration.js) to a 1080×1920 MP4.
//
//   npm run dev                                   # in another terminal
//   node scripts/narration-render.mjs short-01-hook [--from 0] [--to 60] [--fps 30] [--workers 3] [--out narration.mp4]
//          [--subframes 4] [--shutter 0.5] [--no-fractal] [--dpr 2.5]
//
// The fractal background (src/bg-noise.js) needs WebGL2: the renderer checks for it first and
// stops if this Chrome has none (--no-fractal renders without it). Its clouds evolve by the
// narration's t, so every worker draws the same frame for the same t.
//
// Frame-exact: the page runs on a virtual clock (performance.now, Date.now,
// requestAnimationFrame, setTimeout and CSS animations are all stepped by
// this script), and every frame is window.__narr.renderAt(t) — the same
// pure function the live player uses. The range is split across workers
// (parallel browsers), each writing a segment; the segments are joined and
// the take's audio is muxed in.
//
// Motion blur, on everything that moves: each output frame is the average of
// --subframes renders spread over --shutter of the frame's time (default 4 over
// half a frame, a film camera's 180° shutter), so a whip or a drawing arrow
// smears along its own path while anything still stays sharp. --subframes 1
// turns it off (4× faster).

import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CLOCK_SHIM } from "./narration-clock.mjs";

const args = process.argv.slice(2);
const take = args[0] && !args[0].startsWith("--") ? args[0] : "short-01-hook";
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const BASE = opt("url", "http://localhost:5173");
// a take over the powers-of-ten zoom (video/zoom-takes.json): where its zoom is served (scripts/render-zoom-queued.mjs)
const ZOOM = opt("zoom", null);
const FPS = +opt("fps", 30);
const WORKERS = +opt("workers", 3);
const SUB = Math.max(1, Math.round(+opt("subframes", 4)));
// --adaptive (default on with sub-frames; --adaptive 0 for every frame in full): a frame where
// nothing moves across the shutter gets one capture, not SUB of them. Two tiny captures at the
// shutter's ends decide: if under 0.1% of their pixels change, the average would be that one
// picture anyway. Captures are JPEG (q 95) by default, ~3× faster than PNG (--capture png);
// averaging the sub-frames smooths the JPEG grain. Most frames hold or glide, so this is several
// times faster than blurring every frame (2026-10-27: 95% of the time was the PNG captures)
const ADAPTIVE = opt("adaptive", "1") !== "0";
const CAPTURE = opt("capture", "jpeg");
const SHUTTER = +opt("shutter", 0.5);
const OUT = path.resolve(opt("out", `narration-${take}.mp4`));
const CHROME = opt("chrome", "/opt/pw-browsers/chromium-1194/chrome-linux/chrome");
// 432×768 CSS px × 2.5 = 1080×1920; a long cut asking for "landscape" (words.json "stage"): 768×432 × 2.5 = 1920×1080, the page exactly the stage (the 16:9 stage fills its width)
const meta = JSON.parse(fs.readFileSync(`public/narration/${take}/words.json`, "utf8"));
if (!ZOOM && JSON.parse(fs.readFileSync("video/zoom-takes.json", "utf8"))[take])
  throw new Error(`${take} lays the powers-of-ten zoom under the chart: render it with scripts/render-zoom-queued.mjs`);
const WIDE = meta.stage === "landscape";
// --dpr: pixels per CSS pixel (2.5 = 1080p); a draft takes 5/3, the site's own 720×1280 (scripts/narration-draft.sh)
const DPR = +opt("dpr", 2.5);
const STAGE = WIDE ? { W: 768, H: 432, pad: 0, dpr: DPR } : { W: 432, H: 768, pad: meta.renderOnly ? 0 : 36, dpr: DPR };
const TMP = fs.mkdtempSync(path.join(path.dirname(OUT), ".narr-render-"));

// Installed before any page script: a clock that stands still until freeze() (scripts/narration-clock.mjs).


// every worker's Chrome, closed if the render is stopped: killing only this process left them
// running, orphaned and still drawing, which starved the next render (2026-10-27)
const browsers = new Set();
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sig, async () => {
  await Promise.allSettled([...browsers].map(b => b.close()));
  process.exit(130);
});
// A stall guard (2026-11-10: a render of the forces Short hung from 23:50 to 05:53 and held up every take behind it):
// each worker notes when it last finished a frame; one that hasn't for NARR_STALL_MIN minutes (20: a cold start of the
// powers-of-ten zoom can take ten) stops the whole render with where each worker was, so the round goes on to the next
// take instead of waiting for hours.
const STALL_MS = 60000 * +(process.env.NARR_STALL_MIN || 20);
let stalled = false;   // a Chrome that finishes starting after the guard has closed the others closes itself
const progress = new Map();   // label → { at: last frame finished (ms), t: its time in the take, n: frames done }
setInterval(async () => {
  const now = Date.now(), stuck = [...progress].filter(([, p]) => !p.done && now - p.at > STALL_MS);
  if (!stuck.length) return;
  console.log(`STALLED: ${stuck.map(([l, p]) => `${l} no frame for ${Math.round((now - p.at) / 60000)} min (at t=${p.t.toFixed(2)}s, ${p.n} frames done)`).join("; ")}`);
  stalled = true;
  console.log(`workers: ${[...progress].map(([l, p]) => `${l} t=${p.t.toFixed(2)}s ${p.done ? "done" : `${Math.round((now - p.at) / 1000)} s since its last frame`}`).join(", ")}`);
  await Promise.allSettled([...browsers].map(b => b.close()));
  process.exit(3);
}, Math.min(30000, STALL_MS / 2)).unref();
async function renderRange(t0, t1, file, label) {
  progress.set(label, { at: Date.now(), t: t0, n: 0 });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    // WebGL for the fractal background (bg-noise.js): on the GPU if Chrome will use it, else
    // Chrome's software GL (SwiftShader), which recent Chromes no longer fall back to by themselves
    protocolTimeout: 900000,   // a page booting the powers-of-ten zoom can hold one call for minutes
    args: ["--no-sandbox", "--mute-audio", "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
      "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
      // every compositor stage done before a capture, and no placeholder for an image still decoding: the Smallest Black
      // Holes' render of 2026-11-10 had a flat rectangle flash for one sub-frame, six times in three minutes, always the
      // same 256-px compositor tile (device x 512-768 from the top), a tile captured before it was rastered (the author:
      // "a rectangle blinking in the top", and glows under objects blinking)
      "--run-all-compositor-stages-before-draw", "--disable-checker-imaging", "--disable-new-content-rendering-timeout",
      "--disable-threaded-animation", "--disable-threaded-scrolling", "--disable-image-animation-resync",
      // the zoom's frame in the page's own process: in one of its own, Chrome 159 lays it out at 1/dpr of its size (2026-12-28: the
      // flight of "A ruler for aliens" filled the top left 60% of a draft)
      ...(ZOOM ? ["--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process"] : [])],
  });
  browsers.add(browser);
  if (stalled) { await browser.close(); return; }
  const page = await browser.newPage();
  let drawAt, pendingAll;   // window.__narr.renderAt and .pending, the zoom's frame with them (set once the page is up)
  await page.setViewport({ width: STAGE.W + 2 * STAGE.pad, height: STAGE.H + 2 * STAGE.pad, deviceScaleFactor: STAGE.dpr });
  page.on("pageerror", e => console.log(`[${label}] pageerror:`, e.message));
  await page.evaluateOnNewDocument(CLOCK_SHIM);
  await page.goto(`${BASE}${meta.renderPage || `/?narrate=${take}&render=1${ZOOM ? `&zoom=${encodeURIComponent(ZOOM)}` : ""}`}`, { waitUntil: "load", timeout: 600000 });   // not networkidle: a close opening view never reports idle
  // a slow start waits (video 5 takes ~80 s to be ready on a busy machine; 60 s failed the render)
  await page.waitForFunction("window.__narr", { timeout: 300000 });
  // a scene over the powers-of-ten zoom (src/narration.js, `zoom`): its frame is another origin (a frozen copy of
  // the zoom's checkout, scripts/render-zoom-queued.mjs), so it's drawn from here, at the same t, while it shows
  let zoomFrame = null;
  const wantsZoom = await page.evaluate("!!document.getElementById('narr-zoom')");
  for (let i = 0; wantsZoom && !zoomFrame && i < 600; i++) {
    zoomFrame = page.frames().find(f => f.url().includes("renderZoom")) || null;
    if (!zoomFrame) await new Promise(r => setTimeout(r, 100));
  }
  if (wantsZoom && !zoomFrame) throw new Error(`[${label}] the zoom's frame never loaded (${ZOOM})`);
  // the zoom boots slowly beside other renders (a worker took over 3 min, past one call's limit): asked every 2 s, for up to 15 min
  for (let i = 0; zoomFrame && i < 450; i++) {
    if (await zoomFrame.evaluate("!!window.__narr").catch(() => false)) break;
    if (i === 449) throw new Error(`[${label}] the zoom never started (${ZOOM})`);
    await new Promise(r => setTimeout(r, 2000));
  }
  drawAt = async (t, extra = "") => {
    const z = await page.evaluate(`window.__narr.renderAt(${t})${extra}; window.__narr.zoomAt?.(${t}) ?? null`);
    if (z != null && zoomFrame) await zoomFrame.evaluate(`window.__narr.renderAt(${z})`);
  };
  pendingAll = async () => await page.evaluate("window.__narr.pending()") + (zoomFrame ? await zoomFrame.evaluate("window.__narr.pending()") : 0);
  // the fractal background needs WebGL2: without it the page quietly shows the plain painting
  // instead (2026-10-28: the videos had no fractal), so say which GL this Chrome has, and stop
  const gl = await page.evaluate(() => {
    const g = document.createElement("canvas").getContext("webgl2");
    if (!g) return null;
    const info = g.getExtension("WEBGL_debug_renderer_info");
    const name = info ? g.getParameter(info.UNMASKED_RENDERER_WEBGL) : "WebGL2";
    g.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  });
  if (label === "w0") console.log(`[${label}] WebGL2: ${gl ?? "none"}`);
  if (!gl && !args.includes("--no-fractal")) {
    await browser.close(); browsers.delete(browser);
    throw new Error(`[${label}] no WebGL2 in ${CHROME}: the fractal background can't draw. ` +
      "Try another --chrome, or pass --no-fractal to render without it");
  }
  // let dust, icons, the first tiles and the fractal background arrive in real time, then
  // finish any crossfade (a worker starting deep in a zoom shows the layer fully up) and stop the clock
  // A worker starts PRE s before its range and plays up to it on the stopped clock: the pictures'
  // pop-in (1 s, on rAF) is over by the first frame, as in one continuous render. Started cold at
  // t0, every picture on screen popped in again at each worker's first frame (the author saw it
  // twice in video 2, 2026-10-29: at the workers' joins, 1:07.7 and 3:23.2)
  const PRE = 2, tw = Math.max(0, t0 - PRE);
  await drawAt(tw, `; window.__narr.settle(${tw})`);
  for (let i = 0; i < 120 && await pendingAll(); i++) await new Promise(r => setTimeout(r, 250));   // (up to 30 s: the proton's traced die takes a few)
  await drawAt(tw, `; window.__narr.settle(${tw})`);
  await new Promise(r => setTimeout(r, 1500));   // the pop-ins started by the cold start finish in real time
  await page.evaluate("window.__vclock.freeze()");
  for (let t = tw; t < t0 - 1e-6; t += 1 / FPS) await drawAt(t, `; window.__vclock.step(${1000 / FPS})`);
  await drawAt(t0, ``);
  const clip = await page.evaluate((id, ownPage) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height, scale: ownPage ? devicePixelRatio : 1 };
  }, meta.renderClip || "narr-layer", !!meta.renderPage);
  // The captures' own session needs the 2.5× screen too: without it the page's devicePixelRatio fell
  // to 1 at the first capture, and every frame after drew its canvases (the live stars, the fractal,
  // the Hopf and Laniakea pictures) and picked its pictures' files for a 768×432 screen, stretched
  // into the 1080p frame (the author, 2026-11-03: the stars still looked SD). The clip's scale is 1:
  // the emulated screen already gives 2.5 pixels per CSS pixel. Not yet for a page of its own (the
  // powers-of-ten zoom, `renderPage`): its WebGL at 2.5× instead of 1× is untested for time.
  const cdp = await page.target().createCDPSession();
  if (!meta.renderPage) await cdp.send("Emulation.setDeviceMetricsOverride", { width: STAGE.W + 2 * STAGE.pad, height: STAGE.H + 2 * STAGE.pad, deviceScaleFactor: STAGE.dpr, mobile: false });
  const W = Math.round(clip.width * (meta.renderPage ? clip.scale : STAGE.dpr)), H = Math.round(clip.height * (meta.renderPage ? clip.scale : STAGE.dpr));
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
    ...(SUB > 1 ? ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`] : ["-f", "image2pipe"]), "-framerate", String(FPS),
    "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS), file],
    { stdio: ["pipe", "inherit", "inherit"] });
  const shot = async () => (await cdp.send("Page.captureScreenshot", { format: SUB > 1 ? CAPTURE : "jpeg", quality: SUB > 1 ? (CAPTURE === "png" ? undefined : 95) : 92, clip, captureBeyondViewport: false })).data;
  // a tiny capture (1/8 size) for the adaptive check
  const tiny = async () => sharp(Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80,
    clip: { ...clip, scale: clip.scale / 8 }, captureBeyondViewport: false })).data, "base64")).removeAlpha().raw().toBuffer();
  const moves = (a, b) => {
    let n = 0;
    for (let j = 0; j < a.length; j += 3) if (Math.abs(a[j] - b[j]) > 12 || Math.abs(a[j + 1] - b[j + 1]) > 12 || Math.abs(a[j + 2] - b[j + 2]) > 12) n++;
    return n > a.length / 3 * 0.001;
  };
  // give arriving tiles, icons and the fractal's textures a moment (real time) — they'd pop in
  // otherwise — then draw the same t again so the frame has them
  const waitPending = async (t) => {
    let waited = false;
    for (let i = 0; i < 8 && await pendingAll(); i++) { waited = true; await new Promise(r => setTimeout(r, 120)); }
    if (waited) await drawAt(t, ``);
  };
  let single = 0;
  const acc = SUB > 1 ? new Uint32Array(W * H * 3) : null;
  const n0 = Math.round(t0 * FPS), n1 = Math.round(t1 * FPS);
  const started = Date.now();
  for (let n = n0; n < n1; n++) {
    const t = n / FPS;
    let frame;
    if (SUB === 1) {
      await drawAt(t, `; window.__vclock.step(${1000 / FPS})`);
      await waitPending(t);
      frame = Buffer.from(await shot(), "base64");
    } else {
      // still across the shutter? one capture (the clock still steps a whole frame)
      let still = false;
      if (ADAPTIVE) {
        const half = 0.5 * (1 - 1 / SUB) * SHUTTER / FPS;
        await drawAt(t - half, ``);
        const a = await tiny();
        await drawAt(t + half, ``);
        still = !moves(a, await tiny());
      }
      if (still) {
        await drawAt(t, `; window.__vclock.step(${1000 / FPS})`);
        await waitPending(t);
        frame = await sharp(Buffer.from(await shot(), "base64")).removeAlpha().resize(W, H).raw().toBuffer();
        single++;
        if (!ff.stdin.write(frame)) await new Promise(r => ff.stdin.once("drain", r));
        progress.set(label, { at: Date.now(), t, n: n - n0 + 1 });
        if ((n - n0) % (FPS * 10) === 0) {
          const done = n - n0 + 1, rate = done / ((Date.now() - started) / 1000);
          console.log(`[${label}] t=${t.toFixed(1)}s  ${done}/${n1 - n0} frames  ${rate.toFixed(1)} fps  eta ${((n1 - n) / rate / 60).toFixed(1)} min  (${Math.round(100 * single / done)}% still)`);
        }
        continue;
      }
      // the sub-frames, centred on t across the shutter, averaged
      acc.fill(0);
      for (let k = 0; k < SUB; k++) {
        const ts = Math.max(0, t + ((k + 0.5) / SUB - 0.5) * SHUTTER / FPS);   // (never before the start: half of the first frame was black, 2026-12-29)
        await drawAt(ts, `; window.__vclock.step(${1000 / FPS / SUB})`);
        await waitPending(ts);
        const px = await sharp(Buffer.from(await shot(), "base64")).removeAlpha().resize(W, H).raw().toBuffer();
        for (let j = 0; j < px.length; j++) acc[j] += px[j];
      }
      frame = Buffer.alloc(W * H * 3);
      for (let j = 0; j < frame.length; j++) frame[j] = (acc[j] + (SUB >> 1)) / SUB;
    }
    if (!ff.stdin.write(frame)) await new Promise(r => ff.stdin.once("drain", r));
    progress.set(label, { at: Date.now(), t, n: n - n0 + 1 });
    if ((n - n0) % (FPS * 10) === 0) {
      const done = n - n0 + 1, rate = done / ((Date.now() - started) / 1000);
      console.log(`[${label}] t=${t.toFixed(1)}s  ${done}/${n1 - n0} frames  ${rate.toFixed(1)} fps  eta ${((n1 - n) / rate / 60).toFixed(1)} min  (${Math.round(100 * single / done)}% still)`);
    }
  }
  const bg = await page.evaluate("window.__narr.bgNoise?.()");
  if (bg?.failed || bg?.lost) console.log(`[${label}] WARNING fractal background: ${bg.failed || ""}${bg.lost ? ` ${bg.lost} GL context(s) lost (frames fell back to the painting)` : ""}`);
  // the live stars (src/star-icons.js): a lost GL context shows the pictures instead (2026-11-08: stars came out as glows)
  const stars = await page.evaluate("window.__narr.liveStars?.()");
  if (stars?.lost || stars?.blankFrames) console.log(`[${label}] WARNING live stars: GL context lost ${stars.lost} time(s), ${stars.blankFrames} frame(s) drew the pictures instead${stars.down ? ", still lost at the end" : ""}`);
  progress.set(label, { ...progress.get(label), done: true });
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  await browser.close();
  browsers.delete(browser);
}

const total = meta.duration + (meta.credits || 0);   // the end credits run on after the last word
const from = +opt("from", 0), to = Math.min(+opt("to", total), total);
const parts = [];
const step = (to - from) / WORKERS;
for (let i = 0; i < WORKERS; i++) {
  const a = from + i * step, b = i === WORKERS - 1 ? to : from + (i + 1) * step;
  parts.push({ a: Math.round(a * FPS) / FPS, b: Math.round(b * FPS) / FPS, file: path.join(TMP, `part${i}.mp4`) });
}
console.log(`rendering ${take} ${from}s–${to}s at ${FPS} fps${SUB > 1 ? ` (${SUB} sub-frames, shutter ${SHUTTER})` : ""} with ${WORKERS} worker(s) → ${OUT}`);
// the workers start a few seconds apart: all of them loading the dev server's unbundled
// modules at once timed out at 8 workers (2026-10-27); the first one warms its cache
await Promise.all(parts.map((p, i) => new Promise(r => setTimeout(r, i * 6000)).then(() => renderRange(p.a, p.b, p.file, `w${i}`))));
fs.writeFileSync(path.join(TMP, "list.txt"), parts.map(p => `file '${p.file}'`).join("\n"));
// the voice with its sound design (narration-sound.mjs) if the take has one; --voice-only for the bare voice
const audio = `public/narration/${take}/${meta.mix && !process.argv.includes("--voice-only") ? meta.mix : meta.audio}`;
await new Promise((res, rej) => spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
  "-f", "concat", "-safe", "0", "-i", path.join(TMP, "list.txt"),
  ...(meta.renderOnly && !meta.audio ? ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"] : ["-ss", String(from), "-t", String(to - from), "-i", audio]),
  "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "apad", "-t", String(to - from),   // silent tail if the take runs past its audio
  "-c:a", "aac", "-b:a", `${process.env.NARR_AUDIO_KBPS || 192}k`, "-movflags", "+faststart", OUT],   // NARR_AUDIO_KBPS: a higher bitrate (the author, 2026-11-09)
  { stdio: "inherit" }).on("close", c => c ? rej(new Error("ffmpeg mux failed")) : res()));
fs.rmSync(TMP, { recursive: true, force: true });
console.log("done:", OUT);
process.exit(0);   // (a browser call left without an answer keeps its 15-minute timer, and Node waited for it with the video done: 2026-12-28)

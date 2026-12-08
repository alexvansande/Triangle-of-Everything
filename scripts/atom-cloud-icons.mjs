#!/usr/bin/env node
// The site's stills for the atom clouds (public/hopf/atom-cloud.js), and a sample clip of them turning.
// Opens tools/atom-cloud-capture.html on the dev server, so the stills are drawn by the same code as the videos.
//
//   node scripts/atom-cloud-icons.mjs                 # PNG sources → content/icons/src/atom-cloud/<slug>.png
//   node scripts/atom-cloud-icons.mjs --apply         # also content/icons/<slug>.webp and its resolution tiers
//   node scripts/atom-cloud-icons.mjs --clip out.mp4  # six seconds of the atoms turning (needs ffmpeg)
//   node scripts/atom-cloud-icons.mjs hydrogen iron   # only those
// BASE (http://localhost:5184), CHROME, OUT (the PNG folder), PAGE (the capture page's path).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(process.env.MODULES ? process.env.MODULES + "/" : import.meta.url);
const puppeteer = require("puppeteer-core"), sharp = require("sharp");

const args = process.argv.slice(2), apply = args.includes("--apply"), ci = args.indexOf("--clip");
const clip = ci >= 0 ? args.splice(ci, 2)[1] : null;
const only = args.filter(a => !a.startsWith("--"));
const BASE = process.env.BASE || "http://localhost:5184", OUT = process.env.OUT || "content/icons/src/atom-cloud";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const b = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const p = await b.newPage();
p.on("pageerror", e => console.log("page error:", e.message));
await p.setViewport({ width: 720, height: 400, deviceScaleFactor: 1 });
const PAGE = process.env.PAGE || "/tools/atom-cloud-capture.html";   // may carry its own query (?fibres=14)
await p.goto(`${BASE}${PAGE}${PAGE.includes("?") ? "&" : "?"}still=1`, { waitUntil: "load" });
await p.waitForFunction("window.ready");
fs.mkdirSync(OUT, { recursive: true });
// every picture first, the files after: writing into content/ reloads the dev server's page
const done = [];
for (const slug of await p.evaluate("window.slugs")) {
  if (only.length && !only.includes(slug)) continue;
  // drawn at 1024 and halved, so the dots come out soft
  done.push([slug, Buffer.from((await p.evaluate(`window.still(${JSON.stringify(slug)}, 1024)`)).split(",")[1], "base64")]);
}
if (clip) {
  const dir = fs.mkdtempSync("/tmp/atom-cloud-"), N = 180;
  for (let i = 0; i < N; i++) { await p.evaluate(`window.frame(${i / 30})`); await p.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.png` }); }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${dir}/%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", clip]);
  fs.rmSync(dir, { recursive: true });
  console.log(`  ${clip}`);
}
await b.close();
for (const [slug, png] of done) {
  await sharp(png).resize(512, 512).png().toFile(`${OUT}/${slug}.png`);
  if (apply) await sharp(png).resize(512, 512).webp({ quality: 90, alphaQuality: 100 }).toFile(`content/icons/${slug}.webp`);
  console.log(`  ${slug}.png${apply ? " + content/icons/" + slug + ".webp" : ""}`);
}
if (apply) await (await import("./generate-icon-resolutions.mjs")).generateIconResolutions(done.map(d => d[0]));

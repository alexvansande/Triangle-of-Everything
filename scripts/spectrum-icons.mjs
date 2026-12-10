#!/usr/bin/env node
// The site's photon icons, as the Wavelengths video shows them (the author, 2026-12-10: "update the site's icons for
// the wavelengths based on the wavelength video, the seven rainbow pieces (with a bit of leak)"): the sky's Cloud on
// the log scale with Earth in the middle, in the video's seven colours, each band's own colour in focus and its
// neighbours leaking in a little (the video's leak7 0.55). Drawn by the video itself: the take is opened at a moment
// of its log part and the explorer is handed each icon's tuning, so the picture is the film's.
//
//   node scripts/spectrum-icons.mjs                 # PNGs → content/icons/src/spectrum/<slug>.png (on black)
//   node scripts/spectrum-icons.mjs --apply         # also content/icons/luminous-originals/<slug>.webp, then run
//                                                   #   node scripts/unscreen-icons.mjs --again <slugs>
//   node scripts/spectrum-icons.mjs gamma-ray x-ray # only those
// BASE (http://localhost:5184), CHROME, OUT, TAKE (short-09-wavelengths), T (the moment, s), LEAK (0.55).
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(process.env.MODULES ? process.env.MODULES + "/" : import.meta.url);
const puppeteer = require("puppeteer-core"), sharp = require("sharp");

// where each photon sits among the seven groups (0 radio red, 1 microwaves orange, 2 infrared yellow, 3 visible green,
// 4 ultraviolet blue, 5 X-rays indigo, 6 gamma rays violet); the in-between ones lean towards their neighbour
const TUNE = { "am-radio": -0.3, "fm-radio": 0, "21-cm-line": 0.3, microwave: 1, submillimetre: 1.3, "far-infrared": 1.65,
  infrared: 2, "near-infrared": 2.4, "visible-light": 3, ultraviolet: 4, "soft-x-ray": 4.6, "x-ray": 5, "gamma-ray": 6,
  "gev-gamma-ray": 6.3 };
const args = process.argv.slice(2), apply = args.includes("--apply"), only = args.filter(a => !a.startsWith("--"));
const BASE = process.env.BASE || "http://localhost:5184", OUT = process.env.OUT || "content/icons/src/spectrum";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TAKE = process.env.TAKE || "short-09-wavelengths", T = +(process.env.T || 134), LEAK = +(process.env.LEAK || 0.55);

const b = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const p = await b.newPage();
p.on("pageerror", e => console.log("page error:", e.message));
await p.setViewport({ width: 540, height: 960, deviceScaleFactor: 3 });
await p.goto(`${BASE}/?narrate=${TAKE}&render=1&captions=0`, { waitUntil: "load", timeout: 120000 });
await p.waitForFunction("window.__narr", { timeout: 60000 });
await p.evaluate(`window.__narr.renderAt(${T}); window.__narr.settle(${T})`);
for (let i = 0; i < 100 && await p.evaluate("window.__narr.pending()"); i++) await new Promise(r => setTimeout(r, 150));
await new Promise(r => setTimeout(r, 1500));
await p.evaluate(`window.__narr.renderAt(${T})`);
// only the explorer: everything the film lays over it is hidden
await p.evaluate(() => {
  const f = document.getElementById("narr-spectrum");
  for (let el = f; el && el !== document.body; el = el.parentElement)
    for (const s of el.parentElement.children) if (s !== el) s.style.visibility = "hidden";
});
const plain = { rings: false, guides: 0, names: 0, lyNames: 0, marks: [], marksA: 0, marks2: [], marks2A: 0, split: 0, grey: 0,
  glow: 0, labels: {}, seven: 1 };
const shot = async (st) => {
  await p.evaluate((st) => document.getElementById("narr-spectrum").contentWindow.spectrumVideo.set(st), { ...plain, ...st });
  await new Promise(r => setTimeout(r, 700));
  return p.screenshot({ clip: await p.evaluate(() => { const r = document.getElementById("narr-spectrum").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }) });
};
// one square for every icon: around the Cloud with all seven colours lit
const all = await shot({ rest7: 1, leak7: 1, bright7: 1.3, objGain: 1 });
const { data, info } = await sharp(all).greyscale().raw().toBuffer({ resolveWithObject: true });
let x0 = info.width, x1 = 0, y0 = info.height, y1 = 0;
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[y * info.width + x] > 28) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
const side = Math.round(Math.max(x1 - x0, y1 - y0) * 1.06), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
const box = { left: Math.max(0, Math.round(cx - side / 2)), top: Math.max(0, Math.round(cy - side / 2)), width: side, height: side };
console.log(`the Cloud: ${x1 - x0}×${y1 - y0} px at ${Math.round(cx)},${Math.round(cy)}; square ${side}`);
const done = [];
for (const [slug, g] of Object.entries(TUNE)) {
  if (only.length && !only.includes(slug)) continue;
  // as in the film: visible light and the microwaves a little dimmer, Earth dimmer in the low bands so its
  // continents show, its gamma-ray glow and the aurora only in the high ones
  const near = (k) => Math.abs(g - k) < 0.5;
  // visible light as itself, the sky and Earth in their own colours (the author, 2026-12-10: "Visible light icon can
  // be just visible light"): the explorer's three channels on red, green and blue light, not the seven colours' green
  if (slug === "visible-light") { done.push([slug, await sharp(await shot({ seven: 0, chans: [[21, 0], [22, 0], [23, 0]], gainR: 1, gainG: 1, gainB: 1, objGain: 1, gammaE: 0, aurora: 0 })).extract(box).resize(1024, 1024).png().toBuffer()]); continue; }
  const png = await shot({ tune7: g, rest7: 0, leak7: LEAK, bright7: near(3) ? 2 : near(1) ? 2.4 : g > 4.3 && g < 5.5 ? 6 : 3,   // (the X-rays' Cloud is faint: twice as bright here)
    objGain: g <= 2.5 ? 0.3 : 1,
    gammaE: +(g >= 4.5), aurora: +(g >= 4.5) });
  done.push([slug, await sharp(png).extract(box).resize(1024, 1024).png().toBuffer()]);
}
await b.close();
// the files after every picture is taken: writing into content/ reloads the dev server's page
fs.mkdirSync(OUT, { recursive: true });
for (const [slug, png] of done) {
  await sharp(png).resize(512, 512).png().toFile(`${OUT}/${slug}.png`);
  if (apply) await sharp(png).resize(512, 512).webp({ quality: 92 }).toFile(`content/icons/luminous-originals/${slug}.webp`);
  console.log(`  ${slug}.png${apply ? " + luminous-originals/" + slug + ".webp" : ""}`);
}

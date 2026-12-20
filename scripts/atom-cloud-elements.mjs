#!/usr/bin/env node
// Pictures for the catalogue's elements (the 110 that are dots, not hand-placed objects): each one's electron
// cloud, drawn by the same code as the chart's eight atoms (public/hopf/atom-cloud.js, through
// tools/atom-cloud-capture.html on a dev server), saved small (256 px: they show at a few dozen px).
//
//   BASE=http://localhost:5193 node scripts/atom-cloud-elements.mjs          # all of them
//   BASE=… node scripts/atom-cloud-elements.mjs bromine silver               # only those
// Writes content/icons/<slug>.webp and its tiers, lists them in content/icons/unscreened.json (already
// transparent, nothing to convert) and in src/dust-famous.json (a catalogue dot shows a picture only if listed).
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core"), sharp = require("sharp");
const BASE = process.env.BASE || "http://localhost:5184";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const only = process.argv.slice(2);
const dust = JSON.parse(fs.readFileSync("src/dust.json", "utf8")), el = dust.sources.findIndex(s => s.id === "element");
const inDust = new Set(dust.name.filter((_, i) => dust.s[i] === el));
// a name another picture already has (the planet Mercury) gets "(element)" in its label, and so in its file
const taken = new Set(JSON.parse(fs.readFileSync("src/objects.json", "utf8")).map(o => o.name.toLowerCase()));
const labelOf = (name) => taken.has(name.toLowerCase()) ? `${name} (element)` : name;
const slugOf = (label) => label.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
// the best known first: where two overlap, the lower rank keeps its picture
const KNOWN = ["Silver", "Lithium", "Sodium", "Neon", "Nitrogen", "Silicon", "Copper", "Lead", "Platinum", "Mercury", "Aluminum", "Calcium",
  "Potassium", "Chlorine", "Sulfur", "Phosphorus", "Titanium", "Nickel", "Zinc", "Tin", "Tungsten", "Plutonium", "Radium", "Magnesium",
  "Fluorine", "Argon", "Cobalt", "Chromium", "Iodine", "Xenon", "Krypton", "Radon", "Cesium", "Francium", "Palladium", "Bromine", "Arsenic",
  "Boron", "Beryllium", "Manganese", "Thorium", "Polonium", "Bismuth", "Barium", "Strontium", "Rubidium", "Gallium", "Germanium", "Selenium"];

const b = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const p = await b.newPage();
p.on("pageerror", e => console.log("page error:", e.message));
await p.goto(`${BASE}/tools/atom-cloud-capture.html?still=1`, { waitUntil: "load" });
await p.waitForFunction("window.ready && window.elements");
const all = (await p.evaluate("window.elements")).filter(e => inDust.has(e.name)).map(e => ({ ...e, label: labelOf(e.name), slug: slugOf(labelOf(e.name)) }));
const todo = all.filter(e => !only.length || only.includes(e.slug));
// every picture first, the files after: writing into content/ reloads the dev server's page
const done = [];
for (const e of todo) done.push([e, Buffer.from((await p.evaluate(`window.stillZ(${e.z}, 1024)`)).split(",")[1], "base64")]);
await b.close();
for (const [e, png] of done) await sharp(png).resize(256, 256).webp({ quality: 86, alphaQuality: 100 }).toFile(`content/icons/${e.slug}.webp`);
const un = JSON.parse(fs.readFileSync("content/icons/unscreened.json", "utf8"));
for (const [e] of done) un[e.slug] ??= { backing: "soft" };
fs.writeFileSync("content/icons/unscreened.json", JSON.stringify(Object.fromEntries(Object.entries(un).sort(([a], [c]) => a < c ? -1 : 1)), null, 1) + "\n");
// the famous list: every element, the known ones first, the rest by atomic number
const lines = fs.readFileSync("src/dust-famous.json", "utf8").trim().split("\n").slice(1, -1).map(l => l.replace(/,$/, ""));
const kept = lines.filter(l => JSON.parse(l).source !== "element");
const order = [...KNOWN.filter(n => inDust.has(n)), ...all.map(e => e.name).filter(n => !KNOWN.includes(n))];
const mine = order.map((name, i) => `{"band": -24, "rank": ${10 + i}, "source": "element", "name": ${JSON.stringify(name)}, ${labelOf(name) !== name ? `"label": ${JSON.stringify(labelOf(name))}, ` : ""}"kind": "element"}`);
const at = kept.findIndex(l => { const f = JSON.parse(l); return f.band === -24 && f.rank > 10; });
const before = kept.slice(0, at < 0 ? kept.findLastIndex(l => JSON.parse(l).band === -24) + 1 : at), after = kept.slice(before.length);
fs.writeFileSync("src/dust-famous.json", "[\n" + [...before, ...mine, ...after].join(",\n") + "\n]\n");
await (await import("./generate-icon-resolutions.mjs")).generateIconResolutions(done.map(d => d[0].slug));
console.log(`${done.length} pictures, ${mine.length} elements in the famous list`);

#!/usr/bin/env node
// The water molecule's picture in the atoms' style (the author, 2026-12-20): the oxygen's electron cloud and the
// two hydrogens' at their places (O–H 95.72 pm, H–O–H 104.5°), drawn by public/hopf/atom-cloud.js through
// tools/atom-cloud-capture.html on a dev server.
//   BASE=http://localhost:5193 node scripts/atom-cloud-water.mjs [out.png]     # with a path: only that file, to look at
// Writes content/icons/water-h2o.webp (512) with its tiers and the side panel's content/images/water-h2o.webp.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core"), sharp = require("sharp");
const BASE = process.env.BASE || "http://localhost:5184";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const a = 104.5 / 2 * Math.PI / 180, L = 95.72, hx = L * Math.sin(a), hy = L * Math.cos(a), oy = hy * 2 / 3 * 0.5;
// Each cloud at its size in the molecule, not the free atom's: the covalent radii (oxygen 66 pm, hydrogen 31 pm;
// Cordero et al. 2008), which meet at the bond (66 + 31 ≈ 95.7). Free, hydrogen's cloud (53 pm) is wider than
// oxygen's outer shell (46 pm), but in water the oxygen holds most of the shared electrons (the author, 2026-12-20:
// "shouldn't the hydrogen be smaller than the oxygen?").
const WATER = [[8, 0, oy, 0, 1, 66], [1, -hx, oy - hy, 0, 0.9, 31], [1, hx, oy - hy, 0, 0.9, 31]];
const b = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const p = await b.newPage();
p.on("pageerror", e => console.log("page error:", e.message));
await p.goto(`${BASE}/tools/atom-cloud-capture.html?still=1`, { waitUntil: "load" });
await p.waitForFunction("window.ready && window.stillMolecule");
const png = Buffer.from((await p.evaluate(`window.stillMolecule(${JSON.stringify(WATER)}, 1024)`)).split(",")[1], "base64");
await b.close();
if (process.argv[2]) { await sharp(png).flatten({ background: "#26215e" }).png().toFile(process.argv[2]); process.exit(0); }
await sharp(png).resize(512, 512).webp({ quality: 90, alphaQuality: 100 }).toFile("content/icons/water-h2o.webp");
// (the side panel's box is 16:10 and crops to fill it: the whole molecule, with room at the sides)
await sharp(png).resize(800, 500, { fit: "contain", background: "#06061a" }).flatten({ background: "#06061a" }).webp({ quality: 86 }).toFile("content/images/water-h2o.webp");
await (await import("./generate-icon-resolutions.mjs")).generateIconResolutions(["water-h2o"]);
console.log("water-h2o: icon, tiers and side panel image");

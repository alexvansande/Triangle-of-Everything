// The chart's still of the Planck point (content/icons/src/big-bang.png, 1024 px, transparent), drawn by the 3D object the videos show live
// (src/planck-point.js), then its web sizes. Needs a dev server: BASE=http://localhost:5184 node scripts/planck-point-icon.mjs
import fs from "node:fs"; import puppeteer from "puppeteer-core"; import sharp from "sharp"; import { generateIconResolutions } from "./generate-icon-resolutions.mjs";
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage(); await p.goto(`${process.env.BASE || "http://localhost:5184"}/LICENSE`);
const url = await p.evaluate(async () => { const { planckPoint } = await import("/src/planck-point.js"), o = planckPoint(); o.draw(1024, 0); return o.canvas.toDataURL(); }); await b.close();
fs.writeFileSync("content/icons/src/big-bang.png", Buffer.from(url.split(",")[1], "base64"));
await sharp("content/icons/src/big-bang.png").resize(128, 128).webp({ quality: 90, alphaQuality: 100 }).toFile("content/icons/big-bang.webp"); await generateIconResolutions(["big-bang"]);

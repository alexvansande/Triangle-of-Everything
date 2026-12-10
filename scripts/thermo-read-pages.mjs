import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire("/Users/avsa/Dev/Triangle-shorts/scripts/");
const puppeteer = require("puppeteer-core");
const W = process.env.W;
// [time in the last draft's scene (for the scales), field scene or null (the draft's own circles), field time, options, the lines]
const P = [
  [13, "water", 1, {}, "This is a temperature chart. From zero to a hundred degrees Celsius, water is liquid."],
  [1.5, "water", 1, { phase: "ice" }, "Below, it freezes into crystals."],
  [64, "water", 3, { phase: "boil" }, "Above, it boils away."],
  [20, "water", 2.2, {}, "If you live on the water, the forces you care about, waves, currents, buoyancy, only exist here. So does most of life as you know it."],
  [30, "shape", 2, { shape: "square" }, "But water is not the only thing that makes waves here. Everything made of matter gives off light."],
  [33, "shape", 2.6, { shape: "person" }, "You do too. We are luminous beings, after all."],
  [42, "shape", 3.1, { shape: "person" }, "A wave in the sea carries a surfer. A wave of light carries information."],
  [25, "water", 1, { phase: "ice" }, "Light is a wave in a field, the electromagnetic field. It is the same field that holds these molecules together: as crystals in ice, loosely in water, not at all in steam."],
  [54, "thick", 2, { thick: 0, rgb: [111, 182, 255] }, "And nothing in it slows a wave down. Light runs forever."],
  [70, "water", 4, { phase: "boil" }, "The hotter a thing is, the faster its waves. Every temperature has its frequency. So this is also a frequency chart."],
  [72.5, "fire", 3, {}, "At a thousand degrees the waves are fast enough to see. That's why fire shines."],
  [80, null, 0, {}, "A faster wave carries more energy, so this is also an energy chart. And everything that holds has an energy. Pass it, and it lets go."],
  [90, null, 0, {}, "At six thousand degrees no bond between atoms survives: the whole periodic table is a gas."],
  [100, null, 0, {}, "At tens of thousands, atoms lose their electrons."],
  [112, "pair", 1.6, {}, "At six billion degrees, two waves of light can collide"],
  [114, "pair", 5.2, { labels: true }, "and leave behind an electron and its opposite, an anti-electron."],
  [118, "pair", 6.4, { labels: true }, "Light becomes matter, and matter has mass. So this is also a mass chart."],
  [158, "thick", 2, { thick: 1, labels: true, name: "strong force" }, "Not every field runs free like light. The strong force, the one that holds a proton together, is thick like molasses. A push in it dies out before it leaves the proton."],
  [160, "thick", 2, { thick: 0.12 }, "But heat it to two trillion degrees and it thins. Protons melt into a soup of quarks and gluons."],
  [189.9, "electroweak", 2, { u: 0, labels: true }, "The weak force is thicker still, almost solid. Its waves barely move."],
  [190.1, "electroweak", 2, { u: 1, labels: true }, "But a thousand times hotter it melts too, and then it flows exactly like light. The two turn out to be one field."],
  [190.3, "higgs", 0.5, { hit: 9 }, "What was holding it stiff was one last field, the Higgs. It fills all of space, and it froze in the first instant of the universe."],
  [190.4, "higgs", 2, { u: 1 }, "Everything that has mass gets it by catching on that frozen field. Melt it, and nothing weighs anything at all."],
  [190.5, "higgs", 1.85, { hit: 1.6 }, "We have never melted it. But we have hit it hard enough to leave a dent, for an instant."],
  [190.6, "higgs", 2.35, { hit: 1.6, labels: true }, "That dent is the Higgs boson. It is the highest energy we have ever reached in a lab."],
];
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); p.on("pageerror", e => console.log("page error:", e.message));
await p.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 });
await p.goto("http://localhost:5184/?narrate=short-10-thermometer&render=1&captions=0", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction("window.__narr", { timeout: 60000 });
await p.evaluate(`window.__narr.renderAt(13); window.__narr.settle(13)`);
for (let i = 0; i < 60 && await p.evaluate("window.__narr.pending()"); i++) await new Promise(r => setTimeout(r, 150));
for (const [n, [T, scene, ft, o]] of P.entries()) {
  // run up to the moment so the draft's own circles have settled, then draw ours over them
  for (const t of scene ? [T] : [T - 3, T - 2, T - 1, T - 0.5, T]) { await p.evaluate(`window.__narr.renderAt(${t})`); await new Promise(r => setTimeout(r, 250)); }
  if (scene) await p.evaluate(async (scene, ft, o) => { const { drawField } = await import("/src/narr-fields.js"); const c = document.querySelector("#narr-balls"), x = c.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); c.style.opacity = 1; drawField(x, c.width, c.height, scene, ft, o); }, scene, ft, o);
  await new Promise(r => setTimeout(r, 200));
  const r = await p.evaluate(() => { const q = document.querySelector("#narr-balls").getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: q.height }; });
  if (!n) console.log(JSON.stringify(r));
  await p.screenshot({ path: `${W}/pages/p${String(n + 1).padStart(2, "0")}.jpg`, type: "jpeg", quality: 82, clip: r.width ? r : undefined });
}
// the PDF: one picture and its lines per page
const html = `<!doctype html><meta charset=utf-8><style>@page{size:540px 1200px;margin:0}body{margin:0;background:#06061a;color:#fff;font:600 25px/1.4 -apple-system,Inter,sans-serif}
.pg{width:540px;height:1200px;break-after:page;display:flex;flex-direction:column;overflow:hidden}.pg img{display:block;width:540px;height:900px;object-fit:cover;object-position:center}
.pg p{margin:0;padding:22px 26px;flex:1;display:flex;align-items:center}</style>` + P.map((q, n) => `<div class=pg><img src="data:image/jpeg;base64,${fs.readFileSync(`${W}/pages/p${String(n + 1).padStart(2, "0")}.jpg`).toString("base64")}"><p>${q[4]}</p></div>`).join("");
fs.writeFileSync(`${W}/pages/book.html`, html);
const d = await b.newPage(); await d.goto(`file://${W}/pages/book.html`, { waitUntil: "load" });
await d.pdf({ path: `${W}/up-the-thermometer-to-read.pdf`, width: "540px", height: "1200px", printBackground: true });
await b.close(); console.log("done", P.length);

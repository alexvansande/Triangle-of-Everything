// The picture under The Planck Point's thumbnail: the living screen of long-07c-pixels ("patterns in a field of light") with
// three light trails that make the triangle (the author, 2026-12-31: "pick this moment but make sure these lines make a triangle
// on the center"). The stones' rows run at 0, 60 and 120 degrees: with the camera turned by 30 they are the chart's three sides.
//   node video/thumbnails/src/long-07-pixels-still.mjs     → long-07-pixels-plain.jpg (needs the dev server on 5184)
import puppeteer from "puppeteer-core"; import path from "node:path"; import { fileURLToPath } from "node:url";
const N = 10, A = [-5, -2], cells = [], put = (q, r, a, h) => cells.push([q, r, a, (h + 360) % 360]);
// a side: N cells from one corner to the next, brighter towards its head, and behind it a tail that thins out
const side = ([q0, r0], [dq, dr], h0, h1, tail = 9) => { for (let k = -tail; k <= N; k++) { const a = k < 0 ? 0.62 * (1 + k / (tail + 1)) ** 1.5 : 0.66 + 0.34 * k / N, h = h0 + (h1 - h0) * Math.max(0, k) / N; put(q0 + dq * k, r0 + dr * k, a, h); } };
side(A, [1, 0], 318, 352);                          // relativity, up to the right
side([A[0] + N, A[1]], [0, -1], 50, 28, 3);          // the universe, down
side([A[0] + N, A[1] - N], [-1, 1], 235, 188);      // quantum mechanics, back to the point
put(...A, 1.9, 48);
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--no-sandbox", "--use-angle=metal", "--mute-audio"] });
const p = await b.newPage(); await p.setViewport({ width: 768, height: 432, deviceScaleFactor: 2.5 });
await p.evaluateOnNewDocument((s) => { globalThis.__crystalStill = s; CanvasRenderingContext2D.prototype.fillText = () => {}; CanvasRenderingContext2D.prototype.strokeText = () => {}; }, { cells, view: { wide: 33, lean: 14 * Math.PI / 180, az: -Math.PI / 6 } });
await p.goto("http://localhost:5184/?narrate=long-07c-pixels&render=1&captions=0&stage=landscape", { waitUntil: "load" }); await p.waitForFunction("window.__narr", { timeout: 60000 });
await p.evaluate(async () => { const e = Date.now() + 15000; while (window.__narr.pending() && Date.now() < e) await new Promise(r => setTimeout(r, 200)); });
for (const t of [50.4, 50.5, 50.6]) await p.evaluate(t => window.__narr.renderAt(t), t); await new Promise(r => setTimeout(r, 500));
await p.screenshot({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), "long-07-pixels-plain.jpg"), type: "jpeg", quality: 95 }); await b.close();

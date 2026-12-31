// The titles of long videos 4 and 5's thumbnails, in the Outer Limit's style (the author, 2026-12-31: "I like this typography,
// it's aligned"): every line starts and ends at the same two edges. Over the stills from
//   (long 4: the frame of long-06c-forces at 107 s, "made of light, space", with the canvas text and captions off)
//   node video/thumbnails/src/long-07-pixels-still.mjs   (both stills are in this folder as <take>-plain.jpg)
//   node video/thumbnails/src/long-vertices-title.mjs
import puppeteer from "puppeteer-core"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../../.."), b64 = p => fs.readFileSync(p).toString("base64");
const css = `@font-face{font-family:I;font-weight:100 900;src:url(data:font/woff2;base64,${b64(ROOT + "/public/fonts/inter-var-latin.woff2")})}*{margin:0;box-sizing:border-box}
body{width:1920px;height:1080px;position:relative;overflow:hidden;font-family:I;color:#fff}img.bg{position:absolute;inset:0;width:1920px;height:1080px}
.l{position:absolute;white-space:nowrap;line-height:1;paint-order:stroke;-webkit-text-stroke:7px #0a0714;text-shadow:0 3px 14px #000}svg{position:absolute;inset:0;overflow:visible}
svg text{paint-order:stroke;stroke:#0a0714;stroke-width:8px;font-family:I;font-weight:800}`;
const X = 72, Y = "#ffd54f", RED = "#ff7a72", CYAN = "#5cd6e6";
const on = (x, y, a, t, size, col, sp = 3, anchor = "middle") => `<text transform="translate(${x} ${y}) rotate(${a})" text-anchor="${anchor}" fill="${col}" font-size="${size}" letter-spacing="${sp}">${t}</text>`;
const arrow = (d, tip, a, c = "#fff") => `<path d="${d}" fill="none" stroke="#0a0714" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path transform="translate(${tip}) rotate(${a})" d="M0 0L-34 -22L-34 22Z" fill="${c}" stroke="#0a0714" stroke-width="10" paint-order="stroke"/>`;
export const V = JSON.parse(fs.readFileSync(path.join(HERE, "long-vertices.json")));
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--no-sandbox"] }), p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
for (const [take, v] of Object.entries(V)) {
  if (process.argv[2] && take !== process.argv[2]) continue;
  const lines = [["THE TRIANGLE OF EVERYTHING", 500, Y, 6, 30], [v.title, 850, Y, -1, 14], ...v.sub.map(s => [s, 650, "#fff", 0, 12])];
  await p.setContent(`<style>${css}${v.plain ? ".l{-webkit-text-stroke:0;text-shadow:0 0 40px #05060c99}" : ""}</style><img class=bg src="data:image/jpeg;base64,${b64(path.join(HERE, take + "-plain.jpg"))}">${v.shade ? `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 900px 330px at 960px 1010px,#0a071866 0%,#0a071855 45%,#0a071800)"></div>` : ""}${v.mid ? `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 1050px 270px at 960px 540px,#05060cb8 45%,#05060c00)"></div>` : ""}${v.dark ? `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 1150px 380px at 960px 90px,#05060cdd 45%,#05060c00)"></div>` : ""}${lines.map(([t, w, c, sp]) => `<div class=l style="left:${X}px;font-size:100px;font-weight:${w};color:${c};letter-spacing:${sp / 60}em">${t}</div>`).join("")}
  <svg viewBox="0 0 1920 1080">${v.marks.map(m => (m.d ? arrow(m.d, m.tip, m.a, m.c === "y" ? Y : "#fff") : on(m.x, m.y, m.a, m.t, m.s, { red: RED, cyan: CYAN, y: Y, w: "#fff" }[m.c], m.sp, m.anchor))).join("")}</svg>`);
  await p.evaluate(async (W, X, y) => { await document.fonts.ready; await Promise.all([...document.querySelectorAll(".l")].map(e => document.fonts.load(getComputedStyle(e).font)));
    // each line as large as makes its ink (not its box) W wide, starting at X; stacked by the height of its capitals
    const c = document.createElement("canvas").getContext("2d");
    for (const e of document.querySelectorAll(".l")) { const s = getComputedStyle(e); let f = 100, ls = parseFloat(s.letterSpacing) || 0, m;
      c.font = `${s.fontWeight} 100px I`; c.letterSpacing = `${ls}px`; m = c.measureText(e.textContent); const ink = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
      f = 100 * W / ink; e.style.fontSize = f + "px"; e.style.left = X + m.actualBoundingBoxLeft * f / 100 + "px";
      const cap = 0.727 * f; e.style.top = y - (f - cap) / 2 + "px"; y += cap + 30; } }, v.width, v.x ?? X, v.top ?? 42);
  await p.screenshot({ path: path.join(ROOT, "video/thumbnails", take + "-wide.jpg"), type: "jpeg", quality: 92 }); console.log(take);
}
await b.close();

// Droplets condensing on the screen itself (the author, 2026-12-23, on "like droplets in the rain": "something that looks
// like droplets condensing on the phone screen"): the glass mists over, beads come up on it and grow, each showing what is
// behind it small and upside down as a drop does, a few get too heavy and run, wiping a track; then all of it dries.
//   glass3: { dur }     from the cue on; `dur` seconds in all
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
let BEADS = null, SNAP = null, MIST = null;
// where the beads are: the big ones first, none over another
function beads(HH) { const L = [], near = (x, y, r) => L.some(o => Math.hypot(o.x - x, o.y - y) < (o.R + r) * 1.08);
  for (const [n, a, b, tries] of [[9, 25, 34, 400], [34, 13, 22, 900], [120, 6, 11, 2600], [420, 2.2, 4.6, 5000]]) { let k = 0; for (let i = 0; i < tries && k < n; i++) { const s = i + 7919 * a, R = a + (b - a) * hash(s, 1), x = 720 * hash(s, 2), y = HH * hash(s, 3); if (near(x, y, R) || (R > 6 && x > 130 && x < 540 && y > 870 && y < 1050)) continue;   // (none large over the particles' names)
    k++; L.push({ x, y, R, id: L.length, big: a === 25, b: (a > 10 ? 0.15 : 0) + 1.7 * hash(s, 4), sq: 0.9 + 0.2 * hash(s, 5), run: a === 25 && k <= 5 ? 1.7 + 1.1 * hash(s, 6) : a === 13 && k <= 3 ? 1.9 + 1.0 * hash(s, 6) : 0 }); } }
  return L; }
const canvas = (q, w, h) => { q ||= document.createElement("canvas"); if (q.width !== w || q.height !== h) { q.width = w; q.height = h; } return q; };

export function makeDroplets(cues) { const L = cues.filter(c => c.glass3); if (!L.length) return null;
  return { draw(c, { t, HH }) { for (const q of L) { const D = q.glass3.dur ?? 4.5, a = t - q.time; if (a <= 0 || a >= D) continue; BEADS ||= beads(HH);
    const dry = ease((a - (D - 1.3)) / 1.3), w = c.canvas.width, h = c.canvas.height, k = w / 720;
    SNAP = canvas(SNAP, w, h); const s = SNAP.getContext("2d"); s.globalCompositeOperation = "copy"; s.drawImage(c.canvas, 0, 0);   // what is behind the glass
    // where each one is by now: it grows as it takes up the mist, and the heavy ones run, in fits, down the glass
    const now = []; for (const o of BEADS) { const g = a - o.b; if (g <= 0) continue; let R = o.R * (1 - Math.exp(-g / 0.55)) * (1 - ease((dry * 1.5 - 0.5 * hash(o.id, 8)))), y = o.y, x = o.x, u = o.run ? Math.max(0, a - o.run) : 0; if (R < 0.6) continue;
      if (u > 0) { y += 150 * u * u * (0.75 + 0.5 * hash(o.id, 9)) + 26 * u * Math.sin(5 * u + o.id); x += 7 * Math.sin(y / 46 + o.id); } now.push({ ...o, x, y, R, u, y0: o.y }); }
    const runs = now.filter(o => o.u > 0), track = (o, y) => o.x0 + 7 * Math.sin(y / 46 + o.id) * clamp((y - o.y0) / 30); for (const o of runs) o.x0 = BEADS[o.id].x;
    // the mist: thin, and wiped where a drop is or has run
    const m = ease(a / 1.1) * (1 - dry); MIST = canvas(MIST, w, h); const f = MIST.getContext("2d"); f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = "copy"; const G = f.createLinearGradient(0, 0, 0, h); G.addColorStop(0, `rgba(176,196,224,${0.20 * m})`); G.addColorStop(0.5, `rgba(160,182,214,${0.10 * m})`); G.addColorStop(1, `rgba(176,196,224,${0.20 * m})`); f.fillStyle = G; f.fillRect(0, 0, w, h); f.scale(k, k); f.globalCompositeOperation = "destination-out"; f.fillStyle = f.strokeStyle = "#000"; f.lineCap = "round";
    for (const o of now) { f.beginPath(); f.arc(o.x, o.y, o.R * 1.25, 0, TAU); f.fill(); }
    for (const o of runs) { f.lineWidth = o.R * 1.35; f.beginPath(); f.moveTo(o.x0, o.y0); for (let y = o.y0; y < o.y; y += 8) f.lineTo(track(o, y), y); f.lineTo(o.x, o.y); f.stroke(); }
    c.drawImage(MIST, 0, 0, 720, HH);
    for (const o of now) { if (o.y > HH + 60 || (!o.u && runs.some(r => Math.abs(track(r, o.y) - o.x) < r.R * 0.9 && o.y > r.y0 + 4 && o.y < r.y))) continue;   // (taken up by one that ran through it)
      const { x, y, R } = o, tall = o.u > 0 ? 1.28 : 1.04, rx = R * o.sq, ry = R * tall; if (R > 4) {
        // the picture through it, upside down and from wider round
        c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); const Z = 6.5, W = 2 * rx * Z, H2 = 2 * ry * Z, sx = clamp(x - W / 2, 0, 720 - W), sy = clamp(y - H2 / 2, 0, HH - H2); c.translate(x, y); c.scale(-1, -1); c.drawImage(SNAP, sx * k, sy * k, W * k, H2 * k, -rx - 1, -ry - 1, 2 * rx + 2, 2 * ry + 2); c.restore();
        const g = c.createLinearGradient(x, y - ry, x, y + ry); g.addColorStop(0, "rgba(0,4,14,0.50)"); g.addColorStop(0.45, "rgba(20,34,60,0.06)"); g.addColorStop(1, "rgba(214,232,255,0.42)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
      else { c.fillStyle = "rgba(196,216,244,0.20)"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
      // its edge: bright underneath, where the light comes out, dark above; and the light it catches
      c.lineWidth = Math.max(0.8, R * 0.075); c.strokeStyle = "rgba(226,240,255,0.62)"; c.beginPath(); c.ellipse(x, y, rx * 0.95, ry * 0.95, 0, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.strokeStyle = "rgba(150,180,220,0.30)"; c.beginPath(); c.ellipse(x, y, rx * 0.97, ry * 0.97, 0, 0.85 * Math.PI, 2.15 * Math.PI); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.92)"; c.beginPath(); c.ellipse(x - rx * 0.36, y - ry * 0.42, Math.max(0.7, R * 0.17), Math.max(0.6, R * 0.11), -0.6, 0, TAU); c.fill(); } } } }; }

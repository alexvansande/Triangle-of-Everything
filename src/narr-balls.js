// =============================================================
// The thermometer's circles (short-10-thermometer, the scene's `bare: { balls: true }`)
// =============================================================
// The author, 2026-12-09: "we can do almost everything with just little balls … this is not animated, this is all
// simulated", then, after the first drafts: "new animations based on the dance of the forces but adapted to the new
// video. No cup, no red wave, no labels on top, just the thermometer line, the wavelength axis and the infinite circles
// in the background, doing all the things, melting, making waves etc. Cold ice shakes too much."
//
// Water at the temperature the thermometer reads at mid-frame, filling the whole frame behind the rulers, drawn as the
// Dance of the Forces' atoms are (src/squeeze-sim.js: glowing rings round a nucleus), and simulated:
//   * the molecules are a 2-D Lennard-Jones fluid in a periodic field a little larger than the frame, so it has no
//     walls. Cold, they hold their lattice and barely shake; in the liquid range the field loosens a little, they slide
//     past each other and a slow wave rolls through them; past boiling the field opens up and they fly apart, most of
//     them out of the frame;
//   * hotter, each thing comes apart at its own temperature (the thresholds are spread over the real ranges):
//     molecules into atoms (3,000 to 5,500 K), atoms into nuclei and electrons (hydrogen by 20,000 K, oxygen's eight
//     electrons one by one up to 3 million K, its ring shrinking with each), oxygen nuclei into protons and neutrons
//     (5 to 12 billion K), protons and neutrons into quarks (about 2 trillion K);
//   * past 3 billion K light makes matter: an electron and a positron appear together in a flash, and a positron goes
//     out again in another.
// The author, same day, on that draft: "everything is moving too fast. Even like ice is moving too fast, water is moving
// too fast … make ice more like a crystal, and it moves a little bit, but it moves slowly … once it melts, I want them
// not to shake like crazy. I want them to flow into each other as a fluid … when we talk about waves … make waves of
// compression that we see go past." So the clock runs slow (TAU_PER_S), a molecule is drawn at its place averaged over
// a moment (its rattle in the cage of its neighbours is left out, its drift is kept), the liquid is stirred by a slow
// current, and on the scene's word (`opts.wave`) a sound wave is driven through it: bands of molecules pressed
// together crossing the frame. `opts.light`: the glow, as rings spreading from the molecules, closer together the
// hotter it is, in the colour of the band. One thing of each kind on screen carries its name.
// The state is stepped from the last frame's; a jump in time (a seek, a still) builds the field anew for that
// temperature and lets it settle, so a frame depends on the time it shows and a few seconds before it.

const COLS = 10, ROWS = 20, A0 = 1.1, VIEW_W = 10;     // the lattice; the frame is VIEW_W molecules wide
const TAU_PER_S = 1.2, DT = 0.008;                       // Lennard-Jones time units per second of video; the step
const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
const rng32 = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const logU = (u, a, b) => a * (b / a) ** u;
const TAU = Math.PI * 2;

// the thermostat's aim, how far the field has opened (1: the lattice), and the wave, at k kelvin
// (`avg`: over how long a molecule's drawn place is averaged, in Lennard-Jones time; `lib`: how far ice's molecules rock)
const phase = (k) => k < 273.15 ? { T: lerp(0.01, 0.03, k / 273.15), s: 1, liquid: 0, avg: 0.8, lib: 0.16 }
  : k < 373.15 ? { T: lerp(0.5, 0.56, (k - 273.15) / 100), s: lerp(1.04, 1.085, (k - 273.15) / 12), liquid: 1, avg: 0.3, lib: 0 }
  : { T: lerp(0.9, 1.5, (k - 373.15) / 60), s: lerp(1.085, 2.6, (k - 373.15) / 110), liquid: 0, avg: 0.05, lib: 0 };
const NAMES = { mol: "water molecule", O: "oxygen atom", On: "oxygen nucleus", H: "hydrogen atom", p: "proton", n: "neutron", e: "electron", "e+": "anti-electron", u: "quark", d: "quark" };
// the glow's colour, by where its peak falls (as the wavelength ruler's bands)
const glowCol = (k) => { const ll = Math.log10(0.2898 / k); return ll > -4.155 ? "224,86,74" : ll > -4.4 ? "255,255,255" : ll > -6 ? "180,140,255" : ll > -9 ? "111,182,255" : "125,255,176"; };
const SPEED = { O: 0.8, H: 1.2, p: 1.2, n: 1.2, e: 2.2, "e+": 2.2, u: 1.6, d: 1.6 };
// an oxygen nucleus: sixteen nucleons in a rosette
const ROSETTE = Array.from({ length: 16 }, (_, i) => i === 0 ? [0, 0] : i < 6 ? [0.42 * Math.cos(i * TAU / 5), 0.42 * Math.sin(i * TAU / 5)] : [0.82 * Math.cos(i * TAU / 10 + 0.3), 0.82 * Math.sin(i * TAU / 10 + 0.3)]);

export function createBalls() {
  let S = null, lastT = null, lastK = null, O = { wave: 0, current: 0, light: 0 };

  function init(k) {
    const rnd = rng32(7), ph = phase(k);
    S = { rnd, s: 1, P: [], clock: 0, pairs: 0, flashes: [], rip: [], ripAcc: 0, tags: {} };
    for (let i = 0; i < COLS * ROWS; i++) { const row = Math.floor(i / COLS), col = i % COLS;
      const th = rnd() * TAU, v = Math.sqrt(2 * ph.T);
      S.P.push({ kind: "mol", x: (col + 0.25 + (row % 2) * 0.5) * A0, y: (row + 0.5) * A0 * 0.866, vx: v * Math.cos(th), vy: v * Math.sin(th), a: (row % 2 ? 0.5 : -0.4) + (rnd() - 0.5) * 0.3, w: (rnd() - 0.5) * 2,
        tSplit: logU(rnd(), 3000, 5500), tH: [logU(rnd(), 7000, 2e4), logU(rnd(), 7000, 2e4)], tO: Array.from({ length: 8 }, (_, j) => logU((j + rnd()) / 8, 9000, 3e6)),
        tNuc: logU(rnd(), 5e9, 1.2e10), tQ: logU(rnd(), 1.5e12, 2.5e12) }); }
    rescale(ph.s);
    if (k > 373.15) for (const p of S.P) { p.x = rnd() * Lx(); p.y = rnd() * Ly(); }
    for (let i = 0; i < 6; i++) transform(k, true);   // every rung of the ladder down to this temperature
    for (let i = 0, n = Math.round((k > 373.15 ? 2 : k > 273.15 ? 25 : 4) / DT); i < n; i++) step1(k);
    S.fresh = true;   // (a still: the names are there at once)
  }
  const Lx = () => COLS * A0 * S.s, Ly = () => ROWS * A0 * 0.866 * S.s;
  // the field opens or closes: everything moves out from its corner with it
  function rescale(s) { if (s === S.s) return; const f = s / S.s; for (const p of S.P) { p.x *= f; p.y *= f; if (p.sx != null) { p.sx *= f; p.sy *= f; } } for (const r of S.rip) { r.x *= f; r.y *= f; } S.s = s; }

  // things come apart, each at its own temperature
  const free = (p, kind, extra = {}) => { const th = S.rnd() * TAU, sp = SPEED[kind]; return { kind, x: p.x, y: p.y, vx: sp * Math.cos(th), vy: sp * Math.sin(th), ...extra }; };
  function transform(k, scatter) {
    const out = []; let changed = false;
    for (const p of S.P) {
      if (p.kind === "mol" && k > p.tSplit) { changed = true;
        out.push(free(p, "O", { e: 8, tO: p.tO, tNuc: p.tNuc, tQ: p.tQ }), free(p, "H", { e: 1, tH: p.tH[0], tQ: p.tQ * 0.97 }), free(p, "H", { e: 1, tH: p.tH[1], tQ: p.tQ * 1.03 })); continue; }
      if (p.kind === "H" && p.e && k > p.tH) { changed = true; p.e = 0; p.kind = "p"; out.push(p, free(p, "e")); continue; }
      if (p.kind === "O") { while (p.e > 0 && k > p.tO[8 - p.e]) { p.e--; changed = true; out.push(free(p, "e")); }
        if (k > p.tNuc) { changed = true; for (let i = 0; i < 16; i++) out.push(free(p, i % 2 ? "n" : "p", { tQ: p.tQ * (0.9 + 0.2 * S.rnd()) })); continue; } }
      if ((p.kind === "p" || p.kind === "n") && k > p.tQ) { changed = true; for (const q of p.kind === "p" ? "uud" : "udd") out.push(free(p, q)); continue; }
      out.push(p);
    }
    S.P = out;
    if (scatter && changed) for (const p of S.P) if (p.kind !== "mol") { p.x = S.rnd() * Lx(); p.y = S.rnd() * Ly(); }
  }

  function step1(k) {
    const ph = phase(k); rescale(ph.s);
    const P = S.P, lx = Lx(), ly = Ly(), mols = P.filter(p => p.kind === "mol"), n = mols.length;
    S.clock += DT;
    // Lennard-Jones between the molecules (cut at 2.5, nearest images), and the slow wave that rolls through the liquid
    // the liquid is stirred by a slow current (two shears that drift), and on the scene's word a sound wave is driven
    // through it, left to right: two wavelengths across the field, at 3 units of length a unit of time
    const cur = ph.liquid * (0.12 + 0.3 * O.current), snd = ph.liquid * 4 * O.wave, kx = 2 * TAU / lx;
    for (const p of mols) { p.fx = cur * Math.sin(2 * TAU * p.y / ly + 0.05 * S.clock) + snd * Math.sin(kx * (p.x - 3 * S.clock)); p.fy = cur * Math.sin(TAU * p.x / lx + 0.07 * S.clock); }
    for (let i = 0; i < n; i++) { const a = mols[i]; for (let j = i + 1; j < n; j++) { const b = mols[j]; let dx = a.x - b.x, dy = a.y - b.y;
      if (dx > lx / 2) dx -= lx; else if (dx < -lx / 2) dx += lx; if (dy > ly / 2) dy -= ly; else if (dy < -ly / 2) dy += ly;
      const r2 = dx * dx + dy * dy; if (r2 > 6.25) continue; const s2 = 1 / Math.max(r2, 0.64), s6 = s2 * s2 * s2, f = 24 * s6 * (2 * s6 - 1) * s2;
      a.fx += f * dx; a.fy += f * dy; b.fx -= f * dx; b.fy -= f * dy; } }
    let ke = 0, mx = 0, my = 0;
    for (const p of mols) { p.vx += p.fx * DT; p.vy += p.fy * DT; mx += p.vx; my += p.vy; }
    if (n) { mx /= n; my /= n; for (const p of mols) { p.vx -= mx * 0.02; p.vy -= my * 0.02; ke += p.vx * p.vx + p.vy * p.vy; }   // (no drift of the whole field)
      const T = ke / (2 * n), lam = Math.sqrt(1 + DT / 0.15 * (ph.T / Math.max(T, 1e-6) - 1)); for (const p of mols) { p.vx *= lam; p.vy *= lam; } }
    for (const p of P) {
      if (p.kind !== "mol" && S.rnd() < 0.008) { const c = Math.cos(0.5), s = Math.sin(S.rnd() < 0.5 ? 0.5 : -0.5), vx = p.vx; p.vx = vx * c - p.vy * s; p.vy = vx * s + p.vy * c; }   // a knock from a neighbour
      p.x += p.vx * DT; p.y += p.vy * DT; if (p.a != null) p.a += p.w * DT * Math.min(2.5, ph.T * 2.2);
      p.x = ((p.x % lx) + lx) % lx; p.y = ((p.y % ly) + ly) % ly;
      // where a molecule is drawn: its place averaged over a moment (the nearest image, across the field's edges)
      if (p.kind === "mol") { if (p.sx == null) { p.sx = p.x; p.sy = p.y; }
        let dx = p.x - p.sx, dy = p.y - p.sy; if (dx > lx / 2) dx -= lx; else if (dx < -lx / 2) dx += lx; if (dy > ly / 2) dy -= ly; else if (dy < -ly / 2) dy += ly;
        const al = Math.min(1, DT / ph.avg); p.sx = (((p.sx + dx * al) % lx) + lx) % lx; p.sy = (((p.sy + dy * al) % ly) + ly) % ly; }
    }
    // the glow: a ring spreads from one thing, then another
    if (O.light > 0.01) { S.ripAcc += DT * 2.4 * O.light; if (S.ripAcc > 1 && P.length) { S.ripAcc = 0; const q = P[Math.floor(S.rnd() * P.length)]; S.rip.push({ x: q.sx ?? q.x, y: q.sy ?? q.y, at: S.clock }); } }
    if (S.rip.length) S.rip = S.rip.filter(r => S.clock - r.at < 2.4);
    // light makes matter: an electron and a positron appear together; a positron goes out again, taking an electron
    if (k > 3e9) { const want = lerp(0, 60, Math.log10(k / 3e9) / 0.5), pos = P.filter(p => p.kind === "e+");
      S.pairs += DT * 2.5;
      if (S.pairs > 1) { S.pairs = 0;
        if (pos.length < want) { const x = S.rnd() * lx, y = S.rnd() * ly, th = S.rnd() * TAU, c = Math.cos(th) * SPEED.e, s = Math.sin(th) * SPEED.e;
          P.push({ kind: "e", x, y, vx: c, vy: s, born: S.clock }, { kind: "e+", x, y, vx: -c, vy: -s, born: S.clock }); S.flashes.push({ x, y, at: S.clock, col: "255,255,255" }); }
        const q = P.find(p => p.kind === "e+" && S.clock - p.born > 3 + 3 * S.rnd());
        if (q) { const e = P.find(p => p.kind === "e" && p.born != null); if (e) e.kind = "gone"; q.kind = "gone"; S.flashes.push({ x: q.x, y: q.y, at: S.clock, col: "125,255,176" }); S.P = P.filter(p => p.kind !== "gone"); } }
      S.flashes = S.flashes.filter(f => S.clock - f.at < 1.2); }
    else if (P.some(p => p.kind === "e+")) { S.P = P.filter(p => p.kind !== "e+" && p.born == null); S.flashes = []; }
  }

  // one frame on a 2-D canvas W × H px (the whole stage) at video time t, k kelvin
  function draw(ctx, W, H, dpr, t, k, opts = {}) {
    O = { wave: opts.wave ?? 0, current: opts.current ?? 0, light: opts.light ?? 0 };
    const dt = lastT == null ? null : t - lastT;
    if (!S || dt == null || dt < -0.12 || dt > 0.6 || Math.abs(Math.log10(k / lastK)) > 0.5) init(k);
    else if (dt > 0) { const n = Math.round(dt * TAU_PER_S / DT); for (let i = 0; i < n; i++) { const ki = lastK * (k / lastK) ** ((i + 1) / n); if (i % 8 === 0) transform(ki); step1(ki); } transform(k); }
    lastT = t; lastK = k;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const u = W / VIEW_W, lx = Lx(), ly = Ly(), X = (x) => W / 2 + (x - lx / 2) * u, Y = (y) => H / 2 - (y - ly / 2) * u, m = u * 0.9;
    // (the sound wave, drawn: a liquid this dense barely gives, so the molecules' drawn places are also pushed along the
    // driven wave, a third of a molecule's spacing, in step with the force; the bands of pressed molecules cross the frame)
    const wv = phase(k).liquid * 0.36 * O.wave, kxw = 2 * TAU / lx;
    const on = (p) => { const x = X((p.sx ?? p.x) + (wv && p.kind === "mol" ? wv * Math.cos(kxw * ((p.sx ?? p.x) - 3 * S.clock)) : 0)), y = Y(p.sy ?? p.y); return x > -m && x < W + m && y > -m && y < H + m ? [x, y] : null; };
    const rings = new Path2D(), nucO = { p: new Path2D(), n: new Path2D() }, dots = { p: new Path2D(), n: new Path2D(), e: new Path2D(), "e+": new Path2D(), u: new Path2D(), d: new Path2D(), core: new Path2D() };
    const circle = (path, x, y, r) => { path.moveTo(x + r, y); path.arc(x, y, r, 0, TAU); };
    const lib = phase(k).lib, seen = {};
    for (const p of S.P) { const q = on(p); if (!q) continue; const [x, y] = q;
      { const key = p.kind === "O" && !p.e ? "On" : p.kind; (seen[key] ||= []).push([p, x, y]); }
      if (p.kind === "mol") { const pa = p.a + lib * Math.sin(S.clock * (0.7 + 0.3 * Math.abs(p.w)) + p.w * 9); circle(rings, x, y, u * 0.3); circle(dots.core, x, y, u * 0.04);
        for (const s of [0.91, -0.91]) { const hx = x + u * 0.36 * Math.cos(pa + s), hy = y - u * 0.36 * Math.sin(pa + s); circle(rings, hx, hy, u * 0.15); circle(dots.core, hx, hy, u * 0.024); } }
      else if (p.kind === "H") { circle(rings, x, y, u * 0.16); circle(dots.p, x, y, u * 0.03); }
      else if (p.kind === "O") { if (p.e) circle(rings, x, y, u * (0.14 + 0.16 * p.e / 8));
        ROSETTE.forEach(([ox, oy], i) => circle(nucO[i % 2 ? "n" : "p"], x + ox * u * 0.075, y + oy * u * 0.075, u * 0.022)); }
      else circle(dots[p.kind], x, y, u * (p.kind === "e" || p.kind === "e+" ? 0.022 : p.kind === "p" || p.kind === "n" ? 0.03 : 0.02));
    }
    // the Dance of the Forces' atoms: a faint fill, a wide soft ring, a thin bright one
    ctx.fillStyle = "rgba(79,163,255,0.07)"; ctx.fill(rings);
    ctx.strokeStyle = "rgba(79,163,255,0.22)"; ctx.lineWidth = 6 * dpr; ctx.stroke(rings);
    ctx.strokeStyle = "rgba(120,190,255,0.95)"; ctx.lineWidth = 1.8 * dpr; ctx.stroke(rings);
    const fill = (path, col) => { ctx.fillStyle = col; ctx.fill(path); };
    fill(dots.core, "#dbeeff"); fill(nucO.n, "#cfd4da"); fill(nucO.p, "#ff8a80"); fill(dots.n, "#cfd4da"); fill(dots.p, "#ff8a80");
    fill(dots.u, "#ffb347"); fill(dots.d, "#ffe07a"); fill(dots.e, "#7fdcff"); fill(dots["e+"], "#ff7ad9");
    // the glow: three crests a wavelength apart, spreading from where they left
    if (S.rip.length) { const lam = u * Math.max(0.05, Math.min(0.5, 0.5 * (k / 300) ** -0.15)), col = glowCol(k); ctx.lineWidth = 2.2 * dpr;
      for (const r of S.rip) { const q = [X(r.x), Y(r.y)], age = S.clock - r.at, R = u * 1.5 * age, al = 0.85 * Math.min(1, age / 0.3) * (1 - age / 2.4) * O.light; if (al <= 0.01) continue;
        for (let j = 0; j < 3; j++) { const rr = R - j * lam; if (rr <= 1) continue; ctx.strokeStyle = `rgba(${col},${(al * (1 - j * 0.25)).toFixed(3)})`; ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, TAU); ctx.stroke(); } } }
    // a name on one thing of each kind, kept on it while it stays in the frame
    { const keys = Object.keys(NAMES).filter(key => seen[key] && key !== "d"); if (seen.d && !seen.u) keys.push("d");
      ctx.font = `600 ${Math.round(11.5 * dpr)}px -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif`; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      const used = [];
      for (const key of Object.keys(S.tags)) if (!keys.includes(key)) delete S.tags[key];
      keys.forEach((key, i) => { let tg = S.tags[key], hit = tg && seen[key].find(q => q[0] === tg.p);
        const inside = (q) => q[1] > W * 0.3 && q[1] < W * 0.6 && q[2] > H * 0.14 && q[2] < H * 0.84;
        if (!hit || !(hit[1] > W * 0.24 && hit[1] < W * 0.84 && hit[2] > H * 0.1 && hit[2] < H * 0.88)) { const ax = W * 0.55, ay = H * (0.3 + 0.09 * (i % 6)), c = seen[key].filter(inside).filter(q => !used.some(v => Math.hypot(v[0] - q[1], v[1] - q[2]) < u * 1.4));
          if (!c.length) { delete S.tags[key]; return; }
          hit = c.reduce((b, q) => Math.hypot(q[1] - ax, q[2] - ay) < Math.hypot(b[1] - ax, b[2] - ay) ? q : b); tg = S.tags[key] = { p: hit[0], at: S.fresh ? S.clock - 1 : S.clock }; }
        used.push([hit[1], hit[2]]);
        const al = Math.min(1, (S.clock - tg.at) / 0.6), off = u * (key === "mol" ? 0.5 : key === "O" ? 0.34 : key === "H" ? 0.22 : 0.12), tx = hit[1] + off * 0.75 + 10 * dpr, ty = hit[2] - off * 0.75 - 9 * dpr;
        ctx.globalAlpha = al; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.moveTo(hit[1] + off * 0.7, hit[2] - off * 0.7); ctx.lineTo(tx - 3 * dpr, ty + 3 * dpr); ctx.stroke();
        ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineWidth = 3 * dpr; ctx.strokeText(NAMES[key], tx, ty); ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fillText(NAMES[key], tx, ty); ctx.globalAlpha = 1; }); }
    S.fresh = false;
    for (const f of S.flashes) { const q = on(f); if (!q) continue; const a = (S.clock - f.at) / 1.2;
      ctx.strokeStyle = `rgba(${f.col},${(0.9 * (1 - a)).toFixed(3)})`; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(q[0], q[1], u * (0.06 + 0.4 * a), 0, TAU); ctx.stroke(); }
  }
  return { draw };
}

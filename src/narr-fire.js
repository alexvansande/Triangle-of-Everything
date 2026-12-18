// =============================================================
// Fire as a simulation (the author, 2026-12-02, the coldest temperatures: "do this as a physics simulation, not an
// animation … write the rules and let them happen"). Black screen, white balls packed at the bottom (the wood); a
// heater under the middle; the balls shake more as they warm, the hot ones on the surface give off puffs that rise as hot
// gas, burning hotter for a moment, cooling as they go; pieces that touch while hot stick into clumps (soot), which
// end as grey smoke, while single pieces fade out (the gas you can't see). All in white first; at `colorAt` the colour
// comes in by temperature (brown wood, red, orange, yellow-white with a glow, grey smoke), and the same motion reads as
// fire.
//
// Deterministic: a seeded generator and a fixed step, run from the start up to the frame's time (a render worker that
// starts mid-take steps through the run first; a frame before the cached one starts over).
//
// drawFire(ctx, W, H, { start, heatAt, colorAt, smokeAt?, seed? }, t, dpr): times in take seconds except heatAt and
// colorAt, which are seconds after start.
// =============================================================

const DT = 1 / 120;
const P = {
  r: 0.011,               // a ball's radius, in screen widths
  cols: 9, rows: 32,      // the wood: a tall column, like a candle (the author, 2026-12-02: "make the wood vertical like a
                          // candle and it burns at the top")
  base: 0.2,              // its bottom, as a share of the screen's height from the bottom (the captions sit below)
  k: 900, damp: 9,        // the spring to its place, its damping
  jiggle: 0.16,           // thermal kick (screen widths / s per √(s)) at T = 1
  heat: 1.0, heatW: 0.09, // the match: its power (T / s) and half-width, at the top in the middle
  cond: 1.2,              // conduction between touching balls (per s)
  flameHeat: 0.5,         // hot gas heating the wood it passes (per s, at T = 2, within 3 radii)
  breakT: 0.75, emit: 60, // a hot ball on the surface gives off puffs of gas at emit × (T − breakT) per s, losing their
  puff: 0.0125,           // mass (puff each); with under a third of its mass left it breaks off whole (an ember).
                          // A puff is as big as a ball (the author: "don't make the circles smaller when they fly")
  puffHeat: 0.06,         // the heat each puff takes from its ball
  burnT: 1.95,            // the gas's temperature as it leaves and burns
  burnTime: 0.6,          // seconds it keeps burning (its temperature held up)
  cool: 0.95,             // cooling rate (per s) once burnt: quick, so the flame and the smoke both fit on screen
  smokeLife: 5,           // seconds a cooled puff stays visible as smoke, fading
  buoy: 0.32,             // buoyancy (screen widths / s² at T = 1): a slow rise
  drag: 2.2,              // the air's drag (per s)
  swirl: 0.025,           // the turbulent flow's speed (screen widths / s)
  stickT: 0.7,            // pieces stick into soot when both are this hot
  stickP: 0,              // the chance two touching hot pieces stick, per contact
  entrain: 2.5,           // cool air drawn in from the sides under the rising hot gas (per s², by T)
};

function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const gauss = (R) => { const u = Math.max(1e-9, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * v); };

// a turbulent flow: the curl of a few travelling waves, so it swirls without sources or sinks
const WAVES = [[9, 4, 1.3, 0.0, 0.040], [5, 11, -1.7, 1.3, 0.030], [17, 7, 2.3, 2.1, 0.016], [13, 19, -2.9, 4.0, 0.010]];
function flow(x, y, t) {
  let u = 0, v = 0;
  for (const [kx, ky, w, ph, a] of WAVES) {
    const c = Math.cos(kx * x + ky * y + w * t + ph) * a;
    u += c * ky; v -= c * kx;     // (∂ψ/∂y, −∂ψ/∂x)
  }
  return [u, v];
}

function init(seed, A) {
  const R = rng(seed), d = 2 * P.r, wood = [];
  const x0 = 0.5 - (P.cols - 1) * d / 2 - d / 4;   // (rows alternate half a ball, so it's centred)
  for (let j = 0; j < P.rows; j++)
    for (let i = 0; i < P.cols; i++) {
      const ax = x0 + i * d + (j % 2 ? d / 2 : 0), ay = A * P.base + P.r + j * d * 0.866;
      wood.push({ ax, ay, x: ax, y: ay, vx: 0, vy: 0, T: 0, mass: 1, bound: true, row: j, n: [] });
    }
  // neighbours: the balls touching in the packing
  for (let a = 0; a < wood.length; a++) for (let b = a + 1; b < wood.length; b++) {
    const p = wood[a], q = wood[b];
    if (Math.hypot(p.ax - q.ax, p.ay - q.ay) < d * 1.05) { p.n.push(b); q.n.push(a); }
  }
  return { t: 0, R, wood, gas: [], A };
}

function step(S, o) {
  const { R, wood, gas, A } = S, t = S.t, dt = DT, d = 2 * P.r;
  const heating = t >= o.heatAt;
  // gas → a coarse grid, for contacts and for heating the wood
  const cell = 3 * P.r, G = new Map(), key = (x, y) => (Math.floor(x / cell) * 4096 + Math.floor(y / cell));
  for (const g of gas) { const k = key(g.x, g.y); (G.get(k) || G.set(k, []).get(k)).push(g); }
  const near = (x, y, f) => { const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = G.get((cx + i) * 4096 + cy + j); if (L) for (const g of L) f(g); } };
  // the wood
  const dT = new Float64Array(wood.length);
  // the top of the wood under the flame: the match (and then the flame) heats what's there now
  let top = 0; for (const p of wood) if (p.bound && Math.abs(p.ax - 0.5) < P.heatW * 1.5) top = Math.max(top, p.row);
  for (let i = 0; i < wood.length; i++) {
    const p = wood[i]; if (!p.bound) continue;
    if (heating && p.row >= top - 1) dT[i] += P.heat * Math.exp(-(((p.ax - 0.5) / P.heatW) ** 2)) * Math.min(1, (t - o.heatAt) / 1.0);
    for (const j of p.n) if (wood[j].bound) dT[i] += P.cond * (wood[j].T - p.T) / 6;
    near(p.x, p.y, (g) => { if (g.T > 0.8) { const r = Math.hypot(g.x - p.x, g.y - p.y); if (r < 3 * P.r) dT[i] += P.flameHeat * (g.T / 2) * (1 - r / (3 * P.r)) / 3; } });
  }
  for (let i = 0; i < wood.length; i++) {
    const p = wood[i]; if (!p.bound) continue;
    p.T = Math.max(0, p.T + dT[i] * dt);
    const kick = P.jiggle * Math.sqrt(p.T) * Math.sqrt(dt);
    p.vx += (-P.k * (p.x - p.ax) - P.damp * p.vx) * dt + gauss(R) * kick * 6;
    p.vy += (-P.k * (p.y - p.ay) - P.damp * p.vy) * dt + gauss(R) * kick * 6;
    p.x += p.vx * dt; p.y += p.vy * dt;
    // breaking off: hot, and on the surface (a place above it is free: the top row, or a neighbour above gone)
    const free = p.row === P.rows - 1 || p.n.some(j => wood[j].row > p.row && !wood[j].bound) || (p.n.length < 6 && p.row > 0 && p.n.filter(j => wood[j].row > p.row).length < 2);
    if (free && p.T > P.breakT && R() < P.emit * (p.T - P.breakT) * dt) {
      p.mass -= P.puff; p.T -= P.puffHeat;   // making the gas takes heat (pyrolysis)
      gas.push({ x: p.x + gauss(R) * P.r * 0.5, y: p.y + P.r * 0.6, vx: gauss(R) * 0.03, vy: 0.02 + 0.03 * R(), T: P.burnT * (0.8 + 0.35 * R()), burn: P.burnTime * (0.5 + R()), m: P.puff, age: 0, cold: 0 });
      if (p.mass < 0.33) {
        p.bound = false;
        gas.push({ x: p.x, y: p.y, vx: p.vx * 0.3, vy: 0.03, T: Math.max(p.T, 1.4), burn: 0.2, m: Math.max(P.puff, p.mass), age: 0, cold: 0, ember: true });
      }
    }
  }
  // the hot gas's middle: the air it draws in from the sides pushes it together into a tongue
  let sx = 0, sw = 0; for (const g of gas) if (!g.dead && g.T > 0.8) { sx += g.x * g.T; sw += g.T; }
  const xc = sw > 0 ? sx / sw : 0.5;
  // the gas
  for (const g of gas) {
    if (g.dead) continue;
    g.age += dt;
    if (g.burn > 0) g.burn -= dt; else g.T *= Math.exp(-P.cool * dt);
    if (g.T < 0.6) g.cold += dt;
    if (g.cold > P.smokeLife) { g.dead = true; continue; }
    // the room's air: a slow swirl that never blows the flame down (a candle in a still room: the author, 2026-12-02)
    const [u, v0] = flow(g.x * 1.0, g.y * 1.0, t), v = Math.max(0, v0) * 0.5;
    const lift = P.buoy * Math.min(2.5, g.T) / Math.sqrt(g.m / P.puff) + 0.03;
    const ax = P.drag * (P.swirl * u / 0.08 - g.vx) - P.entrain * (g.x - xc) * Math.min(1.5, g.T) * Math.min(1, (g.y - A * P.base) / 0.15), ay = P.drag * (P.swirl * v / 0.08 - g.vy) + lift;
    g.vx += ax * dt + gauss(R) * 0.05 * Math.sqrt(g.T * dt);
    g.vy += ay * dt + gauss(R) * 0.05 * Math.sqrt(g.T * dt);
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (g.y > A + 0.2 || g.x < -0.2 || g.x > 1.2) g.dead = true;
  }
  // sticking: two hot pieces touching join into one clump (mass adds, the heavier keeps going)
  for (const g of gas) {
    if (g.dead || g.T < P.stickT) continue;
    const rg = P.r * Math.min(1.6, Math.cbrt(g.m / P.puff));
    near(g.x, g.y, (h) => {
      if (h === g || h.dead || g.dead || h.T < P.stickT) return;
      const rh = P.r * Math.min(1.6, Math.cbrt(h.m / P.puff));
      if (Math.hypot(h.x - g.x, h.y - g.y) < (rg + rh) * 0.9 && R() < P.stickP) {
        const m = g.m + h.m;
        g.x = (g.x * g.m + h.x * h.m) / m; g.y = (g.y * g.m + h.y * h.m) / m;
        g.vx = (g.vx * g.m + h.vx * h.m) / m; g.vy = (g.vy * g.m + h.vy * h.m) / m;
        g.T = Math.max(g.T, h.T); g.m = m; h.dead = true;
      }
    });
  }
  if (gas.length > 2000) S.gas = gas.filter(g => !g.dead);
  track(S, dt);
  S.t += dt;
}

// where each state of matter is, for the brackets: [low, high, presence], eased over ~0.4 s on the run's own clock (so
// every render worker gets the same), the gas trimmed of its stragglers
function span(ys, lo, hi) {
  if (ys.length < 3) return null;
  ys.sort((a, b) => a - b);
  return [ys[Math.floor(lo * (ys.length - 1))], ys[Math.ceil(hi * (ys.length - 1))]];
}
function track(S, dt) {
  const k = 1 - Math.exp(-dt / 0.4), B = S.br || (S.br = {});
  const cs = [], hs = [], hg = [], cg = [];
  for (const p of S.wood) if (p.bound) (p.T < 0.5 ? cs : hs).push(p.y);
  for (const g of S.gas) if (!g.dead) { if (g.T >= 0.6) hg.push(g.y); else if (g.cold < P.smokeLife * 0.7) cg.push(g.y); }
  const now = { cs: span(cs, 0, 1), hs: span(hs, 0, 1), hg: span(hg, 0.03, 0.9), cg: span(cg, 0.05, 0.85) };
  for (const key in now) {
    const b = B[key] || (B[key] = { lo: 0, hi: 0, a: 0 }), v = now[key];
    if (v) { if (b.a < 0.02) { b.lo = v[0]; b.hi = v[1]; } else { b.lo += (v[0] - b.lo) * k; b.hi += (v[1] - b.hi) * k; } }
    b.a += ((v ? 1 : 0) - b.a) * k;
  }
}
// a bracket on the right of the wood, its name beside it
function bracket(ctx, x, y0, y1, label, color, a, W) {
  if (a < 0.02 || Math.abs(y1 - y0) < 4) return;
  const t = W * 0.012;
  ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, W * 0.003);
  ctx.beginPath(); ctx.moveTo(x - t, y0); ctx.lineTo(x, y0); ctx.lineTo(x, y1); ctx.lineTo(x - t, y1); ctx.stroke();
  ctx.font = `600 ${Math.round(W * 0.036 * TS)}px Inter, system-ui, sans-serif`; ctx.textBaseline = "middle"; ctx.fillStyle = color;
  ctx.fillText(label, x + W * 0.02, (y0 + y1) / 2);
  ctx.globalAlpha = 1;
}
// The colour legend (the author, 2026-12-02: "a gradient of a line in the vertical axis … this is this temperature.
// Brown and gray are of course the same temperature so … two parallel strips joined together to show they diverge"):
// up the left, from room temperature to about 1,200 °C, the colours the simulation gives each temperature; below where
// things start to glow, two strips side by side, the wood's brown and the smoke's grey.
// Simulation temperature → °C: 0 is the room (20 °C), 0.6 where a glow starts to show (about 550 °C), 2.3 about 1,200 °C.
const toC = (T) => T <= 0.6 ? 20 + T / 0.6 * 530 : 550 + (T - 0.6) / 1.7 * 650;
const fromC = (c) => c <= 550 ? (c - 20) / 530 * 0.6 : 0.6 + (c - 550) / 650 * 1.7;
function legend(ctx, W, H, a) {
  const x = W * 0.07, w = W * 0.022, y0 = H * 0.2, y1 = H * 0.66, Tmax = 2.6, yOf = (T) => y1 - (T / Tmax) * (y1 - y0);
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 120; i++) {
    const T0 = Tmax * i / 120, T1 = Tmax * (i + 1) / 120, yA = yOf(T1), yB = yOf(T0), T = (T0 + T1) / 2;
    if (T >= 0.6) { ctx.fillStyle = `rgb(${glowColor(T)})`; ctx.fillRect(x, yA, w, yB - yA + 0.5); }
    else {   // below the glow: the wood (brown) and the smoke (grey), side by side
      const k = Math.max(0, (T - 0.35) / 0.25);
      ctx.fillStyle = `rgb(${mix(BROWN, glowColor(T + 0.4), Math.max(0, (T - 0.5) / 0.1))})`; ctx.fillRect(x, yA, w / 2 - 1, yB - yA + 0.5);
      ctx.fillStyle = `rgb(${mix(SMOKE, glowColor(T), k)})`; ctx.fillRect(x + w / 2 + 1, yA, w / 2 - 1, yB - yA + 0.5);
    }
  }
  const fs = Math.round(W * 0.03 * TS);
  ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`; ctx.textBaseline = "middle"; ctx.fillStyle = "#e8e8ec";
  for (const c of [1200, 1000, 800, 600, 300, 20]) {
    const y = yOf(fromC(c));
    ctx.fillRect(x + w, y - 0.5, W * 0.012, 1);
    ctx.fillText(`${c.toLocaleString("en-US")} °C`, x + w + W * 0.02, y);
  }
  ctx.font = `600 ${Math.round(fs * 0.85)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "#b8b8bc";
  ctx.fillText("wood", x + w / 4, y1 + fs * 1.1); ctx.fillText("smoke", x + w * 0.75, y1 + fs * 2.2);
  ctx.textAlign = "left"; ctx.fillStyle = "#e8e8ec"; ctx.fillText("temperature", x - w * 0.2, y0 - fs * 1.3);
  ctx.restore();
}
// colours by temperature: the glow of a hot thing (dark red → orange → yellow → white)
const mix = (a, b, f) => a.map((x, i) => Math.round(x + (b[i] - x) * f));
const GLOW = [[0.5, [90, 12, 0]], [0.9, [200, 40, 0]], [1.3, [255, 105, 10]], [1.8, [255, 180, 40]], [2.3, [255, 230, 130]], [2.8, [255, 250, 230]]];
function glowColor(T) {
  if (T <= GLOW[0][0]) return GLOW[0][1];
  for (let i = 1; i < GLOW.length; i++) if (T <= GLOW[i][0]) { const [a, ca] = GLOW[i - 1], [b, cb] = GLOW[i]; return mix(ca, cb, (T - a) / (b - a)); }
  return GLOW.at(-1)[1];
}
const BROWN = [122, 78, 44], SMOKE = [128, 128, 132], WHITE = [235, 235, 235];

let cache = null, spriteC = null, TS = 1;
function sprite() {
  if (spriteC) return spriteC;
  const n = 64, c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  return (spriteC = c);
}

export function drawFire(ctx, W0, H, o, t, dpr = 1) {
  // (a frame wider than tall: the vertical frame's picture at the frame's height, in the middle. Drawn across a
  // horizontal frame the wood filled it and the flame was above the top: the author, 2026-12-18, "the candle is
  // completely cut out of the video … reduce the candle size so we can see the fire")
  const W = W0 > H ? H * 9 / 16 : W0, OX = (W0 - W) / 2;
  TS = W0 > H ? 1.5 : 1;   // (its words a size up: the picture is a third of the frame there)
  const A = H / W, age = Math.max(0, t - o.start), seed = o.seed ?? 7;
  if (!cache || cache.seed !== seed || cache.A !== A || cache.S.t > age + 1e-6 || cache.heatAt !== o.heatAt) cache = { seed, A, heatAt: o.heatAt, S: init(seed, A) };
  const S = cache.S;
  while (S.t + DT <= age) step(S, o);
  const col = o.colorAt != null ? Math.min(1, Math.max(0, (age - o.colorAt) / 1.6)) : 0;
  const X = (x) => x * W, Y = (y) => H - y * W, rad = P.r * W;
  ctx.save(); ctx.translate(OX, 0);
  // the wood
  for (const p of S.wood) {
    if (!p.bound) continue;
    const c = mix(WHITE, p.T > 0.5 ? mix(BROWN, glowColor(p.T + 0.4), Math.min(1, (p.T - 0.5) / 0.8)) : BROWN, col);
    ctx.fillStyle = `rgb(${c})`;
    ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), rad * 0.92, 0, 6.2832); ctx.fill();   // one size for every circle (the author, 2026-12-02)
  }
  // the gas: white first; in colour, glowing by temperature, then grey smoke, fading
  const glow = [];
  for (const g of S.gas) {
    if (g.dead) continue;
    // every puff is a ball's size (a clump of several a little bigger); it fades as smoke over smokeLife once cooled
    const r = rad * 0.92, hot = Math.min(1, Math.max(0, (g.T - 0.35) / 0.6));
    const smokeA = 0.85 * Math.max(0, 1 - g.cold / P.smokeLife);
    const bwA = Math.max(0, 1 - g.cold / P.smokeLife) * Math.max(0, 1 - Math.max(0, g.y - A * 0.95) / 0.2);
    const cc = mix(SMOKE, glowColor(g.T), hot);
    const c = mix(WHITE, cc, col), a = bwA * (1 - col) + col * (hot > 0 ? Math.max(smokeA, hot) : smokeA);
    if (a < 0.01) continue;
    ctx.fillStyle = `rgba(${c},${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(X(g.x), Y(g.y), r, 0, 6.2832); ctx.fill();
    if (col > 0 && g.T > 0.6) glow.push([X(g.x), Y(g.y), r, g.T]);
  }
  // the glow over it (light adds up)
  if (glow.length) {
    const sp = sprite();
    ctx.globalCompositeOperation = "lighter";
    for (const [x, y, r, T] of glow) {
      const [cr, cg, cb] = glowColor(T), s = rad * (3.5 + 2.5 * Math.min(1.6, T - 0.6));
      ctx.globalAlpha = col * Math.min(0.16, 0.07 * (T - 0.5));
      ctx.filter = "none";
      ctx.drawImage(tint(sp, cr, cg, cb), x - s, y - s, 2 * s, 2 * s);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  // the brackets: four in white (the states), three in colour (what we call them): the author, 2026-12-02
  const B = S.br;
  if (B) {
    const bx = X(0.5 + P.cols * P.r + 0.07), pad = rad * 1.2, yy = (b) => [Y(b.hi) - pad, Y(b.lo) + pad];
    const show = (b) => b.a * (age > (o.heatAt ?? 0) || b === B.cs ? 1 : 0);
    if (col < 1) {
      for (const [key, name] of [["cs", "cold solid"], ["hs", "hot solid"], ["hg", "hot gas"], ["cg", "cold gas"]])
        if (B[key]) { const [y0, y1] = yy(B[key]); bracket(ctx, bx, y0, y1, name, "#f2f2f2", show(B[key]) * (1 - col), W); }
    }
    if (col > 0) {
      if (B.cs) { const [y0, y1] = yy(B.cs); bracket(ctx, bx, y0, y1, "combustible", "#d9a066", B.cs.a * col, W); }
      const F = [B.hs, B.hg].filter(b => b && b.a > 0.05);
      if (F.length) { const y0 = Math.min(...F.map(b => yy(b)[0])), y1 = Math.max(...F.map(b => yy(b)[1]));
        bracket(ctx, bx, y0, y1, "flame", "#ffb347", Math.max(...F.map(b => b.a)) * col, W); }
      if (B.cg) { const [y0, y1] = yy(B.cg); bracket(ctx, bx, y0, y1, "smoke", "#b8b8bc", B.cg.a * col, W); }
    }
  }
  if (col > 0) legend(ctx, W, H, col);
  ctx.restore();
  return { gas: S.gas.filter(g => !g.dead).length, smoke: S.gas.filter(g => !g.dead && g.m >= 0.5).length };
}

// the glow sprite in a colour (cached per colour, coarsely)
const tints = new Map();
function tint(sp, r, g, b) {
  const k = `${r >> 4},${g >> 4},${b >> 4}`;
  if (tints.has(k)) return tints.get(k);
  const c = document.createElement("canvas"); c.width = sp.width; c.height = sp.height;
  const x = c.getContext("2d"); x.drawImage(sp, 0, 0); x.globalCompositeOperation = "source-in";
  x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, 0, c.width, c.height);
  tints.set(k, c); return c;
}

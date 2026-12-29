// The white paper of "The universe as condensation" (the author, 2026-12-24): "draw an infinite grid … drawn expanding from
// a circle in the center … you can see very very far away … a slight aberration, especially the closer it is to the camera …
// as if it's actually a grid of cyan, magenta, yellow and black lines all overlaid with a multiply blend … every line becomes
// two … and the grid itself expands inwards … fade out the horizontal lines … trace the line and sort of ink is expanding
// outwards … as if it was flooding … I want the grid itself inside the triangle to be rippling as if it was a liquid … the
// black component slows down and freezes, those ripples are bigger, and we see a few places going downward … the rest a gray
// brownish color, never completely black".
// It lies on the chart's own ground (x = log size, −z = log mass), under the 3D chart's camera (cam3), so what is drawn on it
// is where the chart has it. One shader finds, for every pixel, the place on the paper and how much of each ink is there.
//   paper3: { on, ring, e, vt, hz, temp, ab, rip, k, kout, y, cm, bh, co, bhn, con, dens, time, tax, mom, apex, dur }
//     ring the circle it is drawn out from; e how many times every line has become two (3 = the chart's own spacing);
//     vt, hz the density lines and those across them; temp the lines of one temperature; ab how far apart the inks lie;
//     rip the liquid; k the black ink's own slow waves and hollows, kout it gone; y the yellow's, cm the last two apart;
//     bh, co the two limits, drawn and then flooded; bhn, con their names; dens, time, tax what is written; mom the moment's line
import { WIDE, VW, FY } from "./narr-frame.js";
import * as THREE from "./vendor/three/three.module.min.js";
import { tracks } from "./narr-chart3d-theater.js";
const Q = Math.sqrt(10), BH = 28.13, CO = -37.45, K43 = Math.log10(4 * Math.PI / 3), AP = [(CO - BH) / 2, (CO + BH) / 2], AV = (3 * AP[0] - AP[1]) / Q;
const STEP = 5 / Q, W0 = 8 * STEP, V0 = -(90 + K43) / Q;   // a line to each five powers of ten of density, one of them at 10^90
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const SUP = (n) => String(Math.round(n)).replace(/[-0-9]/g, (c) => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
const FRAG = `varying vec2 vP; uniform mat4 uInv; uniform vec3 uCam, uMid; uniform float uDist, uPx, uT, uRing, uE, uVt, uHz, uTemp, uAb, uRip, uK, uKout, uY, uCM, uBH, uCO, uGone, uTax; uniform vec3 uAx;
  const float Q = 3.16227766;
  float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  // waves on the sheet: small and quick, all inks alike; and an ink's own, long and slow
  float quick(vec2 p) { vec2 q = p / uDist; float s = 0.0; for (int i = 0; i < 5; i++) { float a = float(i) * 2.4 + 0.5, k = 17.0 + 7.0 * float(i); s += sin(k * (q.x * cos(a) + q.y * sin(a)) + uT * (2.1 + 0.6 * float(i))) / k; } return s * 0.35; }
  float slow(vec2 p, float id, float v) { vec2 q = p / uDist; float s = 0.0; for (int i = 0; i < 3; i++) { float a = float(i) * 2.1 + id, k = 5.0 + 2.6 * float(i); s += sin(k * (q.x * cos(a) + q.y * sin(a)) + v * uT * (1.0 + 0.4 * float(i)) + id * 3.0) / k; } return s * 0.42; }
  float wells(vec2 p) { vec2 q = p / uDist / 0.42, c = floor(q); float s = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = c + vec2(i, j); if (h1(g + 7.0) > 0.42) continue; vec2 d = q - g - 0.25 - 0.5 * vec2(h1(g), h1(g + 3.0)); s -= exp(-dot(d, d) * 9.0); } return s * 0.10; }
  // lines w apart, each on its way to being two: x: how much ink, y: 1 in the space that has just opened
  vec2 lines(float x, float w0, float o0, float px) { float n = floor(uE + 1e-4), p = clamp(uE - n, 0.0, 1.0), w = w0 * exp2(-n), o = o0 + w0 * (0.5 * (1.0 - exp2(-n)) - 0.4375); p = p * p * (3.0 - 2.0 * p); float u = x - o; u -= w * floor(u / w + 0.5); float d = 0.25 * p * w, a = abs(u), fw = max(fwidth(x), 1e-6); 
    float L = 1.0 - smoothstep(px - 0.6, px + 0.6, min(abs(a - d), abs(0.5 * w - a + (0.5 * w - d))) / fw), far = smoothstep(0.7, 0.16, fw / w); return vec2(L * far + (1.0 - far) * 0.10, step(a, d) * 4.0 * p * (1.0 - p) * far); }
  float line1(float x, float w, float px) { float u = x - w * floor(x / w + 0.5), fw = max(fwidth(x), 1e-6), far = smoothstep(0.6, 0.14, fw / w); return (1.0 - smoothstep(px - 0.6, px + 0.6, abs(u) / fw)) * far + (1.0 - far) * 0.06; }
  // the flood: from the line outwards, its front uneven, with tongues running ahead
  float flood(float d, float s, float k) { if (k <= 0.0) return 0.0; float f = k * k * 3.2 * uDist, r = 0.55 + 0.75 * n2(vec2(s / (0.16 * uDist), 3.0)) + 0.35 * n2(vec2(s / (0.045 * uDist), 9.0)), e = max(fwidth(d), 1e-5); return smoothstep(-e, e, d) * smoothstep(e, -e, d - f * r); }
  void main() { vec4 h = uInv * vec4(vP, 1.0, 1.0); vec3 D = normalize(h.xyz / h.w - uCam); if (D.y > -0.002) D.y = -0.002; float tt = -uCam.y / D.y; vec3 W = uCam + D * tt; vec2 P = vec2(W.x, -W.z), M = uMid.xy;
    float near = clamp(uDist / tt, 0.0, 2.2); near *= near; vec2 par = vec2(D.x, -D.z) / max(-D.y, 0.22);
    vec3 INK[4]; INK[0] = vec3(0.13, 0.70, 0.90); INK[1] = vec3(0.90, 0.22, 0.60); INK[2] = vec3(0.98, 0.84, 0.16); INK[3] = vec3(0.16, 0.16, 0.20);
    // the lines give way under what is written at the frame's edges
    float calm = 1.0 - 0.9 * max(max(uAx.x * smoothstep(-0.74, -0.80, vP.x), uAx.y * smoothstep(0.70, 0.76, vP.x)) * smoothstep(-0.76, -0.70, vP.y) * smoothstep(0.62, 0.54, vP.y), max(uAx.z * smoothstep(-0.83, -0.86, vP.y), 0.8 * uTax * smoothstep(-0.68, -0.78, vP.x) * smoothstep(-0.70, -0.62, vP.y) * smoothstep(0.62, 0.54, vP.y)));
    vec3 col = vec3(1.0); float made = 0.0, q0 = quick(P); 
    for (int i = 0; i < 4; i++) { float fi = float(i), own = i == 3 ? uK : i == 2 ? uY : uCM * (i == 0 ? 0.6 : 0.9), an = fi * 1.7 + 0.4;
      vec2 off = uAb * uDist * near * (0.0020 + 0.0045 * own) * vec2(cos(an), sin(an)) * (i == 3 ? 0.0 : 1.0);
      float H = uRip * (1.0 - 0.75 * own) * q0 * uDist; if (own > 0.002) { H += own * uDist * slow(P + 40.0 * fi, fi * 1.3 + 0.7, i == 3 ? 0.28 : i == 2 ? 0.55 : 1.1) * (i == 3 ? 1.0 : 0.62); if (i == 3) H += own * uDist * wells(P); }
      vec2 p = P + off + par * H; float u = (p.x + 3.0 * p.y) / Q, v = (3.0 * p.x - p.y) / Q; vec2 a = lines(v, ${W0.toFixed(6)}, ${V0.toFixed(6)}, uPx), b = lines(u, ${W0.toFixed(6)}, 0.0, uPx); made = max(made, i == 3 ? 0.0 : max(a.y * uVt, b.y * uHz));
      float A = max(a.x * uVt, b.x * uHz), T = uTemp * line1(p.y, 5.0, uPx * 0.9) * (i == 0 ? 0.25 : i == 3 ? 0.45 : 0.95); A = max(A, T) * calm;
      col *= mix(vec3(1.0), INK[i], A * (i == 3 ? 1.0 - uKout : 1.0)); }
    col = mix(col, col * vec3(1.0, 0.95, 0.72), made * 0.8);   // the space just made, for a moment a little warm
    // the sheet's own light: a slope towards the eye is a shade darker
    { float e = 0.01 * uDist, s = (quick(P + vec2(e, e)) - q0) * uDist * uRip + uK * (1.0 - uKout) * 0.6 * ((slow(P + 120.0 + vec2(e, e), 4.6, 0.28) + wells(P + vec2(e, e))) - (slow(P + 120.0, 4.6, 0.28) + wells(P))) * uDist; col *= 1.0 - clamp(0.10 * s / e, -0.06, 0.16); }
    // drawn out from a circle at the middle
    if (uRing < 0.999) { float d = length(P - M) / uDist, R = 7.0 * uRing * uRing * uRing + 0.55 * uRing, e = 0.02 + 0.25 * uRing; float in1 = smoothstep(R + e, R - e, d); col = mix(vec3(1.0), col, in1); float rim = exp(-pow((d - R) / (0.006 + 0.012 * d), 2.0)) * smoothstep(0.0, 0.05, uRing) * (1.0 - uRing); col = mix(col, vec3(0.16), 0.75 * rim); }
    col = mix(col, vec3(1.0), smoothstep(4.0, 40.0, tt / uDist) * 0.75); col = mix(col, vec3(1.0), uGone);
    float d1 = (P.y - P.x - (${BH})) * 0.70711, d2 = (${CO} - P.x - P.y) * 0.70711, k = max(flood(d1, P.x + P.y, uBH), flood(d2, P.x - P.y + 60.0, uCO)); col *= 1.0 - k;
    gl_FragColor = vec4(col, 1.0); }`;

export function makePaper(cues) { const T = tracks(cues, "paper3"); if (!T.any) return null; let S = null;
  const build = () => { const scene = new THREE.Scene(), u = {}; for (const k of ["uDist", "uPx", "uT", "uRing", "uE", "uVt", "uHz", "uTemp", "uAb", "uRip", "uK", "uKout", "uY", "uCM", "uBH", "uCO", "uGone", "uTax"]) u[k] = { value: 0 }; u.uInv = { value: new THREE.Matrix4() }; u.uAx = { value: new THREE.Vector3() }; u.uCam = { value: new THREE.Vector3() }; u.uMid = { value: new THREE.Vector3() };
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: FRAG })); o.frustumCulled = false; scene.add(o); return { scene, u }; };
  const g = (k, t, d) => T.at(k, t, d);
  return { on: (t) => g("on", t),
    draw(ctx, { ax = [0, 0], R, cam, cv, w, h, t, HH, proj, dist, cr, cm, front }) { const on = g("on", t); if (on < 0.004) return; S ||= build(); const u = S.u, V = (k) => g(k, t);
      u.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.uCam.value.copy(cam.position); u.uMid.value.set(cr, cm, 0); u.uDist.value = dist; u.uPx.value = 1.15 * w / VW; u.uT.value = t; u.uTax.value = g("tax", t); u.uAx.value.set(ax[0] * clamp(1 - 2 * ax[1]), ax[0] * clamp(2 * ax[1] - 1), ax[0]);
      for (const [k, n] of [["ring", "uRing"], ["e", "uE"], ["vt", "uVt"], ["hz", "uHz"], ["temp", "uTemp"], ["ab", "uAb"], ["rip", "uRip"], ["k", "uK"], ["kout", "uKout"], ["y", "uY"], ["cm", "uCM"], ["gone", "uGone"]]) u[n].value = V(k);
      const bh = V("bh"), co = V("co"), wet = (p) => clamp((p - 0.3) / 0.7); u.uBH.value = wet(bh); u.uCO.value = wet(co);
      R.setRenderTarget(null); R.render(S.scene, cam); ctx.save(); ctx.globalAlpha = on; ctx.drawImage(cv, 0, 0, VW, HH);
      const C = (r, m) => proj(r, 0, -m), uv = (a, b) => C((a + 3 * b) / Q, (3 * a - b) / Q), ok = (p) => p[2] < 1 && p[2] > -1;
      const seg = (a, b, k, rgb, al, wd) => { if (al < 0.01 || k <= 0 || !ok(a) || !ok(b)) return; ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = wd; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); ctx.stroke(); };
      // words that lie on the paper: along a chart direction, squashed as the sheet is there
      const lay = (r, m, d, s, px, rgb, al, align = "center", wt = 800) => { if (al < 0.02) return; const n = [-d[1], d[0]], L = 0.02 * dist, o = C(r, m), a = C(r + d[0] * L, m + d[1] * L), b = C(r + n[0] * L, m + n[1] * L); if (!ok(o)) return; const ax = [a[0] - o[0], a[1] - o[1]], bx = [b[0] - o[0], b[1] - o[1]], l = Math.hypot(...ax) || 1, k = px / 100; ctx.save(); ctx.transform(ax[0] / l * k, ax[1] / l * k, -bx[0] / l * k, -bx[1] / l * k, o[0], o[1]); ctx.font = `${wt} 100px Inter, sans-serif`; ctx.textAlign = align; ctx.fillStyle = `rgba(${rgb},${al})`; ctx.fillText(s, 0, 0); ctx.restore(); };
      const flat = (s, x, y, px, rgb, al, align = "center", wt = 700, halo = "255,255,255") => { if (al < 0.02) return; ctx.font = `${wt} ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = px * 0.3; ctx.strokeStyle = `rgba(${halo},${0.9 * al})`; ctx.strokeText(s, x, y); ctx.fillStyle = `rgba(${rgb},${al})`; ctx.fillText(s, x, y); };
      // where a line of the chart crosses a level, or an upright, of the frame
      const cross = (a, b, ax, at) => { if (!ok(a) || !ok(b)) return null; const d = b[ax] - a[ax]; if (Math.abs(d) < 1e-6) return null; const k = (at - a[ax]) / d; return [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]; };
      const cu = (cr + 3 * cm) / Q, INK = "24,28,46", RD = "176,44,30", al0 = on;
      const vAt = (rho, y) => { const v = -(rho + K43) / Q; return cross(uv(cu - 0.1 * dist, v), uv(cu + 0.1 * dist, v), 1, y); };
      const dn = V("dens"), tm = V("time"), rhoC = (cm - 3 * cr) - K43, clear = (p) => { const inside = !(bh > 0.3 || co > 0.3); return inside ? 1 : 0.0; };
      if (dn > 0.01 || tm > 0.01) for (let i = -9; i <= 9; i++) { const rho = 5 * Math.round(rhoC / 5) + 5 * i, y = WIDE ? 420 : 905, p = vAt(rho, y), q = vAt(rho, y - FY(120)), n = vAt(rho - 10, (WIDE ? 470 : 985)), p2 = vAt(rho, (WIDE ? 470 : 985)); if (!p || !q || !n) continue; const gap = Math.abs(n[0] - p2[0]), few = Math.round(rho / 5) % 2 === 0 ? 1 : clamp((gap - 180) / 60), a = clamp((p[0] - 78) / 40) * clamp((VW - 8 - p[0]) / 30) * few * clear();
        if (dn > 0.01) { ctx.save(); ctx.translate(p[0] - 7, p[1]); ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); flat(`10${SUP(rho)} g/cm³`, 0, 0, 27, INK, a * al0 * ease(dn * 1.8 - 0.09 * Math.abs(i))); ctx.textAlign = "left"; ctx.restore(); }
        if (tm > 0.01) { const x = (n[0] + p2[0]) / 2, lt = (5.65 - (rho - 5)) / 2; flat(`10${SUP(lt)} s`, x, (WIDE ? 492 : 1012), Math.min(27, gap * 0.27), INK, (Math.round(rho / 5) % 2 === 0 ? 1 : 0) * al0 * ease(tm * 1.8 - 0.09 * Math.abs(i)) * clamp((x - 95) / 30) * clamp((VW - 30 - x) / 30) * clear()); } }
      if (dn > 0.01) flat("DENSITY", VW - 14, FY(700), 21, INK, dn * al0 * clear(), "right", 800); if (tm > 0.01) flat("TIME", VW - 14, (WIDE ? 492 : 1048), 21, INK, tm * al0 * clear(), "right", 800);
      // the temperature, at the left: a number between each two lines
      const tx = V("tax"); if (tx > 0.01) { const X = lerp(-90, 16, ease(tx)); for (let i = -9; i <= 9; i++) { const m = 5 * Math.round(cm / 5) + 5 * i + 2.5, p = cross(C(cr - 0.1 * dist, m), C(cr + 0.1 * dist, m), 0, X + 50); if (!p) continue; const p2 = cross(C(cr - 0.1 * dist, m + 5), C(cr + 0.1 * dist, m + 5), 0, X + 50), gap = p2 ? Math.abs(p2[1] - p[1]) : 0; flat(`10${SUP(m + 36.81)} K`, X, p[1] + 9, 26, RD, tx * al0 * clamp((p[1] - FY(330)) / 40) * clamp((FY(1050) - p[1]) / 40) * clamp((gap - 24) / 12), "left"); } flat("TEMPERATURE", X, FY(300), 21, RD, tx * al0, "left", 800); }
      // the two limits: the line, then the names in the dark past it
      const s2 = Math.SQRT1_2, far = 70, one = (p, d, rgb) => seg(C(AP[0] - d[0] * 0, AP[1] - d[1] * 0), C(AP[0] + d[0] * far, AP[1] + d[1] * far), ease(p / 0.45), rgb, al0 * clamp(p * 8), 6);
      one(bh, [s2, s2], "240,72,64"); one(co, [s2, -s2], "52,118,255");
      const nb = V("bhn"), nc = V("con"), at = (d, s, n, o) => [AP[0] + d[0] * s + n[0] * o, AP[1] + d[1] * s + n[1] * o], nm = (k, d, n, s, o1, o2, small, big, c1) => { if (k < 0.01) return; const dd = d, a = at(d, s, n, o1 * dist), b = at(d, s, n, o2 * dist), c = at(d, s, n, (o2 + 0.055) * dist); lay(a[0], a[1], dd, small, 27, c1, k * al0, "center", 700); lay(b[0], b[1], dd, big[0], 44, "255,255,255", k * al0); lay(c[0], c[1], dd, big[1], 44, "255,255,255", k * al0); };
      nm(nb, [s2, s2], [-s2, s2], V("bhs") || 26, 0.028, 0.072, "Schwarzschild radius", ["RELATIVITY", "FORBIDDEN BY"], "255,150,140");
      nm(nc, [s2, -s2], [-s2, -s2], V("cos") || 29, 0.032, 0.076, "Compton wavelength", ["FORBIDDEN BY", "QUANTUM MECHANICS"], "150,190,255");
      const mo = V("mom"); if (mo > 0.01) { const c = front + K43, r1 = (BH - c) / 2, r2 = (CO - c) / 4; seg(C(r1, r1 + BH), C(r2, CO - r2), 1, "226,28,44", mo * al0, 6); }
      const ap = V("apex"); if (ap > 0.01) { const o = C(...AP), pu = 0.5 + 0.5 * Math.sin(3 * t); ctx.fillStyle = `rgba(226,28,44,${0.18 * ap})`; ctx.beginPath(); ctx.arc(o[0], o[1], 30 + 16 * pu, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(226,28,44,${ap})`; ctx.beginPath(); ctx.arc(o[0], o[1], 12, 0, 7); ctx.fill(); }
      ctx.restore(); } }; }

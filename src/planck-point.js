// The Planck point: nested Hopf shells in light, turning (the author's design, 2026-12-28: public/planck-point.html draws it on the CPU,
// 480 px wide; this is the same object, settings and light, in 3D on the graphics card at any size). Six shells of circles that never touch,
// each drawn five times a little astray, red to green to blue, a pulse of light going round every one. A loop is 24 s.
// planckPoint() -> { canvas, ready(), draw(size, seconds, { yaw, pitch, zoom }?) }: light on nothing (premultiplied), or null without WebGL2.
const TAU = Math.PI * 2;
const P = { passes: 5, spread: 1.6, noise: 1.19, seed: 7806, shells: 6, fibers: 17, spacing: 0.64, width: 0.65, brightness: 1.15, bloom: 1.85, aberration: 5, cool: [0, 0, 1], middle: [0, 1, 0], hot: [1, 0, 0], heat: 0.46, pulse: 2.4, drift: 1.5, swing: 0.4, speed: 0.25, yaw: -3.14, pitch: 0.54, phase: 4.37323 };
export const PLANCK_POINT = P;
const N = 96, SC = 1.2, SIGMA = 0.82 * P.width * SC, GAIN = 0.45 * P.brightness / (P.passes * SIGMA);   // (in the 480 px picture's pixels)
function prng(seed) { let v = (seed ^ 0xdeadbeef) >>> 0; return () => { v = Math.imul(v, 1664525) + 1013904223 | 0; return (v >>> 0) / 4294967296; }; }
// every strand's own way off its circle: the same numbers as the page
function strays() {
  const all = []; for (let p = 0; p < P.passes; p++) { const rand = prng(p * 7919 + 42 + P.seed * 65537), a = new Float32Array(P.shells * P.fibers * N * 2);
    for (let l = 0; l < P.shells * P.fibers; l++) for (let ax = 0; ax < 2; ax++) { const s = 2 * N * l + ax; for (let n = 0; n < N; n++) a[s + 2 * n] = (rand() * 2 - 1) * P.noise;
      if (p) for (let j = 0; j < 4; j++) { const f = 1 + Math.floor(rand() * 7), b = rand() * TAU, amp = P.spread * (0.5 + 0.5 * rand()) / (1 + j * 0.5); for (let n = 0; n < N; n++) a[s + 2 * n] += amp * Math.sin(b + TAU * n * f / N); } }
    all.push(a); } return all;
}
const STRAND = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; layout(location=1) in vec4 aL; layout(location=2) in vec2 aH; layout(location=3) in vec4 aO; uniform float uT, uYaw, uPitch; out vec3 vC; out vec3 vP;
const float SC = ${SC.toFixed(4)}, SG = ${SIGMA.toFixed(6)};
vec3 at(float h) { float C = aL.x, S = aL.y, an = aL.z, j = aL.w, m = ${(0.08 * P.drift).toFixed(5)} * sin(uT), l = ${(0.055 * P.drift).toFixed(5)} * sin(2.0 * uT), ca = cos(uYaw), sa = sin(uYaw), cb = cos(uPitch), sb = sin(uPitch);
  float x = C * cos(an + h), y = C * sin(an + h), z = S * cos(h), w = S * sin(h), X = cos(m) * x - sin(m) * w, V = sin(m) * x + cos(m) * w, Y = cos(l) * y - sin(l) * V, D = 1.0 / (1.0 - sin(l) * y - cos(l) * V);   // (two turns in 4D, then the sphere laid flat into 3D)
  float dp = (X * sa - Y * ca) * D, F = 802.0 * SC / (12.33 - z * D * sb - dp * cb);
  return vec3(240.0 + F * (X * ca + Y * sa) * D, 240.0 - F * (z * D * cb - dp * sb), ${GAIN.toFixed(6)} * (0.23 + ${(3.4 * P.pulse).toFixed(4)} * pow(0.5 + 0.5 * cos(2.0 * h - 2.0 * uT + an + j * 1.57), 8.0))); }
void main() { vec3 A = at(aH.x), B = at(aH.y); vec2 a = A.xy + SC * aO.xy, b = B.xy + SC * aO.zw, d = b - a; float len = length(d); vec2 u = len > 1e-5 ? d / len : vec2(1.0, 0.0), n = vec2(-u.y, u.x); float R = 3.2 * SG, s = mix(-R, len + R, aQ.x);
  float k = 0.5 + 0.5 * sin(aL.z + aL.w + uT), f = aL.w / ${(P.shells - 1).toFixed(1)}, mx = ${P.heat} * (1.0 - f) * (1.0 - f), w = 1.0 - abs(2.0 * k - 1.0);
  vec3 c = mix(vec3(0,0,1), vec3(1,0,0), k) + w * (vec3(0,1,0) - 0.5 * vec3(1,0,1)); vC = mix(c, vec3(1.0, ${((238 / 255) ** 2.2).toFixed(5)}, ${((201 / 255) ** 2.2).toFixed(5)}), mx) * B.z * SG * 2.5066; vP = vec3(s, aQ.y * R, len);
  vec2 q = a + u * s + n * aQ.y * R; gl_Position = vec4(q.x / 240.0 - 1.0, 1.0 - q.y / 240.0, 0.0, 1.0); }`;
const LIGHT = `#version 300 es
precision highp float; in vec3 vC; in vec3 vP; out vec4 o; float erf(float x) { float a = abs(x), t = 1.0 / (1.0 + 0.47047 * a); return sign(x) * (1.0 - t * (0.3480242 + t * (-0.0958798 + t * 0.7478556)) * exp(-a * a)); }
void main() { const float K = ${(1 / (Math.SQRT2 * SIGMA)).toFixed(6)}; o = vec4(vC * exp(-vP.y * vP.y * K * K) * 0.5 * (erf(vP.x * K) - erf((vP.x - vP.z) * K)), 1.0); }`;   // (a stroke of a round brush: the pieces of a circle add up without a seam)
const FULL = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; out vec2 v; void main() { v = vec2(aQ.x, 0.5 + 0.5 * aQ.y); gl_Position = vec4(aQ.x * 2.0 - 1.0, aQ.y, 0.0, 1.0); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uA, uB, uC; uniform vec2 uD; `;
const SOFT = HEAD + `void main() { o = vec4(1.0 - exp(-texture(uA, v).rgb), 1.0); }`;
const BLUR = HEAD + `void main() { vec3 s = vec3(0.0); for (int i = 0; i < 32; i++) s += texture(uA, v + uD * ((float(i) + 0.5) / 32.0 - 0.5)).rgb; o = vec4(s / 32.0, 1.0); }`;
const LAST = HEAD + `vec2 z() { return 0.5 + (v - 0.5) / uD.x; } float st(float d, int c) { vec2 v = z(), q = v + (v - 0.5) * d; return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? 0.0 : texture(uA, q)[c]; }
void main() { const float D = ${(P.aberration / 240).toFixed(6)}; vec3 L = 1.52 * vec3(st(-D, 0), st(0.0, 1), st(D, 2)) + ${P.bloom} * (1.38 * texture(uB, z()).rgb + 2.04 * texture(uC, z()).rgb);
  vec2 e = abs(v - 0.5) * 2.0; L *= 1.0 - smoothstep(0.92, 1.0, max(e.x, e.y)); vec3 c = 1.0 - exp(-L); o = vec4(c, max(c.r, max(c.g, c.b))); }`;
export function planckPoint() {
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true }); if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null; gl.getExtension("OES_texture_float_linear");
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return { p, u: (n) => gl.getUniformLocation(p, n) }; };
  const strand = prog(STRAND, LIGHT), soft = prog(FULL, SOFT), blur = prog(FULL, BLUR), last = prog(FULL, LAST);
  const data = []; const off = strays(); for (let p = 0; p < P.passes; p++) for (let j = 0; j < P.shells; j++) { const eta = 0.08 + P.spacing * j / (P.shells - 1); for (let i = 0; i < P.fibers; i++) { const s = 2 * N * (j * P.fibers + i), o = off[p]; for (let n = 0; n < N; n++) { const m = (n + 1) % N; data.push(Math.cos(eta), Math.sin(eta), TAU * (i + j * 0.382) / P.fibers, j, TAU * n / N, TAU * m / N, o[s + 2 * n], o[s + 2 * n + 1], o[s + 2 * m], o[s + 2 * m + 1]); } } }
  const count = data.length / 10, vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); [[1, 4, 0], [2, 2, 16], [3, 4, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(k, 1); });
  const target = (n) => { const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, n, n, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fb, n }; };
  const B = 240, a = target(B), b = target(B), c = target(B), d = target(B); let big = null;
  const pass = (g, to, tex, dir) => { gl.useProgram(g.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); const n = to ? to.n : canvas.width; gl.viewport(0, 0, n, n); tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(g.u(["uA", "uB", "uC"][i]), i); }); if (dir) gl.uniform2f(g.u("uD"), ...dir); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  return { canvas, ready: () => true, draw(size, seconds = 0, view = {}) {
    size = Math.max(64, Math.min(1536, Math.round(size))); if (canvas.width !== size || !big) { canvas.width = canvas.height = size; if (big) { gl.deleteTexture(big.tex); gl.deleteFramebuffer(big.fb); } big = target(Math.max(320, size)); }   // (small on the page: drawn at 320 and made smaller, or the threads break up)
    const t = ((P.phase + seconds * P.speed) % 6) * TAU / 6; gl.bindVertexArray(vao); gl.disable(gl.BLEND); gl.useProgram(strand.p); gl.bindFramebuffer(gl.FRAMEBUFFER, big.fb); gl.viewport(0, 0, big.n, big.n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1f(strand.u("uT"), t); gl.uniform1f(strand.u("uYaw"), (view.yaw ?? P.yaw) + P.swing * Math.sin(t)); gl.uniform1f(strand.u("uPitch"), view.pitch ?? P.pitch); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count); gl.disable(gl.BLEND);
    pass(soft, a, [big]); const w = 45 / 480; pass(blur, b, [a], [w, 0]); pass(blur, c, [b], [0, w]); pass(blur, b, [c], [w, 0]); pass(blur, c, [b], [0, w]);   // (the wide halo twice over a narrower square: round, no steps)
     pass(blur, b, [a], [15 / 480, 0]); pass(blur, d, [b], [0, 15 / 480]); pass(last, null, [big, d, c], [view.zoom ?? 1.12, 0]); } };
}

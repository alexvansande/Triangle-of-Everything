// Inside a proton (the author, 2026-12-28: "use our proton object, zoom into it and then show the 3 RGB balls we used before but
// surrounded by some other kind of 3d string"). The three-coloured proton of all the videos (narr-chart3d-look.js `nucleon`) grows
// until it fills the view, comes undone into its three quarks, and they circle in the threads that hold them: the threads of the
// site's gluon picture (content/icons/gluon.webp), coloured from one quark's colour to the other's, light running along them.
//   drawProton(W, H, { t, zoom, open, hot, at }) → a canvas, black where there is nothing.   zoom, open, hot: 0..1
//   at: [x, y, px] where the proton is on the chart, and how large, before the zoom
import * as THREE from "./vendor/three/three.module.min.js";
import { makeLens, makeParticles } from "./narr-chart3d-look.js";
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, RGB = [[255, 58, 54], [48, 226, 88], [64, 116, 255]].map(c => c.map(lin));
const h1 = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const NT = 54, SEG = 120;   // threads; pieces of each

function threads() {
  const g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= SEG; i++) for (let j = 0; j < 6; j++) P.push(i / SEG, j / 6 * TAU, 0); for (let i = 0; i < SEG; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, b = i * 6 + (j + 1) % 6; I.push(a, a + 6, b, b, a + 6, b + 6); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const A = new Float32Array(NT * 4), B = new Float32Array(NT * 4);
  for (let i = 0; i < NT; i++) { A.set([i % 3, (i + 1) % 3, h1(i) * TAU, h1(i + 50)], 4 * i); B.set([h1(i + 100), h1(i + 150), h1(i + 200), i / NT], 4 * i); } g.setAttribute("aA", new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = NT;
  const u = { uT: { value: 0 }, uQ: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uC: { value: RGB.map(c => new THREE.Vector3(...c)) }, uK: { value: 0 }, uHot: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aA, aB; varying vec3 vC, vN, vV; varying float vU, vK; uniform float uT, uK, uHot; uniform vec3 uQ[3], uC[3];
      vec3 path(float u) { int a = int(aA.x + 0.5), b = int(aA.y + 0.5); vec3 A = uQ[a], B = uQ[b], d = B - A, x = normalize(d), y = normalize(cross(x, vec3(0.31, 0.9, 0.2))), z = cross(x, y); float an = aA.z + (0.5 + aA.w) * 0.6 * uT * (aB.x > 0.5 ? 1.0 : -1.0), r = length(d) * (0.10 + 0.62 * aA.w * aA.w) * (0.85 + 0.15 * sin(1.7 * uT + aB.y * 6.28)), s = sin(3.14159 * u);
        // a bow out of the straight way, as the lines of the gluon picture; and on it a coil, that runs
        float n = floor(4.0 + 6.0 * aB.y), c = 6.28318 * (n * u - (0.8 + aB.z) * uT), w = 0.055 * length(d) * (0.35 + aB.x) * smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.82, u) * (0.6 + 0.7 * uHot);
        return A + d * u + (y * cos(an) + z * sin(an)) * (r * pow(s, 0.8)) + (y * cos(c) + z * sin(c)) * w; }
      void main() { float u = position.x, e = 0.004; vec3 p = path(u), q = path(min(u + e, 1.0)) - path(max(u - e, 0.0)), x = normalize(q + 1e-6), y = normalize(cross(x, vec3(0.2, 0.3, 0.9))), z = cross(x, y); float on = smoothstep(aB.w * 0.75, aB.w * 0.75 + 0.25, mix(0.34, 1.0, uHot) * uK); float r = mix(0.0065, 0.0135, aB.x) * (0.6 + 0.4 * sin(3.14159 * u)) * on;
        vN = y * cos(position.y) + z * sin(position.y); p += vN * r; vV = cameraPosition - p; int a = int(aA.x + 0.5), b = int(aA.y + 0.5); vec3 mid = 0.5 + 0.5 * cos(6.28318 * (aB.z + u * 0.6 + vec3(0.0, 0.33, 0.67))); vC = mix(mix(uC[a], uC[b], smoothstep(0.1, 0.9, u)), mid * mid, 0.55 * sin(3.14159 * u)); vU = u; vK = on; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); if (on < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC, vN, vV; varying float vU, vK; uniform float uT, uHot; void main() { vec3 n = normalize(vN), v = normalize(vV); float run = pow(0.5 + 0.5 * sin(16.0 * vU - 7.0 * uT), 4.0), nv = abs(dot(n, v)), d = 0.5 + 0.5 * dot(n, normalize(vec3(-0.45, 0.75, 0.35))); vec3 c = vC / max(max(vC.r, max(vC.g, vC.b)), 0.2); gl_FragColor = vec4(c * vK * ((0.16 + 0.5 * d * d) * nv + (0.25 + 0.75 * uHot) * run) + 0.35 * pow(nv, 12.0) * d, 1.0); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return { o, u };
}

let G = null;
export function drawProton(W, H, { t, zoom, open, hot, at }) {
  if (!G) { const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = THREE.LinearSRGBColorSpace; const scene = new THREE.Scene(), parts = makeParticles(40), th = threads(); scene.add(...parts.meshes, th.o); G = { cv, R, scene, parts, th, cam: new THREE.PerspectiveCamera(32, 1, 0.05, 60), lens: makeLens(R) }; }
  const { cv, R, scene, parts, th, cam, lens } = G; if (cv.width !== W || cv.height !== H) R.setSize(W, H, false); lens.size(W, H);
  // the view: the proton is 1 across; at first as small as on the chart, and where it is there
  const px = Math.exp(lerp(Math.log(at[2]), Math.log(W > H ? H * lerp(0.44, 0.52, ease(open)) : W * lerp(0.74, 0.92, ease(open))), zoom)), D = H / 2 / Math.tan(16 * Math.PI / 180) / px, k = 1 - zoom; cam.aspect = W / H; cam.near = D * 0.1; cam.far = D * 4; const ya = 0.22 * t, pi = 0.32 + 0.1 * Math.sin(0.4 * t); cam.position.set(D * Math.sin(ya) * Math.cos(pi), D * Math.sin(pi), D * Math.cos(ya) * Math.cos(pi)); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, W / 2 - lerp(W / 2, at[0], k), H / 2 - lerp(H * 0.36, at[1], k), W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const o = ease(open), spin = 1.5 * t + 5 * (1 - o) ** 2, Q = [0, 1, 2].map(i => { const a = spin + i * TAU / 3, r = lerp(0.12, 0.33, o) * (1 + 0.13 * o * Math.sin(2.3 * t + 2 * i)); return [r * Math.cos(a), 0.13 * o * Math.sin(1.9 * t + 2.4 * i), r * Math.sin(a)]; });
  parts.u.uT.value = t; parts.u.uFog.value = 1e3; parts.su.uPx.value = H / (2 * Math.tan(16 * Math.PI / 180)); parts.su.uFoc.value = D; parts.begin();
  const die = 1 - ease((open - 0.2) / 0.16); if (die > 0.01) { parts.alpha(die); parts.nucleon(0, 0, 0, lerp(0.86, 0.62, ease(open / 0.34)), { id: 2, sq: 1 - ease(open / 0.3), ang: -spin }); parts.alpha(1); }
  const q = ease((open - 0.16) / 0.12); if (q > 0.01) Q.forEach((p, i) => { parts.alpha(q); parts.ball(...p, lerp(0.36, 0.25, o), RGB[i], 0.42, i + 3); parts.alpha(1); parts.spark(...p, 0.62 + 0.2 * hot, RGB[i], (0.14 + 0.1 * hot) * q); });
  parts.skin(0, 0, 0, lerp(0.95, 1.06, o), [0.42, 0.36, 1], (0.35 + 0.5 * hot) * ease(zoom * 1.6 - 0.4), 7); parts.spark(0, 0, 0, 1.5, [0.55, 0.42, 1], 0.04 + 0.07 * hot * o); parts.end();
  th.u.uT.value = t; th.u.uHot.value = hot; th.u.uK.value = ease((open - 0.35) / 0.65); th.u.uQ.value.forEach((v, i) => v.set(...Q[i])); th.o.visible = open > 0.35;
  lens.draw(scene, cam, { t, dof: 0, focus: D, bloom: 0.17, vig: 0 }); return cv;
}

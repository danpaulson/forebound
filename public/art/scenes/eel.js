// The pit under the gate: something as thick as a barrel has wound itself round the chain, and has turned to see who brought a light.
import { Pix, C, M, fill, tone, hash, noise, clamp, bay, blocks, halo, water } from "../harbour.js";
import { form } from "../faces.js";
import { mix, dab, person } from "./arrive.js";

const W = 320, H = 180, O = 8, LAMP = { x: 78, y: 131, z: 62 }, CHAIN = 184, SEA = 152, HX = 13;
const COLD = mix("ink ink sea0 sea0 sea1 sea2 sea3 sea4"), WARM = mix("ink green0 green0 green1 green2 green3 wood5 lamp4"), BELLY = mix("ink wood0 wood1 wood3 wood4 wood5 lamp4 white"), IRON = mix("ink stone0 stone1 stone2 stone3 stone4"), RUST = mix("ink wood0 wood1 lamp0 wood3 wood4");

function pit() {
  const p = new Pix(W, H), bl = blocks(26, 13, 2.1, 1.9), warm = (x, y) => { const d = Math.hypot(x - 60, (y - 116) * 1.1); return Math.max(0, 1 - d / 120) ** 2 * 0.62; };
  // a round shaft: courses bend, and the sides fall away into the dark
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - 160) / 176, bend = u * u * 16 * ((80 - y) / 80), wx = Math.asin(clamp(u, -1, 1)) * 176, top = clamp(1 - Math.hypot((x - 206) / 74, y / 110)); p.px(x, y, tone(M.stone, bl(wx + 400, y + bend + 60) - Math.abs(u) * 0.9 - y / 100 + top * 2.6 - 0.2, warm(x, y), x, y)); }
  // the mouth of the pit, high up: a slot of night, and the sea getting in
  const arch = (r, c) => { for (let y = 0; y < 34; y++) for (let x = 140; x < 272; x++) if (Math.hypot((x - 206) / r, (y - 2) / (r * 0.52)) < 1) p.px(x, y, typeof c === "function" ? c(x, y) : c); };
  arch(58, C.ink); arch(55, (x, y) => tone(M.stone, 3.2 + (Math.floor(Math.atan2(y, x - 206) * 7) & 1) * 0.8, 0, x, y)); arch(46, C.ink); arch(44, (x, y) => mix("night1 night2 night3 night4")[dab(1.6 + (noise(x / 16, y / 5) - 0.5) * 3 + (1 - y / 22), x, y, 4)]);
  p.rect(152, 0, 110, 4, C.ink);
  for (const [x, w] of [[222, 13], [178, 3], [166, 2]]) for (let y = 14; y < SEA + 4; y++) for (let i = -w; i <= w + y * 0.02; i++) { const n = noise((x + i) / 2.1, y / 15 - 3) + (hash(x + i, y >> 2) - 0.5) * 0.25 - Math.abs(i) / w * 0.25; if (w < 5 ? hash(i, y >> 1) > 0.4 : n > 0.18) p.px(x + i, y, n > 0.62 ? C.foam : n > 0.47 ? C.sea4 : n > 0.3 ? C.sea3 : C.sea2); }
  for (let i = 0; i < 30; i++) { const x = hash(i, 5) * W, y = 40 + hash(i, 6) * 80, h = 6 + hash(i, 7) * 22; if (x > 84 && x < 135) continue; for (let k = 0; k < h; k++) p.rect(x + Math.sin(k / 5) * 0.8, y + k, 3 - (k / h) * 2.4, 1, warm(x, y) > 0.2 ? (k < h / 2 ? C.green2 : C.green1) : k < h * 0.4 ? C.green1 : C.green0); }
  water(p, 0, SEA, W, H - SEA, { base: 1.1, horizon: SEA - 14, far: 0.7, shine: [{ x: 72, w: 26, s: 1, warm: true, len: 60 }, { x: 222, w: 26, s: 0.9, len: 40 }] });
  for (let i = 0; i < 60; i++) { const a = hash(i, 51), x = 222 + (a - 0.5) * 78, y = SEA - 2 + hash(i, 52) * 13; p.rect(x, y, 2 + hash(i, 53) * 7, 1, i % 3 ? C.sea4 : C.foam); }
  return p;
}
const spline = (a, n) => { const o = []; for (let i = 0; i + 1 < a.length; i++) { const P = [a[Math.max(0, i - 1)], a[i], a[i + 1], a[Math.min(a.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2, 3].map((j) => 0.5 * (2 * P[1][j] + (P[2][j] - P[0][j]) * t + (2 * P[0][j] - 5 * P[1][j] + 4 * P[2][j] - P[3][j]) * t * t + (3 * P[1][j] - P[0][j] - 3 * P[2][j] + P[3][j]) * t * t * t))); } } o.push(a[a.length - 1]); return o; };
function eel() {
  const w = 336, p = new Pix(w, H), Z = new Float32Array(w * H).fill(-999), N = new Float32Array(w * H * 3), K = new Uint8Array(w * H), S = new Float32Array(w * H); let run = 0;
  const ball = (x, y, z, r, k) => { x += O; for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(w - 1, x + r); i++) { const a = i - x, b = j - y, q = r * r - a * a - b * b; if (q <= 0) continue; const h = Math.sqrt(q), at = j * w + i; if (z + h > Z[at]) { Z[at] = z + h; N[at * 3] = a / r; N[at * 3 + 1] = b / r; N[at * 3 + 2] = h / r; K[at] = k; S[at] = run; } } };
  const body = (pts, k, n = 14) => { const L = spline(pts, n); for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4)); for (let q = 0; q < m; q++) { const t = q / m; run += 1.4; ball(...[0, 1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * t), k); } } };
  // round and round, coming up; then over the top and down towards the light
  const P = []; for (let i = 0; i <= 19; i++) { const t = i / 19, a = -0.4 + t * Math.PI * 2 * 2.42; P.push([CHAIN + Math.cos(a) * (50 - t * 7), 174 - t * 100 + Math.sin(a) * 9, Math.sin(a) * 44, 13 + Math.sin(t * 3) * 3]); }
  const e = P[P.length - 1]; body([...P, [196, 49, 40, 16], [172, 34, 52, 17], [150, 40, 60, 18.5], [HX + 122, 58, 66, 20]], 1);
  body([[HX + 122, 58, 66, 20], [HX + 112, 63, 70, 18.5], [HX + 100, 69, 73, 14.5], [HX + 90, 74, 74, 11], [HX + 83, 77, 74, 8]], 1, 6); // skull and snout
  body([[HX + 128, 74, 60, 14], [HX + 116, 84, 64, 10.5], [HX + 102, 92, 66, 7.5], [HX + 91, 95, 66, 5]], 2, 6); // jaw
  body([[HX + 133, 50, 74, 5], [HX + 141, 60, 76, 6], [HX + 144, 72, 72, 4]], 3, 5); // the gill
  // iron: the links stand in the same depth as the coils
  const link = (x, y, z, k) => { const at = y * w + x + O; if (y >= 0 && y < H && z > Z[at]) { Z[at] = z; N[at * 3] = 0; N[at * 3 + 1] = 0; N[at * 3 + 2] = 1; K[at] = k; } };
  for (let y = 0, i = 0; y < SEA + 6; y += 13, i++) for (let j = -2; j < 17; j++) for (let q = -9; q <= 9; q++) { if (i & 1) { if (Math.abs(q) < 4 && j >= 0) link(CHAIN + q, y + j, 4 - Math.abs(q), 10 + clamp(3 - q, 0, 5)); } else { const d = Math.hypot(q / 9, (j < 6 ? j - 6 : j > 9 ? j - 9 : 0) / 8); if (d <= 1.02 && d > 0.52) link(CHAIN + q, y + j, 2, 10 + clamp(Math.round(3 - q * 0.25 - (j > 12 ? 1 : 0)), 0, 5)); } }
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const at = y * w + x, k = K[at]; if (!k) continue; const z = Z[at];
    let edge = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < H && Z[Y * w + X] > z + 9) edge = 1; } if (edge) { p.px(x, y, C.ink); continue; }
    const X = x - O, dx = LAMP.x - X, dy = LAMP.y - y, dz = LAMP.z + 34 - z, d = Math.hypot(dx, dy, dz), nx = N[at * 3], ny = N[at * 3 + 1], nz = N[at * 3 + 2], fall = 1 / (1 + (d / 88) ** 2.2);
    if (k >= 10) { p.px(x, y, (fall > 0.3 ? RUST : IRON)[clamp(k - 10 + (y < 40 ? 1 : 0), 0, 5)]); continue; }
    const lam = Math.max(0, (nx * dx + ny * dy + nz * dz) / d) * fall, sky = Math.max(0, nx * 0.62 - ny * 0.72 + nz * 0.1) * (1 - y / 260), s = S[at];
    const spot = noise(s / 5 + 3, (nx - ny) * 3.4 + 9), mot = spot > 0.66 ? -1.3 : spot < 0.3 ? 0.5 : 0, belly = k === 2 || ny > 0.48 + (noise(s / 4, 2) - 0.5) * 0.2, fleck = hash(Math.floor(s / 3), Math.floor((nx + ny) * 7)) > 0.93 ? 1 : 0, gloss = lam > 0.62 && spot < 0.5 ? 1 : 0;
    if (lam > 0.13 + bay(x, y) * 0.08) p.px(x, y, (belly ? BELLY : WARM)[dab(1 + lam * 7.4 + (belly ? 0.2 : mot + fleck) + gloss, x, y, 8)]);
    else if (ny < -0.3 && y > 0 && Z[at - w] < z - 12 && x > 96) p.px(x, y, x > 150 ? C.sea4 : C.sea3); // the night from above, along his back
    else p.px(x, y, COLD[dab(1.2 + sky * 5.6 + (belly ? 0.4 : mot * 0.6 + fleck) + (nz < 0.35 && sky > 0.4 ? 1.4 : 0), x, y, 8)]);
  }
  // the mouth, a little open. Needles
  const m = (x) => x + O + HX; for (let i = 0; i < 46; i++) { const t = i / 45, x = 86 + t * 34, a = 83.5 - t * 1 + Math.sin(t * 3) * 1.5, b = 91.5 - t * 6.5; for (let y = Math.round(a); y <= b; y++) p.px(m(x), y, y < a + 1.5 ? C.ink : t > 0.4 && y > b - 3 ? C.red1 : C.red0); }
  for (let i = 0; i < 9; i++) { const x = 85 + i * 3.6, h = 5 - (i & 1) * 2 - i * 0.2; for (let j = 0; j < h; j++) p.px(m(x), 83 + j, j < 3 ? C.white : C.stone5).px(m(x) + (j < 2 ? 1 : 0), 83 + j, C.stone4); if (i < 7) for (let j = 0; j < h - 1; j++) i && p.px(m(x + 2), 92 - i * 0.6 - j, C.white); }
  p.rect(m(83), 74, 2, 2, C.ink).rect(m(91), 71, 2, 1, C.ink); // nostrils
  // the eye
  p.oval(m(104), 63, 7, 6, C.ink).oval(m(104), 63, 5, 5, C.lamp1).oval(m(104), 63, 4, 4, C.lamp2).oval(m(103), 64, 3, 3, C.lamp3).rect(m(103), 59, 2, 9, C.ink).rect(m(101), 60, 2, 2, C.white).line(m(96), 58, m(103), 55, C.green3).line(m(103), 55, m(111), 58, C.green3);
  // where he goes into the water
  for (let x = 118; x < 262; x++) for (let y = SEA + 5; y < H; y++) { const c = p.get(x, y); if (!c) continue; const n = noise(x / 9, y / 2); if (y > SEA + 9 + n * 5) p.px(x, y, n > 0.62 ? C.sea2 : n > 0.42 ? C.sea1 : bay(x, y) < 0.35 ? c : C.sea0); else if (y > SEA + 7 + n * 5) p.px(x, y, C.sea4); }
  return p;
}
function hand() { // yours, and the lantern
  const p = new Pix(336, H), x = LAMP.x + O, y = LAMP.y, coat = mix("ink night0 night1 night2 night3 night4"), skin = mix("plum0 skin0 skin1 skin2 skin3 skin4"), l = { light: [0.35, 0.7, 0.5], gain: 0.95, amb: 0.08 };
  halo(p, x, y, 26, 0.5);
  const at = (a) => a.map(([i, j, k]) => [i - 4, j + 10, k]);
  form(p, at([[-20, 128], [8, 112], [34, 96], [52, 88], [62, 99], [48, 112], [26, 134], [-20, 176]]), coat, { ...l, r: 15, tex: (X, Y) => Math.sin((X + Y * 0.6) / 5) * 0.06, rim: C.lamp2, rimAt: [0.5, 0.8] }); form(p, at([[47, 87], [57, 83], [68, 97], [59, 105]]), coat, { ...l, r: 5, amb: 0.2, rim: C.lamp3, rimAt: [0.6, 0.7] });
  p.line(x - 13, y - 14, x - 9, y - 27, C.ink).line(x + 13, y - 14, x + 9, y - 27, C.ink).line(x - 12, y - 14, x - 8, y - 27, C.stone4).line(x + 12, y - 14, x + 8, y - 27, C.wood4).rect(x - 8, y - 29, 17, 3, C.ink).rect(x - 7, y - 28, 15, 1, C.wood4);
  form(p, at([[60, 88], [70, 84], [84, 84], [96, 87], [98, 93], [90, 98], [74, 99], [64, 99]]), skin, { ...l, r: 7 }); for (let i = 0; i < 4; i++) { const q = 77 + i * 6; form(p, at([[q, 87], [q + 5, 87], [q + 6, 95], [q + 3, 100], [q - 1, 97]]), skin, { ...l, r: 3 }); p.line(q - 5, 98, q - 5, 107, C.skin0); }
  // glass and iron
  p.rect(x - 11, y - 16, 23, 3, C.ink).rect(x - 10, y - 16, 21, 1, C.wood4).rect(x - 8, y - 20, 17, 4, C.ink).rect(x - 6, y - 19, 13, 1, C.wood3).rect(x - 11, y + 15, 23, 6, C.ink).rect(x - 10, y + 16, 21, 2, C.wood3).rect(x - 10, y + 16, 21, 1, C.lamp3);
  for (let j = -13; j < 15; j++) { const h = Math.round(9 + Math.cos(j / 10) * 2); for (let i = -h; i <= h; i++) { const d = Math.hypot(i / 9, (j - 2) / 13); p.px(x + i, y + j, Math.abs(i) === h ? C.ink : [C.white, C.lamp4, C.lamp3, C.lamp2, C.lamp1][dab(d * 3.7, x + i, y + j, 5)]); } }
  for (const i of [-6, 6]) p.rect(x + i, y - 13, 1, 28, C.wood1); p.rect(x - 10, y + 5, 21, 1, C.wood2);
  return p;
}
const lid = () => { const p = new Pix(18, 14); p.oval(8, 7, 7, 6, C.ink).oval(8, 6, 6, 4, C.green2).rect(2, 8, 13, 1, C.ink).rect(4, 4, 7, 1, C.green3); return p; };
const splash = [0, 1, 2].map((f) => () => { const p = new Pix(76, 22); for (let i = 0; i < 26; i++) { const t = (hash(i, 8) + f / 3) % 1, a = (hash(i, 9) - 0.5) * 2, x = 38 + a * (8 + t * 30), y = 20 - Math.sin(t * Math.PI) * (6 + hash(i, 10) * 13); p.rect(x, y, t < 0.5 ? 2 : 1, 1, i % 3 ? C.sea4 : C.foam); } return p; });
export default {
  id: "eel", w: W, h: H, focus: 148,
  layers: () => [{ pix: pit(), depth: 0 }, { pix: eel(), depth: 0.4 }, { pix: hand(), depth: 1 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 84, c: "#ffcb62", a: 0.6, flicker: true }, { x: 104 + HX, y: 64, r: 18, c: "#f09a33", a: 0.4 }],
  water: { y0: SEA + 1, y1: H, x0: 0, x1: W }, rain: false,
  moves: () => { const o = new Pix(18, 14), l = lid(); return [{ frames: [o, o, o, o, o, o, o, o, o, o, l], x: 96 + HX, y: 56, ms: 260, depth: 0.4 }, { frames: splash.map((f) => f()), x: 186, y: 138, ms: 130, depth: 0 }]; },
};

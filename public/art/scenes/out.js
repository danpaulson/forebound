// OUT. Round the corner, under the first lamp: Wren, all of the face at last. Lamp on one side of it, the wet night on the other.
import { Pix, C, fill, tone, M, blocks, setts, slates, noise, hash, clamp, bay, warmth, rain, halo } from "../harbour.js";
import { form, curve, strands } from "../faces.js";

const W = 336, H = 180, X0 = 8, mix = (s) => s.split(" ").map((n) => C[n]);
const LAMP = { x: 103, y: 27 }, FOOT = 113, HZ = 66, VX = 250; // the lamp's glass; its foot; how high our eyes are; where the street goes
const FX = 180, FY = 65; // between Wren's eyes

// ---------- far: the end of the street, and the customs house with its one door ----------
const HAZE = mix("ink night0 night1 night2 night3 night4"), haze = (v, x, y) => HAZE[clamp(Math.floor(v + (bay(x, y) - 0.5) * 0.9), 0, 5)];
function far() {
  const p = new Pix(320, H), L = [{ ...LAMP, r: 120, s: 0.55 }];
  fill(p, 0, 0, 320, 110, (x, y) => haze(1.5 + (y / 100) * 1.3 + (noise(x / 40 + 3, y / 11) * 0.65 + noise(x / 15, y / 5) * 0.35 - 0.5) * 2.2, x, y));
  // the backs of other people's houses, asleep, in the mist
  for (const [x, w, t, k, on] of [[70, 40, 42, 0, 0], [104, 34, 50, 1, 0], [134, 44, 38, 0, 1], [174, 34, 47, 1, 0], [202, 26, 41, 0, 0], [286, 40, 36, 1, 0]]) {
    const m = x + w / 2, E = t + 15; p.poly([[x - 2, E], [m - 6, t], [m + 6, t], [x + w + 2, E]], (i, j) => ((j - t) % 4 === 3 || hash(i >> 2, j >> 2) > 0.86 ? C.night0 : k ? C.night1 : hash(i >> 3, j >> 2) > 0.7 ? C.night2 : C.night1)); p.line(x - 2, E, m - 6, t, C.night2).rect(m - 6, t, 12, 1, C.night2);
    p.rect(x + w - 11, t - 4, 6, 14, C.night1).rect(x + w - 12, t - 5, 8, 1, C.night2); fill(p, x, E, w, 92 - E, (i, j) => haze(2.1 + (j - E) / 60 - k * 0.3, i, j)); p.rect(x, E, w, 1, C.night0);
    for (const i of [5, w - 12]) p.rect(x + i, E + 8, 6, 9, on && i > 5 ? C.lamp1 : C.night0).rect(x + i + 3, E + 8, 1, 9, C.night1).rect(x + i - 1, E + 17, 8, 1, C.night2);
  }
  // the customs house: square, hipped roof, two rows of dark windows
  const a = 221, b = 289, e = 39, g = 91, ST = [mix("ink night0 stone0 stone1 stone2"), mix("ink wood0 wood1 wood2 wood3")], D = [{ x: 243, y: 82, r: 26, s: 0.62 }];
  p.poly([[a - 4, e], [a + 12, 23], [b - 12, 23], [b + 4, e]], (x, y) => [C.ink, C.night0, C.night1, C.night2][clamp(Math.floor(slates(6, 3, 1.5, 23)(x, y) + (bay(x, y) - 0.5) * 0.5), 0, 3)]); p.rect(a + 12, 22, b - a - 24, 1, C.night3).line(b - 12, 23, b + 3, e - 1, C.night3);
  p.rect(a + 15, 13, 10, 15, C.night0).rect(a + 14, 12, 12, 2, C.night2).rect(a + 23, 14, 2, 12, C.night1);
  fill(p, a, e, b - a, g - e, (x, y) => tone(ST, blocks(11, 5, 1.7, 0.7)(x, y) + (x > b - 4 ? 0.7 : 0), warmth(D, x, y), x, y)); p.rect(a - 5, e - 1, b - a + 10, 1, C.stone2).rect(a - 5, e, b - a + 10, 2, C.night0).rect(a, 63, b - a, 1, C.stone1);
  for (const y of [45, 67]) for (const x of [225, 254, 266, 278]) { p.rect(x - 1, y - 1, 8, 13, C.stone1).rect(x, y, 6, 11, C.ink).px(x + 1, y + 2, C.night3).px(x + 2, y + 1, C.night3).rect(x, y + 5, 6, 1, C.stone0).rect(x + 3, y, 1, 11, C.stone0).rect(x - 1, y + 12, 8, 1, C.stone2); }
  for (const x of [225, 254, 266, 278]) { p.rect(x - 1, 84, 8, 6, C.ink); for (let i = 0; i < 4; i++) p.rect(x + i * 2, 84, 1, 6, C.stone1); }
  p.oval(243, 69, 6, 5, C.wood3).rect(237, 69, 13, 22, C.wood3).oval(243, 70, 4, 4, C.lamp2).rect(239, 70, 9, 21, C.lamp2).rect(240, 76, 5, 15, C.lamp3).rect(241, 79, 3, 8, C.lamp4).rect(247, 72, 1, 19, C.lamp1); p.rect(235, 90, 17, 2, C.wood4); halo(p, 243, 80, 17, 0.5);
  halo(p, LAMP.x, LAMP.y, 38, 0.6);
  return p;
}

// ---------- the corner we've just come round, the first lamp, the road ----------
function street() {
  const p = new Pix(W, H), lx = LAMP.x + X0, L = [{ x: lx, y: LAMP.y, r: 190, s: 1.05 }], w = (x, y) => warmth(L, x, y);
  // right-hand side: houses going away to the end of the street
  const vx = VX + X0, run = (x0, x1, t0, b0, m) => p.poly([[x0, HZ + (t0 - HZ)], [x1, HZ + (t0 - HZ) * (x1 - vx) / (x0 - vx)], [x1, HZ + (b0 - HZ) * (x1 - vx) / (x0 - vx)], [x0, b0]], m);
  run(344, 303, -90, 146, (x, y) => { const k = (y - HZ) / (x - vx) * 60, z = 2400 / (x - vx); return [C.ink, C.night0, C.stone0, C.night1, C.stone1][clamp(Math.floor(blocks(9, 7, 1.75, 0.9)(z * 1.4, k + 200) + (bay(x, y) - 0.5) * 0.6 - (x - 303) / 40), 0, 4)]; });
  p.rect(303, 13, 1, 98, C.night1);
  // the road
  const S = setts({ vx, vy: HZ - 6, k: 5.4, rows: 1.15, base: 2.0 });
  for (let y = 89; y < H; y++) for (let x = 0; x < W; x++) {
    if (x > 303 && y < HZ + 80 * (x - vx) / 86 + 0) continue;
    const v = S(x, y), top = v > 1.75, d = Math.abs(x - lx - (noise(y / 2.4, 3) - 0.5) * 16) / (13 + (y - 89) * 0.34), door = Math.abs(x - vx + 7 - (noise(y / 2, 8) - 0.5) * 7) / (5 + (y - 89) * 0.12);
    const s = top && y > 104 ? clamp(1.15 - d) * (0.45 + noise(x / 7, y / 1.5) * 0.95) : 0, s2 = top ? clamp(1 - door) * (0.4 + noise(x / 5, y / 1.3)) * clamp(1.25 - (y - 89) / 70) : 0, q = Math.max(s, s2 * 0.8);
    p.px(x, y, q > 0.2 ? tone(M.water, 0.2, 0.22 + q * 1.15, x, y) : tone(M.slate, v - 0.5 + (top && noise(x / 11, y / 2) > 0.64 ? 1.3 : 0), w(x, y) * 0.75, x, y));
  }
  // left: the corner itself, close, in squared stone, lamp on the end of it
  const c = 66 + X0, st = blocks(34, 17, 1.7, 1.2);
  fill(p, 0, 0, c, 128, (x, y) => tone(M.stone, st(x + 4, y + 5) - 0.2 + (x > c - 10 ? ((y / 17 | 0) & 1 ? 0.2 : 0.8) : 0) + (x === c - 1 ? 1 : 0) - clamp((40 - x) / 40) * 1.6 + (noise(x / 3, y / 3) - 0.5) * 0.5, w(x, y) * 0.8 - clamp((44 - x) / 44) * 0.3, x, y));
  for (let y = 0; y < 128; y += 17) p.rect(c - ((y / 17 | 0) & 1 ? 9 : 15), y + 11, (y / 17 | 0) & 1 ? 9 : 15, 1, C.wood0);
  p.poly([[c, 0], [c + 10, 0], [c + 10, 114], [c, 128]], (x, y) => tone(M.stone, 1.1 + (y % 15 === 0 ? -1 : 0), w(x, y) * 0.3, x, y)); p.rect(c, 0, 1, 128, C.ink);
  fill(p, 0, 128, c + 2, 4, (x, y) => tone(M.stone, y === 128 ? 3 : 1, w(x, y) * 0.7, x, y)); p.rect(0, 132, c + 2, 1, C.ink);
  post(p, lx, LAMP.y);
  return p;
}
function post(p, x, y) { // glass 13 wide at the top, a little roof on it, a fluted post
  const IR = mix("ink ink stone0 wood0 lamp0 lamp1");
  form(p, (m) => { m.rect(x - 2, y + 12, 5, FOOT - y - 12, 1).rect(x - 4, FOOT - 22, 9, 20, 1).rect(x - 6, FOOT - 4, 13, 5, 1).rect(x - 4, y + 32, 9, 3, 1).rect(x - 3, y + 12, 7, 5, 1); }, IR, { r: 3, soft: 1, light: [-0.4, -0.7, 0.5], amb: 0.1 });
  p.rect(x + 1, y + 17, 1, 50, C.lamp1).rect(x - 10, y + 22, 21, 1, C.ink).rect(x - 10, y + 21, 21, 1, C.lamp1);
  p.poly([[x - 9, y - 12], [x + 10, y - 12], [x + 6, y + 12], [x - 5, y + 12]], C.ink).poly([[x - 7, y - 11], [x + 8, y - 11], [x + 5, y + 11], [x - 4, y + 11]], C.lamp3).poly([[x - 5, y - 9], [x + 6, y - 9], [x + 4, y + 10], [x - 3, y + 10]], C.lamp4).poly([[x - 1, y - 4], [x + 2, y - 4], [x + 3, y + 5], [x - 2, y + 5]], C.white);
  p.line(x - 3, y - 11, x - 2, y + 11, C.lamp2).line(x + 4, y - 11, x + 3, y + 11, C.lamp2);
  p.poly([[x - 11, y - 12], [x - 4, y - 19], [x + 5, y - 19], [x + 12, y - 12]], C.ink).rect(x - 9, y - 13, 19, 1, C.lamp1).rect(x - 2, y - 23, 5, 5, C.ink).rect(x - 1, y - 25, 3, 2, C.ink).line(x + 5, y - 19, x + 10, y - 14, C.stone1); p.rect(x - 6, y + 12, 13, 2, C.ink).rect(x - 5, y + 12, 11, 1, C.lamp0);
}

// ---------- Wren ----------
// every shape is lit twice: by the lamp, and by what's left of the sky on the other side. Whichever is stronger has the pixel
const SKIN = [mix("ink plum0 skin0 skin1 skin2 skin3 skin4 skin4"), mix("ink plum0 plum0 drow1 drow1 night3 night4 mist")];
const COAT = [mix("ink sea0 sea1 sea2 sea3 sea4 sea4"), mix("ink ink sea0 sea0 sea1 night2 night3")], HAIR = [mix("ink ink night0 stone0 stone1 stone2 wood3"), mix("ink ink ink night0 night1 night3 night4")];
const NUM = [1, 2, 3, 4, 5, 6, 7, 8];
function lit2(p, pts, R, o = {}) {
  const a = new Pix(p.w, p.h), b = new Pix(p.w, p.h), n = R[0].length, { cut = 2, warm = {}, cold = {}, lee = false, ...k } = o, base = { amb: 0.02, dith: 0.4, ...k };
  form(a, pts, NUM.slice(0, n), { light: [-0.84, -0.36, 0.42], gain: 1.0, ...base, ...warm }); form(b, pts, NUM.slice(0, n), { light: [0.93, -0.2, 0.2], gain: 0.8, ...base, amb: 0.04, ...cold });
  for (let i = 0; i < a.d.length; i++) if (a.d[i]) { let u = a.d[i] - 1, v = b.d[i] - 1; if (lee) { if (i % p.w < cx - 6) v = Math.min(v, 3); else if (i % p.w > cx + 14) u = Math.min(u, 3); } p.d[i] = u >= cut || u >= v ? R[0][u] : R[1][v]; }
}
const cx = FX + X0, at = (pts) => pts.map(([x, y, k]) => [cx + x, FY + y, k]);
function wren() {
  const p = new Pix(W, H), B = (l) => l.map(([x, y, ...r]) => [cx + x, FY + y, ...r]);
  const lock = (pts, o = {}) => lit2(p, at(pts), HAIR, { lee: true, r: 4, amb: 0.1, ...o });
  // hair behind the head: it hasn't been cut by anybody who could see it
  lit2(p, at([[-30, 26], [-34, -4], [-31, -34], [-14, -53], [10, -53], [29, -37], [34, -6], [31, 26], [20, 42], [-18, 42]]), HAIR, { lee: true, r: 18, warm: { gain: 0.8 }, tex: strands(0.2, 0.7, 0.1) });
  for (const t of [[[-30, 8], [-38, 22, 1], [-27, 24]], [[-31, 20], [-36, 37, 1], [-24, 34]], [[-32, -12], [-39, -5, 1], [-31, 2]], [[31, 4], [38, 17, 1], [28, 22]], [[30, 18], [35, 35, 1], [23, 34]], [[31, -20], [38, -14, 1], [33, -6]]]) lock(t);
  // the back of the collar, the neck in the chin's shadow, the coat
  lit2(p, at([[-29, 36], [0, 44], [29, 36], [24, 80], [-24, 80]]), COAT, { r: 10, warm: { gain: 0.42 }, cold: { gain: 0.3 } });
  lit2(p, at([[-14, 30], [14, 30], [15, 60], [6, 82], [-6, 82], [-16, 60]]), SKIN, { r: 11, warm: { gain: 0.64 }, cold: { gain: 0.42 }, fall: (x, y) => clamp((y - FY - 42) / 22 + (cx - x) / 40, 0.12, 1), bumps: B([[-6, 66, 2, 14, 2], [5, 66, 2, 14, 2]]) });
  lit2(p, at([[-66, 130], [-60, 98], [-50, 80], [-26, 68], [0, 66], [26, 68], [49, 80], [58, 98], [64, 130]]), COAT, { r: 20, bumps: B([[-46, 104, 5, 9, 3], [-38, 116, 5, 6, -3], [42, 104, 5, 9, 3]]), dith: 0.3, tex: (x, y) => (noise((x + y * 0.5) / 13, (y - x * 0.4) / 9) - 0.5) * 0.3 });
  lit2(p, at([[-24, 60], [-13, 61], [0, 66], [13, 61], [24, 60], [12, 96], [-12, 96]]), [mix("ink night0 stone0 stone1 stone2 stone3"), mix("ink ink night0 night0 stone0 stone1")], { r: 6, cut: 2, tex: (x, y) => ((x + (y >> 2)) % 3 ? 0 : -0.16) });
  // the face
  lit2(p, at([[0, -41], [17, -36], [26, -19], [27, -1], [24, 15], [18, 31], [9, 43], [0, 46.5], [-8, 44], [-17, 32], [-24, 16], [-28, -1], [-27, -19], [-16, -36]]), SKIN, { r: 25, dith: 0.3, warm: { light: [-0.8, -0.34, 0.5], gain: 0.95 }, cold: { gain: 0.74, amb: 0.06, light: [0.88, -0.24, 0.3] }, bumps: B([
    [-14, -11, 10, 4, 2.6], [13, -11, 10, 4, 2.6], [-14, 1, 8.5, 5, -3.6], [13, 0, 8.5, 5, -3], [-1, 0, 3, 8, 2.8], [-1, 9, 3.4, 8, 4.2], [-1.5, 18, 4.2, 4.4, 4.8], [-6.5, 20, 2.4, 2.4, 1.5], [4, 20, 2.4, 2.4, 1.5],
    [-19, 14, 8, 5, 3.2], [18, 14, 8, 5, 3.2], [-17, 28, 5, 8, -2.4], [16, 28, 5, 8, -2.4], [-1, 30, 9, 5, 2.4], [-1, 37.5, 6, 1.6, -0.9], [-1, 42, 7, 3.6, 2.6]]) });
  // nothing of the lamp gets past the nose to the far cheek
  for (let y = 4; y < 30; y++) for (let x = 5; x < 22; x++) if (SKIN[0].slice(2).includes(p.get(cx + x, FY + y))) p.px(cx + x, FY + y, C.drow1);
  eyes(p); brows(p); nose(p); mouth(p);
  // hair in front: wet, in points
  lit2(p, at([[-28, 30, 1], [-34, 0], [-31, -34], [-14, -54], [10, -54], [29, -38], [34, -4], [28, 33, 1], [26, 4], [22, -18], [20, -2, 1], [13, -22], [7, -31], [4, -11, 1], [-3, -31], [-7, -18, 1], [-13, -32], [-17, -20, 1], [-20, -28], [-25, -6, 1], [-26, 6]]), HAIR, { lee: true, r: 10, warm: { gain: 0.86 }, tex: strands(0.4, 0.75, 0.15) });
  for (const t of [[[-26, -46], [-33, -50, 1], [-18, -52]], [[-12, -52], [-15, -60, 1], [0, -54]], [[4, -53], [13, -60, 1], [16, -50]], [[24, -44], [33, -46, 1], [29, -34]], [[-5, -42], [-12, -30], [-12, -19, 1], [-8, -28], [0, -40]], [[6, -42], [13, -28], [11, -13, 1], [18, -26], [16, -40]]]) lock(t);
  collar(p, B); hand(p, cx + 4, FY + 74);
  return p;
}
const damp = (x, y) => (noise((x + y * 0.4) / 15 + 4, y / 24) - 0.5) * 0.34;
function collar(p, B) { // up, both sides, and a button short
  for (let y = FY + 78; y < H; y++) { const x = cx + 3 + ((y - FY - 78) >> 3); p.rect(x, y, 2, 1, C.ink).px(x - 1, y, C.sea3).px(x - 2, y, C.sea1); }
  lit2(p, at([[-49, 88], [-41, 60], [-31, 32, 1], [-21, 48], [-12, 66], [-3, 82, 1], [-18, 90], [-36, 94]]), COAT, { r: 9, dith: 0.25, warm: { gain: 1.08 }, tex: damp });
  lit2(p, at([[48, 88], [41, 60], [31, 33, 1], [21, 49], [12, 67], [2, 82, 1], [18, 90], [36, 94]]), COAT, { r: 8, dith: 0.25, tex: damp });
  for (const [x, y] of [[-34, 52], [-42, 75], [35, 56], [30, 74]]) p.px(cx + x, FY + y, C.foam).px(cx + x, FY + y + 1, C.sea1);
  const e = (pts, c) => { const q = B(pts); for (let i = 1; i < q.length; i++) p.line(...q[i - 1], ...q[i], c); };
  e([[-49, 89], [-36, 95], [-18, 91], [-3, 83]], C.ink); e([[48, 89], [36, 95], [18, 91], [3, 83]], C.ink);
  e([[-45, 85], [-35, 90], [-19, 86], [-8, 79]], C.sea1); e([[44, 85], [35, 90], [19, 86], [8, 79]], C.sea0);
  for (const [a, b, c, d, n] of [[-43, 84, -30, 41, 16], [42, 84, 30, 42, 16]]) for (let i = 0; i < n; i++) p.px(cx + a + ((c - a) * i) / n + (a < 0 ? 4 : -4), FY + b + ((d - b) * i) / n, a < 0 ? C.sea3 : C.sea2); // stitching
  p.oval(cx - 10, FY + 107, 3, 3, C.ink).oval(cx - 10, FY + 107, 2, 2, C.sea0).px(cx - 11, FY + 106, C.foam).px(cx - 11, FY + 107, C.sea3);
}
function hand(p, x, y) { // holding it shut
  const P = (pts) => pts.map(([a, b, c]) => [x + a, y + b, c]);
  const sleeve = P([[4, 34], [14, 27], [26, 25], [36, 34], [52, 60], [6, 60]]); for (const [i, j] of [[-1, 0], [0, -1], [1, -1], [1, 0]]) curve(p, sleeve.map(([a, b]) => [a + i, b + j]), C.ink);
  lit2(p, sleeve, COAT, { r: 9, dith: 0.3, warm: { gain: 0.9 } });
  lit2(p, P([[2, -1], [11, -3], [20, 4], [24, 18], [20, 30], [8, 32], [0, 22]]), SKIN, { r: 8, warm: { gain: 0.8 } });
  for (const [a, b, len, h] of [[-9, -1, 19, 8], [-11, 6.5, 21, 8.5], [-10, 14.5, 20, 8], [-7, 22, 16, 7]]) {
    lit2(p, P([[a, b + h * 0.5], [a + 2.5, b + 0.5], [a + 9, b - 0.5], [a + len * 0.7, b], [a + len, b + 3], [a + len, b + h - 1], [a + 8, b + h], [a + 2, b + h - 1]]), SKIN, { r: 4.5, bumps: [[x + a + 9, y + b + h / 2, 2, 4, 0.8]] });
    p.line(x + a + 3, y + b + h, x + a + len - 2, y + b + h, C.plum0).rect(x + a + 1, y + b + 3, 3, h - 6, C.skin4);
  }
  lit2(p, P([[1, 34], [3, 29], [14, 29], [26, 24], [33, 27], [34, 34], [20, 39], [6, 40]]), COAT, { r: 5, dith: 0.3 }); p.line(x + 5, y + 41, x + 20, y + 40, C.ink).line(x + 20, y + 40, x + 34, y + 35, C.ink);
}
const key = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [a, C[b]]));
const WARM = key({ "#": "ink", c: "skin1", h: "skin3", w: "stone5", s: "stone4", i: "green2", j: "green3", p: "ink", g: "white", u: "skin1", v: "skin4" }), COLD = key({ "#": "ink", c: "plum0", h: "drow1", w: "mist", s: "night4", i: "green1", j: "green2", p: "ink", g: "foam", u: "plum0", v: "night3" });
const SHUT = ["....ccccccc....", "...hhhhhhhhh...", "..hhhhhhhhhhh..", ".hhhhhhhhhhhhh.", ".hhhhhhhhhhhhh.", "#hhhhhhhhhhhhh#", ".#############.", "...uuuuuuuuu...", "....vvvvvv....."];
function eyes(p, shut, x = cx, y = FY) {
  p.art(x - 22, y - 5, shut ? SHUT : ["....ccccccc....", "...hhhhhhhhh...", "..###########..", ".#############.", "##wwiggppiws##.", "#.wwijppjjss.#.", "..wwijjjjis....", "...uuuuuuuu....", "....vvvvvv....."], WARM);
  return p.art(x + 6, y - 4, shut ? SHUT : ["....ccccccc....", "...hhhhhhhhh...", "..###########..", ".#############.", ".##wiggppiws##.", ".#.wijppjjss.#.", "...sijjjjis....", "....uuuuuuuu...", ".....vvvvvv...."], COLD);
}
function brows(p, x = cx, y = FY) { // one of them has made up its mind
  p.art(x - 25, y - 16, [".......bbbbbb.....", "....bbbbbbbbbbb...", "..bbbbbb...bbbbbb.", ".bbb..........bbb.", "bb................"], { b: C.ink }); p.art(x + 5, y - 12, ["....bbbbbbbbb.....", ".bbbbbbbbbbbbbbb..", "bbbb........bb...."], { b: C.ink });
}
const nose = (p, x = cx, y = FY) => p.art(x - 8, y + 21, [".kk......kk..", "..kkk..kkkk..", "....kkkk....."], { k: C.skin0 });
const mouth = (p, x = cx, y = FY) => p.art(x - 14, y + 28, ["m......................", ".m.....rrr..rrr........", ".mmm.rrrrrrrrrrrrr.....", "...mmmmmmmmmmmmmmmmmm..", "......ooooooooooo......", ".......qqqoooooo.......", ".........ddddd........."], key({ m: "ink", r: "skin1", o: "red1", q: "skin2", d: "skin0" }));

function near() { // a downpipe on the dark side, close enough to hear
  const p = new Pix(W, H), R = mix("ink ink night0 night1 night2 night3");
  form(p, (m) => m.rect(309, -9, 13, 200, 1), R, { r: 7, soft: 1, light: [-0.85, -0.2, 0.3], amb: 0, gain: 0.95, tex: (x, y) => (noise(x / 2, y / 9) - 0.5) * 0.25 }); p.rect(322, 0, 14, H, C.ink);
  for (const y of [34, 118]) { form(p, (m) => m.rect(305, y, 21, 9, 1), R, { r: 4, soft: 1, light: [-0.6, -0.7, 0.3], amb: 0.05 }); p.rect(305, y + 9, 21, 1, C.ink); }
  return p;
}
const RAIN = [31, 57, 83].map((s) => { const p = new Pix(W, H); rain(p, 0, 0, W, H, 20, s, C.night4, C.night3, 11); return p; });
// Wren's breath goes off to the right, over the collar, and comes apart
const BREATH = [1, 2, 3, 4, 5, 6, 7].map((k) => { const p = new Pix(56, 40), x = 4 + k * 4.6, y = 27 - k * 1.7, R = 3 + k * 1.9; p.dither(0, 0, 56, 40, k < 4 ? C.mist : C.night4, (i, j) => (1 - Math.hypot((i - x) / R, (j - y) / (R * 0.62))) * (1.5 - k * 0.13) * (0.45 + noise(i / 5 - k, j / 3.5) * 0.9)); return p; });
const NONE = new Pix(1, 1), many = (n, f) => Array(n).fill(f);
const BLINK = (() => { const p = new Pix(W, 20); eyes(p, true, cx, 8); return p; })();
const NEARLY = new Pix(12, 10).art(0, 0, ["m...........", ".m..........", "..hh........"], key({ m: "ink", h: "skin2" })); // the corner of the mouth thinks about it
const GLASS = [0, 1, 2].map((k) => { const p = new Pix(13, 20); p.oval(6, 11 - k, 2 + (k & 1), 5 + k, C.white).oval(6, 14, 1, 2, C.lamp4); return p; });
const GLINT = [0, 1, 2, 3].map((k) => { const p = new Pix(90, 62); for (let i = 0; i < 26; i++) { const y = (hash(i, k + 60) * 60) | 0, x = 45 + (hash(i, k + 90) - 0.5) * (22 + y * 0.6) - y * 0.12; p.rect(x, y, 2 + hash(k, i) * 5, 1, i % 3 ? C.lamp4 : C.lamp2); } return p; });
const DROP = Array.from({ length: 9 }, (_, i) => { const p = new Pix(5, 60), y = [0, 0, 1, 2, 8, 20, 38, 58][i]; if (y !== undefined) p.rect(2, y, 1, i < 4 ? 1 + (i >> 1) : 3, i < 4 ? C.foam : C.mist); return p; });
export default {
  id: "out", w: 320, h: H, focus: 170,
  layers: () => [{ pix: far(), depth: 0 }, { pix: street(), depth: 0.3 }, { pix: wren(), depth: 0.8 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 92, c: "#ffcb62", a: 0.42, flicker: true }], water: null, rain: true,
  moves: () => [
    { frames: [GLASS[0], GLASS[1], GLASS[0], GLASS[2], GLASS[1], GLASS[0], GLASS[0], GLASS[2]], x: LAMP.x - 6, y: LAMP.y - 11, ms: 170, depth: 0.3 }, { frames: GLINT, x: LAMP.x - 45, y: FOOT + 5, ms: 240, depth: 0.3 },
    { frames: [...many(21, NONE), BLINK, ...many(13, NONE), BLINK, NONE, BLINK, ...many(8, NONE)], x: -8, y: FY - 8, ms: 160, depth: 0.8 }, { frames: [...many(30, NONE), ...many(9, NEARLY)], x: FX - 15, y: FY + 27, ms: 240, depth: 0.8 },
    { frames: [...many(8, NONE), ...BREATH], x: FX + 6, y: FY + 20, ms: 210, depth: 0.8 }, { frames: [...many(14, DROP[0]), ...DROP], x: FX - 41, y: FY + 23, ms: 90, depth: 0.8 },
    { frames: RAIN, x: -8, y: 0, ms: 80, depth: 1 }],
};

// EMPTY. Very late. Marrow has looked in one drawer, and then in the other. Now he has turned the box round, and there is a small square hole in the back.
import { Pix, C, fill, noise, hash, clamp, bay, planksH } from "../harbour.js";
import { form, curve, strands, SKIN } from "../faces.js";
import { limb } from "../hand.js";

const W = 336, H = 180, X8 = 8, mix = (s) => s.split(" ").map((n) => C[n]);
const LAMP = { x: 104, y: 152 }; // where the light comes out, low down, in front of him
const near = (x, y, r, sq = 1) => clamp(1 - Math.hypot(x - LAMP.x, (y - LAMP.y) * sq) / r);
const pick = (R, v, x, y) => R[clamp(Math.floor(v + (bay(x, y) - 0.5) * 0.95), 0, R.length - 1)];
const GR = mix("ink night0 sea0 green0 sea1 green1 sea2 green2"), DESK = mix("ink wood0 wood1 wood2 wood3 wood4 wood5 lamp4"), BRASS = mix("ink wood0 lamp0 lamp1 lamp2 lamp3 lamp4 white");
const IRON = mix("ink night0 stone0 stone1 stone2 stone3 stone4 stone5 foam");

// ---------- the office with everybody gone home ----------
const WIN = { x: 35, y: 6, w: 56, h: 82 };
function back() {
  const p = new Pix(320, H);
  fill(p, 0, 0, 320, H, (x, y) => pick(GR, 0.5 + near(x, y, 210) * 3.5 + (noise(x / 26, y / 40) - 0.5) * 0.5 + (y < 10 ? -0.6 : 0), x, y));
  const { x, y, w, h } = WIN, sky = mix("night0 night1 night2 night3 night4 mist");
  p.rect(x - 6, y - 6, w + 12, h + 12, C.ink); fill(p, x - 5, y - 5, w + 10, h + 9, (i, j) => pick(mix("ink wood0 wood1 stone1 stone2"), 1.5 + (i > x + w ? 0.9 : 0) + (j > y + h ? 1.6 : 0), i, j));
  const mx = x + 47, my = y + 21;
  fill(p, x, y, w, h, (i, j) => pick(sky, 1.1 + clamp(1 - Math.hypot(i - mx, j - my) / 46) * 2.7 + (noise(i / 13, j / 4) - 0.5) * 1.5, i, j));
  p.oval(mx, my, 9, 9, C.mist).oval(mx, my, 8, 8, C.foam).oval(mx - 1, my - 1, 6, 6, C.white).oval(mx + 3, my + 2, 2, 1, C.mist).rect(mx - 3, my + 3, 3, 1, C.foam);
  for (let i = 0; i < w; i++) { const a = noise(i / 11, 7) * 3; if (i > 6 && i < w - 4) p.rect(x + i, my + 5 + a, 1, 2, i & 1 ? C.night3 : C.night4); }
  // the Ropewalk's roofs across the way, and one mast
  p.poly([[x, y + 58], [x + 9, y + 47], [x + 22, y + 58], [x + 22, y + h], [x, y + h]], C.night0).line(x + 9, y + 47, x + 21, y + 57, C.night3).rect(x + 13, y + 43, 4, 9, C.night0);
  p.poly([[x + 22, y + 64], [x + 36, y + 53], [x + w, y + 60], [x + w, y + h], [x + 22, y + h]], C.night0).line(x + 36, y + 53, x + w - 1, y + 60, C.night3).line(x + 22, y + 64, x + 35, y + 53, C.night2).rect(x + 49, y + 38, 1, 24, C.ink).rect(x + 45, y + 44, 9, 1, C.ink);
  for (const i of [17, 35]) p.rect(x + i, y, 3, h, C.ink).rect(x + i + 2, y, 1, h, C.night3); for (const j of [26, 54]) p.rect(x, y + j, w, 3, C.ink).rect(x, y + j + 2, w, 1, C.night2);
  p.rect(x - 7, y + h + 4, w + 14, 3, C.stone2).rect(x - 7, y + h + 4, w + 14, 1, C.night4).rect(x - 7, y + h + 7, w + 14, 2, C.ink);
  // pigeonholes: everybody in town, asleep, tied with tape
  fill(p, 262, 0, 58, 140, (i, j) => pick(DESK, 0.5 + near(i, j, 260) * 2.4, i, j));
  for (let j = 4; j < 126; j += 21) for (let i = 265; i < 320; i += 23) { p.rect(i, j, 20, 18, C.ink); const n = 2 + (hash(i, j) * 4 | 0), l = near(i, j, 260); for (let k = 0; k < n; k++) p.rect(i + 2 + (hash(k, i) * 2 | 0), j + 15 - k * 3, 15, 2, l > 0.36 ? C.stone2 : C.stone1).rect(i + 2, j + 17 - k * 3, 16, 1, C.stone0); if (hash(i, j + 1) > 0.4) p.rect(i + 9, j + 17 - n * 3, 2, n * 3, C.red0); }
  hook(p, 188, 6);
  return p;
}
function hook(p, x, y) { // still nothing on it
  fill(p, x, y, 48, 60, (i, j) => pick(DESK, 1.4 + near(i, j, 230) * 3.4 + (i === x || j === y ? 1 : i === x + 47 || j === y + 59 ? -1.4 : 0) + planksH(15, 0, y)(i, j) * 0.5, i, j)); p.frame(x - 1, y - 1, 50, 62, C.ink);
  const a = x - 194, b = y - 8, s = (l, c) => l.forEach((q) => p.line(q[0] + a, q[1] + b, q[2] + a, q[3] + b, c)), o = { r: 3, light: [-0.6, 0.55, 0.5], amb: 0.12 };
  s([[222, 26, 229, 36], [223, 26, 230, 36], [230, 37, 228, 45], [229, 37, 227, 45], [226, 46, 220, 47]], C.ink);
  p.rect(209 + a, 17 + b, 16, 14, C.ink); form(p, (m) => m.rect(210 + a, 18 + b, 12, 11, 1), BRASS, o); for (const [i, j] of [[212, 20], [219, 20], [212, 26], [219, 26]]) p.px(i + a, j + b, C.ink);
  form(p, [[213, 24], [219, 24], [219, 38], [217, 44], [211, 47], [204, 44], [202, 37, 1], [206, 38], [209, 41], [212, 39]].map(([i, j, k]) => [i + a, j + b, k]), BRASS, { ...o, soft: 1 }); p.oval(203 + a, 36 + b, 2, 2, C.lamp3).px(202 + a, 35 + b, C.white);
}

// ---------- Marrow, turned three quarters, bending down to it ----------
const HX = 126 + X8, HY = 60, TH = 0.27, ct = Math.cos(TH), st = Math.sin(TH); // between the eyes; how far his head is tipped
const T = (x, y) => [HX + x * ct - y * st, HY + x * st + y * ct];
const P = (l) => l.map(([x, y, k]) => [...T(x, y), k]), B = (l) => l.map(([x, y, ...r]) => [...T(x, y), ...r]);
const stamp = (p, x, y, rows, key) => { const [X, Y] = T(x, y); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (key[ch]) p.px(Math.round(X - j * st) + i, Math.round(Y + i * st) + j, key[ch]); })); };
const HAIR = mix("ink ink night0 green0 sea1 sea2 sea3 sea4"), VEST = mix("ink plum0 plum0 plum1 plum2 plum3"), SHIRT = mix("ink green0 sea1 sea2 sea4 foam white"), S = SKIN.green;
const Q = { light: [-0.25, 0.62, 0.74], amb: 0.09, gain: 0.89, dith: 0.4 };
function man() {
  const p = new Pix(W, H), A = (l) => l.map(([x, y, k]) => [x + X8, y, k]);
  form(p, A([[40, 190], [44, 142], [60, 116], [88, 98], [112, 100], [140, 108], [168, 118], [184, 140], [186, 190]]), SHIRT, { ...Q, r: 20, gain: 0.85, tex: strands(1.0, 0.3, 0.06), rim: C.night3, rimAt: [-0.8, -0.6] });
  form(p, A([[62, 190], [66, 138], [82, 104], [94, 98], [116, 130], [124, 190]]), VEST, { ...Q, r: 12, tex: (x) => (x % 7 === 0 ? -0.08 : 0) }); form(p, A([[126, 190], [126, 134], [134, 108], [148, 112], [158, 140], [158, 190]]), VEST, { ...Q, r: 10 });
  form(p, P([[-22, 20], [4, 40], [-6, 70], [-34, 66], [-30, 34]]), S, { ...Q, r: 10, gain: 0.95, fall: (x, y) => clamp((y - 88) / 26, 0.3, 0.9) });
  form(p, P([[-46, 58], [-37, 45, 1], [-14, 62], [-19, 78]]), SHIRT, { ...Q, r: 4, amb: 0.14 }); form(p, P([[-14, 62], [-6, 60], [-2, 74], [-6, 96], [-14, 96], [-16, 74]]), mix('ink ink green0 sea1 sea2'), { ...Q, r: 4 }); form(p, P([[9, 52], [2, 46, 1], [-11, 63], [2, 76]]), SHIRT, { ...Q, r: 4 });
  head(p); return p;
}
function head(p) {
  const rim = C.night4, rimAt = [-0.85, -0.5];
  form(p, P([[-30, 24], [-41, 8], [-44, -14], [-35, -38], [-12, -50], [12, -46], [24, -30], [0, 0]]), HAIR, { ...Q, r: 16, amb: 0.14, rim, rimAt });
  form(p, P([[-4, -40], [14, -37], [24, -22], [24.5, -9], [23.5, 0], [24.5, 9], [22, 20], [19, 32], [14, 42], [6, 46], [-4, 43], [-17, 33], [-25, 20], [-29, 0], [-26, -24]]), S, { ...Q, r: 20, bumps: B([
    [-8, -10, 11, 4, 2.6], [17, -10, 7, 4, 2.4], [-8, 2, 9, 5, -1.3], [17, 1, 5, 5, 0.6], [-13, 15, 9, 6, 1.9], [19, 15, 5, 6, 0.3], [-14, 27, 7, 9, -1.3], [8, 30, 9, 5, 2.2], [8, 41, 7, 3, 2.2]]) });
  // the nose, which he follows
  form(p, P([[3, -8], [9, -8], [13, 5], [19, 16], [19, 20], [14, 23], [6, 23], [2, 20], [5, 10]]), S, { ...Q, r: 5, amb: 0.16 });
  p.line(...T(10, -5), ...T(14, 6), C.green0).line(...T(14, 6), ...T(20, 16), C.green0); stamp(p, 5, 21, ["..kkk..kk", "...kk...."], { k: C.green0 });
  form(p, P([[-29, -3], [-34, -8], [-39, -4], [-38, 8], [-33, 16], [-28, 13]]), S, { ...Q, r: 4 }); p.line(...T(-35, -3), ...T(-34, 6), C.green0).line(...T(-34, 6), ...T(-31, 9), C.green0);
  // hair: still parted with a ruler
  form(p, P([[-28, 2, 1], [-40, 0], [-42, -20], [-33, -39], [-14, -48], [-8, -38], [-20, -28], [-25, -14]]), HAIR, { ...Q, r: 9, gain: 0.72, amb: 0.1, tex: strands(0.75, 0.95, 0.17), rim, rimAt });
  form(p, P([[-10, -37], [-13, -49], [6, -50], [21, -40], [27, -24], [25, -16, 1], [18, -28], [4, -34]]), HAIR, { ...Q, r: 10, gain: 0.72, amb: 0.1, tex: strands(-0.15, 0.95, 0.17) }); p.line(...T(-9, -38), ...T(-12, -49), S[3]);
  // one lock has got away
  form(p, P([[-22, -40], [-30, -46], [-39, -46], [-47, -39, 1], [-40, -41], [-36, -37], [-36, -29]]), HAIR, { ...Q, r: 3, amb: 0.3, gain: 0.7, rim: C.mist, rimAt: [-0.3, -0.9] }); curveLine(p, [[-37, -40], [-43, -42], [-49, -38], [-50, -31]], C.sea3, 1);
  // his spectacles, pushed up out of the way
  for (const [cx, rx] of [[-9, 10], [15, 7.5]]) { const lens = mix("sea2 sea4 foam white"); for (let j = -9; j <= 9; j++) for (let i = -10; i <= 10; i++) if ((i / rx) ** 2 + (j / 8.5) ** 2 < 0.95) { const v = 2.4 + (j * 1.1 - i) / 6, [x, y] = T(cx + i, -27 + j); if (v > 1.5 + bay(x, y)) p.px(Math.round(x), Math.round(y), pick(lens, v - 1, x, y)); }
    for (let i = 0; i < 72; i++) { const q = i / 72 * Math.PI * 2, [x, y] = T(cx + Math.cos(q) * rx, -27 + Math.sin(q) * 8.5); p.px(Math.round(x), Math.round(y), Math.sin(q) > 0.3 ? C.lamp4 : Math.sin(q) > -0.4 ? C.green3 : C.green2); } }
  p.line(...T(1, -28), ...T(7, -28), C.lamp4).line(...T(-19, -27), ...T(-33, -10), C.green3);
  stamp(p, -20, -14, ["..........bbbbb...", ".....bbbbbbbbbbb..", "..bbbbbbb.........", "bbb..............."], { b: HAIR[1] }); stamp(p, 12, -16, ["bbbbbb.....", "bbbbbbbbb..", ".......bbbb"], { b: HAIR[1] });
  eyes(p, 0);
  stamp(p, -3, 28, ["....rrr..rr.....", "..rrrrrrrrrr....", "mmmmmmmmmmmmmmm.", "..oooooooooo....", "...ooooooo......", "....ddddd......."], { m: C.ink, r: S[3], o: S[5], d: S[3] });
}
const curveLine = (p, [a, b, c, d], col, w) => { for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t, f = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; const [x, y] = T(f(0), f(1)); p.rect(Math.round(x), Math.round(y), t > 0.8 ? 1 : w, 1, col); } };
function eyes(p, k) { // 0 open, 1 half, 2 shut
  const K = { "#": C.ink, l: S[3], h: S[5], w: C.foam, s: C.sea4, i: C.sea2, j: C.sea3, p: C.ink, g: C.white, u: S[4] };
  const lid = ".hhhhhhhhhhhhh.", full = "hhhhhhhhhhhhhhh", low = "....uuuuuuuu...", far = ".hhhhhhhh.", wide = "hhhhhhhhhh", under = "..uuuuuu..";
  stamp(p, -17, -6, [["...lllllllll...", lid, lid, "..###########..", "##############.", "#wwwwwiijjji###", ".swwwwiippji#..", "..swwwiippgi...", "...sswwiiii....", low], ["...lllllllll...", lid, lid, lid, full, ".##############", "##ssssiippji##.", "..ssssiippgi...", "...ssssiiii....", low], ["...lllllllll...", lid, lid, lid, full, full, "#hhhhhhhhhhhhh#", ".#############.", "...#########...", low]][k], K);
  stamp(p, 13, -7, [["..llllll..", far, far, ".########.", "##########", "#wwiijji#.", ".swiippi..", ".swiipgi..", "..ssiii...", under], ["..llllll..", far, far, far, wide, "##########", ".ssiippi#.", ".ssiipgi..", "..ssiii...", under], ["..llllll..", far, far, far, wide, wide, "#hhhhhhhh#", ".########.", "..#####...", under]][k], K);
  return p;
}

// ---------- the box, its back to us ----------
const YAW = 0.7, PIT = 0.56, BX = 150 + X8, BY = 144, BW = 72, BH = 52, BD = 22;
const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PIT), sp = Math.sin(PIT);
const V = (u, h, d) => { const x = u * cy + d * sy, z = -u * sy + d * cy, k = 420 / (420 + z); return [BX + x * k, BY - (h * cp + z * sp) * k]; }; // u along the back, h up, d away through the box
const quad = (p, pts, f) => p.poly(pts.map((v) => V(...v)), f), seg = (p, a, b, c) => p.line(...V(...a).map(Math.round), ...V(...b).map(Math.round), c);
const iron = (b, g = 3.4) => (x, y) => pick(IRON, b + near(x - X8, y, 170) * g + (noise(x / 5, y / 4) - 0.5) * 0.7 + (noise(x / 1.7, y / 1.7) - 0.5) * 0.35, x, y);
function drawer(p, a, b, out, sag) {
  const h0 = 9, h1 = BH - 8, z = BD + out, D = (h) => h - sag;
  quad(p, [[a, D(h0), z], [b, D(h0), z], [b, h0, BD], [a, h0, BD]], C.ink);
  const wood = (v, g) => (x, y) => pick(DESK, v + near(x - X8, y, 240) * g + (noise(x / 6, y / 1.5) - 0.5) * 0.6, x, y); // lined with wood, and nothing else
  quad(p, [[a, h0, BD], [b, h0, BD], [b, D(h0), z], [a, D(h0), z]], C.ink);
  quad(p, [[a, h0, BD], [a, D(h0), z], [a, D(h1), z], [a, h1, BD]], wood(0.4, 2));
  quad(p, [[a, D(h0), z], [b, D(h0), z], [b, D(h1), z], [a, D(h1), z]], wood(1.7, 5));
  quad(p, [[b - 2, h1, BD], [b - 2, D(h1), z], [b, D(h1), z], [b, h1, BD]], C.stone4);
  quad(p, [[b, h0, BD], [b, D(h0), z], [b, D(h1), z], [b, h1, BD]], iron(2.3, 3.2)); seg(p, [b, h0 + 5, BD], [b, D(h0 + 5), z], C.stone1); seg(p, [b, h1 - 5, BD], [b, D(h1 - 5), z], C.stone1);
  quad(p, [[a - 2, D(h1 + 1), z], [b + 2, D(h1 + 1), z], [b + 2, D(h1 + 1), z + 4], [a - 2, D(h1 + 1), z + 4]], iron(3.4, 3.4)); quad(p, [[b + 2, D(h0 - 2), z], [b + 2, D(h0 - 2), z + 4], [b + 2, D(h1 + 1), z + 4], [b + 2, D(h1 + 1), z]], iron(2, 2));
  seg(p, [a, h1, BD], [a, D(h1), z], C.stone4); seg(p, [b, h1, BD], [b, D(h1), z], C.stone5); seg(p, [a - 2, D(h1 + 1), z], [b + 2, D(h1 + 1), z], C.foam); seg(p, [b, h0, BD], [b, D(h0), z], C.ink);
}
function box(p, sway = 0) {
  drawer(p, 4, BW / 2 - 3, 54, 8); drawer(p, BW / 2 + 3, BW - 4, 54, 11 + sway);
  quad(p, [[-1, 0, -1], [BW + 1, 0, -1], [BW + 1, BH + 1, -1], [-1, BH + 1, -1]], C.ink);
  quad(p, [[BW, 0, 0], [BW, 0, BD], [BW, BH, BD], [BW, BH, 0]], iron(0.9, 1.4)); // the side
  quad(p, [[0, BH, 0], [BW, BH, 0], [BW, BH, BD], [0, BH, BD]], iron(1.7, 2.6)); // the lid
  quad(p, [[0, 0, 0], [BW, 0, 0], [BW, BH, 0], [0, BH, 0]], iron(1.3, 4.2));
  for (const [a, b, c, d] of [[0, 0, BW, 6], [0, BH - 6, BW, BH], [0, 0, 7, BH], [BW - 7, 0, BW, BH]]) quad(p, [[a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0]], iron(2.4, 4.2));
  for (const [a, b] of [[[7, 6, 0], [BW - 7, 6, 0]], [[7, BH - 6, 0], [BW - 7, BH - 6, 0]], [[7, 6, 0], [7, BH - 6, 0]], [[BW - 7, 6, 0], [BW - 7, BH - 6, 0]]]) seg(p, a, b, C.ink);
  seg(p, [0, BH, 0], [BW, BH, 0], C.foam); seg(p, [0, BH, 0], [0, BH, BD], C.stone3); seg(p, [0, BH, BD], [BW, BH, BD], C.stone4); seg(p, [BW, 0, 0], [BW, BH, 0], C.stone4); seg(p, [BW, BH, 0], [BW, BH, BD], C.stone3);
  for (const u of [3.5, 22, 40, 58, BW - 3.5]) for (const h of [3, BH - 3]) rivet(p, u, h); for (const h of [17, 28, 39]) for (const u of [3.5, BW - 3.5]) rivet(p, u, h);
  // the rods that go to the drawers, for anybody who looks
  for (const [a, b] of [[8, 24], [BW - 24, BW - 8]]) { quad(p, [[a, 23, 0], [b, 23, 0], [b, 30, 0], [a, 30, 0]], C.ink); quad(p, [[a, 24.5, 0], [b, 24.5, 0], [b, 28.5, 0], [a, 28.5, 0]], C.stone4); seg(p, [a, 25, 0], [b, 25, 0], C.foam); }
  // a brass plate, and the hole
  const c = BW / 2, m = BH / 2, sq = (r, f) => quad(p, [[c - r, m - r, 0], [c + r, m - r, 0], [c + r, m + r, 0], [c - r, m + r, 0]], f);
  sq(15, C.ink); sq(13.5, (x, y) => pick(BRASS, 1.9 + near(x - X8, y, 170) * 4.6 + (noise(x / 4, y / 2) - 0.5) * 0.7, x, y));
  seg(p, [c - 13.5, m + 13, 0], [c + 13, m + 13, 0], C.lamp4); seg(p, [c - 13, m - 13, 0], [c - 13, m + 13, 0], C.lamp3); sq(7, C.ink);
  seg(p, [c - 7, m - 7, 0], [c + 7, m - 7, 0], C.white); seg(p, [c + 7, m - 7, 0], [c + 7, m + 6, 0], C.lamp3);
  for (const a of [-10.5, 10.5]) for (const b of [-10.5, 10.5]) { const [x, y] = V(c + a, m + b, 0); p.px(Math.round(x), Math.round(y), C.wood0); }
}
const rivet = (p, u, h) => { const [x, y] = V(u, h, 0).map(Math.round); p.oval(x, y + 1, 1, 1, C.ink).px(x, y, C.stone5).px(x - 1, y, C.foam).px(x, y + 1, C.stone3); };
function desk() {
  const p = new Pix(W, H), pool = (x, y) => clamp(1.3 - Math.hypot((x - LAMP.x - X8 - 14) / 120, (y - 168) / 34));
  fill(p, 0, 136, W, 44, (x, y) => (y === 136 ? C.ink : y === 137 ? pick(DESK, 2.4 + pool(x, y) * 3, x, y) : pick(DESK, 1 + pool(x, y) * 4.6 + (noise(x / 34, (y - 90) * 0.55) - 0.5) * 1.3, x, y)));
  p.dither(150, 140, 170, 40, C.ink, (x, y) => 1.25 - Math.hypot((x - 232) / 58, (y - 160) / 17));
  box(p); hand(p); return p;
}
function hand(p) { // steadying it, in case it is the box's fault
  const [x, y] = V(20, BH, 12), K = mix("ink green0 ogre1 ogre2 ogre3 foam white"), o = { light: [-0.55, 0.45, 0.6], amb: 0.08, gain: 0.76 };
  form(p, [[x - 40, y + 60], [x - 38, y + 20], [x - 26, y - 4], [x - 14, y - 13], [x - 5, y - 9], [x - 5, y + 3], [x - 14, y + 14], [x - 20, y + 60]], SHIRT, { ...Q, r: 11, light: [-0.75, 0.35, 0.5], gain: 0.74, bumps: [[x - 21, y + 12, 7, 2, 0.9], [x - 18, y + 22, 5, 2, 0.9], [x - 32, y + 30, 6, 2.4, 0.8], [x - 20, y + 40, 6, 2, 0.8]] });
  form(p, [[x - 15, y - 13], [x - 6, y - 12], [x - 2, y - 2], [x - 5, y + 7], [x - 15, y + 5], [x - 11, y - 4]], SHIRT, { ...Q, r: 4, amb: 0.16 }); p.rect(x - 7, y + 2, 2, 2, C.lamp3);
  form(p, [[x - 10, y - 10], [x + 4, y - 10], [x + 14, y - 4], [x + 10, y + 6], [x - 8, y + 4]], K, { r: 6, ...o });
  for (const [a, b] of [[14, 0], [9, 2], [3, 3], [-3, 3]]) limb(p, [[x + a - 4, y + b - 5, 3], [x + a, y + b + 1, 2.8], [x + a + 1, y + b + 9, 2.3]], K, o);
}
function lamp() { // the green one, close to us, and turned down low
  const p = new Pix(W, H), x = LAMP.x + X8, top = 138, G = mix("ink green0 green1 green2 green3 lamp4 white"), m = new Pix(W, H);
  m.poly([[x - 11, top], [x + 11, top], [x + 25, top + 8], [x + 37, top + 21], [x + 41, top + 31], [x - 41, top + 31], [x - 37, top + 21], [x - 25, top + 8]], 1);
  p.rect(x - 2, 168, 6, 12, C.lamp1).rect(x - 1, 168, 2, 12, C.lamp3); p.oval(x, top + 31, 40, 5, C.lamp3).oval(x, top + 31, 31, 4, C.lamp4).oval(x, top + 32, 15, 2, C.white);
  for (let j = -1; j < 32; j++) for (let i = -42; i <= 42; i++) if (m.get(x + i, top + j)) { const q = i / (11 + j), g = 1.4 + (j / 31) * 2.7 - q * q * 1.3 + (q > -0.62 && q < -0.45 && j > 4 && j < 24 ? 1.6 : 0); p.px(x + i, top + j, !m.get(x + i - 1, top + j) || !m.get(x + i + 1, top + j) || !m.get(x + i, top + j - 1) ? C.green0 : pick(G, g, x + i, top + j)); }
  p.rect(x - 41, top + 30, 83, 2, C.lamp2).rect(x - 30, top + 30, 58, 1, C.lamp3); p.rect(x - 11, top - 2, 23, 3, C.lamp1).rect(x - 10, top - 2, 11, 1, C.lamp3).rect(x - 3, top - 7, 6, 5, C.lamp1).rect(x - 3, top - 7, 2, 5, C.lamp3);
  return p;
}
const NONE = new Pix(1, 1), many = (n, f) => Array(n).fill(f);
const blink = (k) => eyes(new Pix(W, 90), k);
const swing = () => { // the nearer drawer hasn't quite finished
  const at = (k) => { const p = new Pix(W, H); box(p, k); return p; }, a = at(0);
  return [0, 1, 2].map((k) => { const b = at(k); for (let i = 0; i < b.d.length; i++) if (b.d[i] === a.d[i]) b.d[i] = 0; return b; });
};
export default {
  id: "empty", w: 320, h: H, focus: 164,
  layers: () => [{ pix: back(), depth: 0 }, { pix: man(), depth: 0.4 }, { pix: desk(), depth: 0.4 }, { pix: lamp(), depth: 0.7 }],
  lights: () => [{ x: 104, y: 150, r: 96, c: "#86ae58", a: 0.32, flicker: true }, { x: 128, y: 168, r: 74, c: "#ffe0a0", a: 0.26, flicker: true }, { x: 82, y: 27, r: 44, c: "#9db9c2", a: 0.2 }], water: null, rain: false,
  moves: () => { const s = swing(); return [{ frames: [...many(24, NONE), blink(1), blink(2), blink(2), blink(1), ...many(17, NONE)], x: -8, y: 0, ms: 170, depth: 0.4 }, { frames: [s[0], s[1], s[2], s[2], s[1], s[0], s[0]], x: -8, y: 0, ms: 420, depth: 0.4 }]; },
};

// Low Lane: small crooked houses leaning on a sea wall, with the sea looking over the top of it.
import { Pix, C, M, lit, fill, tone, warmth, hash, noise, clamp, bay, planksV, planksH, blocks, slates, setts, sky, water, halo, lantern, lampPost, win, rope, coil, ring } from "../harbour.js";

const W = 400, H = 180, WALL = 33, BASE = 112, KERB = 152;
const flooded = (l) => l.ending === "flood", dry = (l) => l.f?.lane === "dry", woken = (l) => l.f?.lane === "woken" || !!l.f?.up;
export const surface = (l) => (flooded(l) ? 88 : dry(l) ? 172 : l.minute >= 240 ? Math.round(149 - (Math.min(300, l.minute) - 240) / 20) : Math.round(169 - l.minute / 20)); // where the water stands
const up = (l, i) => i === 0 && !!l.f?.knocked; // you knocked, and somebody lit a candle to see who it was
const POST = 246; // the street lamp
const HOUSES = [ // x, width, eaves, ridge, lean at the top, wall, door x, window x, lit
  { x: 2, w: 56, e: 66, r: 43, lean: 4, m: "plaster", d: 10, n: 34, on: false, base: 2.7 },
  { x: 63, w: 54, e: 60, r: 40, lean: -3, m: "wood", d: 32, n: 8, on: true, base: 2.4 },
  { x: 122, w: 60, e: 68, r: 45, lean: 3, m: "plaster", d: 14, n: 40, on: true, base: 2.7 },
  { x: 188, w: 50, e: 62, r: 39, lean: -4, m: "brick", d: 27, n: 7, on: false, base: 2.1 },
];

function lampsFor(look) {
  const L = [{ x: POST, y: 62, r: 86, s: 0.85 }, { x: 281, y: 84, r: 44, s: 0.8 }];
  HOUSES.forEach((h, i) => { if (h.on || woken(look) || up(look, i)) L.push({ x: h.x + h.n + 6, y: 86, r: 36, s: 0.55 }); if (woken(look)) L.push({ x: h.x + h.d + 8, y: 98, r: 46, s: 0.7 }); });
  return L;
}
function house(p, h, i, look, lamps) {
  const { x, w, e, r, lean } = h, all = woken(look), on = (h.on || all) && !flooded(look), pane = on || (up(look, i) && !flooded(look)), at = (y) => (lean * (BASE - y)) / (BASE - e), mat = M[h.m];
  const tex = h.m === "wood" ? planksH(5, h.base) : h.m === "brick" ? blocks(8, 4, h.base, 0.9) : (X, Y) => h.base + (noise(X / 9 + i * 7, Y / 7) - 0.5) * 1.5 + (noise(X / 4, Y / 16 + i) > 0.74 ? -0.7 : 0);
  const off = (Y) => Math.round(at(Y));
  // shadow of the house on the sea wall, then walls
  p.poly([[x + lean + w, e + 2], [x + lean + w + 7, e + 9], [x + w + 7, BASE], [x + w, BASE]], C.ink);
  for (let y = e; y <= BASE + 1; y++) { const o = off(y); p.px(x + o - 1, y, C.ink).px(x + o + w, y, C.ink); for (let X = x; X < x + w; X++) { const under = clamp((e + 9 - y) / 6) * 1.2, foot = y > BASE - 7 ? 0.9 : 0; p.px(X + o, y, tone(mat, tex(X, y) - under - foot - (X > x + w - 5 ? 0.7 : 0), warmth(lamps, X + o, y), X + o, y)); } }
  if (h.m === "plaster") for (const [a, b] of [[4, 6], [w - 14, 30], [w - 9, 9]]) { const y = e + 10 + b; if (y < BASE - 6) for (let k = 0; k < 3; k++) p.rect(x + a + off(y) + (k & 1) * 2, y + k * 3, 6 - k, 2, C.wood2).rect(x + a + off(y) + (k & 1) * 2, y + k * 3 + 2, 6 - k, 1, C.wood0); } // bricks showing
  if (h.m === "plaster") { p.line(x + off(e), e + 3, x, BASE, C.wood1).line(x + 1 + off(e), e + 3, x + 1, BASE, C.wood0).line(x + w - 1 + off(e), e + 3, x + w - 1, BASE, C.wood0); }
  // roof: sags in the middle; every house has a different opinion about level
  const tilt = lean * 0.8, sag = (X) => Math.sin(((X - x) / w) * Math.PI) * 2.5;
  const L0 = x + lean - 5, R0 = x + lean + w + 5, L1 = x + lean + 7, R1 = x + lean + w - 7, sl = slates(6, 4, 2.3, r, 0.2);
  for (let y = r - 3; y < e + 5; y++) for (let X = L0; X < R0; X++) {
    const top = r + sag(X) + ((X - x) / w) * tilt - tilt / 2, bot = e + 2 + sag(X) * 0.6 + ((X - x) / w) * tilt - tilt / 2, t = (y - top) / (bot - top);
    if (t < 0 || t > 1.12) continue; const l = L0 + (L1 - L0) * (1 - t), rr = R0 + (R1 - R0) * (1 - t); if (X < l || X > rr) continue;
    p.px(X, y, t > 1 ? C.ink : t < 0.08 ? C.night4 : tone(M.slate, sl(X, Math.round(y - sag(X))) + (1 - t) * 0.6 + (noise(X / 8 + i, y / 5) > 0.72 ? -0.8 : 0), warmth(lamps, X, y) * 0.7, X, y));
  }
  // chimney
  const cx = x + lean + (i & 1 ? 9 : w - 15); p.rect(cx - 1, r - 12, 10, 17, C.ink); fill(p, cx, r - 10, 8, 14, lit(M.brick, blocks(4, 3, 2.4, 0.8))); p.rect(cx - 2, r - 13, 12, 3, C.ink).rect(cx - 1, r - 13, 10, 1, C.stone3).rect(cx + 1, r - 16, 3, 3, C.wood2).rect(cx + 5, r - 15, 3, 2, C.wood1);
  // door, step, window
  const dx = x + h.d + Math.round(lean * 0.5), dt = BASE - 41, col = [C.sea2, C.red1, C.green1, C.plum1][i], hi = [C.sea3, C.red2, C.green2, C.plum2][i];
  p.rect(dx - 3, dt - 3, 22, 45, C.ink).rect(dx - 2, dt - 2, 20, 43, C.wood2).rect(dx - 2, dt - 2, 20, 1, C.wood3);
  if (all) {
    fill(p, dx, dt, 16, 41, (X, Y) => [C.lamp1, C.lamp2, C.lamp3, C.lamp4][clamp(Math.floor(3.3 - Math.hypot((X - dx - 8) / 8, (Y - dt - 14) / 18) * 1.5 + bay(X, Y)), 0, 3)]);
    p.rect(dx + 2, BASE - 12, 7, 1, C.wood1).rect(dx + 2, BASE - 12, 1, 12, C.wood1).rect(dx + 8, BASE - 12, 1, 12, C.wood1).rect(dx + 2, BASE - 20, 1, 8, C.wood1);
    p.poly([[dx + 16, dt - 1], [dx + 24, dt + 3], [dx + 24, BASE + 3], [dx + 16, BASE]], C.ink).poly([[dx + 17, dt + 1], [dx + 23, dt + 4], [dx + 23, BASE + 1], [dx + 17, BASE - 1]], hi);
  } else {
    p.rect(dx, dt, 16, 41, col).rect(dx, dt, 2, 41, hi).rect(dx, dt, 16, 1, C.ink); for (let k = 5; k < 16; k += 5) p.rect(dx + k, dt, 1, 41, C.ink);
    p.rect(dx + 1, dt + 8, 14, 1, C.ink).rect(dx + 1, dt + 32, 14, 1, C.ink).rect(dx + 12, dt + 20, 2, 2, C.wood5).rect(dx + 1, dt + 10, 6, 1, C.stone1).rect(dx + 1, dt + 34, 6, 1, C.stone1);
    if (on) p.rect(dx, BASE - 1, 16, 1, C.lamp1);
  }
  win(p, x + h.n + Math.round(lean * 0.5), 80, 12, 15, pane, { curtain: i === 2 ? 0.2 : 0.12, frame: C.wood2 });
  p.rect(x + h.n - 1, 98, 14, 4, C.ink).rect(x + h.n, 98, 12, 3, C.wood2).rect(x + h.n, 98, 12, 1, C.wood3); for (let k = 0; k < 5; k++) p.rect(x + h.n + k * 3 - 1, 95 - (k & 1), 2, 3, k & 1 ? C.green2 : C.green1);
  const step = (a, y, b) => { p.rect(a, y, b, 5, C.ink); fill(p, a + 1, y, b - 2, 4, (X, Y) => tone(M.stone, Y === y ? 4.2 : 2.6, warmth(lamps, X, Y - 10), X, Y)); };
  step(dx - 5, BASE - 1, 26); step(dx - 8, BASE + 3, 32);
}
function washing(p, x0, y0, x1, y1, seed, lamps, gone) {
  const at = (x) => { const t = (x - x0) / (x1 - x0); return Math.round(y0 + (y1 - y0) * t + 20 * t * (1 - t)); };
  rope(p, x0, y0, x1, y1, 5, C.stone3);
  const SHAPES = [["..aaa.aaa..", ".aaaaaaaaa.", "aaaaaaaaaaa", "aaaaaaaaaaa", "aa.aaaaa.aa", "aa.aaaaa.aa", "aa.aaaaa.aa", "...aaaaa...", "...aaaaa...", "...aaaaa..."],
    ["aaaaaaa", "aaaaaaa", "aaaaaaa", "aaa.aaa", "aaa.aaa", "aaa.aaa", "aaa.aaa", "aaa.aaa", "aaa.aaa", "aaa.aaa", "aaa.aaa"], Array(13).fill("aaaaaaaaaaaaaa"), ["..aaa..", "..aaa..", "..aaa..", ".aaaaa.", ".aaaaa.", ".aaaaa.", "aaaaaaa", "aaaaaaa", "aaaaaaa", "aaaaaaa"], ["aaa", "aaa", "aaa", "aaa", "aaaa", "aaaa"]];
  const DYE = { r: [[C.red0, C.red0, C.red1, C.red1, C.red2, C.red2], [C.red0, C.red1, C.red1, C.red2, C.red2, C.red3]], s: [[C.sea0, C.sea1, C.sea1, C.sea2, C.sea3, C.sea3], [C.sea1, C.sea2, C.sea2, C.sea3, C.sea3, C.sea4]], w: M.cloth };
  let x = x0 + 6; const order = seed & 1 && seed > 9 ? ["2w", "0r", "4w", "4w", "1s"] : ["0w", "3r", "2w", "0s", "4r"];
  for (const o of order) {
    const rows = SHAPES[+o[0]], m = DYE[o[1]], w = rows[0].length; if (x + w > x1 - 3) break;
    if (!(gone && o === "0r")) rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== "a") return; const X = x + i, y = at(X) + j, D = X + Math.round((j / 12) ** 2 * 2); p.px(D, y, j === rows.length - 1 ? m[0][1] : tone(m, 3.7 + Math.sin(i * 0.95 + x) * 0.75 - (j / 13) * 0.6, warmth(lamps, X, y) * 0.7, X, y)); }));
    p.px(x + 1, at(x + 1) - 1, C.wood5).px(x + w - 2, at(x + w - 2) - 1, C.wood5); x += w + 3;
  }
}
function hut(p, look, lamps) { // open at the front, so you can see the hook
  p.rect(256, 64, 40, 54, C.ink); fill(p, 257, 66, 38, 50, lit(M.wood, planksV(6, 1.9, 257), lamps));
  p.rect(262, 72, 28, 44, C.ink); fill(p, 263, 73, 26, 42, lit(M.wood, planksV(5, 1.1, 263), [{ x: 281, y: 82, r: 42, s: 0.85 }]));
  p.poly([[250, 64], [256, 51], [294, 47], [302, 62]], C.ink).poly([[252, 63], [257, 53], [293, 49], [299, 61]], lit(M.wood, planksV(8, 2.2, 250), lamps)).line(257, 52, 293, 48, C.stone3).rect(252, 63, 48, 1, C.wood2);
  p.rect(281, 73, 1, 4, C.ink); lantern(p, 281, 83);
  // hook and crank handle: an iron Z with a wooden grip
  p.rect(268, 76, 3, 2, C.stone4).rect(270, 77, 1, 4, C.stone4).rect(268, 80, 2, 1, C.stone4);
  if (look.f?.handle !== "have" && look.f?.handle !== "sold" && !dry(look)) { p.rect(267, 80, 5, 14, C.ink).rect(265, 92, 13, 5, C.ink).rect(273, 92, 6, 12, C.ink).rect(268, 81, 3, 13, C.stone3).rect(268, 81, 1, 13, C.stone5).rect(268, 93, 9, 3, C.stone3).rect(268, 93, 9, 1, C.stone5).rect(274, 95, 4, 8, C.red2).rect(274, 95, 1, 8, C.red3); }
  else p.rect(268, 82, 1, 12, C.wood0).rect(268, 94, 7, 1, C.wood0); // its shape in the dust
  p.rect(263, 107, 26, 9, C.ink).rect(264, 107, 24, 2, C.wood3).rect(264, 107, 24, 1, C.wood5).rect(266, 109, 2, 6, C.wood1).rect(284, 109, 2, 6, C.wood1).rect(270, 103, 4, 4, C.stone3).rect(270, 103, 4, 1, C.stone5);
}
function gate(p, look, lamps) {
  const shut = dry(look), GL = [...lamps, { x: 306, y: 74, r: 64, s: 0.45 }];
  // a stone mouth in the sea wall
  p.rect(308, 52, 78, 80, C.ink);
  for (let y = 54; y < 132; y++) for (let x = 304; x < 390; x++) { const d = y < 78 ? Math.hypot(x - 347, (y - 78) * 1.15) : Math.abs(x - 347); if (d < 42 && d >= 31) { const a = y < 78 ? Math.atan2(y - 78, x - 347) * 6 : y / 9; const u = a - Math.floor(a); p.px(x, y, tone(M.stone, (u < 0.12 ? 1 : 3.2) + (hash(Math.floor(a), x > 347 ? 1 : 2) - 0.5) - (d > 40 ? 1 : 0) - (d < 32.5 ? 1 : 0), warmth(GL, x, y), x, y)); } else if (d < 31) p.px(x, y, C.ink); }
  // guide posts and the winding beam with its spindle, wheel and chain
  for (const x of [313, 376]) { p.rect(x - 1, 42, 7, 90, C.ink); fill(p, x, 43, 5, 88, lit(M.wood, (X, Y) => 2 + (noise(X, Y / 9) - 0.5), GL)); }
  p.rect(303, 42, 90, 9, C.ink); fill(p, 304, 43, 88, 7, lit(M.wood, planksH(7, 2.4, 43), GL)); p.rect(304, 43, 88, 1, C.wood4);
  ring(p, 330, 46, 9, 9, C.stone3, C.stone1, 2); ring(p, 330, 46, 8, 8, C.stone1, C.ink); p.rect(322, 46, 17, 1, C.stone2).rect(330, 38, 1, 17, C.stone2).oval(330, 46, 2, 2, C.stone4);
  if (shut) p.rect(328, 44, 5, 5, C.ink).rect(329, 45, 14, 2, C.stone5).rect(342, 45, 3, 9, C.red2).rect(342, 45, 1, 9, C.red3);
  const plate = (y, h) => { p.rect(317, y, 60, h, C.ink); fill(p, 318, y + 1, 58, h - 2, lit(M.wood, planksH(9, 2.5, y), GL)); for (const x of [324, 365]) p.rect(x, y, 5, h, C.ink).rect(x + 1, y, 3, h, C.stone2).rect(x + 1, y, 1, h, C.stone3); for (let k = y + 4; k < y + h; k += 9) p.px(326, k, C.stone5).px(367, k, C.stone5); p.rect(318, y + h - 2, 58, 1, C.green1); };
  const chain = (x, y0, y1) => { for (let y = y0; y < y1; y++) p.px(x + (y & 2 ? 0 : 1), y, y % 4 < 2 ? C.stone4 : C.stone2).px(x + (y & 2 ? 1 : 0), y, C.ink); };
  if (shut) { plate(66, 66); chain(346, 51, 68); p.rect(317, 124, 60, 8, C.sea1); for (let i = 0; i < 9; i++) p.rect(320 + i * 6.5, 118 + hash(i, 2) * 6, 2, 9, C.green1); return; }
  // open: night and moving water on the other side
  fill(p, 318, 78, 58, 54, (x, y) => (y < 92 ? C.ink : M.water[0][clamp(Math.floor(0.6 + (y - 92) / 13 + (noise(x / 3, y / 15 + 3) - 0.4) * 2.6 + bay(x, y)), 0, 5)]));
  plate(52, 17); chain(346, 51, 60); chain(337, 80, 116); chain(358, 80, 116);
}
function wreck(p, lamps, tenant) { // half a boat, bow up and out, wedged across the gate
  const GL = [...lamps, { x: 330, y: 96, r: 78, s: 0.42 }], bez = (a, b, c, t) => [0, 1].map((i) => a[i] * (1 - t) ** 2 + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  const sheer = (t) => bez([315, 106], [352, 104], [391, 74], t), keel = (t) => bez([321, 136], [372, 134], [389, 80], t), at = (t, v) => { const a = sheer(t), b = keel(t); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
  const run = (v0, v1, c) => { const a = [], b = []; for (let t = 0; t <= 1.001; t += 0.1) { a.push(at(t, v0)); b.unshift(at(t, v1)); } p.poly([...a, ...b], c); };
  // the far side and the empty inside, with ribs standing up where the rest of her was
  p.poly([[314, 108], [322, 92], [352, 88], [388, 72], [390, 76], [350, 105]], C.ink); p.poly([[321, 104], [325, 95], [353, 91], [383, 77], [350, 101]], lit(M.wood, 1.1, GL));
  for (const [x, y, h, d] of [[320, 107, 24, -4], [329, 106, 29, -3], [338, 104, 26, -1], [347, 101, 17, 1], [356, 97, 11, 2]]) for (let k = 0; k < h; k++) { const X = x + d * Math.sin((k / h) * 1.7), Y = y - k; p.rect(X - 1, Y, 5, 1, C.ink).rect(X, Y, 2, 1, k > h - 2 ? C.wood5 : C.wood4).px(X + 2, Y, C.wood2); }
  run(-0.06, 1.06, C.ink);
  run(0, 0.17, lit(M.wood, 4.2, GL));
  run(0.2, 0.4, (x, y) => (noise(x / 5, y / 3) > 0.7 ? C.wood3 : warmth(GL, x, y) > 0.2 + bay(x, y) * 0.3 ? C.sea4 : C.sea3)); // what is left of her paint
  for (let k = 0; k < 3; k++) run(0.43 + k * 0.19, 0.58 + k * 0.19, lit(M.wood, (x, y) => 3.3 - k * 0.6 + (noise(x / 8, y / 2) - 0.5) * 1.2, GL));
  p.poly([[337, 114], [350, 111], [354, 121], [341, 126], [335, 120]], C.ink); if (tenant) p.px(342, 118, C.lamp3).px(347, 117, C.lamp3); // stove in, and something lives there
  p.line(337, 114, 334, 111, C.wood4).line(354, 121, 357, 123, C.wood4).line(350, 111, 353, 107, C.wood4);
  p.rect(366, 95, 9, 4, C.stone5).rect(367, 96, 2, 1, C.stone2).rect(371, 97, 2, 1, C.stone2); // a nameplate with no name
  for (let i = 0; i < 5; i++) p.rect(323 + i * 7, 121 + (i % 3) * 2, 2, 8, C.green1).px(323 + i * 7, 121 + (i % 3) * 2, C.green2);
}
function chairAfloat(p, x, y) { p.rect(x, y - 9, 2, 11, C.wood3).rect(x + 9, y - 9, 2, 11, C.wood3).rect(x, y - 9, 11, 2, C.wood4).rect(x, y - 5, 11, 1, C.wood3).rect(x + 1, y, 13, 2, C.wood5).rect(x, y + 2, 15, 1, C.ink); }

function back(look) {
  const p = new Pix(W, H), lamps = lampsFor(look), S = surface(look), fl = flooded(look);
  // sky, and then the sea, where a sea has no business being
  sky(p, 17, { moon: { x: 206, y: 5, r: 0, glow: 130 }, seed: 8, cover: 0.5, base: 0.5, stars: 40 });
  water(p, 0, 15, W, WALL - 13, { base: 2.1, shine: [{ x: 206, w: 46, s: 1, len: 60 }], horizon: 12, far: 1.2 }); p.rect(0, 15, W, 1, C.night3); for (let x = 150; x < 262; x++) if (hash(x >> 2, 3) > 0.4) p.px(x, 15, C.foam);
  const damp = (x) => noise(x / 13, 4);
  const wl = blocks(22, 10, 2.15, 1.1);
  fill(p, 0, WALL, W, BASE - WALL + 8, (x, y) => { const wet = noise(x / 4.5, 9) > 0.66 && y < WALL + 12 + damp(x) * 62; return tone(M.stone, wl(x, y) + (y < WALL + 6 ? 1.3 : 0) - (wet ? 0.9 : 0) - clamp((y - 70) / 40) * 0.6, warmth(lamps, x, y) * 0.75, x, y); });
  p.rect(0, WALL + 6, W, 1, C.ink).rect(0, WALL, W, 1, C.stone5); for (let x = 0; x < W; x++) if (hash(x >> 1, 6) > 0.5) p.px(x, WALL, C.stone4);
  for (let i = 0; i < 26; i++) { const x = hash(i, 31) * W, y = WALL + 5 + hash(i, 32) * 26, h = 4 + hash(i, 33) * 13; for (let k = 0; k < h; k++) p.rect(x + Math.sin(k) * 0.6, y + k, 3 - (k / h) * 2.4, 1, k < h * 0.4 ? C.green1 : C.green0); } // weed
  for (const x of [60, 184, 244, 398]) { const over = look.minute >= 180 && !fl; for (let y = WALL - 1; y < BASE; y++) if (over ? hash(x, y) > 0.12 : hash(x, y) > 0.62) p.px(x + ((y >> 3) & 1), y, y % 5 ? C.sea4 : C.foam).px(x + 1 + ((y >> 3) & 1), y, C.sea3); } // it leaks
  // the street
  const FL = lamps.map((l) => ({ ...l, y: 121, r: l.r * 1.05, s: l.s * 0.62, sq: 1.9 })), g = setts({ vx: 200, vy: 60, k: 8, rows: 1, base: 2.3 });
  fill(p, 0, BASE, W, H - BASE, (x, y) => { let t = g(x, y), w = warmth(FL, x, y); const wet = noise(x / 19 + 2, y / 5 + 6), row = noise(x / 8, y * 0.9); if (wet > 0.6) { t += 0.4 + row * 0.7; for (const l of FL) { const d = Math.abs(x - l.x + (row - 0.5) * 8) / 13; if (d < 1) w += (1 - d) * 0.5 * clamp((wet - 0.6) * 9); } } return tone(M.stone, t - (y < BASE + 4 ? 1 : 0), w, x, y); });
  HOUSES.forEach((h, i) => house(p, h, i, look, lamps));
  gate(p, look, lamps); if (fl && !look.f?.dug) wreck(p, lamps, !look.f?.eel);
  hut(p, look, lamps);
  washing(p, 57, 58, 124, 56, 21, lamps, look.f?.sockin); washing(p, 180, 57, 256, 50, 5, lamps); p.rect(56, 56, 3, 4, C.ink);
  lampPost(p, POST, 118, 52); halo(p, POST, 62, 18, 0.55);
  // small life of the street: a barrel under the leak, a creel, a chair
  p.rect(54, 98, 13, 20, C.ink).rect(55, 99, 11, 18, C.wood2).rect(56, 99, 3, 18, C.wood3).rect(55, 102, 11, 1, C.stone3).rect(55, 112, 11, 1, C.stone2).rect(55, 98, 11, 2, C.sea3).rect(57, 98, 4, 1, C.foam);
  coil(p, 186, 121, 7, 2);
  if (fl) {
    const glow = [{ x: POST, w: 12, s: 1, warm: true, len: 100 }, { x: 206, w: 40, s: 0.8, len: 120 }];
    water(p, 0, S, W, H - S, { base: 1.7, shine: glow, horizon: S - 12, far: 0.8 });
    for (let x = 0; x < W; x++) { const n = noise(x / 5, 3); p.px(x, S, n > 0.45 ? C.foam : C.sea4).px(x, S + 1, n > 0.6 ? C.sea4 : C.sea2); }
    chairAfloat(p, 92, 121); chairAfloat(p, 214, 146); p.rect(140, 107, 22, 3, C.wood3).rect(140, 107, 22, 1, C.wood5).rect(140, 110, 22, 1, C.ink).oval(300, 136, 6, 2, C.ink).rect(296, 131, 8, 4, C.plum1).rect(296, 133, 8, 1, C.red2); // a door, a hat
    for (let i = 0; i < 12; i++) { const x = 312 + hash(i, 5) * 66, y = S + hash(i, 6) * 18; p.rect(x, y, 4 + hash(i, 7) * 9, 1, C.foam); }
    return p;
  }
  // the pit under the gate, and the channel it feeds, along the front of the street
  const cut = (x) => x > 312 && x < 382, wallTone = blocks(16, 7, 1.7, 1);
  fill(p, 0, KERB, W, H - KERB, (x, y) => (cut(x) ? C.ink : y < KERB + 3 ? tone(M.stone, y === KERB ? 4.6 : 3.4 - (x % 24 === 0 ? 2 : 0) + (hash((x / 24) | 0, 3) - 0.5), warmth(FL, x, y - 12), x, y) : y === KERB + 3 ? C.ink : tone(M.stone, wallTone(x, y) - (y - KERB) / 14, warmth(FL, x, y - 14) * 0.5, x, y)));
  fill(p, 0, KERB + 9, 312, 3, (x, y) => (hash(x >> 1, y) > 0.45 ? C.green1 : C.green0)); // the tide line from other nights
  fill(p, 312, 130, 70, H - 130, (x, y) => { const e = Math.min(x - 312, 381 - x); return e < 6 ? tone(M.stone, wallTone(y, x) + 0.4 - e * 0.2, warmth(lamps, x, y - 26) * 0.6, x, y) : C.ink; });
  p.rect(307, 131, 5, KERB - 131, C.ink); fill(p, 308, 130, 4, KERB - 129, (x, y) => tone(M.stone, 4 - (y % 9 === 0 ? 2 : 0), warmth(FL, x, y), x, y)); fill(p, 382, 130, 4, KERB - 129, (x, y) => tone(M.stone, 3.4 - (y % 9 === 0 ? 2 : 0), 0, x, y));
  const R = [{ x: POST, w: 9, s: 1, warm: true }, { x: 281, w: 8, s: 0.8, warm: true }, { x: 150, w: 28, s: 0.5 }]; HOUSES.forEach((h) => { if (h.on || woken(look) || (h === HOUSES[0] && up(look, 0))) R.push({ x: h.x + h.n + 6, w: 6, s: 0.8, warm: true }); });
  if (dry(look)) { // the pit, emptying: green stone, mud, one bright thread of water going out
    fill(p, 318, 132, 58, S - 132, (x, y) => { const t = (y - 132) / (S - 132); return t < 0.45 ? tone(M.stone, wallTone(x + 5, y) + 0.7 - t, 0, x, y) : noise(x / 6, y / 2) > 0.62 ? C.stone2 : noise(x / 9, y / 3) > 0.45 ? C.wood1 : C.stone1; });
    for (let y = 131; y < S; y++) p.rect(344 + Math.sin(y / 4) * 2, y, 3 + (y - 131) / 7, 1, C.sea3).px(345 + Math.sin(y / 4) * 2, y, C.sea4);
    for (let i = 0; i < 12; i++) p.rect(320 + i * 4.7, 140 + hash(i, 3) * 6, 2, 5, i % 3 ? C.green1 : C.green0);
  } else { // white water through the gate, down into the pit
    fill(p, 318, 112, 58, S - 108, (x, y) => { const n = noise(x / 2.2, y / 13 - 4) + (hash(x, y >> 2) - 0.5) * 0.3; return n > 0.68 ? C.foam : n > 0.52 ? C.sea4 : n > 0.36 ? C.sea3 : C.sea2; });
    if (!look.f?.dug) { wreck(p, lamps, !look.f?.eel); for (let i = 0; i < 20; i++) p.rect(319 + hash(i, 71) * 40, 131 + hash(i, 72) * 5, 2 + hash(i, 73) * 5, 1, i & 1 ? C.foam : C.sea4); }
  }
  const over = S < KERB, t = new Pix(W, H); water(t, 0, S, W, H - S, { base: dry(look) ? 1.1 : 1.7, shine: R, horizon: S - 9, far: 0.8 });
  for (let x = 0; x < W; x++) { const lip = over && !cut(x) ? Math.round((noise(x / 17, 5) - 0.5) * 6) : 0, top = S + lip; for (let y = Math.max(S, top); y < H; y++) p.px(x, y, t.get(x, y)); if (lip < 0) for (let y = top; y < S; y++) p.px(x, y, t.get(x, S + 3 + (S - y))); p.px(x, top, dry(look) ? C.sea3 : hash(x >> 2, 8) > 0.35 ? C.sea4 : C.foam); if (hash(x >> 2, 12) > 0.6) p.px(x, top + 1, C.sea3); }
  if (over) fill(p, 0, KERB + 1, W, 2, (x, y) => (!cut(x) && hash(x >> 3, y) > 0.66 ? C.sea4 : p.get(x, y))); // the kerb, just under
  if (!dry(look)) for (let i = 0; i < 46; i++) { const a = hash(i, 51), x = 345 + (a - 0.5) * 78, y = S + 1 + hash(i, 52) * 11; p.rect(x, y, 2 + hash(i, 53) * 5, 1, i % 3 ? C.sea4 : C.foam); } // where it lands
  return p;
}
function front(look) {
  if (flooded(look)) return null;
  const p = new Pix(W, H);
  // two mooring posts with a sagging chain, close to us
  const post = (x) => { p.rect(x - 1, 160, 9, 20, C.ink).rect(x, 159, 7, 21, C.wood0).rect(x, 159, 7, 2, C.stone2).rect(x + 1, 162, 1, 18, C.stone1); };
  rope(p, 30, 165, 118, 165, 5, C.stone2, C.ink); post(25); post(116);
  return p;
}
export default {
  id: "lane", w: W, h: H, back, front, surface,
  lights: (look) => [{ x: POST, y: 61, r: 42, c: "#ffcb62", a: 0.5, flicker: true }, { x: 281, y: 83, r: 28, c: "#ffcb62", a: 0.45, flicker: true },
    ...(flooded(look) ? [] : woken(look) ? HOUSES.map((h) => ({ x: h.x + h.w / 2, y: 90, r: 34, c: "#ffcb62", a: 0.45 })) : HOUSES.filter((h, i) => h.on || up(look, i)).map((h) => ({ x: h.x + h.n + 6, y: 87, r: 24, c: "#f09a33", a: 0.4 })))],
  water: { x0: 0, x1: W, y0: (l) => surface(l) + (l.minute >= 240 && !flooded(l) && !dry(l) ? 5 : 2), y1: H },
  walk: { x0: 14, x1: 304, y0: 122, y1: 148 }, scale: [0.88, 1], start: { x: 28, y: 136 },
  spots: {
    odd: { x: 276, y: 132, box: [286, 84, 27, 48] }, gate: { x: 303, y: 132, box: [314, 36, 72, 46] }, wreck: { x: 303, y: 140, box: [314, 83, 48, 50] },
    handle: { x: 270, y: 124, box: [260, 72, 16, 36] }, doors: { x: 104, y: 124, box: [90, 68, 26, 50] }, girl: { x: 160, y: 126, box: [132, 84, 28, 38] }, exit: { x: 16, y: 136, box: [0, 100, 26, 62] },
  },
  things: {
    washing: { x: 92, y: 124, box: [58, 57, 58, 18], also: [[182, 54, 58, 20]] }, doors: { x: 32, y: 124, box: [12, 68, 20, 46], also: [[92, 68, 20, 46], [135, 68, 20, 46], [211, 68, 20, 46]] }, windows: { x: 80, y: 126, box: [35, 77, 18, 16], also: [[68, 77, 18, 16], [161, 77, 18, 16], [191, 77, 18, 16]] }, flowers: { x: 80, y: 126, box: [35, 93, 18, 12], also: [[67, 93, 18, 12], [161, 93, 18, 12], [191, 93, 18, 12]] },
    barrel: { x: 78, y: 124, box: [54, 97, 14, 21] }, basket: { x: 200, y: 126, box: [178, 109, 17, 14] }, lamp: { x: 232, y: 124, box: [239, 54, 14, 18], also: [[241, 72, 12, 46]] }, hutlamp: { x: 262, y: 124, box: [277, 74, 13, 16] }, chimneys: { x: 74, y: 126, box: [66, 23, 13, 21], also: [[45, 27, 13, 20], [168, 28, 13, 21], [190, 22, 13, 21]] },
    seawall: { x: 140, y: 126, box: [0, 32, 306, 12] }, sea: { x: 206, y: 126, box: [0, 14, 400, 18] }, chain: { x: 74, y: 148, box: [33, 160, 82, 14] }, water: { x: 180, y: 148, box: [0, 166, 308, 14] }, nameplate: { x: 303, y: 134, box: [362, 91, 16, 12] },
  },
  people: { odd: { x: 298, y: 128, flip: true }, girl: { x: 144, y: 117, sit: true }, cat: { x: 163, y: 120 }, eel: { x: 347, y: 120 } },
  smoke: [{ x: 76, y: 24 }, { x: 170, y: 29 }],
};

// The twelve endings, one picture each, 320x180. You are always seen from behind: it could be anybody's coat.
import { youOf, COAT } from "./you.js";
import { Pix, C } from "./pix.js";
import { sky, water, farBank, halo, lantern, fill, lit, tone, slates, blocks, planksV, planksH, ground, noise, hash, clamp, bay, M, warmth, win, rope } from "./harbour.js";
import { form, curve, strands, cutout, HAIR, CLOTH, SKIN } from "./faces.js";
import { ferrySide } from "./title.js";
import { person, anybody, chair, CLOTHES } from "./scenes/arrive.js";

const W = 320, H = 180, mix = (s) => s.map((n) => C[n]);
const step = (v, x, y, n) => { const k = Math.floor(v), f = clamp((v - k - 0.5) * 1.5 + 0.5); return clamp(k + (bay(x, y) < f ? 1 : 0), 0, n - 1); };
const DARK = { // cloth and hair with the light behind them
  wren: mix(["ink", "ink", "sea0", "sea1", "sea2", "sea3"]), nell: mix(["ink", "plum0", "red0", "red1", "red2"]),
  black: mix(["ink", "ink", "night0", "night1", "night2"]), hair: mix(["ink", "ink", "wood0", "wood0", "wood1"]), grey: mix(["stone0", "stone1", "stone2", "stone3", "stone4", "stone5"]), skin: mix(["plum0", "skin0", "skin1", "skin2", "skin3", "skin4"]), rag: mix(["ink", "stone0", "stone1", "stone2", "stone3"]),
};
// a sky before sunrise. R runs from the top of the sky to the sun
const DAWN = mix(["night1", "night2", "plum1", "plum2", "plum3", "red3", "lamp2", "lamp3", "lamp4"]);
function dawn(p, h, sun, R = DAWN, seed = 2) {
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const q = 1 - Math.hypot((x - sun.x) / 260, (y - sun.y) / 105), n = noise(x / 52 + seed, y / 8 + seed) * 0.6 + noise(x / 17, y / 3.6 + seed) * 0.4, c = clamp((n - 0.54) * 9) * clamp(y / 20), up = noise(x / 52 + seed, (y - 2.5) / 8 + seed) * 0.6 + noise(x / 17, (y - 2.5) / 3.6 + seed) * 0.4, e = clamp((up - n) * 7, -1, 1);
    p.px(x, y, R[step(q * (R.length - 0.6) + c * (e * 1.2 - 0.1), x, y, R.length)]);
  }
  p.oval(sun.x, sun.y, 9, 9, C.lamp4).oval(sun.x, sun.y, 8, 8, C.white);
}
function dawnSea(p, y0, y1, sun) {
  const R = mix(["night1", "night2", "plum1", "plum2", "plum3", "red3", "lamp3", "lamp4"]);
  for (let y = y0; y < y1; y++) { const d = (y - y0) / 10 + 1; for (let x = 0; x < W; x++) { const n = noise(x / (7 * d + 3), (26 / d) * 3) * 0.6 + noise(x / (17 * d + 5), (26 / d) * 1.7) * 0.4, s = clamp(1 - Math.abs(x - sun.x + (noise(y * 0.8, 3) - 0.5) * 12 * d) / (13 + (y - y0) * 0.55)); p.px(x, y, R[step(3.4 - (y - y0) / 26 + (n - 0.5) * 3 + (n > 0.42 ? s * 4.5 : s), x, y, 8)]); } }
}
let ME = youOf(); // you, on the night the picture is of
// Somebody from behind; you, unless it says otherwise. x = middle, y = top of the head, s = size (1: a head of 24). look: 0 away, -1 left, 1 right
function figure(to, x, y, s, o = {}) {
  const p = new Pix(W, H);
  const { coat = ME.coat, hair = o.coat ? DARK.hair : ME.hair, skin = o.coat ? DARK.skin : ME.skin, look = 0, light = [0, -0.6, 0.5], rim, rimAt = [0, -1], arms = "down", collar = true, bun, hat, long = 112, amb = 0.1, gain = 0.7, wide = o.coat ? 1 : 1 + (ME.wide - 1) * 0.6, smile, clip = H } = o;
  // how tall you are is all between the head and the elbows, so your hands still reach the rail
  const D = o.coat ? 0 : (1 - ME.tall) * 60, up = (b) => (b <= 24 ? b + D : b < 62 ? 24 + D + (b - 24) * (38 - D) / 38 : b), ears = o.coat ? null : ME.ears;
  const P = (pts) => pts.map(([a, b, c]) => [x + a * s, y + up(b) * s, c]), L = { light, amb, gain }, w = wide;
  const arm = (d) => {
    const q = (pts) => P(pts.map(([a, b]) => [a * d * w, b]));
    if (arms === "rail") { form(p, q([[13, 33], [21, 33], [29, 47], [30, 60], [22, 60], [15, 48]]), coat, { ...L, r: 5 * s }); form(p, q([[24, 52], [31, 55], [30, 63], [14, 65], [13, 60]]), coat, { ...L, r: 4 * s }); }
    else if (arms === "up" && d > 0) { form(p, q([[14, 32], [21, 30], [27, 14], [28, 2], [22, 1], [19, 14], [12, 26]]), coat, { ...L, r: 4 * s }); form(p, q([[22, 2], [21, -6], [24, -11], [28, -8], [28, 2]]), skin, { ...L, r: 3 * s, gain: 1 }); }
    else form(p, q([[13, 32], [21, 34], [25, 52], [25, 74], [18, 76], [16, 54]]), coat, { ...L, r: 5 * s });
  };
  if (arms !== "down") { arm(-1); arm(1); }
  form(p, P([[0, 23], [8, 26], [19 * w, 31], [21 * w, 42], [17 * w, 66], [22 * w, long], [0, long + 3], [-22 * w, long], [-17 * w, 66], [-21 * w, 42], [-19 * w, 31], [-8, 26]]), coat, { ...L, r: 11 * s, tex: (X, Y) => (Math.abs(X - x) < 1 && Y > y + 40 * s ? -0.16 : Y > y + 66 * s ? Math.sin((X - x) / s / 3.4) * 0.09 : 0) });
  if (arms === "down") { arm(-1); arm(1); }
  if (look) { const f = look, q = (pts) => P(pts.map(([a, b, c]) => [a * f, b, c]));
    form(p, q([[-6, 18], [6, 18], [7, 30], [-8, 30]]), skin, { ...L, r: 5 * s });
    form(p, q([[-7, 3], [2, -1], [8, 3], [9.6, 8], [9, 10.5], [13, 15.2, 1], [10.2, 17], [11.3, 18.6], [10, 20], [11, 21.6], [9.6, 25], [4, 25], [-2, 21], [-6, 14]]), skin, { ...L, r: 6 * s, gain: 0.95, amb: 0.16 });
    form(p, q([[7.5, 1], [2, -3.5], [-7, -2], [-11, 6], [-10, 17], [-5, 21], [-2, 17], [-1, 10], [3, 7, 1], [5, 4], [9.5, 5.5, 1]]), hair, { ...L, r: 6 * s, tex: strands(0.4, 1.5 / s, 0.08) });
    const e = (a, b, w2, c) => p.rect(f > 0 ? x + a * s : x - (a + w2) * s + 1, y + b * s, Math.max(1, Math.round(w2 * s)), 1, c); e(6.4, 11, 3, C.ink); e(7.5, 12, 1, C.ink); e(6, 8.4, 3.4, hair[1]); e(smile ? 6.6 : 8, 20, smile ? 4 : 3, C.red0); if (smile) p.px(x + 6 * s * f, y + 19 * s, C.red0);
  } else {
    for (const d of [-1, 1]) form(p, P((ears === "elf" ? [[9, 9], [18, 2, 1], [13, 13], [9, 16]] : ears === "big" ? [[9, 7], [15, 6.5], [15.4, 12], [12, 17], [9, 17]] : [[9.5, 9], [11.6, 10], [11, 15], [9, 16]]).map(([u, v, k]) => [u * d, v, k])), skin, { ...L, r: 2, amb: amb + (ears ? 0.12 : 0) });
    form(p, P([[-6, 17], [6, 17], [7, 29], [-7, 29]]), skin, { ...L, r: 4 * s });
    form(p, P([[0, -2.5], [7, 0], [10.5, 7], [10, 15], [6, 21.5], [0, 23], [-6, 21.5], [-10, 15], [-10.5, 7], [-7, 0]]), hair, { ...L, r: 8 * s, tex: strands(0.12, 1.4 / s, 0.09) });
  }
  if (bun) form(p, P([[-5, 0], [0, -7], [5, 0], [0, 5]]), hair, { ...L, r: 4 * s });
  if (hat) hat(p, P, L);
  if (collar) form(p, P(look ? [[-10, 31], [-10, 23], [-4, 22.5], [6 * look, 26], [10, 26], [10, 31], [0, 33]] : [[-10, 30], [-10.5, 20], [-4, 18.5], [4, 18.5], [10.5, 20], [10, 30], [0, 32]]), coat, { ...L, r: 4 * s, amb: amb + 0.08 });
  const sx = Math.abs(rimAt[0]) > 0.3 ? Math.sign(rimAt[0]) : 0, sy = Math.abs(rimAt[1]) > 0.3 ? Math.sign(rimAt[1]) : 0, e = [], X0 = Math.max(0, (x - 34 * s) | 0), X1 = Math.min(W, x + 34 * s + 1);
  if (rim) for (let j = 1; j < H - 1; j++) for (let i = X0; i < X1; i++) if (p.get(i, j) && ((sx && !p.get(i + sx, j)) || (sy && !p.get(i, j + sy) && ((p.get(i + 1, j) && !p.get(i + 1, j + sy)) || (p.get(i - 1, j) && !p.get(i - 1, j + sy)))))) e.push(i, j);
  for (let i = 0; i < e.length; i += 2) p.px(e[i], e[i + 1], rim);
  for (let j = 0; j < clip; j++) for (let i = X0; i < X1; i++) { const c = p.get(i, j); if (c) to.px(i, j, c); }
}
const steam = (p, x, y, n = 20, c = C.stone5) => { for (let i = 0; i < n; i++) p.dither(x + Math.sin(i / 3) * 2.2 + i * 0.15, y - i, 2 + i / 7, 1, c, 0.75 - i / n * 0.7); };
const cup = (p, x, y, c = CLOTH.linen) => { p.rect(x - 1, y - 1, 9, 9, C.ink).rect(x + 8, y + 1, 3, 5, C.ink).rect(x + 8, y + 2, 1, 3, 0); form(p, (m) => m.rect(x, y, 7, 7, 1), c, { r: 3 }); p.rect(x, y, 7, 1, C.wood1).px(x, y, C.lamp4); };
// a rail across the picture: y = top bar
const rail = (p, y, h, gap, cols, off = 0) => { const [hi, mid, lo] = cols; for (let x = off; x < W; x += gap) p.rect(x - 1, y + 4, 5, h, C.ink).rect(x, y + 4, 3, h, lo).rect(x, y + 4, 1, h, mid); for (const k of [h * 0.42, h * 0.8]) p.rect(0, y + k, W, 3, C.ink).rect(0, y + k, W, 1, mid); p.rect(0, y - 1, W, 7, C.ink).rect(0, y, W, 1, hi).rect(0, y + 1, W, 2, mid).rect(0, y + 3, W, 1, lo); };
const deck = (p, y, vx, lamps, base = 1.6, m = M.wood) => fill(p, 0, y, W, H - y, lit(m, ground({ vx, vy: y - 50, k: 9, base }), lamps));

// Underlow from the water: the wall, roofs below it, the clock. x = left, y = waterline, k = size
function townFar(p, x, y, k) {
  const w = 150 * k, wall = 9 * k; for (let i = -90 * k; i < w + 110 * k; i++) { const e = clamp(Math.min(i + 90 * k, w + 110 * k - i) / (60 * k)), h = (3 + noise(i / (26 * k) + 4, 2) * 15 + noise(i / 6, 5) * 2) * k * e; p.rect(x + i, y - h, 1, h + 1, C.night0).px(x + i, y - h, C.night2); if (hash(i | 0, 71) > 0.93 && h > 5) p.px(x + i, y - h * 0.5, C.lamp1); }
  p.rect(x, y - wall, w, wall + 1, C.stone1).rect(x, y - wall, w, 1, C.stone3); for (let i = 0; i < w; i += 7) p.px(x + i, y - wall + 2 + (i % 3), C.stone0);
  for (let i = 0; i < 26; i++) { const a = x + 4 * k + hash(i, 3) * (w - 14 * k), h = (2 + hash(i, 4) * 5) * k; p.poly([[a - 1, y - wall], [a + 4 * k, y - wall - h], [a + 9 * k, y - wall]], C.night0).line(a + 4 * k, y - wall - h, a + 9 * k, y - wall, C.night2); if (hash(i, 7) > 0.4) p.px(a + 4 * k, y - wall - 1, C.lamp3); }
  const c = x + w * 0.38; p.rect(c - 3 * k, y - 34 * k, 6 * k, 26 * k, C.night0).rect(c + 2 * k, y - 34 * k, 1, 25 * k, C.night3).poly([[c - 4 * k, y - 34 * k], [c, y - 45 * k], [c + 4 * k + 1, y - 34 * k]], C.night0); p.oval(c, y - 28 * k, 2 * k, 2 * k, C.lamp3).px(c, y - 28 * k, C.lamp4);
  const L = []; for (let i = 0; i < 6; i++) { const a = Math.round(x + (i + 0.5) * w / 6); p.rect(a, y - wall - 4 * k, 1, 4 * k, C.ink).px(a, y - wall - 4 * k, C.lamp4).px(a + 1, y - wall - 4 * k, C.lamp2); L.push(a); } return L;
}
// the back of the ferry, going away. x = middle, y = waterline, s = size
function stern(p, x, y, s, o = {}) {
  const { lamps = [], lights = true, base = 1.5 } = o, P = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]), wallM = [mix(["ink", "night0", "stone1", "stone2", "stone3", "stone4"]), mix(["wood0", "wood1", "wood2", "wood3", "wood4", "wood5", "lamp4"])];
  const R = (a, b, c, d, f) => typeof f === "function" ? fill(p, Math.round(x + a * s), Math.round(y + b * s), Math.round(c * s), Math.round(d * s), f) : p.rect(Math.round(x + a * s), Math.round(y + b * s), Math.max(1, Math.round(c * s)), Math.max(1, Math.round(d * s)), f);
  for (let i = 0; i < 60; i++) { const t = i / 60; p.dither(x + 4 * s + t * 70 * s - 4, y - (90 + t * 22) * s - Math.sin(t * 6) * 3, 7 + t * 22, 5 + t * 8, i % 2 ? C.stone1 : C.night2, 0.6 - t * 0.5); }
  R(-7, -92, 14, 26, C.ink); R(-6, -91, 12, 25, C.red0); R(-6, -91, 4, 25, C.red1); R(-6, -84, 12, 5, C.stone3); R(-8, -93, 16, 2, C.ink);
  R(-40, -68, 80, 20, C.ink); R(-38, -65, 76, 17, lit(wallM, (X, Y) => base + ((X - x) % 9 === 0 ? -0.7 : 0), lamps)); R(-43, -69, 86, 3, C.stone2); R(-43, -69, 86, 1, C.stone3);
  R(-52, -48, 104, 26, C.ink); R(-50, -44, 100, 22, lit(wallM, (X, Y) => base + ((X - x) % 11 === 0 ? -0.7 : 0), lamps)); R(-55, -49, 110, 3, C.stone2); R(-55, -49, 110, 1, C.stone4);
  for (const [a, b, c, d] of [[-30, -62, 8, 9], [-14, -62, 8, 9], [6, -62, 8, 9], [22, -62, 8, 9], [-42, -41, 9, 11], [33, -41, 9, 11]]) { R(a - 1, b - 1, c + 2, d + 2, C.ink); R(a, b, c, d, lights ? C.lamp2 : C.night0); if (lights) R(a + 1, b, c - 2, d - 3, C.lamp3); else R(a, b, 2, 2, C.night2); }
  R(-9, -44, 18, 22, C.ink); R(-7, -42, 14, 20, lights ? C.lamp1 : C.wood0); if (lights) { R(-5, -41, 10, 19, C.lamp2); R(-3, -40, 6, 12, C.lamp3); }
  p.poly(P([[-60, -24], [60, -24], [54, -6], [40, 2], [-40, 2], [-54, -6]]), C.ink).poly(P([[-58, -22], [58, -22], [52, -7], [39, 1], [-39, 1], [-52, -7]]), (X, Y) => tone(M.slate, 1.1 + (X - x) / (60 * s) * 0.6 - (Y - y) / (24 * s) * 0.3 + (Math.floor((Y - y) / (5 * s)) !== Math.floor((Y - y - 1) / (5 * s)) ? 0.7 : 0), warmth(lamps, X, Y) * 0.5, X, Y)); R(-58, -24, 116, 2, C.stone4); R(-41, -2, 82, 3, C.red0);
  R(-1, -22, 3, 24, C.ink); // rudder post
  for (let i = -56; i <= 56; i += 8) { R(i, -37, 1, 14, C.stone3); } R(-58, -38, 116, 2, C.stone5); R(-58, -31, 116, 1, C.stone3);
}
const wake = (p, x, y0, y1, w0, w1) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * t; for (let i = -w; i <= w; i++) { const X = x + i, e = Math.abs(i) / w, n = noise(X / (4 + t * 9), y / (1 + t * 2)); if (e > 0.75 ? n > 0.42 : n > 0.62 + t * 0.12) p.px(X, y, e > 0.8 && n > 0.6 ? C.foam : n > 0.75 ? C.sea4 : C.sea3); } } };
// bottles on a shelf
const bottles = (p, x0, x1, y, dark) => { const K = dark ? [["night0", "night1", "night3"], ["sea0", "sea1", "night3"], ["stone0", "night1", "night2"]] : [["green0", "green1", "green3"], ["red0", "red1", "red3"], ["sea1", "sea2", "sea4"], ["lamp0", "lamp1", "lamp3"], ["wood1", "wood2", "wood5"]]; for (let x = x0, i = 0; x < x1 - 6; i++) { const w = 5 + ((hash(i, y) * 3) | 0), h = 13 + ((hash(i, y + 1) * 9) | 0), [a, b, c] = K[(hash(i, y + 2) * K.length) | 0]; p.rect(x - 1, y - h, w + 2, h, C.ink).rect(x, y - h + 1, w, h - 1, C[a]).rect(x + 1, y - h + 1, w - 2, h - 2, C[b]).rect(x + 1, y - h + 2, 1, h - 4, C[c]).rect(x + (w >> 1) - 2, y - h - 6, 4, 7, C.ink).rect(x + (w >> 1) - 1, y - h - 5, 2, 6, C[b]).px(x + (w >> 1) - 1, y - h - 4, C[c]); if (hash(i, y + 3) > 0.5) p.rect(x, y - h + 6, w, 5, dark ? C.night2 : C.lamp4).rect(x + 1, y - h + 8, w - 2, 1, dark ? C.night1 : C.wood3); x += w + 2 + (hash(i, y + 4) > 0.8 ? 6 : 0); } };
function dial(p, x, y, r, hh, mm, dark) {
  p.oval(x + 2, y + 3, r + 4, r + 4, C.ink).oval(x, y, r + 4, r + 4, C.ink).oval(x, y, r + 3, r + 3, dark ? C.night1 : C.wood2).oval(x - 1, y - 1, r + 2, r + 2, dark ? C.night2 : C.wood4).oval(x, y, r + 1, r + 1, C.ink).oval(x, y, r, r, dark ? C.night4 : C.lamp4); if (!dark) p.dither(x - r, y - r, r * 2, r * 2, C.wood5, (X, Y) => (Math.hypot(X - x, Y - y) < r ? (X - x + Y - y) / r / 1.6 - 0.1 : 0));
  else p.dither(x - r, y - r, r * 2 + 1, r * 2 + 1, C.night2, (X, Y) => (Math.hypot(X - x, Y - y) < r ? (X - x + Y - y) / r + 0.4 : 0));
  for (let i = 0; i < 12; i++) for (let k = i % 3 ? r - 3 : r - 5; k < r - 1; k++) p.px(Math.round(x + Math.sin(i * 0.5236) * k), Math.round(y - Math.cos(i * 0.5236) * k), C.wood0);
  const hand = (a, l, t) => { for (let k = -2; k < l; k++) p.rect(Math.round(x + Math.sin(a) * k), Math.round(y - Math.cos(a) * k), t, t, C.ink); }; hand(((hh % 12) + mm / 60) * 0.5236, r * 0.55, 2); hand(mm * 0.10472, r * 0.82, 1); p.oval(x, y, 1, 1, dark ? C.ink : C.red1);
}
const barStool = (p, x, y, h, lamps, m = M.wood) => { // y = foot, seat at y - h
  for (const d of [-1, 1]) { p.poly([[x + d * 8, y - h], [x + d * 12, y - h], [x + d * 18, y], [x + d * 13, y]], C.ink).poly([[x + d * 9, y - h], [x + d * 11, y - h], [x + d * 17, y - 1], [x + d * 14, y - 1]], lit(m, d < 0 ? 2.4 : 1.6, lamps)); }
  p.rect(x - 14, y - h * 0.42, 29, 5, C.ink); fill(p, x - 13, y - h * 0.42 + 1, 27, 3, lit(m, 2, lamps)); p.oval(x, y - h, 18, 6, C.ink); for (let j = 0; j < 4; j++) { const m2 = new Pix(W, H).oval(x, y - h - j, 17, 5, 1); p.poly([[x - 19, y - h - 9], [x + 19, y - h - 9], [x + 19, y - h + 7], [x - 19, y - h + 7]], (X, Y) => (m2.get(X, Y) ? tone(m, j === 3 ? 3.2 + (noise(X / 6, Y) - 0.5) - (X - x) / 26 : 1.4, warmth(lamps, X, Y), X, Y) : p.get(X, Y))); }
};

const PAINT = {
  // two friends at a ferry rail, hot cups, dawn
  far(p) {
    const sun = { x: 158, y: 84 }; dawn(p, 90, sun); const L = farBank(p, 0, W, 90, 5, 1.7); p.oval(sun.x, sun.y - 1, 7, 7, C.white); for (let x = 0; x < W; x++) for (let y = 62; y < 90; y++) if (p.get(x, y) === C.night0) p.px(x, y, Math.abs(x - sun.x) < 50 ? C.plum1 : C.night1);
    dawnSea(p, 90, 134, sun); for (const [x, y] of [[208, 38], [222, 32], [238, 42], [96, 28]]) p.line(x - 5, y - 2, x, y, C.night1).line(x, y, x + 5, y - 3, C.night1).px(x, y + 1, C.night1);
    deck(p, 134, 158, [{ x: 158, y: 150, r: 120, s: 0.5 }], 1.2); rail(p, 122, 40, 46, [C.lamp4, C.red3, C.plum1], 20);
    const l = { light: [0.6, -0.5, 0.35], rim: C.lamp3, rimAt: [0.75, -0.6], gain: 0.85 };
    figure(p, 104, 58, 1.18, { ...l, coat: ME.shirt ? COAT : DARK.wren, hair: DARK.black, look: 1, arms: "rail", smile: true });
    figure(p, 214, 54, 1.24, { ...l, light: [-0.6, -0.5, 0.35], rimAt: [-0.75, -0.6], arms: "rail" });
    cup(p, 138, 113); cup(p, 172, 113); steam(p, 140, 111, 26, C.lamp4); steam(p, 174, 111, 26, C.lamp4);
  },
  // Nell and you, crossing. She is trying it out again
  company(p) {
    sky(p, 96, { moon: { x: 40, y: 28, r: 9, glow: 110 }, seed: 14, stars: 60 }); const L = farBank(p, 0, W, 96, 8, 2);
    water(p, 0, 96, W, 44, { base: 1.4, shine: [{ x: 40, w: 20, s: 1, len: 60 }, ...L.map((x) => ({ x, w: 3, s: 1, warm: true, len: 34 }))], horizon: 90 });
    const lamps = [{ x: 176, y: 40, r: 130, s: 0.95 }]; deck(p, 140, 170, lamps, 1.4); rail(p, 122, 44, 40, [C.wood5, C.wood3, C.wood1], 14);
    fill(p, 262, 0, 58, 180, lit([mix(["ink", "night0", "stone1", "stone2", "stone3"]), M.plaster[1]], (x, y) => 1.4 + ((x - 262) % 12 === 0 ? -0.9 : 0), lamps)); p.rect(260, 0, 2, 180, C.ink); win(p, 278, 46, 26, 34, true, { rows: 1 }); p.rect(0, 0, W, 7, C.ink); fill(p, 0, 0, W, 5, lit(M.wood, planksH(3, 1.5), lamps));
    halo(p, 176, 30, 34, 0.6); p.rect(176, 5, 1, 12, C.ink); lantern(p, 176, 24);
    // Nell, lit; the coat goes down past the rail
    form(p, [[187, 101], [198, 94], [225, 94], [238, 101], [242, 128], [247, 184], [176, 184], [182, 128]], DARK.nell, { r: 14, light: [-0.6, -0.5, 0.6], gain: 0.85, tex: (x, y) => (Math.abs(x - 210) < 1 && y > 112 ? -0.2 : 0), rim: C.lamp1, rimAt: [-1, -0.2] });
    p.put(cutout("nell", true), 184, 47); for (const y of [122, 136, 150]) p.rect(213, y, 2, 2, C.lamp2);
    form(p, [[187, 103], [181, 120], [184, 138], [196, 149], [209, 149], [208, 141], [196, 134], [193, 116]], DARK.nell, { r: 6, light: [-0.6, -0.5, 0.6], gain: 1 }); form(p, [[237, 103], [244, 120], [241, 138], [229, 149], [215, 149], [216, 141], [228, 134], [231, 116]], DARK.nell, { r: 6, light: [-0.6, -0.5, 0.6] });
    form(p, [[200, 141], [210, 136], [222, 140], [224, 152], [212, 157], [200, 152]], CLOTH.linen, { r: 5 }); p.rect(206, 138, 12, 2, C.lamp2).art(209, 144, ["b...b", "bb..b", "b.b.b", "b..bb", "b...b"], { b: C.night3 }); form(p, [[200, 146], [208, 143], [210, 150], [202, 152]], SKIN.fair, { r: 3 }); form(p, [[216, 144], [224, 146], [222, 153], [215, 151]], SKIN.fair, { r: 3 });
    figure(p, 96, 44, 1.75, { light: [0.7, -0.5, 0.3], rim: C.lamp2, rimAt: [0.9, -0.5], gain: 0.75, amb: 0.02 });
  },
  // alone at the stern, the town getting small
  away(p) {
    sky(p, 88, { moon: { x: 262, y: 30, r: 11, glow: 130 }, seed: 22, stars: 80 }); p.rect(0, 85, W, 4, C.night0);
    water(p, 0, 88, W, 62, { base: 1.4, shine: [{ x: 262, w: 24, s: 1, len: 80 }], horizon: 83 }); const L = townFar(p, 26, 88, 0.95);
    for (const x of L) for (let k = 0; k < 9; k++) if (hash(x, k) > 0.35) p.rect(x - (hash(k, x) * 2 | 0), 90 + k, 2, 1, k < 4 ? C.lamp2 : C.lamp0);
    wake(p, 118, 91, 150, 3, 74);
    const lamps = [{ x: 300, y: 150, r: 70, s: 0.5 }]; deck(p, 148, 150, lamps, 1.7, M.wood); rail(p, 128, 44, 38, [C.night4, C.stone2, C.stone0], 12);
    p.rect(279, 62, 3, 90, C.ink).rect(280, 62, 1, 90, C.stone3); for (let x = 0; x < 34; x++) { const w = Math.sin(x / 5) * 2 + x * 0.12, t = Math.cos(x / 5) > 0.2 ? 1 : 0; for (let y = 0; y < 19; y++) p.px(282 + x, 66 + y + w, y > 6 && y < 12 ? (t ? C.stone5 : C.stone3) : t ? C.red1 : C.red0); p.px(282 + x, 66 + w, t ? C.red2 : C.red1); }
    figure(p, 176, 76, 0.98, { arms: "rail", light: [0.6, -0.6, 0.35], rim: C.night4, rimAt: [0.8, -0.6], gain: 0.75 });
  },
  // the ferry from behind, one lamp
  oneway(p) {
    sky(p, 92, { moon: { x: 60, y: -30, r: 0, glow: 150 }, seed: 31, stars: 110, cover: 0.55, base: -0.2 }); const lamps = [{ x: 160, y: 62, r: 46, s: 0.75 }];
    water(p, 0, 92, W, 88, { base: 0.95, shine: [{ x: 160, w: 11, s: 1, warm: true, y0: 112, len: 90 }], horizon: 86 }); wake(p, 160, 113, 180, 30, 110);
    for (let y = 113; y < 180; y++) for (let i = -9; i <= 9; i++) if (hash(y, i >> 1) * 0.7 + noise((160 + i) / 6, y / 1.6) * 0.7 > 0.62 + Math.abs(i) / 24 + (y - 113) / 260) p.px(160 + i + (noise(y / 3, 1) - 0.5) * 9, y, y < 128 ? C.lamp3 : y < 150 ? C.lamp2 : C.lamp1);
    stern(p, 160, 113, 0.8, { lights: false, lamps, base: 0.7 }); halo(p, 160, 72, 26, 0.7); lantern(p, 160, 72); 
    figure(p, 178, 72, 0.4, { light: [-0.8, -0.4, 0.3], rim: C.lamp2, rimAt: [-1, -0.2], collar: false, long: 40, clip: 93 }); for (let i = -56; i <= 56; i += 8) p.rect(160 + i * 0.8, 84, 1, 10, C.stone2); p.rect(114, 83, 93, 1, C.stone4);
  },
  // seven on one chain. The fifth is you, and you are the one looking back
  taken(p) {
    sky(p, 74, { moon: { x: 262, y: 20, r: 0, glow: 100 }, seed: 5, stars: 60, base: -0.1 }); water(p, 0, 74, W, 50, { base: 1.2, horizon: 68, shine: [{ x: 237, w: 9, s: 1, warm: true, len: 40 }] }); townFar(p, 150, 75, 0.95);
    const lamps = [{ x: 34, y: 62, r: 175, s: 1 }], Q = { light: [-0.8, -0.35, 0.5], gain: 0.95, amb: 0.03 }; // the dock they left, and one person still on it
    p.rect(228, 75, 22, 2, C.wood2).rect(235, 62, 1, 13, C.ink).rect(234, 60, 3, 3, C.lamp3).px(235, 61, C.white).rect(240, 68, 3, 7, C.wood1).rect(240, 66, 3, 2, C.skin3).rect(240, 65, 3, 1, C.wood0);
    deck(p, 122, 120, lamps, 1.3); rail(p, 100, 34, 36, [C.wood5, C.wood3, C.wood0], 26);
    halo(p, 34, 44, 30, 0.7);
    // the man with the list
    form(p, [[8, 74], [22, 68], [38, 74], [44, 100], [42, 184], [2, 184], [2, 100]], CLOTH.blue, { r: 12, light: [0.4, -0.5, 0.6] }); form(p, [[14, 48], [22, 44], [31, 48], [32, 60], [28, 69], [18, 69], [13, 60]], SKIN.ruddy, { r: 8, light: [0.6, 0.1, 0.6] }); form(p, [[10, 48], [12, 38], [22, 34], [33, 38], [36, 48], [22, 46]], CLOTH.blue, { r: 5, light: [0.6, -0.1, 0.6] }); p.rect(11, 47, 27, 2, C.ink).rect(20, 40, 4, 4, C.lamp3); form(p, [[14, 60], [22, 57], [31, 60], [33, 65], [22, 63], [12, 65]], HAIR.brown, { r: 3 }); p.rect(18, 53, 3, 1, C.ink).rect(26, 53, 3, 1, C.ink);
    form(p, [[36, 80], [44, 78], [54, 66], [50, 60], [38, 68]], CLOTH.blue, { r: 5, light: [0.2, -0.6, 0.6] }); p.rect(52, 50, 1, 12, C.ink); lantern(p, 53, 72); form(p, [[49, 58], [55, 57], [57, 63], [50, 64]], SKIN.ruddy, { r: 3 }); p.poly([[8, 96], [28, 92], [32, 116], [12, 120]], C.stone5).line(12, 100, 26, 97, C.stone2).line(13, 104, 27, 101, C.stone2).line(13, 108, 25, 106, C.stone2).line(14, 112, 22, 110, C.red1);
    const G = [[82, 60, "rag", "brown", 1], [116, 70, "wood", "dark", 0.92], [148, 63, "green", "silver", 1], [181, 72, "rag", "red", 0.9], [218, 60, 0, 0, 1], [256, 68, "wood", "dark", 0.95], [292, 62, "rag", "fair", 1]];
    const cloth = { rag: mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4"]), wood: CLOTH.brown, green: mix(["ink", "wood0", "stone1", "stone2", "stone3", "wood5"]) };
    G.forEach(([x, y, c, h, s], i) => {
      if (!c) return figure(p, x, y - 2, 1.04, { light: [-0.8, -0.4, 0.4], rim: C.lamp1, rimAt: [-1, -0.2], gain: 0.9, arms: "down" });
      const a = (pts) => pts.map(([u, v]) => [x + u * s, y + v * s]);
      for (const d of [-1, 1]) form(p, a([[1 * d, 84], [14 * d, 84], [15 * d, 104], [13 * d, 128], [3 * d, 128], [2 * d, 104]]), cloth[c === "rag" ? "wood" : "rag"], { ...Q, r: 6, gain: 0.7 });
      form(p, a([[-15, 32], [-6, 27], [6, 27], [15, 32], [17, 60], [15, 86], [16, 95, 1], [6, 93], [-4, 97], [-16, 94, 1], [-15, 86], [-17, 60]]), cloth[c], { ...Q, r: 11 * s, tex: (X, Y) => (noise(X / 4, Y / 9 + i) - 0.5) * 0.25 });
      form(p, a([[-14, 34], [-19, 50], [-15, 66], [-2, 72], [-2, 66], [-10, 58], [-9, 42]]), cloth[c], { ...Q, r: 4 }); form(p, a([[14, 34], [19, 50], [15, 66], [2, 72], [2, 66], [10, 58], [9, 42]]), cloth[c], { ...Q, r: 4 });
      form(p, a([[-5, 20], [5, 20], [6, 32], [-6, 32]]), SKIN.ruddy, { ...Q, r: 5, gain: 0.5 });
      // heads down
      const b = [[x - 4 * s, y + 13 * s, 2.6, 1.8, -1.4], [x + 4 * s, y + 13 * s, 2.6, 1.8, -1.4], [x - 0.5, y + 17 * s, 1.6, 3, 2.4], [x, y + 9 * s, 7, 1.6, 1]];
      form(p, a([[0, 0], [7, 2], [9, 10], [8, 18], [4, 25], [0, 27], [-4, 25], [-8, 18], [-9, 10], [-7, 2]]), i % 3 === 1 ? SKIN.dark : SKIN.ruddy, { ...Q, r: 9, bumps: b, amb: 0.08 }); p.rect(x - 6 * s, y + 13 * s, 4, 1, C.ink).rect(x + 2 * s, y + 13 * s, 4, 1, C.ink).rect(x - 2, y + 22 * s, 5, 1, C.plum0);
      form(p, a([[-9, 12], [-10, 3], [-4, -4], [5, -4], [10, 3], [9, 12], [6, 6], [-5, 6]]), HAIR[h], { ...Q, r: 5, tex: strands(0.2, 1.6, 0.1) }); if (i === 2) form(p, a([[-7, 19], [0, 18], [7, 19], [5, 30], [0, 36], [-5, 30]]), HAIR.silver, { ...Q, r: 6, tex: strands(0, 1.6, 0.1) });
      form(p, a([[-5, 66], [0, 64], [5, 66], [4, 73], [-4, 73]]), SKIN.ruddy, { ...Q, r: 3 }); p.rect(x - 6, y + 64 * s, 12, 3, C.ink).rect(x - 5, y + 64 * s, 10, 1, C.stone4);
    });
    const link = (x0, y0, x1, y1) => { for (let i = 0; i <= 14; i++) { const t = i / 14, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + 44 * t * (1 - t)); i % 2 ? p.rect(x - 1, y, 3, 2, C.stone3).px(x - 1, y, C.stone5).px(x + 2, y + 1, C.ink).rect(x - 1, y + 2, 3, 1, C.ink) : p.rect(x, y - 1, 1, 4, C.stone4).rect(x + 1, y - 1, 1, 4, C.ink); } };
    const hands = G.map(([x, y, c, , s]) => (c ? [x, y + 68 * s] : [x - 22, y + 76])); p.rect(192, 133, 9, 4, C.ink).rect(193, 134, 7, 1, C.stone4); form(p, [[193, 137], [200, 137], [199, 143], [194, 143]], SKIN.ruddy, { r: 3 }); link(50, 150, ...hands[0]); for (let i = 0; i < 6; i++) link(...hands[i], ...hands[i + 1]);
  },
  // from the dock: one hand up, going into the dark
  ticket(p) {
    sky(p, 84, { moon: { x: 34, y: 26, r: 8, glow: 90 }, seed: 41, stars: 70 }); farBank(p, 0, W, 84, 11, 0.8);
    water(p, 0, 84, W, 62, { base: 1.1, horizon: 78, shine: [{ x: 34, w: 14, s: 1, len: 50 }, ...[-38, -2, 34].map((d) => ({ x: 206 + d, w: 7, s: 1, warm: true, y0: 118, len: 50 }))] });
    const lamps = [{ x: 232, y: 62, r: 46, s: 0.5 }]; wake(p, 206, 117, 146, 40, 100); stern(p, 206, 117, 1.05, { lamps, base: 1.5 }); halo(p, 247, 62, 20, 0.6); lantern(p, 247, 66);
    figure(p, 228, 60, 0.5, { coat: CLOTH.teal, hair: HAIR.black, light: [0.6, -0.4, 0.6], arms: "none", collar: false, long: 40, amb: 0.2, rim: C.lamp2, rimAt: [1, -0.2], clip: 92 });
    // the front of that head, not the back of it: Wren is looking at you
    form(p, [[224, 62], [232, 62], [233, 68], [228, 73], [223, 68]], SKIN.fair, { r: 4, light: [0.7, -0.3, 0.6] }); form(p, [[222, 65], [223, 59], [228, 57], [234, 60], [234, 66], [231, 63], [226, 63]], HAIR.black, { r: 3, light: [0.7, -0.4, 0.5] }); p.px(226, 66, C.ink).px(230, 66, C.ink).rect(227, 70, 3, 1, C.red0);
    p.poly([[219, 78], [215, 64], [212, 52], [216, 51], [219, 62], [224, 74]], C.ink).poly([[220, 77], [216, 64], [213, 53], [215, 52], [218, 62], [223, 74]], C.sea2).rect(212, 46, 4, 6, C.skin3).rect(212, 43, 1, 3, C.skin3).rect(214, 42, 1, 4, C.skin4).rect(216, 44, 1, 3, C.skin4).px(211, 48, C.skin3);
    for (let i = -56; i <= 56; i += 8) if (Math.abs(i - 20) < 16) p.rect(206 + i * 1.05, 79, 1, 13, C.stone3); p.rect(186, 77, 60, 2, C.stone5);
    const dl = [{ x: 14, y: 90, r: 130, s: 0.8 }]; fill(p, 0, 144, W, 36, lit(M.wood, ground({ vx: 206, vy: 110, k: 8, base: 1.7 }), dl)); p.rect(0, 143, W, 2, C.ink).rect(0, 145, W, 1, C.wood3);
    for (const [x, h] of [[286, 30], [142, 24]]) { form(p, [[x - 7, 158], [x - 6, 158 - h + 8], [x - 10, 158 - h + 3], [x, 158 - h - 2], [x + 10, 158 - h + 3], [x + 6, 158 - h + 8], [x + 8, 158], [x, 162]], mix(["ink", "ink", "stone0", "stone1", "stone2", "stone3"]), { r: 6 }); } rope(p, 146, 142, 280, 140, 9, C.wood4, C.wood1);
    figure(p, 72, 58, 1.25, { light: [-0.7, -0.4, 0.4], rim: C.lamp1, rimAt: [-1, -0.2], gain: 0.8 });
    p.rect(20, 0, 5, 180, C.ink).rect(24, 0, 1, 180, C.lamp0);
  },
  // an empty stool, a half under a coaster, the clock
  half(p) {
    const lamps = [{ x: 214, y: 34, r: 150, s: 0.85 }];
    fill(p, 0, 0, W, 112, lit(M.wood, planksV(17, 1.3), lamps)); p.rect(0, 0, W, 8, C.ink).rect(0, 8, W, 1, C.wood2);
    for (const y of [50, 88]) { bottles(p, 10, 116, y); bottles(p, 176, 312, y); fill(p, 0, y, W, 4, lit(M.wood, (X, Y) => (Y === y ? 3.6 : 1.6), lamps)); p.rect(0, y + 4, W, 1, C.ink); }
    p.rect(118, 9, 56, 96, C.ink); fill(p, 120, 9, 52, 95, lit(M.wood, planksV(13, 1.7, 120), lamps)); dial(p, 146, 48, 24, 12, 15);
    p.rect(214, 0, 1, 14, C.ink); form(p, [[200, 30, 1], [207, 18], [214, 14], [221, 18], [228, 30, 1]], CLOTH.green, { r: 6 }); p.rect(200, 30, 29, 2, C.ink).rect(208, 32, 13, 2, C.lamp4); halo(p, 214, 34, 28, 0.6);
    // the counter
    p.rect(0, 108, W, 3, C.ink); fill(p, 0, 111, W, 15, lit(M.wood, (x, y) => 3 + (noise(x / 26, y * 1.3) - 0.5) * 1.6 - (y - 111) / 16, lamps)); p.rect(0, 126, W, 1, C.lamp3).rect(0, 127, W, 3, C.wood2).rect(0, 130, W, 2, C.ink); fill(p, 0, 132, W, 48, lit(M.wood, (x, y) => ((x % 54) < 4 || y < 137 || y > 172 ? 2 : (x % 54) === 4 || y === 137 ? 0 : 1.2) - (y - 132) / 60, [{ x: 214, y: 120, r: 120, s: 0.3 }]));
    // the pool of light it stands in
    for (let y = 111; y < 126; y++) for (let x = 130; x < 270; x++) { const q = 1 - Math.hypot((x - 206) / 62, (y - 118) / 9); if (q > 0 && bay(x, y) < q * 1.6) p.px(x, y, p.get(x, y) >= C.wood4 ? C.wood5 : C.wood4); }
    // the half: a straight glass, two swallows gone, and a coaster on top
    const gx = 192, gy = 76; p.oval(gx + 13, 121, 18, 3, C.wood2); p.poly([[gx - 1, gy], [gx + 25, gy], [gx + 22, 122], [gx + 2, 122]], C.ink); p.poly([[gx, gy], [gx + 24, gy], [gx + 21, 120], [gx + 3, 120]], (x, y) => { const u = (x - gx) / 24; if (y < 89) return u < 0.16 ? C.stone5 : u > 0.86 ? C.stone4 : bay(x, y) < 0.3 ? C.wood4 : C.wood3; if (y < 93) return u > 0.7 ? C.stone5 : C.white; if (y > 116) return u < 0.5 ? C.lamp4 : C.wood5; const v = 3.2 - Math.abs(u - 0.32) * 4.4 - (y - 93) / 40; return [C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4][step(v, x, y, 5)]; });
    p.rect(gx + 4, 80, 2, 36, C.lamp4).rect(gx + 4, 80, 2, 8, C.white); for (const [a, b] of [[9, 104], [13, 98], [16, 109], [11, 112], [18, 101]]) p.px(gx + a, b, C.lamp4);
    p.poly([[gx - 7, gy - 1], [gx + 29, gy - 3], [gx + 33, gy + 1], [gx - 3, gy + 4]], C.ink).poly([[gx - 6, gy - 2], [gx + 28, gy - 4], [gx + 32, gy - 1], [gx - 2, gy + 2]], (x, y) => (Math.abs(x - gx - 13) < 6 && Math.abs(y - gy + 1) < 2 ? C.red2 : C.lamp4)).line(gx - 2, gy + 2, gx + 31, gy, C.wood3);
    barStool(p, 205, 186, 44, [{ x: 205, y: 136, r: 60, s: 0.75 }]); barStool(p, 62, 186, 44, lamps); 
    p.rect(98, 118, 13, 3, C.stone5).rect(98, 121, 13, 1, C.wood1).rect(100, 116, 14, 2, C.white); // his cloth
  },
  // Low Lane asleep, and the sea standing up behind the wall
  dry(p, look) {
    sky(p, 60, { moon: { x: 230, y: 20, r: 11, glow: 140 }, seed: 52, stars: 60 }); water(p, 0, 38, W, 34, { base: 2, horizon: 30, shine: [{ x: 230, w: 26, s: 1, len: 60 }] }); p.rect(0, 38, W, 1, C.sea2);
    for (let x = 0; x < W; x++) { const y = 55 + Math.sin(x / 11) * 1.6 + noise(x / 8, 3) * 2; p.rect(x, y, 1, 3, C.sea4).px(x, y - 1, hash(x >> 2, 4) > 0.4 ? C.foam : C.sea4); }
    const lamps = [{ x: 262, y: 128, r: 62, s: 0.95 }], b = blocks(17, 8, 2.3); fill(p, 0, 58, W, 84, lit(M.stone, (x, y) => b(x, y) + (y < 60 ? 1.5 : 0) - (y === 62 ? 1.5 : 0) - (y - 60) / 60, lamps));
    for (let i = 0; i < 7; i++) { const x = 150 + hash(i, 3) * 160 | 0; for (let k = 0; k < 14 + hash(i, 4) * 20; k++) p.px(x + (k >> 4), 62 + k, k & 1 ? C.sea2 : C.stone0); }
    // small houses leaning on the wall, going away to the middle
    const homes = [[-10, 60, 150, 62, 26, 3], [54, 46, 140, 48, 20, 4], [104, 34, 132, 36, 16, 6], [142, 26, 127, 27, 12, 9]];
    for (const [x, w, base, h, rh, sd] of homes.slice().reverse()) {
      p.rect(x - 1, base - h, w + 2, h, C.ink); fill(p, x, base - h, w, h, lit([mix(["ink", "night0", "stone1", "stone2", "stone3", "stone4"]), M.plaster[1]], (X, Y) => 2 + (noise(X / 9, Y / 7 + sd) - 0.5) * 1.6 + (X > x + w - 5 ? 0.9 : 0) - (Y > base - 5 ? 1 : 0) - (Y < base - h + 4 ? 1.2 : 0), [])); const sl = slates(7, 4, 2.1, base - h - rh);
      p.poly([[x - 4, base - h + 2], [x + 4, base - h - rh], [x + w - 4, base - h - rh], [x + w + 4, base - h + 2]], (X, Y) => tone(M.slate, sl(X, Y) + (X - x) / w, 0, X, Y)).rect(x + 4, base - h - rh, w - 8, 1, C.night4).rect(x - 4, base - h + 2, w + 8, 1, C.ink);
      const k = w / 60, dw = 13 * k, dh = 30 * k; p.rect(x + w * 0.62 - 1, base - dh - 1, dw + 2, dh + 1, C.ink).rect(x + w * 0.62, base - dh, dw, dh, sd & 1 ? C.red0 : C.sea1).rect(x + w * 0.62, base - dh, 1, dh, sd & 1 ? C.red1 : C.sea2).px(x + w * 0.62 + dw - 2, base - dh / 2, C.stone4); fill(p, x + w * 0.62 - 3, base - 1, dw + 6, 2, () => C.stone3);
      win(p, Math.round(x + w * 0.2), Math.round(base - h + 13 * k), Math.round(14 * k), Math.round(15 * k), false, { curtain: 0.3, light: C.stone3, frame: C.stone1 });
      p.rect(x + 10 * k, base - h - rh - 9 * k, 9 * k, 14 * k, C.ink).rect(x + 11 * k, base - h - rh - 8 * k, 7 * k, 12 * k, C.stone1).rect(x + 16 * k, base - h - rh - 8 * k, 2, 12 * k, C.stone3);
    }
    fill(p, 0, 126, W, 54, (x, y) => { if (y < 150 - (x + 10) * 0.137 && x < 172) return p.get(x, y); if (x > 172 && y < 128) return p.get(x, y); return tone(M.stone, blocks(13, 5, 2.1)(x + (y - 126) * 0.3, y), warmth(lamps, x, y), x, y); });
    for (const [x, y, w] of [[96, 162, 30], [40, 172, 22], [136, 148, 14]]) for (let j = -4; j <= 4; j++) for (let i = -w; i <= w; i++) { const q = Math.hypot(i / w, j / 4) + noise((x + i) / 6, j) * 0.4; if (q < 1.05) p.px(x + i, y + j, q > 0.93 ? C.ink : noise(i / 5 + x, j * 0.9) > 0.62 ? C.night4 : noise(i / 9, j) > 0.4 ? C.night3 : C.night2); } // puddles, and nothing worse
    // the gate, shut, with a trickle running out the way it should
    p.rect(206, 78, 44, 52, C.ink).rect(208, 78, 4, 52, C.stone2).rect(244, 78, 4, 52, C.stone3); fill(p, 213, 92, 30, 38, lit(M.wood, planksV(6, 2, 213), lamps)); for (const y of [97, 112]) p.rect(213, y, 30, 3, C.ink).rect(213, y, 30, 1, C.stone3); p.rect(227, 66, 2, 27, C.stone4).rect(229, 66, 1, 27, C.ink); p.oval(228, 72, 11, 11, C.ink); for (let a = 0; a < 60; a++) { const t = a / 9.55; p.px(Math.round(228 + Math.cos(t) * 10), Math.round(72 + Math.sin(t) * 10), C.wood5).px(Math.round(228 + Math.cos(t) * 9), Math.round(72 + Math.sin(t) * 9), C.wood3); } p.line(219, 72, 237, 72, C.wood3).line(228, 63, 228, 81, C.wood3).oval(228, 72, 2, 2, C.lamp2);
    p.poly([[208, 130], [248, 130], [236, 180], [150, 180]], C.ink).poly([[210, 131], [246, 131], [233, 180], [154, 180]], (x, y) => { const mid = 228 - (y - 130) * 0.7, q = Math.abs(x - mid) / (5 + (y - 130) * 0.16); return q < 1 ? (noise(x / 4, y / 1.5) > 0.6 ? C.sea4 : C.sea2) : tone(M.stone, 1 + noise(x / 7, y / 3), warmth(lamps, x, y) * 0.6, x, y); });
    // Odd on his bucket, listening
    halo(p, 262, 130, 24, 0.5); form(p, (m) => m.rect(275, 139, 20, 17, 1), CLOTH.steel, { r: 6, gain: 0.7 }); const o = { r: 7, light: [-0.8, -0.1, 0.5] };
    form(p, [[272, 150], [270, 122], [277, 111], [290, 110], [299, 119], [300, 142], [296, 150]], CLOTH.oil, o); form(p, [[276, 138], [258, 138], [255, 144], [257, 160], [264, 160], [266, 149], [290, 150]], CLOTH.brown, { ...o, r: 5 }); form(p, [[265, 157], [255, 157], [250, 163], [266, 164]], CLOTH.black, { r: 3 }); form(p, [[276, 118], [268, 128], [262, 136], [267, 140], [278, 132]], CLOTH.oil, { ...o, r: 4 });
    form(p, [[274, 98], [287, 97], [289, 108], [279, 112], [273, 107], [271, 103]], SKIN.ruddy, { ...o, r: 5 }); form(p, [[272, 106], [280, 106], [290, 104], [286, 116], [276, 122], [272, 115]], HAIR.white, { ...o, r: 5, tex: strands(0, 1.6, 0.1) }); form(p, [[264, 101], [272, 97], [275, 89], [284, 87], [291, 93], [297, 105], [286, 99], [272, 101]], CLOTH.oil, { ...o, r: 5 }); p.rect(275, 103, 3, 1, C.ink);
    lantern(p, 246, 157);
    if (look?.f?.up) { // everybody, stood listening to it, with the chairs they brought out
      const warm = (x, y) => clamp(1 - Math.hypot(x - 246, y - 157) / 150), who = [[186, 137, 3], [172, 138, 11], [199, 139, 18], [160, 141, 7], [146, 143, 22], [181, 144, 31], [130, 146, 14], [166, 149, 26], [116, 151, 9], [149, 153, 35], [194, 153, 40], [97, 156, 28], [132, 159, 5], [177, 162, 44], [84, 163, 17], [110, 167, 38], [156, 170, 12]];
      for (const [x, y, i] of who) { const kid = i % 11 === 0, h = (y - 112) * 0.86 * (kid ? 0.66 : 1), w = warm(x, y); for (let k = 0; k < h * 0.5; k++) if (bay(x - k, y) > k / h) p.px(x - k, y + 1, C.ink).px(x - k, y + 2, C.ink);
        person(p, x, y, h, { ...anybody(i + 2), view: "back", light: [0.9, -0.2], v: 0.1 + w * 0.3, rim: w > 0.45 ? C.lamp3 : C.wood4, line: C.ink }); if (i % 4 === 2) chair(p, x + (i & 8 ? 13 : -13), y + 2, h * 0.52, CLOTHES[3], !!(i & 8)); }
    }
    // a cat on a step, hat and all
    const fur = mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4"]); form(p, [[37, 151], [36, 143], [41, 138], [47, 142], [48, 151]], fur, { r: 5, light: [0.7, -0.5, 0.4] }); form(p, [[36, 138], [36, 131, 1], [41, 134], [46, 131, 1], [46, 138], [41, 141]], fur, { r: 4, light: [0.7, -0.5, 0.4] }); form(p, [[38, 133], [41, 127], [45, 133]], CLOTH.red, { r: 3, amb: 0.4 }); p.px(41, 126, C.white).px(39, 137, C.ink).px(43, 137, C.ink).line(48, 150, 54, 147, C.stone1).line(54, 147, 55, 143, C.stone3);
  },
  // Wren and you at breakfast, in broad daylight
  paid(p) {
    const day = mix(["wood3", "wood4", "wood5", "wood5", "lamp4", "lamp4", "white"]); fill(p, 0, 0, W, 132, (x, y) => { const beam = clamp(1 - Math.abs((x - 96) - (y - 20) * 1.25 - 40) / 62); return day[step(1.9 + beam * 2.2 + (noise(x / 40, y / 30) - 0.5) * 0.9 - x / 260, x, y, 7)]; });
    fill(p, 0, 104, W, 28, (x, y) => mix(["wood1", "wood2", "wood3", "wood4", "wood5"])[step(2.2 + (x % 16 === 0 ? -1.4 : 0) + (y < 106 ? 1.4 : 0) - x / 300 + clamp(1 - Math.abs(x - 230) / 50), x, y, 5)]);
    // window: morning, masts, gulls
    fill(p, 0, 132, W, 48, (x, y) => mix(["wood0", "wood1", "wood2", "wood3"])[step(1.7 + ((x + y) % 19 === 0 ? -1.4 : 0) + noise(x / 20, y / 3) * 0.8, x, y, 4)]); p.rect(14, 8, 92, 86, C.wood1).rect(16, 10, 88, 82, C.lamp4); const V = mix(["mist", "foam", "foam", "white", "lamp4"]); fill(p, 20, 14, 80, 74, (x, y) => (y < 58 ? V[step((y - 14) / 13 + noise(x / 18, y / 5), x, y, 5)] : C[["sea3", "sea4", "sea4", "foam"][step(0.6 + noise(x / 8, y / 1.7) * 2.6, x, y, 4)]])); p.rect(20, 55, 80, 3, C.night4);
    for (const [x, h] of [[34, 34], [46, 26]]) p.rect(x, 62 - h, 1, h, C.stone2).line(x, 62 - h, x - 9, 62, C.stone3).line(x, 62 - h, x + 9, 62, C.stone3).rect(x - 5, 62 - h + 8, 11, 1, C.stone2); p.poly([[24, 60], [58, 60], [54, 67], [28, 67]], C.stone2).rect(24, 60, 34, 1, C.lamp4); for (const [x, y] of [[74, 24], [86, 32], [66, 36]]) p.line(x - 4, y - 2, x, y, C.stone3).line(x, y, x + 4, y - 2, C.stone3);
    p.poly([[60, 88], [60, 79], [72, 70], [84, 79], [84, 88]], C.stone4).poly([[57, 80], [72, 68], [87, 80]], C.red2); p.rect(58, 14, 4, 74, C.lamp4).rect(62, 14, 1, 74, C.wood4).rect(20, 48, 80, 3, C.lamp4).rect(20, 51, 80, 1, C.wood4).rect(10, 92, 100, 5, C.lamp4).rect(10, 96, 100, 2, C.wood3);
    for (const [pts, r] of [[[[8, 4], [30, 6], [28, 40], [20, 70], [10, 92], [6, 90]], 8], [[[112, 4], [90, 6], [92, 40], [100, 70], [110, 92], [114, 90]], 8]]) form(p, pts, mix(["sea1", "sea2", "sea3", "sea4", "sea4", "foam"]), { r, tex: (x) => Math.sin(x * 0.95) * 0.12 }); p.rect(4, 3, 112, 3, C.wood2).rect(4, 3, 112, 1, C.wood4);
    // a shelf, plates, a clock saying ten past twelve, noon
    p.rect(236, 46, 76, 3, C.wood3).rect(236, 49, 76, 1, C.wood2); for (const x of [250, 270, 290]) p.oval(x, 37, 9, 9, C.wood3).oval(x, 37, 8, 8, C.white).oval(x, 37, 5, 5, C.night4).oval(x, 37, 4, 4, C.foam);
    // Wren, who slept until noon on purpose
    const TEAL = mix(["ink", "sea0", "sea1", "sea2", "sea3", "sea3"]);
    const D = { light: [-0.6, -0.4, 0.7], amb: 0.2, gain: 0.82 }; form(p, [[176, 82], [190, 74], [216, 74], [232, 82], [240, 110], [242, 140], [166, 140], [168, 108]], CLOTH.linen, { r: 12, ...D }); p.put(cutout("wren", true, true), 175, 25); 
    form(p, [[172, 72], [186, 70], [204, 80], [222, 70], [236, 74], [242, 92], [236, 128], [212, 134], [204, 100], [194, 134], [170, 128], [166, 90]], TEAL, { r: 9, ...D }); form(p, [[190, 72], [196, 70], [204, 84], [212, 70], [219, 72], [205, 104]], CLOTH.linen, { r: 4, ...D }); 
    // table
    p.poly([[96, 122], [312, 122], [330, 184], [70, 184]], (x, y) => mix(["red1", "red2", "lamp4", "white"])[(((x - 204) / (y - 40) * 90 + 900) % 14 < 5) !== (((y - 122) * (1 - (y - 122) / 160)) % 11 < 4) ? 1 : (((x - 204) / (y - 40) * 90 + 900) % 14 < 5) ? 0 : (bay(x, y) < 1.4 - (x - 110) / 130 ? 3 : 2)]); p.line(96, 122, 311, 122, C.wood3);
    form(p, [[238, 88], [246, 92], [250, 116], [236, 130], [222, 130], [222, 123], [236, 114]], TEAL, { r: 6, ...D }); form(p, [[212, 124], [222, 121], [226, 129], [216, 134]], SKIN.fair, { r: 4, ...D }); form(p, [[172, 88], [164, 92], [156, 104], [158, 112], [172, 112]], TEAL, { r: 6, ...D }); form(p, [[158, 112], [150, 98], [158, 92], [168, 104], [168, 114]], TEAL, { r: 5, ...D }); form(p, [[148, 98], [147, 88], [154, 84], [160, 92], [156, 99]], SKIN.fair, { r: 4, ...D }); // waving a crust about
    p.poly([[143, 92], [141, 76], [139, 72], [142, 67], [150, 65], [158, 68], [160, 73], [157, 77], [157, 90]], C.wood2).poly([[145, 90], [143, 75], [142, 72], [144, 69], [150, 67], [156, 69], [157, 73], [155, 76], [155, 88]], C.lamp4); for (const [x, y] of [[147, 73], [152, 79], [148, 84], [152, 71]]) p.px(x, y, C.wood5).px(x + 1, y, C.wood5); form(p, [[145, 92], [146, 84], [150, 84], [158, 87], [157, 96]], SKIN.fair, { r: 4, ...D });
    p.oval(262, 140, 26, 8, C.wood4).oval(262, 138, 26, 8, C.white).oval(262, 138, 20, 5, C.foam); form(p, [[242, 137], [246, 124], [262, 118], [278, 124], [282, 137], [262, 142]], mix(["wood1", "wood2", "wood3", "lamp1", "wood4", "wood5"]), { r: 9, ...D }); for (const x of [254, 262, 270]) p.line(x, 122, x - 4, 129, C.lamp4).line(x + 1, 122, x - 3, 129, C.wood5);
    p.oval(190, 150, 24, 8, C.wood4).oval(190, 148, 24, 8, C.white).oval(190, 148, 18, 5, C.foam).oval(184, 147, 8, 4, C.stone5).oval(184, 147, 7, 3, C.white).oval(184, 146, 3, 2, C.lamp2).px(183, 145, C.lamp4).oval(200, 149, 6, 2, C.red2).oval(200, 148, 5, 1, C.red3);
    cup(p, 226, 141); steam(p, 228, 139, 18, C.white); cup(p, 140, 150); steam(p, 142, 148, 18, C.white);
    figure(p, 72, 66, 1.62, { light: [0.1, -0.8, 0.5], gain: 0.95, amb: 0.1, rim: C.lamp4, rimAt: [0.3, -1] });
  },
  // chairs on the hill, dawn, and the street under the sea
  high(p) {
    const sun = { x: 226, y: 66 }; dawn(p, 72, sun, DAWN, 7); p.rect(0, 70, W, 2, C.plum2); dawnSea(p, 72, 150, sun);
    p.rect(0, 84, 108, 3, C.plum1).rect(0, 84, 108, 1, C.red3); p.rect(150, 84, 170, 3, C.plum1).rect(150, 84, 170, 1, C.lamp3); for (let x = 108; x < 150; x += 3) p.rect(x, 85 + (hash(x) * 3 | 0), 4, 1, C.lamp4); // where it came over
    const roof = (x, y, w, h) => { p.poly([[x - 3, y], [x + w * 0.12, y - h], [x + w * 0.88, y - h], [x + w + 3, y]], (X, Y) => mix(["ink", "night0", "night1", "plum1", "plum2", "red3"])[step(slates(6, 3, 1.7, y - h)(X, Y) + (X - x) / w * 0.8, X, Y, 6)]).rect(x + w * 0.12, y - h, w * 0.76, 1, C.lamp3); p.rect(x + w * 0.2, y - h - 7, 6, 10, C.ink).rect(x + w * 0.2 + 4, y - h - 7, 2, 9, C.red3); for (let X = x - 5; X < x + w + 5; X++) { p.px(X, y, hash(X >> 1, y) > 0.4 ? C.lamp4 : C.plum3); for (let k = 1; k < h; k++) if (noise(X / 6, k) > 0.45) p.px(X, y + k, k % 3 ? C.night1 : C.plum1); } };
    roof(96, 102, 32, 9); roof(142, 105, 34, 10); roof(186, 108, 38, 11); roof(238, 113, 46, 13); roof(40, 108, 40, 11);
    p.rect(206, 118, 14, 5, C.wood1).rect(206, 118, 14, 1, C.lamp2); p.rect(120, 116, 3, 3, C.wood2).rect(170, 122, 9, 2, C.wood2).rect(170, 122, 9, 1, C.lamp3);
    const hill = (x) => 146 - Math.sin((x + 20) / 118) * 13 + x / 40; for (let x = 0; x < W; x++) for (let y = Math.round(hill(x)); y < H; y++) { const d = y - hill(x); p.px(x, y, d < 1 ? C.green3 : mix(["ink", "ink", "green0", "green0", "green1", "green2"])[step(3.6 - d / 9 + (noise(x / 9, y / 4) - 0.5) * 2.4 + clamp(1 - Math.abs(x - 226) / 120), x, y, 6)]); } for (let x = 0; x < W; x += 2) if (hash(x, 9) > 0.3) p.rect(x, hill(x) - 1 - hash(x, 8) * 3, 1, 3, hash(x, 7) > 0.5 ? C.green1 : C.green2);
    // people on their chairs, from behind
    const R = { rim: C.lamp3, light: [0.4, -0.6, 0.35], gain: 0.85, amb: 0.06 };
    const sit = (x, y, s, coat, hair, o = {}) => { const k = 40 * s; figure(p, x, y - k * 1.45, s, { ...R, rimAt: x < 226 ? [0.8, -0.6] : [-0.8, -0.6], light: [x < 226 ? 0.6 : -0.6, -0.5, 0.35], coat, hair, long: 62, collar: false, ...o }); const a = x - 17 * s, b = x + 17 * s, t = y - k * 0.72; for (const X of [a, b]) p.rect(X - 1, t, 4, y - t + 12 * s, C.ink).rect(X, t, 2, y - t + 11 * s, C.wood2).rect(X + (x < 226 ? 1 : 0), t, 1, y - t + 11 * s, C.wood4); for (const v of [0, 0.32, 0.64]) p.rect(a, t + v * k * 0.7, b - a + 2, 4 * s + 1, C.ink).rect(a + 1, t + v * k * 0.7, b - a, 3 * s, C.wood2).rect(a + 1, t + v * k * 0.7, b - a, 1, C.wood4); p.rect(a - 1, y + 1, b - a + 5, 3, C.ink).rect(a, y + 1, b - a + 3, 1, C.wood4); };
    sit(116, 150, 0.62, CLOTH.brown, HAIR.dark); sit(146, 151, 0.66, CLOTH.plum, HAIR.brown, { bun: true, look: 1 }); sit(262, 152, 0.62, CLOTH.green, HAIR.silver); sit(290, 154, 0.66, CLOTH.brown, HAIR.brown, { look: -1 });
    sit(52, 160, 0.86, CLOTH.blue, HAIR.silver, { bun: true }); 
    // the girl, and the cat with its hat, sharing one
    sit(204, 158, 0.58, CLOTH.green, HAIR.red); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) p.oval(204 + d * 6, 131 + i * 3, 1, 1, i === 3 ? C.night4 : C.lamp1);
    const fur = mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4"]); form(p, [[222, 164], [221, 154], [226, 148], [232, 153], [233, 164]], fur, { r: 5, light: [0.2, -0.7, 0.4], rim: C.lamp3 }); form(p, [[222, 149], [222, 141, 1], [227, 144], [232, 141, 1], [232, 149], [227, 151]], fur, { r: 4, light: [0.2, -0.7, 0.4], rim: C.lamp3 }); form(p, [[224, 143], [227, 136], [231, 143]], CLOTH.red, { r: 3, amb: 0.4 }); p.oval(227, 135, 1, 1, C.white); p.line(233, 163, 240, 161, C.stone1).line(240, 161, 241, 157, C.stone3);
    // Odd stands. He has been sitting on a bucket for forty years
    figure(p, 88, 92, 0.86, { ...R, rimAt: [0.8, -0.6], light: [0.6, -0.5, 0.35], coat: CLOTH.oil, hair: HAIR.white, hat: (p, P, L) => { form(p, P([[-11, 8], [-9, -3], [0, -8], [9, -3], [11, 8]]), CLOTH.oil, { ...L, r: 7 }); form(p, P([[-17, 13], [-10, 6], [0, 5], [10, 6], [17, 13], [0, 12]]), CLOTH.oil, { ...L, r: 3 }); } });
  },
  // her own front door, and the light on in the kitchen
  door(p) {
    sky(p, 90, { moon: { x: 34, y: 24, r: 9, glow: 100 }, seed: 61, stars: 60 }); water(p, 0, 74, 80, 30, { base: 1.5, horizon: 68, shine: [{ x: 34, w: 15, s: 1, len: 40 }] }); p.rect(0, 74, 80, 1, C.sea0);
    const lamps = [{ x: 156, y: 94, r: 100, s: 0.42 }, { x: 266, y: 120, r: 56, s: 0.8 }], b = blocks(15, 7, 2.1); fill(p, 60, 26, W - 60, 128, lit(M.stone, (x, y) => b(x, y) - (y < 32 ? 1.6 : 0) + (x < 63 ? 1.2 : 0), lamps)); p.rect(58, 26, 2, 128, C.ink);
    p.poly([[46, 28], [74, -4], [330, -4], [330, 28]], (x, y) => tone(M.slate, slates(10, 5, 2.1)(x, y) + 0.2 - x / 500, 0, x, y)).rect(46, 28, 280, 3, C.ink).rect(48, 28, 270, 1, C.night3); for (let i = 0; i < 30; i++) p.px(48 + i, 27 - i * 1.14, C.night4).px(47 + i, 27 - i * 1.14, C.ink);
    // the kitchen
    const x0 = 92, y0 = 48, w = 126, h = 82; p.rect(x0 - 7, y0 - 7, w + 14, h + 14, C.ink).rect(x0 - 5, y0 - 5, w + 10, h + 10, C.wood3).rect(x0 - 5, y0 - 5, w + 10, 1, C.wood5).rect(x0 - 2, y0 - 2, w + 4, h + 4, C.ink);
    const k = new Pix(W, H), G = mix(["lamp0", "lamp1", "lamp2", "lamp3", "lamp3", "lamp4"]); fill(k, x0, y0, w, h, (x, y) => G[step(5 - Math.hypot((x - 154) / 58, (y - 66) / 44) * 2.6, x, y, 6)]);
    k.rect(x0, 72, 34, 3, C.wood2).rect(x0, 71, 34, 1, C.wood4); for (const x of [97, 108, 119]) k.oval(x, 65, 5, 5, C.wood3).oval(x, 65, 4, 4, C.stone5).oval(x, 65, 2, 2, C.night4); k.rect(x0, 94, 34, 2, C.wood2); for (const [x, c] of [[95, "sea2"], [104, "red1"], [113, "green1"]]) k.rect(x, 85, 7, 9, C[c]).rect(x, 85, 7, 2, C.wood5).rect(x, 87, 1, 7, C.lamp3);
    k.rect(188, 88, 32, 44, C.wood1).rect(188, 88, 32, 2, C.stone2).rect(192, 98, 16, 14, C.ink).rect(194, 104, 12, 7, C.lamp2).rect(196, 106, 8, 5, C.lamp4); form(k, [[194, 87], [193, 77], [200, 73], [208, 77], [208, 87]], CLOTH.steel, { r: 5 }); k.line(208, 80, 214, 76, C.stone3).line(196, 74, 199, 68, C.stone1).line(199, 68, 205, 74, C.stone1); steam(k, 214, 74, 20, C.white);
    form(k, [[134, 108], [146, 101], [172, 101], [184, 108], [188, 134], [130, 134]], CLOTH.red, { r: 10 }); k.put(cutout("nell", false), 132, 56); form(k, [[140, 122], [147, 114], [156, 122], [152, 132], [140, 132]], CLOTH.red, { r: 5 });
    k.rect(x0, 124, w, 8, C.wood3).rect(x0, 124, w, 1, C.wood5); cup(k, 166, 117); steam(k, 168, 115, 14, C.white); k.poly([[118, 121], [136, 120], [139, 126], [120, 127]], C.stone5).line(122, 123, 134, 122, C.stone3).line(127, 120, 129, 127, C.night3).line(118, 124, 138, 123, C.night3); // the deed and its blue thread
    for (const [d, a] of [[1, x0], [-1, x0 + w]]) form(k, [[a - 2 * d, 44], [a + 24 * d, 46], [a + 17 * d, 74], [a + 8 * d, 96], [a - 2 * d, 100]], mix(["green0", "green1", "green2", "green3"]), { r: 6, tex: (x) => Math.sin(x * 0.95) * 0.13 });
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) p.px(x, y, k.get(x, y)); p.rect(x0 + 41, y0, 2, h, C.wood1).rect(x0 + 84, y0, 2, h, C.wood1).rect(x0, y0 + 22 - 14, w, 2, C.wood1);
    p.rect(x0 - 9, y0 + h + 5, w + 18, 4, C.ink).rect(x0 - 9, y0 + h + 4, w + 18, 2, C.lamp1); for (let x = x0 - 2; x < x0 + w; x += 15) { p.rect(x, y0 + h - 1, 9, 6, C.lamp0).rect(x, y0 + h - 1, 9, 1, C.wood3); for (let i = 0; i < 9; i++) p.line(x + i, y0 + h - 1, x + i + (hash(i, x) - 0.5) * 5, y0 + h - 5 - hash(x, i) * 4, i & 1 ? C.green1 : C.green0); p.px(x + 2, y0 + h - 7, C.red2).px(x + 7, y0 + h - 8, C.red3); }
    // the door, not quite closed
    p.rect(238, 60, 56, 94, C.ink).rect(240, 62, 52, 92, C.wood2).rect(240, 62, 52, 2, C.wood4).rect(244, 66, 44, 88, C.lamp2).rect(246, 66, 10, 88, C.lamp3); p.poly([[254, 66], [288, 66], [288, 154], [254, 154]], C.ink).poly([[256, 67], [287, 67], [287, 153], [256, 153]], (x, y) => ((x - 256) % 8 === 7 ? C.night0 : mix(["sea0", "sea1", "sea2", "sea3"])[step(1.7 + (noise(x / 3, y / 20) - 0.5) - (x - 256) / 40, x, y, 4)])).rect(256, 67, 1, 87, C.lamp3); p.rect(262, 74, 18, 14, C.ink).rect(263, 75, 16, 12, C.lamp3).rect(270, 75, 1, 12, C.wood1).oval(261, 114, 1, 1, C.lamp4).oval(272, 100, 3, 3, C.lamp1).oval(272, 101, 1, 1, C.ink);
    // the path
    fill(p, 0, 154, W, 26, lit(M.stone, (x, y) => blocks(19, 6, 1.6)(x + (y - 154), y) - 0.2, [])); for (let x = 0; x < 62; x++) for (let y = 98 + (x >> 2); y < 156; y++) p.px(x, y, mix(["ink", "night0", "green0", "green1"])[step(1.6 + (noise(x / 5, y / 4) - 0.5) * 2.6 - (y - 98) / 60, x, y, 4)]); p.poly([[232, 156], [298, 156], [298, 154], [232, 154]], C.stone3);
    for (let y = 156; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.max(clamp(1.3 - Math.abs(x - 249 + (y - 156) * 1.1) / (9 + (y - 156) * 0.8)) * 1.5, clamp(1 - Math.abs(x - 150) / 80) * 0.75) * (1 - (y - 156) / 46); if (bay(x, y) < d) p.px(x, y, d > 1 && bay(x, y) < d - 0.7 ? C.lamp3 : p.get(x, y) >= C.stone2 && p.get(x, y) <= C.stone4 ? C.wood4 : C.wood2); }
    for (let i = 0; i < 9; i++) p.rect(4 + i * 7, 118 + i * 1.6, 3, 40 - i, C.ink).rect(4 + i * 7, 118 + i * 1.6, 1, 40 - i, C.night3); p.line(0, 126, 62, 140, C.night3).line(0, 127, 62, 141, C.ink);
  },
  // stools up, lights out
  closing(p) {
    const N = [mix(["ink", "ink", "night0", "night1", "night2", "night3"]), mix(["ink", "wood0", "wood1", "lamp0", "lamp1", "lamp2"])], fire = [{ x: 26, y: 156, r: 60, s: 0.35 }];
    fill(p, 0, 0, W, 180, lit(N, (x, y) => planksV(17, 1.7)(x, y) - (y < 12 ? 1 : 0), fire)); p.rect(0, 10, W, 2, C.ink);
    // the window, the only light left
    p.rect(20, 24, 64, 74, C.ink).rect(22, 26, 60, 70, C.night2); const s = new Pix(W, H); sky(s, 80, { moon: { x: 62, y: 46, r: 9, glow: 90 }, seed: 71, stars: 60, base: 0.6 }); water(s, 0, 78, W, 20, { base: 2.2, horizon: 72, shine: [{ x: 62, w: 13, s: 1, len: 40 }] }); for (let y = 29; y < 93; y++) for (let x = 25; x < 79; x++) p.px(x, y, s.get(x, y)); ferrySide(s, 40, 80, 16); for (let y = 66; y < 82; y++) for (let x = 27; x < 52; x++) p.px(x, y, s.get(x, y)); p.rect(51, 28, 2, 66, C.ink).rect(24, 60, 56, 2, C.ink).rect(18, 96, 68, 3, C.night3).rect(18, 99, 68, 1, C.ink);
    // shelves, clock
    for (const y of [56, 88]) { bottles(p, 126, 180, y, true); bottles(p, 240, 316, y, true); p.rect(118, y, 202, 3, C.night2).rect(118, y, 202, 1, C.night3).rect(118, y + 3, 202, 1, C.ink); } p.rect(182, 12, 56, 90, C.ink); fill(p, 184, 12, 52, 88, lit(N, planksV(13, 2.2, 184), [])); dial(p, 210, 48, 23, 12, 25, true);
    // the counter, with the stools standing on their heads
    fill(p, 104, 112, 216, 10, lit(N, (x, y) => 3.6 - (y - 112) / 6 + (noise(x / 20, y) - 0.5) * 1.5 - (x - 104) / 160, [])); p.rect(104, 111, 216, 1, C.night4).rect(104, 122, 216, 2, C.ink); fill(p, 108, 124, 212, 42, lit(N, (x, y) => ((x - 108) % 42 < 3 || y < 128 ? 2.4 : (x - 108) % 42 === 3 ? 0 : 1.3) - (x - 104) / 260, fire));
    const up = (x, y) => { for (const d of [-1, 1]) { p.poly([[x + d * 5, y - 6], [x + d * 8, y - 6], [x + d * 13, y - 40], [x + d * 9, y - 40]], C.ink).line(x + d * 6, y - 7, x + d * 11, y - 39, d < 0 ? C.night4 : C.night2).line(x + d * 7, y - 7, x + d * 11, y - 39, C.night1); } p.rect(x - 10, y - 26, 21, 4, C.ink).rect(x - 9, y - 25, 19, 1, C.night3); p.oval(x, y - 4, 13, 4, C.ink).oval(x, y - 5, 12, 3, C.night2).rect(x - 9, y - 7, 14, 1, C.night4); }; for (const x of [132, 172, 252, 290]) up(x, 115);
    // moonlight on the floor, in four panes
    fill(p, 0, 166, W, 14, lit(N, ground({ vx: 150, vy: 120, k: 9, base: 1.8 }), fire)); p.rect(104, 165, 216, 2, C.ink); fill(p, 0, 140, 104, 40, lit(N, ground({ vx: 150, vy: 100, k: 9, base: 1.8 }), fire));
    for (const [a, b] of [[34, 58], [63, 87]]) for (const [c, d] of [[142, 155], [159, 176]]) for (let y = c; y < d; y++) for (let x = a + (y - 142) * 0.8; x < b + (y - 142) * 0.8; x++) if (x < 104 || y > 167) { const n = p.get(x, y); p.px(x, y, n === C.ink ? C.night2 : bay(x, y) < 0.35 ? C.mist : C.night4); }
    // one stool left down, and nobody on it
    barStool(p, 212, 184, 44, [], N); p.dither(196, 134, 32, 4, C.night4, 0.4, true);
    p.rect(0, 118, 6, 62, C.ink); for (let i = 0; i < 9; i++) p.rect(6 + hash(i, 1) * 10, 168 + hash(i, 2) * 6, 2, 1, i & 1 ? C.lamp1 : C.red2);
    form(p, [[205, 112], [205, 101, 1], [215, 101, 1], [215, 112]], mix(["night0", "night1", "night2", "night4", "mist"]), { r: 3 }); p.rect(202, 100, 16, 2, C.mist).rect(203, 102, 14, 1, C.ink); // the half, its coaster on
  },
};
const done = {};
export function ending(name, look) { return (done[`${name}/${look?.who?.race}/${!!look?.f?.coat}/${!!look?.f?.up}`] ??= (() => { ME = youOf(look); const p = new Pix(W, H); (PAINT[name] || PAINT.closing)(p, look); for (let i = 0; i < p.d.length; i++) if (!p.d[i]) p.d[i] = C.ink; return p; })()); }
export const all = () => Object.fromEntries(Object.keys(PAINT).map((k) => [k, ending(k)]));

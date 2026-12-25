// FOUR WORDS. Dawn on the dock, two people on the salt nobody loaded, and a ticket between them.
import { youOf, COAT } from "../you.js";
import { Pix, C, noise, clamp, bay, M, warmth, tone, fill, ground, rope } from "../harbour.js";
import { form, strands } from "../faces.js";
import { ferrySide } from "../title.js";

const H = 180, NEAR = 336, mix = (s) => s.split(" ").map((n) => C[n]);
const step = (v, x, y, n) => { const k = Math.floor(v); return clamp(k + (bay(x, y) < clamp((v - k - 0.5) * 1.5 + 0.5) ? 1 : 0), 0, n - 1); };
export { COAT }; // yours, the one in endings.js
const TEAL = mix("ink ink sea0 sea1 sea2 sea3"), HEAD = mix("ink ink wood0 wood0 wood1"), BLACK = mix("ink ink night0 night1 night2"), FLESH = mix("plum0 skin0 skin1 skin2 skin3 skin4");

// light along the edges that face (dx, dy)
export function rimlight(p, dx, dy, c, y1 = p.h) {
  const e = []; for (let y = 1; y < y1; y++) for (let x = 1; x < p.w - 1; x++) if (p.get(x, y) && ((dx && !p.get(x + dx, y)) || (dy && !p.get(x, y + dy) && (dx ? !p.get(x + dx, y + dy) : true)))) e.push(x, y);
  for (let i = 0; i < e.length; i += 2) p.px(e[i], e[i + 1], c); return p;
}
// a coat from behind, standing; it goes down as far as `long`. The head goes on with headBack
export function coatBack(p, x, y, s, coat = COAT, { light = [0, -0.6, 0.5], amb = 0.1, gain = 0.75, long = 112, arms = true } = {}) {
  const P = (a) => a.map(([u, v]) => [x + u * s, y + v * s]), L = { light, amb, gain };
  form(p, P([[0, 23], [8, 26], [19, 31], [21, 42], [17, 66], [22, long], [0, long + 3], [-22, long], [-17, 66], [-21, 42], [-19, 31], [-8, 26]]), coat, { ...L, r: 11 * s, tex: (X, Y) => (Math.abs(X - x) < 1 && Y > y + 40 * s ? -0.16 : Y > y + 66 * s ? Math.sin((X - x) / s / 3.4) * 0.09 : 0) });
  if (arms) for (const d of [-1, 1]) form(p, P([[13 * d, 32], [21 * d, 34], [25 * d, 52], [25 * d, 74], [18 * d, 76], [16 * d, 54]]), coat, { ...L, r: 5 * s });
}
// a head and collar from behind, or turned a little (look -1 left, 1 right). x = middle, y = crown, s = 1 is a head of 24
export function headBack(p, x, y, s, { coat = COAT, hair = HEAD, look = 0, light = [0, -0.6, 0.5], amb = 0.1, gain = 0.75, collar = true, smile, messy, skin = FLESH, ears } = {}) {
  const P = (a) => a.map(([u, v, k]) => [x + u * s * (look || 1), y + v * s, k]), L = { light, amb, gain };
  if (look) {
    form(p, P([[-6, 18], [6, 18], [7, 31], [-8, 31]]), skin, { ...L, r: 5 * s, gain: gain * 0.7 });
    form(p, P([[-7, 3], [2, -1], [7.6, 2.6], [9, 8], [8.6, 10.4], [12.6, 15, 1], [10, 16.8], [11, 18.6], [9.8, 19.8], [10.8, 21.4], [9.2, 25], [4, 25], [-2, 21], [-6, 14]]), skin, { ...L, r: 6 * s, amb: amb + 0.08 });
    form(p, P([[7.6, 1], [2, -3.5], [-7, -2], [-11, 6], [-10.5, 17], [-5, 22], [-2.4, 18], [-1.4, 11], [2.4, 7, 1], [5, 4], [9.6, 5.6, 1]]), hair, { ...L, r: 6 * s, tex: strands(0.4, 1.5 / s, 0.09) });
    if (messy) for (const t of [[[-9, 3], [-12.5, 0, 1], [-5, -2]], [[-5, -2], [-5, -5, 1], [3, -3]], [[-10, 9], [-14, 9, 1], [-9, 15]], [[-9, 17], [-12, 22, 1], [-4, 21]], [[1, -3], [9, 0], [11, 6, 1], [7, 5], [4, 5]], [[-2, 8], [1, 13, 1], [-4, 14]]]) form(p, P(t), hair, { ...L, r: 3 * s, amb: amb + 0.12 });
    const e = (u, v, w, c) => { const W = Math.max(1, Math.round(w * s)); p.rect(look > 0 ? Math.round(x + u * s) : Math.round(x - u * s) - W + 1, Math.round(y + v * s), W, 1, c); };
    e(5.6, 10.8, 3, C.ink); e(7, 11.8, 1.2, C.ink); e(5.2, 8, 3.8, C.ink); e(smile ? 6 : 7.6, 20.1, smile ? 4.4 : 3, C.red0); if (smile) e(5.4, 19.2, 1, C.red0);
  } else {
    for (const d of [-1, 1]) form(p, P((ears === "elf" ? [[9, 9], [18, 2, 1], [13, 13], [9, 16]] : ears === "big" ? [[9, 7], [15, 6.5], [15.4, 12], [12, 17], [9, 17]] : [[9.5, 9], [11.6, 10], [11, 15], [9, 16]]).map(([u, v, k]) => [u * d, v, k])), skin, { ...L, r: 2, amb: amb + (ears ? 0.12 : 0) });
    form(p, P([[-6, 17], [6, 17], [7, 29], [-7, 29]]), skin, { ...L, r: 4 * s });
    form(p, P([[0, -2.5], [7, 0], [10.5, 7], [10, 15], [6, 21.5], [0, 23], [-6, 21.5], [-10, 15], [-10.5, 7], [-7, 0]]), hair, { ...L, r: 8 * s, tex: strands(0.12, 1.4 / s, 0.09) });
  }
  if (collar === "shirt") form(p, P([[-8, 27], [-8, 21], [0, 20], [8, 21], [8, 27], [0, 29]]), coat, { ...L, r: 3 * s, amb: 0.3 });
  else if (collar) form(p, P(look ? [[-10.5, 32], [-10.5, 23], [-4, 22], [6, 26], [10, 26], [10.5, 32], [0, 34]] : [[-10, 31], [-10.5, 20], [-4, 18.5], [4, 18.5], [10.5, 20], [10, 31], [0, 33]]), coat, { ...L, r: 4 * s, amb: amb + 0.08 });
}

const SUN = { x: 160, y: 88 }, HZ = 92;
function sky(p) {
  const R = mix("night1 night2 night3 night4 mist sea4 foam lamp4 white"), LIT = mix("plum1 plum2 plum3 red3 skin3 lamp3 lamp4");
  for (let y = 0; y < HZ; y++) for (let x = 0; x < 320; x++) {
    const dx = (x - SUN.x) / 210, dy = (y - SUN.y) / 92, q = clamp(1 - Math.hypot(dx, dy)), n = (X, Y) => noise(X / 58 + 3, Y / 9 + 1) * 0.6 + noise(X / 19 + 8, Y / 4) * 0.4, a = n(x, y), c = clamp((a - 0.53) * 8);
    if (c > bay(x, y) * 0.9 + 0.05) { const under = clamp((a - n(x + (x < SUN.x ? 3 : -3), y + 2.4)) * 7 + 0.25, 0, 1); p.px(x, y, LIT[step(q * 2.6 + under * 3.4 - 0.4, x, y, 7)]); }
    else p.px(x, y, R[step(q * 8 + (y / HZ) * 0.6, x, y, 9)]);
  }
  p.oval(SUN.x, SUN.y, 11, 11, C.lamp4).oval(SUN.x, SUN.y, 9, 9, C.white);
}
function sea(p) {
  const R = mix("sea0 sea1 sea2 sea3 sea4 skin3 lamp3 lamp4 white");
  for (let y = HZ; y < H; y++) { const d = (y - HZ) / 10 + 1; for (let x = 0; x < 320; x++) {
    const n = noise(x / (7 * d + 3), (26 / d) * 3) * 0.6 + noise(x / (17 * d + 5), (26 / d) * 1.7) * 0.4, s = clamp(1 - Math.abs(x - SUN.x + (noise(y * 0.8, 3) - 0.5) * 12 * d) / (12 + (y - HZ) * 0.7));
    p.px(x, y, R[step(4.1 - (y - HZ) / 24 + (n - 0.5) * 3.2 + (n > 0.4 ? s * 4.6 : s * 1.4), x, y, 9)]);
  } }
}
function far() {
  const p = new Pix(320, H); sky(p); sea(p);
  for (let x = 0; x < 320; x++) { const h = 2 + noise(x / 17, 2) * 6 * clamp(Math.abs(x - SUN.x) / 60 - 0.2); if (Math.abs(x - SUN.x) > 22) p.rect(x, HZ - h, 1, h + 1, Math.abs(x - SUN.x) < 80 ? C.plum2 : C.night3); }
  const f = new Pix(320, H); ferrySide(f, 138, HZ + 4, 22); for (let y = HZ - 7; y < HZ + 7; y++) for (let x = 124; x < 151; x++) if (f.get(x, y) && (y > HZ - 3 || x < 144)) p.px(x, y, f.get(x, y));
  for (let i = 0; i < 13; i++) p.rect(141 + i * 0.7, HZ - 8 - i * 0.8 - Math.sin(i / 2), i < 5 ? 2 : 3, 1, i < 5 ? C.plum2 : i < 9 ? C.plum3 : C.skin3); // smoke
  // without them
  for (const [x, y, w] of [[92, 34, 5], [104, 28, 6], [82, 25, 4], [240, 40, 5]]) p.line(x - w, y - 2, x, y, C.night1).line(x, y, x + w, y - 3, C.night1).px(x, y + 1, C.night1);
  return p;
}
const EDGE = 128;
function dock() {
  const p = new Pix(NEAR, H), L = [{ x: SUN.x + 8, y: EDGE - 4, r: 150, s: 0.42, sq: 1.5 }], g = ground({ vx: SUN.x + 8, vy: 62, k: 6.4, rows: 5, base: 1.9 });
  fill(p, 0, EDGE + 3, NEAR, H - EDGE - 3, (x, y) => { const wet = clamp((noise(x / 25 + 2, y / 6) - 0.45) * 5), m = Math.abs(x - SUN.x - 8) / 60; return tone(M.wood, g(x, y) + wet * 0.7, warmth(L, x, y) + wet * clamp(1 - m) * 0.55, x, y); });
  p.rect(0, EDGE - 2, NEAR, 6, C.ink); fill(p, 0, EDGE - 1, NEAR, 3, (x, y) => tone(M.wood, y === EDGE - 1 ? 3 : 1.6, y === EDGE - 1 ? 0.75 : 0.3, x, y));
  for (const x of [54, 288]) { p.rect(x - 8, EDGE - 21, 17, 24, C.ink).oval(x, EDGE - 21, 10, 4, C.ink); form(p, (m) => m.rect(x - 6, EDGE - 18, 13, 20, 1), M.wood[0], { r: 6, light: [x < 168 ? 0.8 : -0.8, -0.3, 0.4] }); p.oval(x, EDGE - 22, 9, 3, C.stone2).rect(x - 7, EDGE - 25, 15, 1, C.lamp4).rect(x < 168 ? x + 6 : x - 7, EDGE - 17, 1, 17, C.lamp2); for (const y of [EDGE - 11, EDGE - 8]) rope(p, x - 7, y, x + 7, y + 1, 1, C.wood4, C.wood1); }
  // long shadows, coming our way
  for (let y = EDGE + 30; y < H; y++) for (const [a, w] of [[116, 40], [226, 42]]) for (let x = a - w; x < a + w; x++) if (bay(x, y) < 0.7) p.px(x, y, p.get(x, y) === C.ink ? C.ink : C.wood0);
  return p;
}
const SALT = [mix("ink wood0 stone1 stone2 stone3 stone4 stone5"), mix("ink wood1 wood2 wood3 wood4 wood5 lamp4")];
function salt(o, x, y, w, h, d) { // a full sack that has been sat on. x,y = bottom middle, d = the side the sun is on (0: both)
  const p = new Pix(NEAR, H), P = (a) => a.map(([u, v, k]) => [x + (u * w) / 2, y - v * h, k]);
  form(p, P([[-0.9, 0], [-1, 0.35], [-0.88, 0.8], [-0.4, 0.97], [0.3, 0.94], [0.88, 0.82], [1, 0.4], [0.92, 0], [0, -0.05]]), SALT[d ? 0 : 1], { r: 13, light: [d * 0.6, -0.75, 0.35], amb: 0.1, gain: 0.85, tex: (X, Y) => (noise(X / 7, Y / 11 + x) - 0.5) * 0.34 + ((X + Y) % 3 === 0 ? -0.05 : 0) });
  for (let i = -0.7; i < 0.75; i += 0.13) p.rect(x + (i * w) / 2, y - h * 0.62 + i * i * 5, 3, 1, C.red1); // stitching
  rimlight(p, d, -1, C.lamp3, y - h * 0.5); o.put(p, 0, 0);
}
const SHIRT = mix("stone0 stone1 stone2 stone3 stone4 stone5 lamp4");
const TICKET = { x: 147, y: 136 }; // in the scene
function ticket(lift) { // four words on it, too small to be anybody's business
  const p = new Pix(36, 18), t = lift ? 4 : 0;
  p.poly([[1, 5], [26, 2], [33 - t, 13 - t], [5, 16]], C.ink).poly([[2, 5], [26, 3], [32 - t, 12 - t], [6, 15]], (x, y) => (x > 25 + (y - 3) * 0.6 ? C.lamp4 : C.white));
  p.line(6, 15, 31 - t, 12 - t, C.wood4).line(8, 8, 11, 8, C.night2).line(14, 7, 20, 6, C.night2).line(9, 12, 14, 11, C.night2).line(17, 11, 22, 10, C.night2);
  if (lift) p.line(26, 3, 28, 8, C.wood5);
  return p;
}
function people(look) {
  const me = youOf(look), shirt = me.shirt;
  const o = new Pix(NEAR, H);
  salt(o, 104, 184, 92, 42, 1); salt(o, 236, 184, 94, 42, -1); salt(o, 170, 186, 66, 46, 0);
  const body = (x, y, s, coat, d, opt) => { // sitting: a coat that spreads over the sack. d = which side the sun is
    const T = opt.tall || 1, w = opt.wide || 1; y += 88 * s * (1 - T); // everybody sits on the same sack
    const p = new Pix(NEAR, H), P = (a) => a.map(([u, v, k]) => [x + u * s * w, y + v * s * T, k]), L = { light: [d * 0.65, -0.5, 0.3], amb: opt.shirt ? 0.16 : 0.07, gain: opt.shirt ? 0.7 : 0.8 }, m = opt.shirt ? 0.92 : 1;
    form(p, P(opt.shirt ? [[0, 23], [9, 26], [18, 31], [20, 44], [16, 66], [17, 84], [0, 87], [-17, 84], [-16, 66], [-20, 44], [-18, 31], [-9, 26]] : [[0, 23], [9, 26], [20, 32], [22, 46], [20, 62], [26, 80], [29, 88], [0, 92], [-29, 88], [-26, 80], [-20, 62], [-22, 46], [-20, 32], [-9, 26]]), coat, { ...L, r: 12 * s, tex: (X, Y) => (opt.shirt ? (noise(X / 5, Y / 13) - 0.5) * 0.3 : Math.abs(X - x) < 1 && Y > y + 38 * s ? -0.16 : Y > y + 62 * s ? Math.sin((X - x) / s / 3.2) * 0.1 : 0) });
    if (opt.shirt) { // braces, and trousers to hold up
      form(p, P([[-17, 77], [0, 79], [17, 77], [22, 86], [21, 93], [0, 95], [-21, 93], [-22, 86]]), BLACK, { ...L, r: 6 }); for (const k of [-1, 1]) for (let i = 0; i < 50 * s * T; i++) p.rect(x + k * Math.max(0, 11 - i / s / T * 0.42) * s - 1, y + 28 * s * T + i, 3, 1, C.wood1).px(x + k * Math.max(0, 11 - i / s / T * 0.42) * s + 1, y + 28 * s * T + i, C.wood3); p.rect(x - 2, y + 53 * s * T, 5, 4, C.wood4);
    }
    for (const k of [-1, 1]) form(p, P(k === opt.reach ? [[13, 32], [21, 34], [28, 52], [35, 71], [30, 76], [21, 62], [15, 50]].map(([u, v]) => [u * k, v]) : [[13, 32], [21, 34], [26, 50], [22, 68], [14, 72], [15, 54]].map(([u, v]) => [u * k * m, v])), coat, { ...L, r: 5 * s });
    if (opt.reach) form(p, P([[29, 73], [35, 70], [41, 74], [40, 78], [31, 78]].map(([u, v]) => [u * opt.reach, v])), FLESH, { ...L, r: 3, amb: 0.3 });
    headBack(p, x, y, s * (1 + T) / 2, { ...L, amb: 0.07, gain: 0.8, coat, ...opt }); rimlight(p, d, -1, C.lamp4, y + 64 * s); o.put(p, 0, 0);
  };
  body(110, 50, shirt ? 1.34 : 1.3, shirt ? COAT : TEAL, 1, { hair: BLACK, look: 1, reach: 1, smile: true, messy: true });
  body(230, 46, 1.36, shirt ? SHIRT : COAT, -1, { hair: me.hair, skin: me.skin, ears: me.ears, tall: me.tall, wide: me.wide, shirt, ...(shirt ? { collar: "shirt" } : {}) });
  o.put(ticket(false), TICKET.x + 8, TICKET.y); o.line(186, 152, 192, 149, C.ink).line(185, 151, 191, 148, C.red2).px(184, 152, C.wood5); // a stub of pencil
  return o;
}
// a breath in cold air, k = 0 (none) to 4
export function breath(k, left) { const p = new Pix(22, 16); if (k > 0) p.dither(0, 0, 22, 16, C.mist, (x, y) => (1 - Math.hypot((x - 4 - k * 3) / (3 + k * 2.4), (y - 13 + k * 2) / (2 + k * 1.3))) * (1 - k * 0.2)); return left ? new Pix(22, 16).put(p, 0, 0, true) : p; }
function gull(up) { const p = new Pix(17, 8), k = up ? 0 : 6; return p.line(1, k, 8, 4, C.night1).line(8, 4, 15, k, C.night1).line(2, k + (up ? 1 : 0), 8, 5, C.night0).px(8, 5, C.night0); }
export default {
  id: "four", w: 320, h: H, focus: 162,
  layers: (look) => [{ pix: far(), depth: 0 }, { pix: dock(), depth: 0.4 }, { pix: people(look), depth: 0.8 }],
  lights: () => [{ x: SUN.x, y: SUN.y, r: 84, c: "#ffcb62", a: 0.35 }, { x: SUN.x, y: 120, r: 50, c: "#ec7f62", a: 0.25 }],
  water: { x0: 0, x1: 320, y0: HZ + 8, y1: 126 }, rain: false,
  moves: () => [{ frames: [ticket(false), ticket(false), ticket(false), ticket(true), ticket(false), ticket(true)], x: TICKET.x, y: TICKET.y, ms: 420, depth: 0.8 }, { frames: [gull(true), gull(false)], x: 158, y: 24, ms: 380, depth: 0 }],
};

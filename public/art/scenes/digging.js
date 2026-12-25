// The whole Lane at the gate, taking a wreck out of it by hand. Shovels, chairs, frying pans, fingers.
import { Pix, C, M, fill, tone, warmth, hash, noise, clamp, bay, blocks, planksV, planksH, sky, water, halo, lantern, ring } from "../harbour.js";
import { mix, dab, person, anybody, chair, CLOTHES } from "./arrive.js";

const W = 320, H = 180, O = 8, TOP = 50, BASE = 116, GX = 186; // top of the wall, foot of the wall, middle of the gate
const LIGHTS = [{ x: 146, y: 92, r: 88, s: 0.95 }, { x: 240, y: 104, r: 64, s: 0.75 }, { x: 60, y: 118, r: 62, s: 0.6 }], NL = LIGHTS.map((l) => ({ ...l, x: l.x + O })), wm = (x, y) => warmth(NL, x, y);

function far() {
  const p = new Pix(W, H); sky(p, 34, { moon: { x: 206, y: 13, r: 9, glow: 120 }, seed: 5, cover: 0.5, base: 0.1, stars: 40 });
  water(p, 0, 30, W, 26, { base: 2.1, shine: [{ x: 206, w: 44, s: 1.1, len: 60 }], horizon: 26, far: 1.2 }); p.rect(0, 30, W, 1, C.night3); p.rect(0, 56, W, H - 56, C.ink);
  for (let x = 0; x < W; x++) { const n = noise(x / 8, 3); p.px(x, TOP - 2 - n * 3, C.sea4); if (n > 0.45) p.px(x, TOP - 3 - n * 3, C.foam); }
  return p;
}
const bez = (a, b, c, t) => [0, 1].map((i) => a[i] * (1 - t) ** 2 + 2 * b[i] * t * (1 - t) + c[i] * t * t);
const sheer = (t) => bez([132, 94], [196, 92], [258, 30], t), keel = (t) => bez([150, 138], [226, 136], [256, 42], t), on = (t, v) => { const a = sheer(t), b = keel(t); return [a[0] + (b[0] - a[0]) * v + O, a[1] + (b[1] - a[1]) * v]; };

function yard() {
  const p = new Pix(336, H), bl = blocks(22, 10, 2.2, 1.3);
  fill(p, 0, TOP, 336, BASE - TOP + 4, (x, y) => { const wet = noise(x / 4.2, 9) > 0.66 && y < TOP + 10 + noise(x / 13, 4) * 60; return y < TOP + 1 ? C.stone5 : y === TOP + 6 ? C.ink : tone(M.stone, bl(x, y) + (y < TOP + 6 ? 1.3 : 0) - (wet ? 1 : 0) - (y - TOP) / 70, wm(x, y) * 0.8, x, y); });
  for (const x of [98, 292]) for (let y = TOP; y < BASE; y++) for (let i = 0; i < 3; i++) if (hash(x + i, y >> 2) > 0.35) p.px(x + i, y, i ? C.sea3 : C.sea4);
  // the last two houses of the Lane, doors still open behind them
  for (const [x, w, e, d] of [[-4, 40, 62, 12], [40, 44, 70, 14]]) {
    p.rect(x - 1, e, w + 2, BASE - e + 2, C.ink); fill(p, x, e, w, BASE - e + 1, (X, Y) => tone(x < 0 ? M.brick : M.plaster, (x < 0 ? blocks(8, 4, 2, 1)(X, Y) : 2 + (noise(X / 8, Y / 6) - 0.5) * 1.6) - clamp((e + 8 - Y) / 6), wm(X, Y) + Math.max(0, 1 - Math.hypot(X - x - d - 7, Y - BASE + 16) / 26) * 0.5, X, Y));
    p.poly([[x - 5, e + 2], [x + 5, e - 20], [x + w - 5, e - 20], [x + w + 5, e + 2]], (X, Y) => (Y > e ? C.ink : Y < e - 18 ? C.night4 : tone(M.slate, 2 + (hash((X / 6 + ((Y >> 2) & 1) * 0.5) | 0, Y >> 2) - 0.5) * 1.2 - ((Y & 3) === 3 ? 0.9 : 0), 0, X, Y)));
    fill(p, x + d - 2, BASE - 39, 19, 40, () => C.wood2); fill(p, x + d, BASE - 37, 15, 38, (X, Y) => mix("lamp1 lamp2 lamp3 lamp4 white")[dab(3.5 - Math.hypot((X - x - d - 7) / 8, (Y - BASE + 22) / 18) * 1.9, X, Y, 5)]); p.poly([[x + d + 15, BASE - 38], [x + d + 23, BASE - 34], [x + d + 23, BASE + 3], [x + d + 15, BASE]], x < 0 ? C.sea3 : C.red2).line(x + d + 23, BASE - 34, x + d + 23, BASE + 2, C.lamp3);
  }
  // ground: mud and an inch of water, all of it full of lamps
  const FL = [...NL.map((l) => ({ ...l, y: l.y + 40, r: l.r * 1.25, sq: 1.7 })), { x: 70, y: 128, r: 40, s: 0.6, sq: 2 }];
  for (let y = BASE; y < H; y++) for (let x = 0; x < 336; x++) { const d = (y - 96) / 20, n = noise(x / (7 * d + 3), 60 / d + y / 5) * 0.65 + noise(x / (18 * d), y / 2.4) * 0.35, w = warmth(FL, x, y); if (n > 0.55) p.px(x, y, w > 0.2 + bay(x, y) * 0.15 ? mix("lamp0 lamp1 lamp2 lamp3 lamp4")[dab((n - 0.5) * 7 + w * 2.6, x, y, 5)] : mix("night0 sea0 sea1 night3 night4")[dab((n - 0.5) * 9, x, y, 5)]); else p.px(x, y, w > 0.13 + bay(x, y) * 0.12 ? mix("wood0 wood1 lamp0 wood2 wood3 wood4")[dab(0.5 + w * 3.6 + (n - 0.4) * 5, x, y, 6)] : mix("ink stone0 night1 stone1")[dab(0.5 + (n - 0.2) * 5, x, y, 4)]); }
  // the gate, hauled right up and hanging
  const cx = GX + O; p.rect(cx - 52, 26, 104, 92, C.ink); for (let y = 28; y < BASE + 4; y++) for (let x = cx - 50; x < cx + 50; x++) { const a = Math.abs(x - cx); if (a > 36) p.px(x, y, tone(M.stone, blocks(14, 11, 2.8, 1.6)(x, y) - (a > 48 ? 1 : 0), wm(x, y), x, y)); else p.px(x, y, y < 84 ? C.ink : C.sea1); }
  p.rect(cx - 58, 20, 116, 10, C.ink); fill(p, cx - 57, 21, 114, 8, (x, y) => tone(M.wood, planksH(8, 2.4, 21)(x, y) + (y < 23 ? 1.4 : 0), wm(x, y + 30), x, y)); for (const s of [-24, 24]) { p.oval(cx + s, 25, 9, 9, C.ink); ring(p, cx + s, 25, 8, 8, C.stone4, C.stone2, 2); p.rect(cx + s - 7, 25, 15, 1, C.stone3).rect(cx + s, 18, 1, 15, C.stone3); }
  p.rect(cx - 37, 34, 74, 24, C.ink); fill(p, cx - 36, 35, 72, 22, (x, y) => tone(M.wood, planksV(12, 2.7, cx - 36)(x, y), wm(x, y), x, y)); for (const y of [39, 50]) { p.rect(cx - 37, y, 74, 5, C.ink).rect(cx - 36, y, 72, 3, C.stone2).rect(cx - 36, y, 72, 1, C.stone4); }
  for (let y = 58; y < BASE + 12; y++) for (let x = cx - 35; x < cx + 35; x++) { const n = noise(x / 2.4, y / 14 - 4) + (hash(x, y >> 2) - 0.5) * 0.25; p.px(x, y, y < 66 ? C.ink : n > 0.66 ? C.foam : n > 0.5 ? C.sea4 : n > 0.35 ? C.sea3 : C.sea2); }
  return p;
}
function wreck(p) {
  const run = (a, b, c, t0 = 0, t1 = 1) => { const u = [], v = []; for (let i = 0; i <= 14; i++) { const t = t0 + ((t1 - t0) * i) / 14; u.push(on(t, a)); v.unshift(on(t, b)); } p.poly([...u, ...v], c); }, wood = (v) => (x, y) => tone(M.wood, v + (noise(x / 9, y / 2.2) - 0.5) * 1.5, wm(x, y), x, y);
  // ribs, standing up out of her
  for (let i = 0; i < 9; i++) { const [x, y] = on(i * 0.085, 0), h = 34 - Math.abs(i - 3) * 4 + hash(i, 4) * 7; for (let k = 0; k < h; k++) { const X = x - Math.sin((k / h) * 1.7) * (6 - i), Y = y - k; p.rect(X - 1, Y, 5, 1, C.ink).rect(X, Y, 2, 1, tone(M.wood, 4 - k / h, wm(X, Y), X | 0, Y | 0)).px(X + 2, Y, C.wood1); } }
  run(-0.07, 1.06, C.ink); run(0, 0.13, wood(4.6)); run(0.16, 0.34, (x, y) => (noise(x / 5, y / 3) > 0.68 ? C.wood3 : wm(x, y) > 0.2 + bay(x, y) * 0.3 ? C.red2 : C.red1)); for (let k = 0; k < 4; k++) run(0.37 + k * 0.16, 0.51 + k * 0.16, wood(3.5 - k * 0.45));
  // the hole they have made in her
  const [hx, hy] = on(0.3, 0.6); p.poly([[hx - 21, hy - 8], [hx - 8, hy - 15], [hx + 2, hy - 9], [hx + 14, hy - 13], [hx + 20, hy + 2], [hx + 9, hy + 12], [hx - 3, hy + 6], [hx - 14, hy + 13]], C.ink).poly([[hx - 15, hy - 5], [hx - 6, hy - 9], [hx + 12, hy - 7], [hx + 14, hy + 2], [hx - 8, hy + 5]], C.lamp0); for (const [a, b, c, d] of [[-20, -8, -25, -13], [14, -13, 19, -20], [20, 2, 27, 4], [-3, 6, -5, 12]]) p.line(hx + a, hy + b, hx + c, hy + d, C.wood5).line(hx + a + 1, hy + b, hx + c + 1, hy + d, C.wood3);
  const [nx, ny] = on(0.72, 0.36); p.rect(nx - 7, ny - 2, 15, 7, C.ink).rect(nx - 6, ny - 1, 13, 5, C.stone4); // the nameplate; no name
  for (let i = 0; i < 34; i++) { const x = 146 + O + hash(i, 71) * 84, y = 124 + hash(i, 72) * 12; p.rect(x, y, 3 + hash(i, 73) * 8, 1, i & 1 ? C.foam : C.sea4); }
}
const tool = { // what they have brought. All of it in 44ths of a person, from the feet
  shovel: { lean: 5, step: 1, R: [15, -15], L: [8, -21], over: (p, X, Y, s) => { p.line(X(5), Y(-25), X(22), Y(-7), C.wood5).line(X(5), Y(-24), X(22), Y(-6), C.wood2); p.poly([[X(20), Y(-9)], [X(24), Y(-10)], [X(30), Y(-2)], [X(25), Y(0)]], C.stone4).line(X(24), Y(-10), X(30), Y(-2), C.lamp3); } },
  pan: { lean: 8, step: 1, R: [17, -14], L: [13, -17], over: (p, X, Y, s) => { p.line(X(15), Y(-14), X(20), Y(-9), C.stone3); p.oval(X(25), Y(-6), Math.max(2, Math.round(6 * s)), Math.max(1, Math.round(3 * s)), C.ink).oval(X(25), Y(-7), Math.max(2, Math.round(5 * s)), Math.max(1, Math.round(2 * s)), C.stone1).rect(X(21), Y(-9), Math.round(7 * s), 1, C.lamp3); } },
  hands: { lean: 9, step: 1.2, R: [18, -11], L: [15, -8] },
  heave: { lean: -4, step: 1.2, R: [10, -25], L: [11, -20], over: (p, X, Y) => { for (let k = 0; k < 3; k++) p.line(X(5), Y(-19) + k, X(30), Y(-27) + k, [C.wood5, C.wood3, C.wood1][k]); } },
  chair: { lean: 1, step: 0.8, R: [11, -36], L: [8, -34], over: (p, X, Y, s) => chair(p, X(13), Y(-33), 21 * s, CLOTHES[9], true) },
  lamp: { step: 0.4, R: [11, -39], over: (p, X, Y, s) => { const k = Math.max(3, Math.round(6 * s)); p.rect(X(11) - 1, Y(-38) - 1, k + 2, k + 4, C.ink).rect(X(11), Y(-37), k, k, C.lamp4).rect(X(11), Y(-37) + k - 1, k, 1, C.lamp2); } },
  pass: { lean: 1.5, step: 0.5, R: [14, -24], L: [13, -21] },
};
const LINE = [[136, 131, 38], [118, 135, 40], [99, 140, 42], [79, 146, 45], [57, 152, 48], [33, 159, 52]];
const one = (p, x, y, h, i, t, flip, o = {}) => { const a = { ...anybody(i), coat: CLOTHES[(i * 7 + (i >> 3)) % 10] }, l = LIGHTS.reduce((b, c) => (Math.hypot(c.x - x, c.y - y) < Math.hypot(b.x - x, b.y - y) ? c : b)), side = Math.sign(l.x - x) || 1, far = Math.hypot(l.x - x, (l.y - y + h / 2) * 1.3); for (let k = -h * 0.24; k < h * 0.24; k++) for (let j = 0; j < 3; j++) if (bay(x + k, y + j) > 0.35) p.px(x + O + k, y + j, C.wood0); person(p, x + O, y + 1, h, { view: "side", ...a, light: [side * 0.8, -0.45], v: clamp(0.5 - far / 260, 0.24, 0.46), rim: far < 34 ? C.lamp3 : far < 62 ? C.lamp2 : C.lamp1, flip, ...tool[t], ...o }); };
function crowd(p) {
  // on top of her, against the sea
  const top = (t, h, i, k, flip, o) => { const [x, y] = on(t, 0); one(p, x - O, y + 1, h, i, k, flip, { v: 0.3, rim: C.lamp2, ...o }); };
  top(0.93, 34, 61, "lamp", true); top(0.74, 34, 62, "shovel", true); top(0.58, 35, 63, "heave", false); top(0.4, 35, 66, "hands", true);
  // more of them along the wall, black against the water, handing things down
  [[100, "pass"], [113, "chair"], [124, "hands"], [266, "shovel"], [280, "pass"], [296, "chair"], [308, "lamp"]].forEach(([x, t], i) => person(p, x + O, TOP + 1, 21 + hash(i, 6) * 3, { view: "side", ...anybody(i + 20), ...tool[t], coat: CLOTHES[0], hair: CLOTHES[0], hat: null, skin: CLOTHES[0], v: 0.05, light: [0, -0.6], rim: C.night4, line: 0, flip: i % 2 === 1 }));
  // at the gate
  one(p, 112, 121, 32, 81, "chair", false); one(p, 128, 122, 33, 82, "pan", false); one(p, 236, 124, 34, 83, "shovel", true); one(p, 252, 126, 34, 84, "hands", true); one(p, 222, 128, 36, 87, "pan", true); one(p, 158, 131, 37, 86, "shovel", false); one(p, 206, 134, 39, 88, "chair", true);
  // the chain, hand to hand, away down the street
  LINE.forEach(([x, y, h], i) => one(p, x, y, h, 90 + i, i % 3 === 2 ? "chair" : "pass", i % 2 === 1 && i !== 5));
  LINE.slice(0, -1).forEach(([x, y, h], i) => { const [a, b, g] = LINE[i + 1], mx = (x + a) / 2 + O, my = (y + b) / 2 - ((h + g) / 2) * 0.5; if (i % 2 === 0) for (let k = 0; k < 4; k++) p.line(mx - 13, my + 3 + k, mx + 13, my - 2 + k, [C.lamp3, C.wood4, C.wood2, C.ink][k]); });
  // Odd, by the crank, waiting for them to be out of the way
  const px = 281 + O; p.rect(px - 1, 104, 9, 32, C.ink); fill(p, px, 105, 7, 30, (x, y) => tone(M.wood, planksV(4, 2.5, px)(x, y), wm(x, y), x, y)); p.rect(px - 3, 101, 13, 4, C.ink).rect(px - 2, 102, 11, 1, C.wood5); p.rect(px - 11, 108, 13, 4, C.ink).rect(px - 11, 109, 13, 2, C.stone4).rect(px - 14, 105, 4, 10, C.ink).rect(px - 13, 106, 2, 8, C.red2);
  one(p, 262, 140, 42, 1, "pass", false, { coat: CLOTHES[7], legs: CLOTHES[6], skirt: 12, hair: mix("stone2 stone4 stone5 white white"), hat: { k: "brim", r: CLOTHES[7] }, R: [10, -28], L: [-2, -20], lean: 0, step: 0.2, v: 0.5 });
  one(p, 146, 158, 33, 115, "lamp", true, { skirt: 11, coat: CLOTHES[4], hair: mix("red0 lamp0 lamp1 lamp2 lamp3"), hat: null }); // the girl
  one(p, 104, 165, 52, 117, "heave", true);
}
function lamps(p) { for (const [x, y, h] of [[146, 92, 40], [240, 104, 26], [60, 118, 28]]) { halo(p, x + O, y, 15, 0.5); p.rect(x + O, y - 11, 1, h + 14, C.ink).rect(x + O - 5, y - 11, 11, 2, C.ink); lantern(p, x + O, y - 1); } }
// the nearest ones really dig
const BUSY = [[182, 154, 47, 104, "shovel", false, { hat: null, hair: mix("ink wood0 wood1 wood2 wood3"), coat: CLOTHES[2], scarf: CLOTHES[1], skirt: 5 }], [232, 158, 49, 112, "pan", true], [66, 170, 54, 126, "hands", true]];
const busy = ([x, y, h, i, t, flip, more]) => [0, 1, 2, 1].map((f) => { const p = new Pix(108, 84), T = tool[t], k = [0, 2, 4][f]; const q = new Pix(336, H); one(q, x, y, h, i, t, flip, { ...more, lean: T.lean - k * 0.8, R: [T.R[0] - k * 0.6, T.R[1] - k], L: [T.L[0] - k * 0.6, T.L[1] - k], over: T.over && ((g, X, Y, s) => T.over(g, (a) => X(a - k * 0.6), (b) => Y(b - k), s)) }); for (let j = 0; j < 84; j++) for (let m = 0; m < 108; m++) p.px(m, j, q.get(x - 54 + O + m, y - 74 + j)); return p; });
function middle() { const p = yard(); wreck(p); lamps(p); crowd(p); return p; }
function near() {
  const p = new Pix(336, H), dark = mix("ink ink ink night0 stone0"), o = { light: [0.7, -0.5], v: 0.18, rim: C.lamp1, skin: dark, hair: dark, legs: dark, coat: dark };
  person(p, 12, 236, 112, { ...o, view: "back", hat: { k: "brim", r: dark }, skirt: 8, wide: 0.9, R: [9.5, -15.5], L: [-9.5, -15.5] });
  person(p, 334, 238, 112, { ...o, view: "back", light: [-0.7, -0.5], hat: { k: "shawl", r: dark }, skirt: 12, L: [-9.5, -15.5], R: [9.5, -15.5] });
  return p;
}
export default {
  id: "digging", w: W, h: H, focus: 192,
  layers: () => [{ pix: far(), depth: 0 }, { pix: middle(), depth: 0.35 }, { pix: near(), depth: 1 }],
  lights: () => LIGHTS.map((l, i) => ({ x: l.x, y: l.y, r: [70, 48, 44][i], c: "#ffcb62", a: 0.45, flicker: true })),
  water: { y0: 31, y1: TOP - 5, x0: 0, x1: 126 }, rain: false,
  moves: () => BUSY.map((b, i) => ({ frames: busy(b), x: b[0] - 54, y: b[1] - 74, ms: 260 + i * 50, depth: 0.35 })),
};

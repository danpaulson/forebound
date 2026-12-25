// The harbour wall at night. The sea on the far side, high and bright; the town on the near side, low and warm.
import { Pix, C, M, lit, fill, tone, warmth, hash, noise, clamp, bay, planksV, blocks, slates, setts, sky, water, halo, lantern, lampPost, win, rope, ring, farBank } from "../harbour.js";

const W = 480, H = 180, HZ = 72, TOP = 101, FOOT = 116, IN = 152; // horizon, top and foot of the sea parapet, inner kerb
const MOON = { x: 172, y: 27, r: 13, glow: 150 };
const POSTS = [66, 262, 430];
const LAMPS = POSTS.map((x) => ({ x, y: 58, r: 84, s: 0.85 }));
const STREETS = [28, 118, 205, 300, 376, 462]; // where the lit streets are between the roofs below

function back(look) {
  const p = new Pix(W, H);
  sky(p, HZ, { moon: MOON, seed: 21, cover: 0.51, base: 0.2, stars: 150 });
  const L = farBank(p, 300, W, HZ, 12), shine = [{ x: MOON.x, w: 30, s: 1.05, len: 70 }, ...L.map((x) => ({ x, w: 1.6, s: 0.8, warm: true, len: 12 }))];
  // her son's window, over at the shipyard: the one that is a little brighter
  p.rect(394, HZ - 7, 3, 3, C.lamp4).rect(393, HZ - 8, 5, 1, C.night0); shine.push({ x: 395, w: 2.6, s: 1, warm: true, len: 24 });
  if (look.minute >= 240) for (let i = -1; i <= 1; i++) shine.push({ x: 334 + i * 6, w: 3, s: 0.9, warm: true, len: 16 });
  water(p, 0, HZ, W, TOP - HZ + 2, { base: 1.75, shine, horizon: HZ - 5 }); p.rect(0, HZ, W, 1, C.sea1); for (let x = 130; x < 216; x++) if (hash(x >> 2, 3) > 0.35) p.px(x, HZ, C.foam);
  if (look.minute >= 240) { p.poly([[320, 73], [349, 73], [346, 77], [323, 77]], C.ink).rect(324, 68, 20, 5, C.night0).rect(337, 61, 3, 7, C.ink); for (let x = 325; x < 344; x += 3) p.px(x, 70, C.lamp3).px(x + 1, 74, C.lamp2); p.px(319, 72, C.lamp4); }
  // the wall's own long curve, off to the left, carrying its lamps round to the dock
  p.poly([[0, 78], [58, 74], [100, 73], [104, 75], [66, 80], [0, 92]], C.ink); fill(p, 0, 74, 104, 18, (x, y) => (p.get(x, y) === C.ink && y > 74 + (104 - x) * 0.05 ? tone(M.stone, 1.9 + (y < 77 + (104 - x) * 0.03 ? 1.6 : 0) + (noise(x / 5, y) - 0.5), 0, x, y) : p.get(x, y)));
  for (const [x, y, h] of [[12, 81, 17], [34, 79, 13], [51, 77, 10], [76, 75, 7], [86, 74, 6], [94, 74, 5]]) { p.rect(x, y - h, 1, h, C.ink).rect(x - (h > 9 ? 1 : 0), y - h - 1, h > 9 ? 3 : 1, 2, C.lamp3).px(x, y - h - 1, C.lamp4); if (h > 9) halo(p, x, y - h, 6, 0.6); }
  // swell slapping the outside of the wall
  for (let i = 0; i < 60; i++) { const x = hash(i, 41) * W, w = 3 + hash(i, 42) * 12; p.rect(x, TOP - 3 + hash(i, 43) * 3, w, 1, i % 3 ? C.sea3 : C.sea4); }
  // the parapet, higher than a knee and lower than an elbow
  const bl = blocks(24, 8, 2.35, 1.1);
  fill(p, 0, TOP, W, FOOT - TOP, (x, y) => tone(M.stone, y < TOP + 4 ? (y === TOP ? 5.4 : 4) - ((x + 7) % 30 === 0 ? 2 : 0) + (hash(((x + 7) / 30) | 0, 9) - 0.5) + clamp(1 - Math.abs(x - MOON.x) / 90) * 0.8 : y === TOP + 4 ? 0 : bl(x, y) - 0.4, warmth(LAMPS, x, y) * 0.95, x, y));
  for (let i = 0; i < 22; i++) { const x = hash(i, 61) * W, w = 5 + hash(i, 62) * 13; p.rect(x, FOOT - 2, w, 2, C.green0).rect(x + 1, FOOT - 3, w * 0.6, 1, C.green1); }
  // the walk: worn flags, puddles holding the moon
  const FL = LAMPS.map((l) => ({ ...l, y: 121, r: 88, s: 0.62, sq: 1.8 })), g = setts({ vx: 240, vy: 40, k: 3.6, rows: 1.5, base: 2.35 });
  const near = STREETS.map((x) => ({ x, y: 172, r: 40, s: 0.55 }));
  fill(p, 0, FOOT, W, IN - FOOT, (x, y) => {
    let t = g(x, y) + clamp(1 - Math.abs(x - MOON.x) / 120) * 0.5, w = warmth(FL, x, y); const wet = noise(x / 25 + 12, y / 6 + 1), row = noise(x / 9, y * 0.9);
    if (wet > 0.6) { const k = clamp((wet - 0.6) * 9); t += (0.3 + row * 0.7) * k; const m = Math.abs(x - MOON.x + (row - 0.5) * 10) / 30; if (m < 1) t += (1 - m) * 2.6 * k; for (const q of POSTS) { const d = Math.abs(x - q + (row - 0.5) * 8) / 12; if (d < 1) w += (1 - d) * 0.6 * k; } }
    return tone(M.stone, t - (y < FOOT + 3 ? 1.1 : 0), w, x, y);
  });
  // the inner edge, a low kerb with the town's light on its lip, and then nothing
  fill(p, 0, IN, W, 5, (x, y) => tone(M.stone, y === IN ? 4.6 : 3 - (x % 34 === 0 ? 2 : 0) + (hash((x / 34) | 0, 4) - 0.5) * 0.8, warmth(near, x, y) + warmth(FL, x, y - 10) * 0.7, x, y));
  p.rect(0, IN + 5, W, H - IN - 5, C.night0);
  for (const x of POSTS) { lampPost(p, x, 119, 60); halo(p, x, 56, 19, 0.6); }
  // things people leave on a wall: a bench, an iron ring, a lifebuoy
  p.rect(338, 107, 40, 3, C.ink).rect(338, 106, 40, 2, C.wood3).rect(338, 106, 40, 1, C.wood4).rect(338, 98, 40, 3, C.wood2).rect(338, 98, 40, 1, C.wood4).rect(338, 101, 40, 1, C.ink); for (const x of [341, 373]) p.rect(x, 97, 2, 22, C.ink).rect(x, 98, 1, 20, C.stone2); p.dither(339, 117, 40, 3, C.ink, 0.5);
  p.rect(92, 88, 3, 30, C.ink).rect(93, 89, 1, 28, C.stone2); for (let k = 0; k < 3; k++) ring(p, 93, 96, 7 - k, 7 - k, k === 1 ? C.stone5 : C.stone4, C.red2);
  for (const x of [212, 316]) { p.rect(x, 108, 3, 2, C.stone3); ring(p, x + 1, 112, 3, 3, C.stone3, C.stone1); }
  if (!look.f?.gullgone) p.art(228, 94, ["..aa....", ".aaka...", "yaaaaa..", "..aabbb.", "..aaabbk", "...aa...", "...o.o.."], { a: C.stone5, b: C.stone3, k: C.ink, y: C.lamp2, o: C.lamp1 }); // a gull, asleep on one side
  return p;
}
function front() { // the town, below us: ridge after ridge, and the light coming up between
  const p = new Pix(W, H), A = IN + 5;
  fill(p, 0, A, W, H - A, (x, y) => { const w = warmth(STREETS.map((q) => ({ x: q, y: 178, r: 42, s: 1 })), x, y); return w > 0.1 + bay(x, y) * 0.35 ? [C.wood1, C.lamp0, C.lamp1, C.lamp2][clamp(Math.floor(w * 3.4 + bay(x, y) - 0.3), 0, 3)] : y < A + 2 ? C.ink : C.night0; });
  const R = [[-14, 44, 163], [40, 66, 160], [84, 56, 168], [134, 62, 161], [172, 48, 167], [218, 70, 159], [262, 42, 168], [312, 54, 162], [340, 46, 169], [388, 66, 160], [426, 44, 167], [470, 40, 163]];
  R.forEach(([x, w, y], i) => {
    const hip = 9 + (i % 3) * 3, sl = slates(6, 3, 2.2, y, 0.3), glow = STREETS.map((q) => ({ x: q, y: 180, r: 40, s: 0.6 }));
    p.poly([[x + hip - 1, y - 1], [x + w - hip + 1, y - 1], [x + w + 8, H + 6], [x - 8, H + 6]], C.ink).poly([[x + hip, y], [x + w - hip, y], [x + w + 6, H + 6], [x - 6, H + 6]], (X, Y) => (Y === y ? C.night4 : tone(M.slate, sl(X, Y) + 0.7 - (Y - y) / 26, warmth(glow, X, Y) * 0.8, X, Y)));
    const cx = x + (i & 1 ? w - hip - 10 : hip + 3); p.rect(cx - 1, y - 7, 9, 13, C.ink); fill(p, cx, y - 6, 7, 11, lit(M.brick, blocks(4, 3, 2.7, 0.8))); p.rect(cx - 2, y - 8, 11, 2, C.ink).rect(cx - 1, y - 8, 9, 1, C.stone3).rect(cx + 1, y - 10, 2, 2, C.wood2).rect(cx + 4, y - 10, 2, 2, C.wood2);
    if (i % 3 !== 2) { const dx = Math.round(x + w / 2 - 5); p.poly([[dx - 4, y + 8], [dx + 5, y + 1], [dx + 14, y + 8]], C.ink).poly([[dx - 2, y + 7], [dx + 5, y + 2], [dx + 12, y + 7]], C.night3).rect(dx - 1, y + 8, 12, 11, C.ink).rect(dx + 1, y + 9, 8, 8, C.lamp3).rect(dx + 2, y + 10, 4, 4, C.lamp4).rect(dx + 4, y + 9, 1, 8, C.wood1).rect(dx + 1, y + 12, 8, 1, C.wood1); }
  });
  for (const x of STREETS) { p.rect(x, 167, 1, 13, C.ink).rect(x - 1, 164, 3, 4, C.lamp4).rect(x - 1, 163, 3, 1, C.ink).px(x - 1, 167, C.lamp3); halo(p, x, 166, 9, 0.8); }
  return p;
}
export default {
  id: "wall", w: W, h: H, back, front,
  lights: () => [...POSTS.map((x) => ({ x, y: 55, r: 42, c: "#ffcb62", a: 0.5, flicker: true })), { x: MOON.x, y: MOON.y, r: 48, c: "#9db9c2", a: 0.3 }, { x: 118, y: 174, r: 26, c: "#f09a33", a: 0.35 }, { x: 300, y: 174, r: 26, c: "#f09a33", a: 0.35 }],
  water: { x0: 105, x1: 260, y0: HZ + 1, y1: 93 }, // the moon's road; everything in the band moves, so no posts in it
  walk: { x0: 14, x1: 466, y0: 121, y1: 148 }, scale: [0.9, 1], start: { x: 28, y: 138 },
  spots: { exit: { x: 462, y: 136, box: [448, 84, 32, 72] } },
  things: {
    gull: { x: 233, y: 124, box: [225, 91, 16, 13] }, bench: { x: 358, y: 126, box: [337, 96, 43, 23] }, ring: { x: 114, y: 125, box: [85, 87, 17, 31] }, lamps: { x: 80, y: 126, box: [58, 48, 17, 70], also: [[254, 48, 17, 70], [422, 48, 17, 70]] }, moon: { x: 172, y: 126, box: [157, 12, 31, 31] },
    sea: { x: 172, y: 126, box: [104, 73, 196, 28] }, roofs: { x: 190, y: 148, box: [0, 158, 480, 22] }, pier: { x: 30, y: 126, box: [0, 60, 58, 32] }, far: { x: 396, y: 126, box: [300, 46, 180, 27] },
  },
  people: { nell: { x: 58, y: 136 } },
  smoke: [{ x: 98, y: 150 }, { x: 232, y: 149 }, { x: 402, y: 150 }],
};

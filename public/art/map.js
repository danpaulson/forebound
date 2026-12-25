// The chart of Underlow: ink and washes on worn paper. No lettering, the engine adds the names.
import { Pix, C } from "./pix.js";
import { noise, hash, clamp, bay } from "./harbour.js";

const W = 320, H = 180, INK = C.wood0, PEN = C.wood1;
export const places = { bar: { x: 86, y: 76 }, dock: { x: 170, y: 52 }, customs: { x: 240, y: 76 }, ropewalk: { x: 142, y: 124 }, lane: { x: 230, y: 140 } };

// a box seen from a corner above: x = middle, y = foot of the front corner. l, r = how far the two walls run, h = wall height
function box(p, x, y, l, r, h, wall = [C.lamp4, C.wood5]) {
  const a = [[x - l, y - l / 2], [x, y], [x, y - h], [x - l, y - l / 2 - h]], b = [[x, y], [x + r, y - r / 2], [x + r, y - r / 2 - h], [x, y - h]];
  p.poly(a, wall[0]).poly(b, wall[1]); edge(p, a); edge(p, b);
}
const edge = (p, pts, c = INK) => pts.forEach((q, i) => p.line(q[0], q[1], pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1], c));
// a roof with its ridge along the right-hand wall
function roof(p, x, y, l, r, h, up, cols) {
  const e = 2, A = [x - l - e, y - l / 2 - h + 1], B = [x + 1, y - h + 1 + e / 2], D = [x + r + e, y - r / 2 - h + 1], R0 = [x - l / 2, y - l / 4 - h - up], R1 = [x - l / 2 + r + e, y - l / 4 - h - up - r / 2];
  p.poly([[x - l, y - l / 2 - h], [x, y - h], R0], C.lamp4); edge(p, [A, B, R0]);
  p.poly([B, D, R1, R0], (X, Y) => (((Y + (X >> 1)) % 4 === 0) ? cols[0] : bay(X, Y) < 0.3 ? cols[2] : cols[1])); edge(p, [B, D, R1, R0]);
}
const wallAt = (x, y, r, u, v, c, p, w = 2, h = 3) => { for (let i = 0; i < w; i++) p.rect(x + u + i, y - Math.floor((u + i) / 2) - v, 1, h, c); };
const leftAt = (x, y, u, v, c, p, w = 2, h = 3) => { for (let i = 0; i < w; i++) p.rect(x - u - i, y - Math.floor((u + i) / 2) - v, 1, h, c); };
const RED = [C.red0, C.red1, C.red2], SLATE = [C.night2, C.night3, C.night4], TAN = [C.wood2, C.wood3, C.wood4];

export function map() {
  let p = new Pix(W, H);
  // the coast of Underlow: a bowl with a wall round it
  const shore = (x, y) => { const a = Math.atan2((y - 104) * 1.5, x - 160), R = 127 + Math.sin(a * 3 + 1) * 9 + Math.sin(a * 5) * 5 + noise(Math.cos(a) * 5 + 9, Math.sin(a) * 5 + 9) * 12; return R - Math.hypot(x - 160, (y - 101) * 1.9); }; // > 0 is land
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = shore(x, y), n = noise(x / 34, y / 26) * 0.6 + noise(x / 9, y / 8) * 0.4, v = bay(x, y); let c;
    if (s > 0) c = n + v * 0.09 > 0.68 ? C.wood5 : n + v * 0.09 < 0.6 ? C.lamp4 : C.stone5;
    else { const d = -s; c = d < 5 ? C.sea4 : n + v * 0.1 > 0.74 || (d < 12 && v < 1 - (d - 5) / 7) ? C.sea4 : n + v * 0.1 < 0.36 ? C.sea2 : C.sea3; }
    p.px(x, y, c);
  }
  // little waves, the way people draw them when there is a lot of sea to fill
  for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) { const x = i * 14 + (j & 1) * 7 + hash(i, j) * 4 | 0, y = j * 13 + 6 + hash(j, i) * 4 | 0; if (shore(x + 3, y) < -13 && hash(i + 5, j) > 0.3) p.px(x, y, C.sea1).px(x + 1, y - 1, C.sea1).px(x + 2, y - 1, C.sea1).px(x + 3, y, C.sea1).px(x + 4, y - 1, C.sea1).px(x + 5, y - 1, C.sea1).px(x + 6, y, C.sea1).rect(x + 1, y, 2, 1, C.foam); }
  // the wall: two ink lines with stones between them, and lines of shading on the sea side
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const s = shore(x, y); if (s > -1 && s <= 6) { const a = Math.atan2((y - 104) * 1.5, x - 160) * 40; p.px(x, y, s < 0.6 || s > 4.9 ? INK : (Math.floor(a) % 3 === 0 ? PEN : s > 2.6 ? C.stone3 : C.stone4)); } else if (s > 6 && s < 13 && bay(x, y) < 0.42 - (s - 6) / 18) p.px(x, y, C.wood4); }
  // the harbour mouth, and the water that comes in to the dock
  const cut = (x, y) => Math.abs(x - 178 + (y - 30) * 0.2) < 15 + (y > 34 ? (y - 34) * 0.9 : 0) - (y > 46 ? (y - 46) * 2.6 : 0) && y > 14 && y < 58;
  for (let y = 14; y < 60; y++) for (let x = 130; x < 226; x++) if (cut(x, y)) p.px(x, y, shore(x, y) > -2 || p.get(x, y) !== C.sea1 ? (bay(x, y) < 0.35 ? C.sea4 : C.sea3) : p.get(x, y));
  for (let y = 13; y < 61; y++) for (let x = 130; x < 226; x++) if (!cut(x, y) && shore(x, y) > -1 && (cut(x + 1, y) || cut(x - 1, y) || cut(x, y + 1) || cut(x, y - 1))) p.px(x, y, INK);
  // the lane's own channel, from the wall to the sluice
  for (let x = 246; x < 292; x++) { const y = 150 + Math.sin(x / 7) * 1.5 | 0; if (shore(x, y) > 0) p.rect(x, y, 1, 3, C.sea3).px(x, y - 1, INK).px(x, y + 3, INK).px(x, y + 1, x % 5 ? C.sea3 : C.foam); }

  // the ways between, dotted
  const way = (a, b, bend) => { const A = places[a], B = places[b], mx = (A.x + B.x) / 2 + bend[0], my = (A.y + B.y) / 2 + bend[1]; for (let i = 0; i <= 46; i++) { const t = i / 46, x = (1 - t) ** 2 * A.x + 2 * t * (1 - t) * mx + t * t * B.x, y = (1 - t) ** 2 * (A.y + 12) + 2 * t * (1 - t) * my + t * t * (B.y + 12); if (i % 3 !== 2) p.rect(x, y, 2, 1, C.red1); } };
  way("bar", "dock", [0, 20]); way("dock", "customs", [2, 18]); way("bar", "ropewalk", [-14, 14]); way("dock", "ropewalk", [6, 6]); way("ropewalk", "customs", [8, 16]); way("ropewalk", "lane", [0, 16]); way("customs", "lane", [16, 0]);

  // small houses and trees nobody named
  const cot = (x, y, c, s = 1) => { box(p, x, y, 5 * s, 7 * s, 4 * s); roof(p, x, y, 5 * s, 7 * s, 4 * s, 4 * s, c); };
  for (const [x, y, c] of [[50, 104, TAN], [66, 112, RED], [54, 122, SLATE], [80, 116, TAN], [96, 132, RED], [118, 76, SLATE], [128, 92, TAN], [182, 88, RED], [196, 100, TAN], [200, 84, SLATE], [164, 158, SLATE], [128, 152, RED], [108, 148, TAN], [272, 100, RED], [262, 112, TAN], [278, 116, SLATE]]) cot(x, y, c);
  const tree = (x, y) => p.rect(x, y - 2, 1, 3, INK).oval(x, y - 5, 3, 3, INK).oval(x, y - 5, 2, 2, C.green2).px(x - 1, y - 6, C.green3).px(x, y - 7, C.green3).px(x + 1, y - 4, C.green1).px(x + 1, y - 3, C.green1);
  for (const [x, y] of [[62, 92], [74, 130], [44, 112], [116, 106], [210, 92], [286, 104], [146, 160], [84, 142], [214, 158], [106, 92]]) tree(x, y);

  // Half Measure: a fat inn with a hanging sign and a smoking chimney
  { const { x, y } = places.bar, X = x - 3, Y = y + 15; box(p, X, Y, 13, 20, 13); wallAt(X, Y, 20, 3, 9, C.lamp1, p, 3, 4); wallAt(X, Y, 20, 14, 9, C.lamp1, p, 3, 4); wallAt(X, Y, 20, 8, 7, INK, p, 4, 7); leftAt(X, Y, 5, 10, C.lamp1, p, 3, 4); for (const u of [1, 12, 18]) p.line(X + u, Y - u / 2, X + u, Y - u / 2 - 12, PEN); roof(p, X, Y, 13, 20, 13, 10, RED);
    p.rect(X + 8, Y - 38, 5, 9, INK).rect(X + 9, Y - 37, 3, 8, C.red1); for (let i = 0; i < 5; i++) p.oval(X + 12 + i * 3, Y - 41 - i * 2, 1 + (i >> 1), 1, C.stone4);
    p.line(X - 13, Y - 14, X - 21, Y - 14, INK).rect(X - 21, Y - 13, 8, 9, INK).rect(X - 20, Y - 12, 6, 7, C.green1).rect(X - 19, Y - 11, 3, 5, C.lamp2).rect(X - 19, Y - 12, 3, 1, C.white).px(X - 16, Y - 9, C.lamp2); }
  // the dock: planks out over the water, a crane, and the ferry in
  { const { x, y } = places.dock; p.poly([[x - 20, y + 4], [x + 14, y + 4], [x + 22, y + 13], [x - 28, y + 13]], (X, Y) => ((X + Y) % 5 === 0 ? C.wood2 : C.wood4)); edge(p, [[x - 20, y + 4], [x + 14, y + 4], [x + 22, y + 13], [x - 28, y + 13]]); for (let i = -26; i < 22; i += 8) p.rect(x + i, y + 13, 2, 4, INK);
    p.rect(x - 18, y - 13, 2, 20, INK).line(x - 17, y - 12, x - 5, y - 17, INK).line(x - 17, y - 11, x - 5, y - 16, C.wood3).line(x - 5, y - 16, x - 5, y - 7, INK).rect(x - 7, y - 7, 5, 4, INK).rect(x - 6, y - 6, 3, 2, C.stone4);
    const f = x + 12, g = y - 1; p.poly([[f - 17, g - 5], [f + 18, g - 5], [f + 14, g + 3], [f - 13, g + 3]], C.night1); edge(p, [[f - 17, g - 5], [f + 18, g - 5], [f + 14, g + 3], [f - 13, g + 3]]); p.rect(f - 12, g - 11, 26, 6, INK).rect(f - 11, g - 10, 24, 5, C.lamp4).rect(f - 8, g - 15, 17, 5, INK).rect(f - 7, g - 14, 15, 4, C.stone5); for (let i = 0; i < 6; i++) p.rect(f - 9 + i * 4, g - 8, 2, 2, C.lamp1); for (let i = 0; i < 4; i++) p.rect(f - 5 + i * 3, g - 13, 1, 2, C.lamp1); p.rect(f + 1, g - 23, 5, 9, INK).rect(f + 2, g - 22, 3, 8, C.red2).rect(f + 2, g - 20, 3, 2, C.white).oval(f - 1, g - 3, 5, 5, INK).oval(f - 1, g - 3, 4, 4, C.red1).rect(f - 6, g + 1, 11, 2, C.night1); for (let i = 0; i < 4; i++) p.oval(f + 6 + i * 4, g - 26 - i * 2, 1 + (i >> 1), 1, C.stone4); }
  // customs house: square, grey, a flag, barred at the foot
  { const { x, y } = places.customs, X = x - 1, Y = y + 17; box(p, X, Y, 18, 18, 19, [C.stone4, C.stone3]); for (let v = 4; v < 17; v += 4) p.line(X - 17, Y - 9 - v, X - 1, Y - v, C.stone3).line(X + 1, Y - v, X + 17, Y - 9 - v, C.stone2); for (const u of [3, 12]) { wallAt(X, Y, 18, u, 16, C.night1, p, 3, 4); leftAt(X, Y, u, 16, C.night1, p, 3, 4); wallAt(X, Y, 18, u, 4, INK, p, 4, 3); wallAt(X, Y, 18, u + 1, 4, C.stone4, p, 1, 3); } leftAt(X, Y, 6, 9, C.lamp1, p, 5, 9); leftAt(X, Y, 7, 8, C.lamp3, p, 3, 8);
    const t = [[X - 20, Y - 28], [X, Y - 18], [X + 20, Y - 28], [X, Y - 39]]; p.poly([t[0], t[1], [X, Y - 37]], C.night4).poly([t[1], t[2], [X, Y - 37]], C.night3); edge(p, [t[0], t[1], [X, Y - 37]]); edge(p, [t[1], t[2], [X, Y - 37]]); p.rect(X, Y - 49, 1, 12, INK).poly([[X + 1, Y - 49], [X + 10, Y - 47], [X + 1, Y - 43]], C.red2).line(X + 1, Y - 49, X + 10, Y - 47, INK).line(X + 10, Y - 47, X + 1, Y - 43, INK); }
  // the Ropewalk: one very long roof, and coils
  { const { x, y } = places.ropewalk, X = x - 17, Y = y + 19; box(p, X, Y, 9, 42, 9); for (let u = 4; u < 40; u += 7) wallAt(X, Y, 42, u, 6, INK, p, 4, 6); wallAt(X, Y, 42, 32, 7, C.green2, p, 4, 4); leftAt(X, Y, 3, 7, INK, p, 4, 7); roof(p, X, Y, 9, 42, 9, 8, TAN); for (const [a, b] of [[x + 21, y + 14], [x + 28, y + 9]]) p.oval(a, b, 4, 3, INK).oval(a, b, 3, 2, C.wood4).oval(a, b, 1, 1, INK).oval(a, b - 2, 4, 2, INK).oval(a, b - 2, 3, 1, C.wood5).px(a, b - 2, INK); }
  // Low Lane: a row of small houses with their backs to the wall, washing, and the sluice wheel
  { const { x, y } = places.lane; [[-22, 1, RED], [-9, 4, SLATE], [4, 7, TAN], [17, 10, RED]].forEach(([a, b, c]) => { const X = x + a, Y = y + b; box(p, X, Y, 6, 8, 8); wallAt(X, Y, 8, 3, 6, C.lamp1, p, 2, 3); leftAt(X, Y, 2, 5, INK, p, 2, 5); roof(p, X, Y, 6, 8, 8, 6, c); });
    p.line(x - 47, y + 2, x - 27, y + 2, INK).rect(x - 48, y, 1, 10, INK).rect(x - 27, y, 1, 10, INK); [[-22, C.red2], [-18, C.white], [-13, C.night3], [-9, C.white]].forEach(([a, c], i) => p.rect(x + a - 23, y + 3, 3, 4, c).rect(x + a - 23, y + 7, 3, 1, INK));
    const a = x + 34, b = y + 7; p.rect(a - 6, b - 8, 2, 16, INK).rect(a + 5, b - 8, 2, 16, INK).rect(a - 7, b - 9, 15, 2, INK).rect(a - 3, b - 1, 7, 7, C.wood3).rect(a - 1, b - 1, 1, 7, INK).rect(a + 2, b - 1, 1, 7, INK).oval(a, b - 7, 5, 5, INK).oval(a, b - 7, 3, 3, C.lamp2).rect(a - 3, b - 7, 7, 1, INK).rect(a, b - 10, 1, 7, INK); }

  // a rose for the winds, a boat, and the thing in the water
  { const x = 29, y = 34; p.oval(x, y, 12, 12, C.sea1).oval(x, y, 11, 11, C.stone5).oval(x, y, 9, 9, C.wood4).oval(x, y, 8, 8, C.lamp4); for (const [a, b] of [[0, -17], [17, 0], [0, 17], [-17, 0]]) { p.poly([[x + a, y + b], [x + b / 5, y - a / 5], [x, y]], C.red1).poly([[x + a, y + b], [x - b / 5, y + a / 5], [x, y]], C.white); edge(p, [[x + a, y + b], [x + b / 5, y - a / 5], [x, y], [x - b / 5, y + a / 5]]); } p.rect(x, y - 21, 1, 3, INK).rect(x - 1, y - 20, 3, 1, INK); }
  { const x = 274, y = 26; p.poly([[x - 13, y], [x + 14, y - 1], [x + 9, y + 6], [x - 9, y + 6]], C.wood3); edge(p, [[x - 13, y], [x + 14, y - 1], [x + 9, y + 6], [x - 9, y + 6]]); for (const [a, h] of [[-6, 15], [4, 18]]) { p.rect(x + a, y - h, 1, h, INK); const q = [[x + a + 1, y - h + 1], [x + a + 8, y - h / 2], [x + a + 1, y - 2]]; p.poly(q, C.lamp4); edge(p, q); } p.rect(x - 12, y + 8, 9, 1, C.foam).rect(x + 1, y + 9, 12, 1, C.foam); }
  { const q = p; p = new Pix(W, H); const hump = (x, y, r) => { for (let a = 0; a <= 40; a++) { const t = (a / 40) * Math.PI, X = x - Math.cos(t) * r, Y = y - Math.sin(t) * r; p.oval(X, Y, 2, 2, INK); } for (let a = 0; a <= 40; a++) { const t = (a / 40) * Math.PI, X = x - Math.cos(t) * r, Y = y - Math.sin(t) * r; p.oval(X, Y, 1, 1, C.green2).px(X, Y - 1, C.green3); } p.rect(x - r - 4, y + 1, 9, 1, C.foam).rect(x + r - 4, y + 1, 9, 1, C.foam); };
    hump(45, 160, 6); hump(29, 161, 5); p.line(57, 160, 59, 150, INK).line(58, 160, 60, 150, C.green2).line(59, 160, 61, 150, INK).oval(63, 149, 5, 3, INK).oval(63, 149, 4, 2, C.green2).rect(60, 147, 4, 1, C.green3).px(64, 148, C.lamp4).px(65, 148, INK).rect(55, 161, 8, 1, C.foam).line(21, 161, 17, 155, INK).line(17, 155, 13, 157, INK); p = q.put(p, -3, 7); }

  // what the years did: folds, a ring from a glass, brown edges, a torn corner
  const age = { [C.lamp4]: C.stone5, [C.stone5]: C.wood5, [C.wood5]: C.wood4, [C.wood4]: C.wood3, [C.sea4]: C.sea3, [C.sea3]: C.sea2, [C.sea2]: C.sea1, [C.white]: C.stone5 }, old = (x, y) => { const c = age[p.get(x, y)]; if (c) p.px(x, y, c); };
  for (const fx of [107, 213]) for (let y = 0; y < H; y++) { const x = fx + Math.round(noise(y / 20, fx) * 2); if (hash(y, fx) > 0.15) old(x, y); if (bay(x + 1, y) < 0.4) old(x + 1, y); }
  for (let x = 0; x < W; x++) { const y = 90 + Math.round(noise(x / 20, 7) * 2); if (hash(x, 90) > 0.15) old(x, y); if (bay(x, y + 1) < 0.4) old(x, y + 1); }
  for (let a = 0; a < 360; a++) { const t = a / 57.3, r = 15; if (noise(a / 25, 2) > 0.3) old(Math.round(296 + Math.cos(t) * r), Math.round(62 + Math.sin(t) * r)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = Math.min(x, y, W - 1 - x, H - 1 - y) - noise(x / 11, y / 11) * 5, corner = x + (H - 1 - y) * 1.2 - noise(x / 5, y / 5) * 6 - 10;
    if (e < 0.4 || corner < 0 || (W - 1 - x) + y < 9 + noise(x / 4, y / 4) * 5) p.px(x, y, C.ink); else if (e < 1.6 || corner < 2) p.px(x, y, C.wood2); else if (e < 3 || corner < 4) p.px(x, y, C.wood4); else if (bay(x, y) < 0.9 - (e - 3) / 9) old(x, y);
  }
  return p;
}

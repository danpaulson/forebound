// HALF PINT. Nell in profile at the bar, one candle, a half she isn't drinking, and the clock behind her that she isn't looking at.
import { Pix, C, fill, lit, tone, M, planksV, planksH, noise, hash, clamp, bay, warmth } from "../harbour.js";
import { form, curve, strands, SKIN } from "../faces.js";

const W = 336, H = 180, mix = (s) => s.map((n) => C[n]);
const FLAME = { x: 224, y: 110 }, LAMPS = [{ ...FLAME, r: 150, s: 0.95 }];
const pick = (R, v, x, y) => R[clamp(Math.floor(v + (bay(x, y) - 0.5) * 0.9), 0, R.length - 1)];

function clock(p, x, y, r, minute) {
  p.oval(x - 3, y - 3, r + 6, r + 6, C.ink); form(p, (m) => m.oval(x, y, r + 5, r + 5, 1), mix(["ink", "wood0", "wood1", "wood2", "wood3", "wood4", "wood5"]), { r: 5, light: [0.2, 0.75, 0.5], gain: 0.9 });
  p.oval(x, y, r + 1, r + 1, C.ink);
  const R = mix(["wood2", "wood3", "wood4", "wood5", "lamp4"]);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 6) p.px(x + i, y + j, pick(R, 2.5 + (j * 0.9 + i * 0.35) / r * 1.5 - (j < -r * 0.72 + Math.abs(i) * 0.1 ? 1 : 0), x + i, y + j));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, big = i % 3 === 0; for (let k = r - (big ? 7 : 4); k < r - 1; k++) p.rect(Math.round(x + Math.sin(a) * k), Math.round(y - Math.cos(a) * k), big ? 2 : 1, big ? 2 : 1, C.wood0); }
  const hand = (a, l, t) => { for (let k = -4; k < l; k += 0.5) p.rect(Math.round(x + Math.sin(a) * k), Math.round(y - Math.cos(a) * k), t, t, C.ink); };
  hand(((19 + minute / 60) % 12) * Math.PI / 6, r * 0.52, 3); hand((minute % 60) * Math.PI / 30, r * 0.8, 2); p.oval(x, y, 2, 2, C.ink).px(x, y, C.lamp2);
}
function bottle(p, x, y, w, h, [a, b, c], glint) { // y = foot
  curve(p, [[x - 1, y, 1], [x - 1, y - h * 0.62], [x + w * 0.3, y - h * 0.72], [x + w * 0.32, y - h, 1], [x + w * 0.7, y - h, 1], [x + w * 0.7, y - h * 0.72], [x + w + 1, y - h * 0.62], [x + w + 1, y, 1]], C.ink);
  for (let j = 1; j < h; j++) { const half = j < h * 0.6 ? w / 2 : j < h * 0.72 ? w / 2 - (j - h * 0.6) * (w * 0.3) / (h * 0.12) : w * 0.17; for (let i = -half; i < half; i++) { const q = i / half; p.px(x + w / 2 + i, y - j, q > 0.5 && q < 0.85 ? c : q > -0.1 ? b : a); } }
  if (glint) p.rect(x + w * 0.76, y - h * 0.5, 1, h * 0.2, glint);
}

function back(look) {
  const p = new Pix(320, H), L = [{ ...FLAME, r: 190, s: 0.75 }];
  fill(p, 0, 0, 320, H, lit(M.tar, (x, y) => planksV(24, 1.3, 6)(x, y) - y / 300, L));
  // the shelf runs behind her head and stops at the clock
  for (const y of [62, 118]) {
    const K = [["ink", "green0", "green1"], ["ink", "sea0", "sea2"], ["ink", "wood0", "lamp0"], ["ink", "red0", "red1"]];
    for (let x = 4, i = 0; x < 312; i++) { const w = 11 + ((hash(i, y) * 5) | 0), h = 30 + ((hash(i, y + 1) * 15) | 0), near = x > 140; if (!(y === 62 && x > 158 && x < 258)) bottle(p, x, y, w, h, mix(K[(hash(i, y + 2) * 4) | 0]), near ? C.lamp2 : x > 90 ? C.lamp0 : 0); x += w + 4 + (hash(i, y + 4) > 0.75 ? 12 : 0); }
    fill(p, 0, y, 320, 5, lit(M.wood, (x, Y) => (Y === y ? 1.6 : 0.8), L)); p.rect(0, y + 5, 320, 3, C.ink);
  }
  fill(p, 170, 0, 86, 90, lit(M.wood, planksH(11, 0.9), L)); p.rect(168, 0, 2, 92, C.ink).rect(256, 0, 2, 92, C.ink).rect(168, 90, 90, 2, C.ink);
  clock(p, 212, 43, 27, look.minute || 0);
  return p;
}

const RED = mix(["ink", "ink", "plum0", "red0", "red1", "red2", "red3"]), LINEN = mix(["ink", "stone0", "stone1", "stone3", "stone4", "stone5", "lamp4"]), GREY = mix(["ink", "night0", "stone1", "stone2", "stone3", "stone4", "stone5", "white"]);
const Q = { light: [0.82, 0.22, 0.42], amb: 0.06, gain: 0.95 };
function nell() {
  const p = new Pix(W, H), X = 14, P = (pts) => pts.map(([a, b, c]) => [a + X, b, c]);
  // back, shoulder, chest
  form(p, P([[34, 190], [38, 158], [54, 134], [80, 118], [112, 114], [138, 126], [150, 146], [152, 190]]), RED, { ...Q, r: 26, amb: 0.32, gain: 0.75, tex: (x, y) => (noise(x / 9, y / 20) - 0.5) * 0.16, rim: C.night3, rimAt: [-0.8, -0.6] });
  // neck, and the hair behind it
  form(p, P([[62, 30], [64, 14], [80, 7], [95, 13], [98, 28], [86, 40], [70, 40]]), GREY, { ...Q, r: 14, gain: 0.8, tex: strands(0.9, 1, 0.12), rim: C.night4, rimAt: [-0.7, -0.7] });
  form(p, P([[88, 84], [130, 98], [132, 136], [84, 136]]), SKIN.fair, { ...Q, r: 14, gain: 0.5 });
  const face = [[126, 24], [136, 32], [141.5, 44], [144.5, 54], [142.5, 60.5], [146, 67], [151.5, 74], [153.5, 78.5], [150, 82.5], [145.5, 84], [146, 88.5], [148.5, 91.5], [145, 94, 1], [148, 97], [146, 100], [143.5, 102.5], [146.5, 107], [144, 113], [136, 115.5], [119, 110], [103, 100], [92, 84], [94, 50], [108, 30]];
  const m = form(p, P(face), SKIN.fair, { ...Q, r: 20, dith: 0.35, bumps: [[139 + X, 55, 8, 3, 3], [135 + X, 64, 6, 4, -2.6], [127 + X, 82, 13, 9, 2.6], [134 + X, 92, 3, 7, -1.2], [142 + X, 108, 5, 4, 1.5], [149 + X, 80, 3, 2, 1.5], [121 + X, 99, 3, 7, -0.7], [116 + X, 108, 8, 4, 1.5]] });
  const l = (x0, y0, x1, y1, c) => p.line(x0 + X, y0, x1 + X, y1, C[c]), a = (x, y, rows, key) => p.art(x + X, y, rows, Object.fromEntries(Object.entries(key).map(([k, v]) => [k, C[v]])));
  // ear, half under the hair
  form(p, P([[98, 66], [103, 60], [109, 63], [109, 73], [104, 82], [99, 78]]), SKIN.fair, { ...Q, r: 5, gain: 0.85, bumps: [[103 + X, 70, 2.5, 6, -3]] }); a(103, 82, ["gh", "hg"], { g: "lamp2", h: "lamp4" });
  // years: brow, crow's feet, the line beside the mouth
  l(127, 41, 137, 39, "skin2"); l(125, 46, 139, 44, "skin2"); l(121, 63, 117, 60, "skin1"); l(121, 66, 116, 66, "skin1"); l(122, 69, 118, 72, "skin1"); l(141, 81, 136, 90, "skin1"); l(136, 90, 136, 95, "skin1"); l(127, 74, 134, 74, "skin2"); l(138, 113, 130, 111, "skin1");
  // the brow goes up in the middle, here too
  a(125, 50, ["............bbb.", ".......bbbbbbbbb", "...bbbbbccccccc.", ".bbbccc.........", "bcc............."], { b: "stone5", c: "stone4" });
  eye(p, 125 + X, 58);
  // mouth: shut on something
  a(133, 92, [".........rrr...", "mm...rrrrrrrrr.", ".mmmmmmmmmmmmm.", "m....ooooooooo.", "......oooooo..."], { m: "red0", r: "red1", o: "red2" }); p.px(151 + X, 81, C.skin0).rect(147 + X, 81, 3, 1, C.skin0);
  // hair: drawn back to the bun, one strand out
  form(p, P([[132, 27, 1], [122, 17], [106, 14], [88, 20], [75, 36], [71, 56], [76, 76], [86, 90], [94, 94], [98, 84], [97, 66], [103, 57], [114, 55], [119, 46], [124, 34]]), GREY, { ...Q, r: 20, amb: 0.1, tex: (x, y) => Math.sin(Math.atan2(y - 26, x - 78 - X) * 21 + Math.hypot(x - 78 - X, y - 26) * 0.07) * 0.13, rim: C.night4, rimAt: [-0.8, -0.5] });
  for (const [u, v, x, y, c] of [[110, 54, 112, 66, "stone5"], [112, 66, 109, 78, "stone4"], [86, 90, 84, 103, "stone2"], [91, 92, 92, 102, "stone3"]]) l(u, v, x, y, c);
  // scarf
  form(p, P([[78, 112], [92, 102], [118, 112], [138, 112], [146, 122], [140, 138], [112, 142], [80, 134]]), LINEN, { ...Q, r: 9, tex: strands(1.25, 0.9, 0.12), rim: C.night3, rimAt: [-0.7, -0.6] });
  form(p, P([[124, 128], [140, 124], [150, 150], [148, 176], [132, 176], [130, 150]]), LINEN, { ...Q, r: 7, tex: strands(0.1, 1.1, 0.1) });
  return p;
}
// her lid is lowered: she's looking at the glass
function eye(p, x, y, shut) {
  const k = { "#": C.ink, l: C.skin1, h: C.skin3, w: C.stone5, s: C.stone3, i: C.wood3, p: C.ink, u: C.skin1, v: C.skin2, g: C.white };
  return p.art(x, y, shut ? [".....llllllll..", "...llhhhhhhhll.", "..lhhhhhhhhhhl.", "..hhhhhhhhhhhh.", "..hhhhhhhhhhhh.", ".#hhhhhhhhhhh#.", "..###########..", "...uuuuuuuu....", ".....vvvv......"]
    : [".....llllllll..", "...llhhhhhhhll.", "..lhhhhhhhhhhl.", "..hhhhhhhhhhhh.", ".#############.", "##..wwwigppw#..", "....wwwipppw...", "...uuswwiis....", ".....uuuuu....."], k);
}
function counter() { // the counter, her arm along it, the glass, the candle
  const p = new Pix(W, H), X = 8, P = (pts) => pts.map(([a, b, c]) => [a + X, b, c]), L = [{ x: FLAME.x + X, y: 142, r: 150, s: 1.05, sq: 1.9 }];
  fill(p, 0, 152, W, 28, (x, y) => tone(M.wood, 1.9 + (noise(x / 40, (y - 100) * 0.7) - 0.5) * 2 - (y === 152 ? -1 : 0) - (y > 174 ? 1.6 : 0) + (y === 174 ? 1.2 : 0), warmth(L, x, y), x, y));
  // light through the beer onto the wood
  p.poly(P([[168, 160], [194, 160], [160, 174], [122, 174]]), (x, y) => (bay(x, y) < 0.7 - Math.abs(y - 164) / 26 ? C.lamp2 : p.get(x, y)));
  // sleeve and hand
  form(p, P([[60, 190], [70, 160], [90, 148], [118, 150], [148, 152], [160, 154], [161, 166], [140, 172], [112, 176], [100, 190]]), RED, { ...Q, light: [0.7, -0.35, 0.5], r: 12, tex: (x, y) => (noise(x / 5, y / 14) - 0.5) * 0.2 });
  form(p, P([[154, 152], [162, 151], [164, 167], [156, 169]]), LINEN, { ...Q, r: 4 });
  glass(p, 168 + X, 164);
  const K = { ...Q, light: [0.5, -0.5, 0.6], r: 5, amb: 0.14 };
  form(p, P([[160, 153], [170, 148], [178, 150], [180, 160], [174, 167], [162, 166]]), SKIN.fair, { ...K, r: 7 });
  for (const [i, y] of [[0, 146], [1, 151], [2, 156], [3, 161]]) { form(p, P([[170, y], [182, y - 1], [190 - i, y], [191 - i, y + 3], [188 - i, y + 5], [172, y + 5]]), SKIN.fair, { ...K, r: 3 }); p.line(172 + X, y + 5, 189 - i + X, y + 5, C.skin0).rect(188 - i + X, y + 1, 2, 2, C.skin4); }
  p.dither(FLAME.x + X - 34, 168, 70, 6, C.lamp3, (x, y) => 0.75 - Math.hypot((x - FLAME.x - X) / 34, (y - 169) / 5) * 0.75, true);
  candle(p, FLAME.x + X, 166);
  return p;
}
function glass(p, x, foot) { // 28 wide, half of it beer
  const top = foot - 52, cx = x + 14, half = (y) => Math.round(11 + (foot - y) / 17), beer = foot - 27;
  for (let y = top; y <= foot; y++) { const h = half(y); for (let i = -h; i <= h; i++) { const q = i / h, X = cx + i, a = Math.abs(i);
    if (y >= foot - 3) p.px(X, y, y === foot ? C.wood0 : q > 0.3 ? C.lamp4 : q > -0.3 ? C.lamp2 : C.wood3);
    else if (a === h) p.px(X, y, i > 0 ? C.lamp4 : C.wood4); else if (a === h - 1) p.px(X, y, i > 0 ? C.wood3 : C.wood1);
    else if (y >= beer) p.px(X, y, y < beer + 4 ? (hash(i, y) > 0.35 ? C.lamp4 : C.wood5) : pick(mix(["lamp0", "lamp1", "lamp2", "lamp3", "lamp4"]), 1.5 + q * 1.9 + (foot - y) / 40, X, y));
    else if (q > 0.55 && q < 0.72) p.px(X, y, y < beer - 14 ? C.lamp4 : C.wood5); else if (q < -0.55 && q > -0.7 && (y + X) & 1) p.px(X, y, C.wood4);
    else if (y > beer - 14 && (y % 5 === 0) && hash(i, y) > 0.45 + (beer - y) / 40) p.px(X, y, C.wood4); } } // the rings it left on the way down, some hours ago
  const h = half(top); for (let i = -h; i <= h; i++) { const e = Math.round(Math.sqrt(1 - (i / (h + 0.4)) ** 2) * 3); p.px(cx + i, top - e, i > 0 ? C.wood5 : C.wood3).px(cx + i, top + e, i > -4 ? C.lamp4 : C.wood5); }
}
function candle(p, x, foot) {
  p.oval(x, foot, 15, 4, C.ink); form(p, (m) => m.oval(x, foot - 1, 14, 3, 1), mix(["wood1", "wood2", "lamp1", "lamp2", "lamp4"]), { r: 3, light: [0, -0.7, 0.5] });
  for (let y = foot - 46; y < foot - 1; y++) for (let i = -6; i <= 6; i++) p.px(x + i, y, pick(mix(["wood3", "wood4", "wood5", "lamp4", "white"]), 4.2 - (y - foot + 46) / 11 - Math.abs(i + 1) / 5, x + i, y));
  p.oval(x, foot - 46, 6, 1, C.lamp4).rect(x + 4, foot - 45, 3, 14, C.lamp4).rect(x + 5, foot - 31, 2, 3, C.white).rect(x - 7, foot - 45, 2, 8, C.wood5).rect(x, foot - 50, 1, 5, C.ink);
}
const FL = [["....h....", "....h....", "...hh....", "...hhh...", "..hhwh...", "..hwwhh..", ".hhwwwh..", ".hwwwwhh.", ".hwwwwwh.", ".hwwwwwh.", ".mhwwwhm.", "..mhbhm..", "...bbb..."], [".....h...", "....hh...", "....hh...", "...hhhh..", "..hhwwh..", "..hwwwh..", ".hhwwwhh.", ".hwwwwwh.", ".hwwwwwh.", ".hwwwwwh.", ".mhwwwhm.", "..mhbhm..", "...bbb..."], [".........", "...h.....", "...hh....", "..hhh....", "..hwhh...", "..hwwh...", ".hhwwwh..", ".hwwwwhh.", ".hwwwwwh.", ".hwwwwwh.", ".mhwwwhm.", "..mhbhm..", "...bbb..."]].map((r) => new Pix(9, 13).art(0, 0, r, { h: C.lamp3, w: C.white, m: C.lamp2, b: C.lamp1 }));
function near() { // the pumps, close to us and out of the light
  const p = new Pix(W, H);
  const R = mix(["ink", "ink", "wood0", "wood1", "lamp0", "lamp2"]), o = { light: [-0.95, 0.15, 0.25], amb: 0, gain: 0.95 }, B = mix(["ink", "wood0", "lamp0", "lamp1", "lamp3", "lamp4"]);
  for (const [x, y] of [[283, 58], [318, 70]]) {
    form(p, [[x - 5, y + 66], [x - 9, y + 40], [x - 10, y + 14], [x - 6, y + 2], [x, y - 2], [x + 6, y + 2], [x + 10, y + 14], [x + 9, y + 40], [x + 5, y + 66]], R, { ...o, r: 9 });
    form(p, (m) => m.rect(x - 7, y + 64, 15, 5, 1), B, { ...o, r: 3 }); form(p, (m) => m.rect(x - 3, y + 69, 7, 26, 1), B, { ...o, r: 3, gain: 0.7 }); form(p, [[x - 14, 190], [x - 13, y + 98], [x - 7, y + 92], [x + 7, y + 92], [x + 13, y + 98], [x + 14, 190]], B, { ...o, r: 9, gain: 0.7 });
  }
  return p;
}
const X0 = 14 - 8 + 125, EYE = [new Pix(15, 9), eye(new Pix(15, 9), 0, 0, true)];
export default {
  id: "halfpint", w: 320, h: 180, focus: 160,
  layers: (look) => [{ pix: back(look), depth: 0 }, { pix: nell(), depth: 0.4 }, { pix: counter(), depth: 0.4 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: FLAME.x, y: FLAME.y, r: 110, c: "#ffb050", a: 0.45, flicker: true }], water: null, rain: false,
  moves: () => [{ frames: [FL[0], FL[1], FL[0], FL[2]], x: FLAME.x - 4, y: 104, ms: 160, depth: 0.4 }, { frames: [...Array(23).fill(EYE[0]), EYE[1]], x: X0, y: 58, ms: 170, depth: 0.4 }],
};

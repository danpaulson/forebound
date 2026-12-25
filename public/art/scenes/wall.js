// THE WALL. Nell on top of the harbour wall with the moon behind her, halfway through a sentence.
// The sea is on one side and the roofs are on the other, and the sea is the higher of the two.
import { Pix, C, sky, water, fill, tone, M, noise, hash, clamp, bay, warmth } from "../harbour.js";
import { form, strands, SKIN } from "../faces.js";

const W = 336, H = 180, mix = (s) => s.map((n) => C[n]);
const MOON = { x: 204, y: 44, r: 35, glow: 175 }, LAMP = { x: 97, y: 130 };

// a storm lantern big enough to hold. x, y = middle of the glass; 26 wide, 58 tall with its ring. sign.js borrows it
export function stormLantern(p, x, y) {
  const I = mix(["ink", "ink", "wood0", "wood1", "lamp0", "lamp1", "lamp3"]), o = { r: 4, light: [0.1, 0.8, 0.4], amb: 0.05, soft: 1 };
  for (let i = -24; i <= 24; i++) { const a = (i / 24) * 1.5, X = Math.round(x + Math.sin(a) * 13), Y = Math.round(y - 14 - Math.cos(a) * 17); p.rect(X, Y, 2, 2, C.ink).px(X, Y + 1, C.lamp1); } // the bail
  p.rect(x - 9, y - 12, 19, 25, C.ink);
  for (let j = -11; j <= 12; j++) { const h = Math.round(8 + Math.sin(((j + 11) / 23) * Math.PI) * 2.4); for (let i = -h; i <= h; i++) { const v = 4.4 - Math.hypot(i / 4.2, (j - 1) / 6.5) * 1.6; p.px(x + i, y + j, [C.lamp1, C.lamp2, C.lamp3, C.lamp4, C.white][clamp(Math.floor(v + bay(x + i, y + j) - 0.5), 0, 4)]); } p.px(x - h - 1, y + j, C.ink).px(x + h + 1, y + j, C.ink); }
  for (const d of [-11, 0, 11]) p.rect(x + d, y - 12, 1, 25, d ? C.ink : C.lamp2); p.rect(x - 11, y - 1, 23, 1, C.lamp1);
  form(p, [[x - 11, y - 11], [x - 8, y - 17], [x - 4, y - 21], [x + 5, y - 21], [x + 9, y - 17], [x + 12, y - 11]], I, o); form(p, (m) => m.rect(x - 11, y + 13, 23, 4, 1).rect(x - 13, y + 17, 27, 5, 1), I, { ...o, light: [0, -0.8, 0.4] }); p.rect(x - 11, y + 13, 23, 1, C.lamp3);
  return p;
}
export const FLICK = [[0, 0], [1, -1], [0, 1], [-1, 0]].map(([dx, dy]) => new Pix(9, 13).art(0, 0, ["....h....", "....h....", "...hh....", "...hhh...", "..hhwh...", "..hwwhh..", ".hhwwwh..", ".hwwwwh..", ".hwwwwwh.", ".hhwwwhh.", "..hhwhh..", "...hhh..."].map((r, j) => (j < 5 && dx ? (dx > 0 ? "." + r.slice(0, 8) : r.slice(1) + ".") : dy > 0 && j < 2 ? "........." : r)), { h: C.lamp4, w: C.white }));

function back() {
  const p = new Pix(320, H); sky(p, 98, { moon: MOON, seed: 9, stars: 70, base: 0.1 });
  water(p, 0, 96, 320, 84, { base: 1.5, horizon: 90, shine: [{ x: 172, w: 34, s: 1, len: 100 }, { x: 110, w: 30, s: 0.7, len: 70 }] });
  p.rect(0, 95, 320, 1, C.night4); return p;
}
const wallX = (y) => { const t = (y - 100) / 80; return [160 - t * 92, 172 + t * 96]; }; // the walk along the top, running away from us
function town() {
  const p = new Pix(W, H), X = 8, L = [{ x: LAMP.x + X, y: 150, r: 95, s: 0.95 }];
  // Low Lane, below: roofs, chimneys, lit windows
  p.poly([[176, 98], [344, 98], [344, 190], [260, 190]], C.ink);
  for (const [r, y, k] of [[0, 101, 0.5], [1, 108, 0.75], [2, 120, 1.1], [3, 138, 1.6]]) for (let x = 180 + r * 20 + hash(r, 3) * 6, i = 0; x < 350; i++) {
    const w = (26 + hash(i, r) * 10) * k, h = 13 * k, Y = y + hash(i, r + 9) * 4 * k, c = x + w * (0.72 + hash(i, r + 4) * 0.1), F = (v) => (a, b) => tone(M.slate, v, 0, a, b);
    p.rect(x + w * 0.2, Y - 6 * k, 5 * k, 8 * k, C.ink).rect(x + w * 0.2 + 1, Y - 6 * k + 1, 4 * k - 1, 7 * k, C.stone1).rect(x + w * 0.2, Y - 6 * k, 5 * k, 1, C.night4);
    p.poly([[x - 1, Y + h], [x + 3 * k, Y - 1], [c, Y - 1], [x + w + 1, Y + h]], C.ink); // the long slope, then the gable end
    p.poly([[x, Y + h], [x + 4 * k, Y], [c, Y], [c - 5 * k, Y + h]], (a, b) => tone(M.slate, 2.7 - ((b - Y) / h) * 0.9 + (Math.floor((b - Y) / (2.2 * k)) !== Math.floor((b - Y - 1) / (2.2 * k)) ? -0.9 : 0) + (hash(Math.floor((a + (b & 1) * 2) / (3 * k)), Math.floor((b - Y) / (2.2 * k)) + r * 50) - 0.5) * 0.8, 0, a, b));
    p.poly([[c - 4 * k, Y + h], [c, Y + 1], [x + w, Y + h], [x + w, Y + h + 14 * k], [c - 4 * k, Y + h + 14 * k]], F(0.9)); p.rect(x, Y + h, c - 4 * k - x, 14 * k, C.night0).rect(x, Y + h, c - 4 * k - x, 1, C.ink);
    p.line(x + 4 * k, Y, c, Y, C.mist).line(c, Y, c - 4 * k, Y + h, C.night4);
    const s = Math.max(1, Math.round(4 * k)); for (const [q, z] of [[0.2, 5], [0.45, 6]]) if (hash(i * 7 + q * 20, r + 20) > 0.5) p.rect(x + w * q - 1, Y + h + 3 * k - 1, s + 2, s + 2, C.ink).rect(x + w * q, Y + h + 3 * k, s, s, C.lamp3).rect(x + w * q, Y + h + 3 * k + s - 1, s, 1, C.lamp1);
    x += w + 2 * k;
  }
  // the wall between them
  const st = (x, y) => { const d = y - 92, z = 420 / d, u = ((x - 166 - X) / d) * 3.2, i = Math.floor(u), j = Math.floor(z + (i & 1) * 0.5); return 2 + (hash(i, j) - 0.5) * 0.9 - (u - i < 3.4 / d || z + (i & 1) * 0.5 - j < 0.05 ? 1.3 : 0) + (noise(x / 9, y / 3) - 0.5) * 0.8; };
  for (let y = 100; y < H; y++) { const [a, b] = wallX(y); for (let x = Math.round(a) + X; x < b + X; x++) p.px(x, y, tone(M.stone, st(x, y) + (Math.abs(x - 172 - X) < (y - 96) * 0.25 ? 0.6 : 0), warmth(L, x, y), x, y));
    const k = (y - 98) / 80; p.rect(b + X, y, 2 + k * 6, 1, C.stone0).rect(b + X, y, 1, 1, C.stone3).rect(a + X - 1 - k * 5, y, 1 + k * 5, 1, C.night0).px(a + X, y, warmth(L, a + X, y) > 0.2 ? C.wood5 : C.night4); }
  for (let y = 104; y < H; y++) { const a = wallX(y)[0] + X - 2 - ((y - 98) / 80) * 5, k = (y - 98) / 80; for (let i = 0; i < 6 + k * 26; i++) { const n = noise((a - i) / (3 + k * 4), y / (1.5 + k * 2)) - i / (9 + k * 40); if (n > 0.26) p.px(a - i, y, n > 0.52 ? C.foam : n > 0.38 ? C.sea4 : C.sea3); } }
  return p;
}
// Nell, facing us. x, y = between the eyes
const SILVER = mix(["night0", "stone0", "stone1", "stone2", "stone3", "stone4", "stone5", "white"]), RED = mix(["ink", "ink", "plum0", "red0", "red1", "red2", "red3"]), LINEN = mix(["ink", "stone0", "stone1", "stone2", "stone4", "stone5", "lamp4"]);
const Q = { light: [-0.72, 0.34, 0.52], amb: 0.07, gain: 1, dith: 0.4 }, RIM = { rim: C.mist, rimAt: [0.75, -0.75], rimW: 1.5 };
function nell() {
  const p = new Pix(W, H), x = 170, y = 60, P = (pts) => pts.map(([a, b, c]) => [x + a, y + b, c]);
  form(p, P([[-15, -36], [-15, -50], [2, -57], [17, -49], [16, -35], [0, -30]]), SILVER, { ...Q, r: 14, tex: strands(1.1, 0.9, 0.12), ...RIM });
  form(p, P([[-30, 14], [-34, -10], [-26, -34], [0, -44], [27, -34], [35, -10], [31, 16], [20, 38], [-18, 38]]), SILVER, { ...Q, r: 20, tex: strands(0.2, 0.9, 0.1), ...RIM });
  // coat
  form(p, P([[-62, 130], [-56, 84], [-44, 62], [-18, 50], [20, 50], [46, 62], [58, 84], [64, 130]]), RED, { ...Q, r: 26, tex: (X, Y) => (noise(X / 8, Y / 22) - 0.5) * 0.16, ...RIM });
  form(p, P([[-14, 34], [15, 34], [18, 66], [-17, 66]]), SKIN.fair, { ...Q, r: 12, gain: 0.7 });
  form(p, P([[34, 56], [50, 63], [61, 84], [68, 130], [42, 130], [40, 96]]), RED, { ...Q, light: [-0.8, 0.1, 0.4], r: 11, amb: 0.1, gain: 0.75, tex: (X, Y) => (noise(X / 6, Y / 16) - 0.5) * 0.2, ...RIM });
  p.line(x - 8, y + 72, x - 9, y + 119, C.red0).line(x - 7, y + 72, x - 8, y + 119, C.plum0);
  const fx = x - 4;
  form(p, P([[0, -34], [18, -30], [27, -14], [28, 6], [24, 28], [11, 45], [0, 48], [-13, 45], [-25, 28], [-29, 6], [-28, -14], [-18, -30]]), SKIN.fair, { ...Q, r: 25, bumps: [
    [fx - 14, y - 10, 10, 4, 2.4], [fx + 14, y - 10, 10, 4, 2.4], [fx - 14, y + 1, 7, 4.5, -2.4], [fx + 14, y + 1, 8, 5, -3], [fx, y + 2, 3, 8, 2.4], [fx, y + 10, 3.6, 7, 3.6], [fx - 0.5, y + 17, 5, 4.6, 5], [fx - 7, y + 19, 3, 3, 1.6], [fx + 6, y + 19, 3, 3, 1.6],
    [fx - 18, y + 14, 11, 8, 2.4], [fx + 19, y + 14, 8, 6, 3.4], [fx - 17, y + 27, 2, 8, -2.2], [fx + 17, y + 27, 2, 8, -2.2], [fx, y + 28, 11, 6, 2], [fx, y + 44, 9, 4, 2.4], [fx - 23, y + 34, 5, 6, 1.6], [fx + 24, y + 34, 5, 6, 1.6]] });
  const l = (a, b, c, d, k) => p.line(fx + a, y + b, fx + c, y + d, C[k]);
  l(-13, -20, 11, -21, "skin2"); l(-15, -16, -3, -17, "skin2"); l(2, -17, 14, -16, "skin1"); l(-26, -1, -23, 1, "skin1"); l(-27, 5, -23, 4, "skin1"); l(27, -1, 24, 1, "skin0"); l(27, 5, 24, 4, "skin0"); l(-20, 11, -10, 12, "skin2"); l(9, 12, 18, 11, "skin1");
  l(-9, 20, -16, 29, "skin1"); l(-16, 29, -16, 34, "skin1"); l(8, 20, 15, 29, "skin0"); l(15, 29, 15, 34, "skin0");
  // brows up in the middle
  p.art(fx - 23, y - 13, ["............bbb", ".......bbbbbbbb", "...bbbbbbbb....", ".bbbbb.........", "bb............."], { b: C.stone5 }).art(fx + 7, y - 13, ["bbb............", "bbbbbbbb.......", "....bbbbbbbb...", ".........bbbbb.", ".............bb"], { b: C.stone3 });
  p.art(fx - 5, y + 21, ["kk.....kk", ".kk...kk."], { k: C.skin0 });
  const bit = (x0, y0, w, h, f) => { const q = new Pix(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.px(i, j, p.get(x0 + i, y0 + j)); f(q); return q; };
  const talk = [0, 1, 2].map((o) => bit(fx - 10, y + 26, 22, 9, (q) => mouth(q, 10, -26, o)));
  eyes(p, fx, y); mouth(p, fx, y, 1);
  // hair drawn back from a middle parting
  form(p, P([[-2, -44], [-20, -38], [-32, -18], [-33, 4], [-29, 20, 1], [-27, 0], [-22, -16], [-8, -30], [1, -34]]), SILVER, { ...Q, light: [-0.8, 0.05, 0.5], r: 9, gain: 1.05, tex: strands(0.8, 0.9, 0.15) });
  form(p, P([[-2, -44], [20, -39], [33, -18], [35, 4], [31, 22, 1], [28, 0], [22, -16], [9, -29], [-1, -34]]), SILVER, { ...Q, r: 9, tex: strands(-0.8, 0.9, 0.15), ...RIM });
  l(-24, 20, -23, 34, "stone4"); p.rect(x - 31, y + 15, 2, 3, C.lamp3);
  // scarf, buttons, the arm with the lantern
  form(p, P([[-26, 60], [-24, 46], [-10, 50], [2, 54], [16, 50], [26, 45], [29, 60], [16, 70], [-12, 72]]), LINEN, { ...Q, r: 9, tex: strands(1.4, 0.9, 0.14) });
  form(p, P([[2, 62], [18, 58], [24, 84], [22, 112], [8, 114], [6, 88]]), LINEN, { ...Q, r: 7, tex: strands(0.05, 1, 0.12) });
  for (const Y of [82, 98, 112]) p.oval(x - 8, y + Y, 2, 2, C.ink).oval(x - 8, y + Y, 1, 1, C.lamp3);
  return { pix: p, talk };
}
export function eyes(p, x, y, shut) { // tired, and hoping it'll be all right
  const k = { "#": C.ink, l: C.skin1, h: C.skin3, H: C.skin2, w: C.stone5, s: C.stone3, i: C.wood3, p: C.ink, g: C.white, u: C.skin1, U: C.skin0 };
  p.art(x - 21, y - 5, shut ? ["...lllllllll...", ".hhhhhhhhhhhhh.", "hhhhhhhhhhhhhhh", "hhhhhhhhhhhhhhh", "hhhhhhhhhhhhhhh", "##hhhhhhhhhhh##", "..###########..", "...uuuuuuuuu..."] : ["....llllllll...", "..llhhhhhhhll..", ".hhhhhhhhhhhhh.", "..###########..", ".##wigppiww###.", "##wwippppiww.##", "...wwiippiiw...", "....uuuuuuuu..."], k);
  return p.art(x + 7, y - 5, shut ? ["...lllllllll...", ".HHHHHHHHHHHHH.", "HHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHH", "##HHHHHHHHHHH##", "..###########..", "...UUUUUUUUU..."] : ["...llllllll....", "..llHHHHHHHll..", ".HHHHHHHHHHHHH.", "..###########..", ".###wigppiss##.", "##.wwippppiss##", "...wwiippiis...", "....UUUUUUUU..."], k);
}
export function mouth(p, x, y, open) { // 0 shut, 1 mid-word, 2 a wide vowel
  const k = { m: C.red0, r: C.skin1, o: C.red2, O: C.red3, k: C.ink, t: C.white, T: C.stone4, R: C.red1, d: C.skin1, h: C.skin3 }, f = "......................";
  const A = [["....rrrr...rrrr.......", "m..rrrrrrrrrrrrrr...m.", ".mmmmmmmmmmmmmmmmmmm..", "....OOOOOOOOOOOO......", ".....OOOOOOOOOO.......", ".......dddddd.........", f, f, f], ["....rrrr...rrrr.......", "..rrrrrrrrrrrrrrrr....", ".mmmmmmmmmmmmmmmmmmm..", "..mtttttkktttTTTm.....", "...mkttkkkktTTkm......", "....mkkRRRRRkkm.......", ".....OOOOOOOOO........", "......OOOOOOO.........", "........dddd.........."], ["....rrrr...rrrr.......", "...rrrrrrrrrrrrrr.....", "..mmmmmmmmmmmmmmmm....", "...mttttkktttTTm......", "...mkkkkkkkkkkkm......", "...mkkkkkkkkkkkm......", "....mkRRRRRRRkm.......", ".....OOOOOOOOO........", "......OOOOOOO........."]][open];
  return p.art(x - 10, y + 26, A, k);
}
function arm() {
  const p = new Pix(W, H), X = 8, P = (pts) => pts.map(([a, b, c]) => [a + X, b, c]);
  form(p, P([[92, 108], [100, 98], [112, 100], [126, 122], [136, 146], [137, 190], [112, 190], [114, 158], [104, 128]]), RED, { ...Q, light: [-0.7, 0.4, 0.5], r: 11, tex: (a, b) => (noise(a / 6, b / 14) - 0.5) * 0.2, rim: C.night4, rimAt: [0.8, -0.6] });
  form(p, P([[90, 104], [100, 94], [106, 99], [98, 112]]), LINEN, { ...Q, r: 4 });
  stormLantern(p, LAMP.x + X, LAMP.y);
  const K = { ...Q, light: [-0.4, 0.7, 0.5], r: 4, amb: 0.14 }; form(p, P([[88, 94], [97, 88], [104, 94], [101, 104], [92, 106]]), SKIN.fair, { ...K, r: 6 });
  for (let i = 0; i < 4; i++) { form(p, P([[87 + i * 4, 97 - i * 0.6], [91 + i * 4, 95 - i * 0.6], [92 + i * 4, 104 - i * 0.5], [88 + i * 4, 105 - i * 0.5]]), SKIN.fair, { ...K, r: 3 }); p.line(91 + i * 4 + X, 96 - i * 0.6, 91 + i * 4 + X, 104 - i * 0.5, C.skin0); }
  return p;
}
function post() { // the last mooring post, between us and the drop
  const p = new Pix(W, H), R = mix(["ink", "ink", "ink", "night1", "night3", "night4"]), o = { r: 9, light: [-0.75, -0.6, 0.12], amb: 0, gain: 0.95 };
  form(p, [[296, 190], [297, 128], [293, 121], [300, 114], [318, 111], [330, 116], [333, 124], [328, 130], [330, 190]], R, o);
  for (const y of [140, 146, 152]) form(p, [[293, y], [312, y + 3], [333, y + 1], [334, y + 6], [312, y + 8], [293, y + 5]], mix(["ink", "wood0", "wood1", "stone1", "stone3"]), { ...o, r: 3, tex: strands(0.7, 1.6, 0.2) });
  return p;
}
const PUFF = Array.from({ length: 7 }, (_, n) => { const p = new Pix(34, 18); if (n && n < 6) { const cx = 31 - n * 4.2, r = 2 + n * 1.7; p.dither(0, 0, 34, 18, n < 4 ? C.mist : C.night4, (x, y) => (1 - Math.hypot((x - cx) / r / 1.25, (y - 8 + n * 0.5) / r) + (noise(x / 3 + n, y / 3) - 0.5) * 0.8) * (0.85 - n * 0.09)); } return p; });
const EMPTY = new Pix(44, 9), SHUT = eyes(new Pix(44, 9), 21, 5, true), NX = 170 - 8 - 4;
let her; const she = () => (her ??= nell());
export default {
  id: "wall", w: 320, h: 180, focus: 164,
  layers: () => [{ pix: back(), depth: 0 }, { pix: town(), depth: 0.25 }, { pix: she().pix, depth: 0.6 }, { pix: arm(), depth: 0.6 }, { pix: post(), depth: 1 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 90, c: "#ffb050", a: 0.5, flicker: true }, { x: MOON.x, y: MOON.y, r: 90, c: "#9db9c2", a: 0.25 }], water: { y0: 98, y1: 180, x0: 0, x1: 150 }, rain: false,
  moves: () => {
    const [a, b, c] = she().talk;
    return [{ frames: [b, c, b, a, c, b, c, a, b, a, a, a, a, a, a, b, a, a, a, a], x: NX - 10, y: 86, ms: 170, depth: 0.6 }, { frames: [...Array(21).fill(EMPTY), SHUT], x: NX - 21, y: 55, ms: 190, depth: 0.6 },
      { frames: [...PUFF, ...Array(8).fill(PUFF[0])], x: NX - 46, y: 84, ms: 230, depth: 0.6 }, { frames: [FLICK[0], FLICK[1], FLICK[0], FLICK[3], FLICK[2]], x: LAMP.x - 4, y: LAMP.y - 5, ms: 130, depth: 0.6 }];
  },
};

// THE GRATING. Street level, rain, one street lamp up on the left. Half a face, one hand, and iron.
import { Pix, C, fill, tone, M, blocks, setts, noise, clamp, bay, warmth, rain } from "../harbour.js";
import { form, strands } from "../faces.js";

const W = 336, H = 180, mix = (s) => s.map((n) => C[n]);
const LAMP = [{ x: 58, y: 6, r: 235, s: 1.0, sq: 1 }];
const HOLE = { x0: 80, x1: 232, y0: 30, y1: 138 }, BARS = [78, 122, 166, 206];
const PALE = mix(["ink", "ink", "plum0", "skin0", "skin1", "skin2", "skin3", "skin4"]), TEAL = mix(["ink", "ink", "sea0", "sea1", "sea2", "sea3", "sea4"]), INKY = mix(["ink", "ink", "night0", "stone0", "stone1", "stone2", "night4"]);
const Q = { light: [-0.86, -0.34, 0.36], amb: 0, gain: 1.02, dith: 0.4 };

function cell() {
  const p = new Pix(320, H);
  fill(p, 0, 0, 320, H, (x, y) => tone(M.stone, blocks(46, 21, 0.9, 0.9)(x, y) - 0.4, 0, x, y));
  // a slab of lamplight gets in past the bars and lands on the back wall
  p.poly([[184, 62], [226, 50], [236, 50], [236, 118], [206, 128]], (x, y) => { const u = (x - 184 - (y - 62) * 0.33) % 16; return u > 11 || bay(x, y) > 0.62 ? p.get(x, y) : p.get(x, y) === C.ink ? C.stone0 : C.stone1; });
  // coat, collar up
  form(p, [[84, 190], [92, 152], [118, 138], [146, 144], [180, 138], [206, 154], [214, 190]], TEAL, { ...Q, r: 22 });
  form(p, [[122, 112], [168, 112], [172, 160], [120, 160]], PALE, { ...Q, r: 12, gain: 0.7 });
  // hair behind the head
  form(p, [[112, 94], [106, 66], [114, 40], [136, 26], [164, 27], [184, 44], [189, 74], [184, 102], [170, 118], [124, 112]], INKY, { ...Q, r: 20, tex: strands(0.3, 0.8, 0.12) });
  const cx = 145, ey = 80;
  form(p, [[146, 36], [166, 42], [175, 60], [174, 86], [166, 110], [152, 132], [142, 134], [130, 126], [120, 108], [115, 86], [115, 60], [126, 42]], PALE, { ...Q, r: 26, amb: 0.02, bumps: [
    [cx - 13, ey - 10, 10, 4, 3.2], [cx + 13, ey - 10, 10, 4, 3.2], [cx - 13, ey + 1, 8, 5, -4.4], [cx + 13, ey + 1, 8, 5, -4.4],
    [cx - 1, ey, 3, 8, 3], [cx - 1, ey + 10, 3.6, 8, 5], [cx - 2, ey + 19, 4.4, 4.6, 5.5], [cx - 7, ey + 21, 2.6, 2.6, 1.6], [cx + 5, ey + 21, 2.6, 2.6, 1.6],
    [cx - 19, ey + 15, 8, 6, 3.6], [cx + 18, ey + 15, 8, 6, 3.6], [cx - 17, ey + 31, 6, 8, -2.6], [cx - 1, ey + 35, 9, 5, 2.4], [cx - 1, ey + 43, 8, 2, -1.6], [cx, ey + 49, 7, 4, 2.4]] });
  eyes(p, 127, 74); mouth(p);
  const a = (x, y, r, k) => p.art(x, y, r, Object.fromEntries(Object.entries(k).map(([q, v]) => [q, C[v]])));
  a(124, 66, ["........bbbbbb..", "....bbbbbbbbbbbb", ".bbbbbbb........", "bbb............."], { b: "ink" }); a(151, 69, ["bbb..............", "bbbbbbbbb........", "....bbbbbbbbb...."], { b: "ink" }); // one brow says so
  a(137, 101, [".kk....kk", "kkk....kk"], { k: "skin0" });
  // hair in front, wet, in points
  form(p, [[111, 98, 1], [106, 66], [114, 40], [136, 25], [164, 26], [184, 44], [188, 78], [181, 96, 1], [177, 64], [170, 50], [167, 68, 1], [158, 48], [152, 64, 1], [146, 46], [139, 71, 1], [135, 48], [126, 66, 1], [123, 56], [119, 84, 1], [116, 72]], INKY, { ...Q, r: 11, gain: 1.15, amb: 0.06, tex: strands(0.45, 0.9, 0.16) });
  form(p, [[92, 172], [96, 142], [112, 120, 1], [122, 134], [142, 156], [146, 190], [100, 190]], TEAL, { ...Q, r: 11, amb: 0.05 }); form(p, [[198, 172], [194, 142], [180, 120, 1], [170, 134], [150, 156], [146, 190], [190, 190]], TEAL, { ...Q, r: 11 });
  return p;
}
function eyes(p, x, y, shut) {
  const k = { "#": C.ink, l: C.skin1, h: C.skin2, w: C.stone5, s: C.stone3, i: C.green2, j: C.green3, u: C.skin1, v: C.skin2, g: C.white, S: C.stone1, I: C.green1, U: C.plum0, G: C.mist };
  p.art(x, y, shut ? ["....hhhhhh....", "..hhhhhhhhhh..", ".hhhhhhhhhhhh.", ".hhhhhhhhhhhh.", ".#hhhhhhhhhh##", "..##########..", "....uuuuuu...."] : ["....llllll....", "..#########...", ".############.", "##wwigj##ww##.", "#.wwijj##ws.#.", "...wwijjis....", "....uuuuuu...."], k);
  return p.art(x + 25, y + 1, shut ? ["...UUUUU....", ".UUUUUUUUU..", ".UUUUUUUUUU.", ".UUUUUUUUUU.", ".##########.", "...UUUUUU..."] : ["..########..", ".##########.", "##SGI##SSS##", ".#SII##SS.#.", "...SIIISS...", "....UUUU...."], k);
}
const mouth = (p) => p.art(129, 111, ["m.......rrr..rrr......", "mmm...rrrrrrrrrrrr....", ".mmmmmmmmmmmmmmmmmmmm.", "....ooooooooooooooo...", "......ooooooooooo.....", "........ddddddd......."], { m: C.ink, r: C.skin1, o: C.red1, d: C.skin0 });

function wall() {
  const p = new Pix(W, H), X = 8, { x0, x1, y0, y1 } = HOLE, a = x0 + X, b = x1 + X, L = LAMP.map((l) => ({ ...l, x: l.x + X }));
  const st = blocks(58, 29, 2.0, 1.2), w = (x, y) => warmth(L, x, y);
  for (let y = 0; y < 152; y++) for (let x = 0; x < W; x++) if (!(x >= a && x < b && y >= y0 && y < y1)) {
    const streak = noise(x / 4, y / 70) > 0.62 && y > 20 ? -0.6 : 0, calm = x > b ? 0.5 : 1;
    p.px(x, y, tone(M.stone, st(x, y + 4) * calm + (1 - calm) * 1.6 + streak + (noise(x / 3, y / 2.5) - 0.5) * 0.5 * calm, w(x, y), x, y));
  }
  // the stone round the hole: a lintel, two cheeks, a sill. Thick; the far cheek catches the lamp, the near one can't
  const dress = (x, y, ww, h, v) => fill(p, x, y, ww, h, (i, j) => tone(M.stone, v + (noise(i / 9, j / 4) - 0.5) * 1.3 + (j === y ? 1 : 0) + (i === x ? 0.7 : 0) - (j === y + h - 1 || i === x + ww - 1 ? 1.6 : 0), w(i, j), i, j));
  dress(a - 12, y0 - 16, b - a + 24, 16, 2.5); dress(a - 11, y0, 11, y1 - y0, 2.2); dress(b, y0, 11, y1 - y0, 2.6);
  fill(p, b - 9, y0, 9, y1 - y0, (x, y) => tone(M.stone, 2.3 + (noise(x / 3, y / 6) - 0.5) - clamp((y0 + 14 - y) / 9) * 2, w(x, y) + 0.12, x, y)); p.rect(b - 10, y0, 1, y1 - y0, C.ink);
  p.rect(a, y0, b - a, 5, C.ink); p.dither(a, y0 + 5, b - a - 9, 4, C.ink, 0.6, true);
  dress(a - 17, y1, b - a + 34, 13, 3); fill(p, a - 15, y1, b - a + 30, 4, (x, y) => tone(M.stone, 3.7 + (noise(x / 7, y) - 0.5) * 1.6, w(x, y) * 1.15, x, y));
  // iron
  const IR = mix(["ink", "ink", "stone0", "stone1", "stone2", "lamp1", "lamp2", "lamp3"]), CO = mix(["ink", "ink", "night0", "stone0", "stone1", "stone2", "stone3", "stone4"]);
  const bar = (x, y, ww, h) => form(p, (m) => m.rect(x, y, ww, h, 1), x < 150 + X ? IR : mix(["ink", "ink", "stone0", "stone1", "stone2", "lamp0", "lamp1", "lamp2"]), { r: 4, soft: 1, light: ww > h ? [-0.2, -0.85, 0.3] : [-0.95, -0.1, 0.28], amb: 0.04, gain: 0.95, tex: (i, j) => (noise(i / 2, j / 3) - 0.5) * 0.3 });
  for (const x of BARS.slice(1)) { bar(x - 4 + X, y0 + 3, 8, y1 - y0 + 1); p.rect(x - 6 + X, y1, 12, 2, C.ink).rect(x - 5 + X, y1 - 1, 10, 1, C.stone1); }
  bar(a, y0 + 12, b - a - 9, 7); for (const x of BARS.slice(1)) { form(p, (m) => m.oval(x + X, y0 + 15, 6, 5, 1), IR, { r: 5, light: [-0.7, -0.6, 0.4], amb: 0, gain: 0.95 }); }
  const h = hand(new Pix(W, H), 206 + X, 74); for (let y = y0; y < y1; y++) for (let x = a; x < b - 10; x++) { const c = h.get(x, y); if (c) p.px(x, y, c); }
  street(p, L);
  return p;
}
function hand(p, x, y) { // round the bar from behind: palm in the dark, four fingers out in the lamplight
  const P = (pts) => pts.map(([a, b, c]) => [x + a, y + b, c]), K = { ...Q, light: [-0.7, -0.45, 0.62], amb: 0.1, gain: 1 };
  form(p, P([[8, 38], [20, 34], [28, 50], [24, 66], [2, 66], [2, 50]]), TEAL, { ...K, r: 8 }); // cuff
  form(p, P([[2, 0], [12, -3], [19, 6], [20, 24], [17, 40], [4, 42], [0, 26]]), PALE, { ...K, r: 9, gain: 0.8 });
  for (const [a, b, len, h] of [[-9, -2, 21, 9], [-12, 7.5, 25, 9.5], [-11, 17.5, 24, 9], [-8, 27, 19, 8]]) {
    form(p, P([[a, b + h * 0.5], [a + 2.5, b + 0.5], [a + 9, b - 0.5], [a + len * 0.7, b], [a + len, b + 3], [a + len, b + h - 1], [a + 8, b + h], [a + 2, b + h - 1]]), PALE, { ...K, r: 5, bumps: [[x + a + 9, y + b + h / 2, 2, 4, 0.8]] });
    p.line(x + a + 3, y + b + h, x + a + len - 2, y + b + h, C.plum0).line(x + a + 10, y + b + 2, x + a + 10, y + b + h - 3, C.skin1);
    p.rect(x + a + 1, y + b + 3, 3, h - 6, C.skin4).px(x + a + 1, y + b + 3, C.white);
  }
  return p;
}
function street(p, L) { // wet setts; the lamp lies in them, in pieces
  const S = setts({ vx: 150, vy: 118, k: 2.2, rows: 1.75, base: 2.1 });
  fill(p, 0, 151, W, 29, (x, y) => {
    const v = S(x, y), top = v > 1.9, d = Math.abs(x - 74 - (y - 150) * 0.5 - (noise(y / 2, 3) - 0.5) * 22), shine = top ? clamp(1 - d / 62) * (0.55 + noise(x / 6, y / 1.4) * 0.8) : 0;
    return shine > 0.2 ? tone(M.water, 0.3, 0.25 + shine * 1.15, x, y) : tone(M.slate, v + (top && noise(x / 9, y / 1.6) > 0.66 ? 1.3 : 0) - 0.4, warmth(L, x, y) * 0.6, x, y);
  });
  p.rect(0, 151, W, 2, C.ink);
}
function near() { // the lamp's own post, and a bollard on the dark side: we're crouching between them
  const p = new Pix(W, H), R = mix(["ink", "ink", "ink", "wood0", "lamp0", "lamp1", "lamp2"]);
  form(p, [[14, -9], [32, -9], [32, 142], [38, 152], [39, 190], [6, 190], [7, 152], [13, 142]], R, { r: 9, light: [0.85, -0.4, 0.12], amb: 0, gain: 0.95 }); p.rect(9, 142, 28, 2, C.ink).rect(24, 144, 12, 1, C.lamp1);
  form(p, [[300, 190], [302, 132], [297, 124], [306, 116], [330, 114], [345, 120], [345, 190]], mix(["ink", "ink", "night0", "night1", "night2", "night3"]), { r: 11, light: [-0.7, -0.65, 0.2], amb: 0, gain: 0.9 });
  return p;
}
const RAIN = [31, 57, 83].map((s) => { const p = new Pix(W, H); rain(p, 0, 0, W, H, 17, s, C.night4, C.night3, 12); return p; });
// a drip off the lintel, and what it does to the sill
const DRIP = Array.from({ length: 10 }, (_, i) => { const p = new Pix(13, 118), y = [0, 1, 3, 12, 32, 62, 100][i]; if (y !== undefined) p.rect(6, y, 1, i < 3 ? 2 : 4, C.mist).px(6, y + (i < 3 ? 1 : 3), C.white); else { const k = i - 7; p.px(5 - k * 2, 104 - (k === 1 ? 3 : 1), C.mist).px(7 + k * 2, 104 - (k === 1 ? 4 : 1), C.white).rect(5 - k, 106, 3 + k * 2, 1, C.night4); } return p; });
const EMPTY = new Pix(40, 9), SHUT = eyes(new Pix(40, 9), 0, 0, true);
export default {
  id: "grating", w: 320, h: 180, focus: 156,
  layers: () => [{ pix: cell(), depth: 0 }, { pix: wall(), depth: 0.4 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: 50, y: 0, r: 130, c: "#ffb050", a: 0.4, flicker: true }, { x: 78, y: 168, r: 44, c: "#f09a33", a: 0.3, flicker: true }], water: null, rain: true,
  moves: () => [{ frames: RAIN, x: -8, y: 0, ms: 80, depth: 1 }, { frames: [...Array(19).fill(EMPTY), SHUT], x: 127, y: 74, ms: 180, depth: 0 }, { frames: [...Array(6).fill(DRIP[0]), ...DRIP.slice(1), ...Array(9).fill(EMPTY)], x: 184, y: 32, ms: 90, depth: 0.4 }, { frames: [...Array(17).fill(EMPTY), ...Array(3).fill(DRIP[0]), ...DRIP.slice(1)], x: 94, y: 32, ms: 90, depth: 0.4 }],
};

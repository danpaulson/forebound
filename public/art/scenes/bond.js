// The bond held up to a candle. The light comes through it, and there are two names on it in one hand.
import { youOf } from "../you.js";
import { form, CLOTH } from "../faces.js";
import { M, tone, warmth, noise, hash, clamp, halo, fill, planksV, planksH } from "../harbour.js";
import { Pix, C, write, limb, nail, crease, skinOf, PAPER, shade, sweep, bend, smoke, flame, measure } from "../hand.js";

const F = { x: 224, y: 62 }, L = [{ x: F.x, y: F.y, r: 175, s: 1.05, sq: 1 }]; // the flame
function office() {
  const p = new Pix(320, 180);
  fill(p, 0, 0, 320, 180, (x, y) => tone(M.brick, 0.5 + (noise(x / 40, y / 30) - 0.5), warmth(L, x, y) * 0.5, x, y));
  // pigeonholes full of other people's promises
  for (let j = 0; j < 5; j++) for (let i = 0; i < 11; i++) {
    const x = 4 + i * 29, y = -8 + j * 29, w = 25, h = 25;
    fill(p, x - 4, y - 4, 29, 29, (X, Y) => tone(M.wood, X - x + 4 < 1 || Y - y + 4 < 1 ? 2.2 : 1.2, warmth(L, X, Y) * 0.75, X, Y));
    fill(p, x, y, w, h, (X, Y) => tone(M.wood, -0.6 + (Y - y) / h * 0.7, warmth(L, X, Y) * 0.3, X, Y));
    const n = hash(i, j + 3) > 0.2 ? 3 + ((hash(i, j) * 9) | 0) : 0;
    for (let k = 0; k < n; k++) { const a = (hash(k, i * 9 + j) * 4) | 0, b = (hash(k + 5, i * 9 + j) * 5) | 0; fill(p, x + 1 + a, y + h - 2 - k * 2, w - 2 - a - b, 1, (X, Y) => tone(M.canvas, 1.1 + hash(k, i) * 0.8, warmth(L, X, Y) * 0.8, X, Y)); }
    if (n > 5 && hash(i, j + 8) > 0.5) p.rect(x + 9, y + h - 2 * n, 2, 2 * n - 1, hash(j, i) > 0.5 ? C.red1 : C.sea2);
  }
  halo(p, F.x, F.y, 62, 0.6);
  p.dither(40, 0, 60, 148, C.ink, (x, y) => (x > 62 - (y - 60) * 0.12 && x < 90 ? (x - 50) / 40 : 0)); // the sheet's shadow falls away from the candle
  return p;
}
function desk() { // green leather, a brass candlestick, the candle
  const p = new Pix(336, 180), x = F.x + 8, G = [["ink", "green0", "green0", "green1"], ["green0", "green1", "green2", "green3"]].map((r) => r.map((n) => C[n]));
  fill(p, 0, 148, 336, 32, (X, Y) => (Y < 153 ? tone(M.wood, Y === 148 ? 2.8 : 1.4, warmth(L, X - 8, Y) * 1.2, X, Y) : tone(G, 0.9 + (noise(X / 14, Y / 5) - 0.5) * 0.4 + 0.3, warmth(L, X - 8, Y - 10) * 0.8, X, Y)));
  p.oval(x + 2, 169, 34, 7, C.ink);
  const gold = CLOTH.gold, o = { light: [0, -0.8, 0.5], amb: 0.15, gain: 0.8 };
  form(p, (m) => m.oval(x, 165, 30, 7, 1), gold, { r: 6, ...o }); form(p, (m) => m.oval(x, 162, 21, 4, 1), gold, { r: 4, ...o, gain: 0.55 });
  form(p, [[x - 6, 163], [x - 4, 150], [x - 8, 144], [x - 4, 138], [x - 9, 128], [x + 9, 128], [x + 4, 138], [x + 8, 144], [x + 4, 150], [x + 6, 163]], gold, { r: 6, ...o, light: [-0.3, -0.5, 0.6] });
  form(p, (m) => m.oval(x, 127, 12, 3, 1), gold, { r: 3, ...o });
  // wax: lit from the top, glowing down through itself
  const wax = ["wood3", "wood4", "wood5", "lamp3", "lamp4", "white"].map((n) => C[n]);
  fill(p, x - 6, 78, 13, 48, (X, Y) => wax[clamp(Math.floor(5.6 - (Y - 78) / 10 - Math.abs(X - x + 1.5) * 0.28 + ((X * 5 + Y * 3) % 4) * 0.13), 0, 5)]);
  p.oval(x, 78, 6, 2, C.lamp4).oval(x, 78, 3, 1, C.white);
  for (const [a, b, h] of [[-7, 80, 21], [-3, 81, 33], [5, 80, 15], [7, 79, 27]]) { p.rect(x + a, b, 2, h, C.lamp4).rect(x + a + 1, b + 3, 1, h - 3, C.wood5).oval(x + a, b + h, 1, 2, C.lamp4).px(x + a + 1, b + h + 2, C.wood3); }
  return p;
}
const T = 0.045;
function bond(look) {
  const p = new Pix(336, 180), { ramp: S, k } = skinOf(look), fx = F.x + 8, near = { light: [0.72, -0.4, 0.5], amb: 0.24, gain: 0.9 };
  const Y = (x, y) => y + (x - 150) * T, q3 = (pts) => pts.map(([x, y, r]) => [x, y, r * k]);
  // fingers behind
  const behind = new Pix(336, 180);
  for (const f of [[[66, 112, 11], [86, 84, 7], [110, 76, 6], [132, 80, 5]], [[62, 122, 11], [84, 99, 7], [112, 93, 6], [136, 98, 5]], [[62, 132, 11], [84, 114, 7], [110, 110, 5.6], [130, 116, 4.6]]].map(q3)) { limb(p, f, S, near); sweep(behind, bend(f)); }
  const quad = [[92, Y(92, 14)], [150, Y(150, 13)], [216, Y(216, 14)], [219, Y(219, 80)], [214, Y(214, 140)], [150, Y(150, 143)], [90, Y(90, 142)], [94, Y(94, 80)]];
  const light = (x, y) => {
    const d = Math.hypot(x - fx, y - F.y - 8), q = y - (x - 150) * T, e = Math.abs(q - 57) < 0.6 || Math.abs(q - 100) < 0.6;
    return 9.3 - d / 24 + (noise(x / 5, y / 5) - 0.5) * 0.7 + (noise(x / 30, y / 24) - 0.5) * 0.9 - (e ? 1.1 : 0) + (Math.abs(q - 58.5) < 0.6 || Math.abs(q - 101.5) < 0.6 ? 0.5 : 0);
  };
  const R = PAPER.slice(1), page = new Pix(336, 180).poly(quad, 1);
  p.poly(quad.map(([x, y]) => [x + (x < 150 ? -1 : 1), y + (y < 80 ? -1 : 1)]), C.wood0).poly(quad, (x, y) => tone([R, R], light(x, y) - 1, 0, x, y));
  const through = new Pix(336, 180); for (let i = 0; i < page.d.length; i++) through.d[i] = page.d[i] & behind.d[i]; shade(p, through, R);
  for (let y = 14; y < 144; y++) for (const x of [217, 218, 216, 215]) if (page.get(x, y) && !page.get(x + 1, y)) p.px(x, y, C.white); // the edge nearest the flame
  // print: a crest, a heading, the clauses nobody reads
  const ink = (x, y, w, c = C.wood2) => { for (let i = 0; i < w; i++) p.px(x + i, Math.round(Y(x + i, y)), c); };
  const cx = 155; for (const [d, w] of [[0, 34], [1, 34]]) ink(cx - 17, 30 + d, w, C.wood1); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ink(s < 0 ? cx - 42 + i * 3 : cx + 24, 29 + i * 1.5, 18 - i * 3, C.wood2);
  p.art(cx - 5, Math.round(Y(cx, 17)), ["....##....", "...#..#...", "....##....", "..######..", "....##....", "#...##...#", "##..##..##", ".########.", "...####..."], { "#": C.red0 });
  for (let r = 0; r < 7; r++) { let x = 105; while (x < 202 - (r === 6 ? 40 : 0)) { const w = 3 + ((hash(x, r) * 9) | 0); ink(x, 40 + r * 5, Math.min(w, 205 - x), hash(x, r + 4) > 0.75 ? C.wood1 : C.wood3); x += w + 2; } }
  // two names. Same slope, same long tail, same pen
  const pen = { size: 1.75, slant: 0.32, tilt: T, thin: C.night0, thick: C.ink, wobble: 0.2 };
  const sign = (name, x, y, s) => {
    ink(x - 4, y + 3, 206 - x, C.wood2); let e = x + 42;
    if (name) e = write(p, name, x, Y(x, y), { ...pen, size: Math.min(pen.size, 62 / measure(name)), seed: s });
    else { const l = bend([[2, -11], [9, -16], [6, -6], [0, 0], [10, -9], [13, -1], [18, -8], [19, -1], [25, -7], [26, -1], [32, -6], [33, -1], [42, -3]].map(([a, b]) => [x + a, Y(x + a, y + b), 0]), 14); for (let i = 1; i < l.length; i++) { const d = l[i][1] > l[i - 1][1], X = Math.round(l[i][0]), V = Math.round(l[i][1]); p.px(X, V, d ? C.ink : C.night0); if (d) p.px(X + 1, V, C.ink); } }
    const pts = [[e - 1, y - 1], [e + 9, y - 6], [e + 13, y - 2], [e + 2, y + 5], [x + 12, y + 7], [x + 3, y + 10], [x + 20, y + 9]].map(([a, b]) => [a, Y(a, b), 0]);
    const l = bend(pts, 14); for (let i = 1; i < l.length; i++) p.line(Math.round(l[i - 1][0]), Math.round(l[i - 1][1]), Math.round(l[i][0]), Math.round(l[i][1]), C.night0);
  };
  const you = (look.who?.name || "").replace(/[^A-Za-z' -]/g, "").trim().split(" ")[0].slice(0, 14);
  sign("Wren", 122, 94, 5); sign(you, 122, 122, 5);
  // a seal
  form(p, [[200, 128], [207, 131], [209, 138], [204, 144], [196, 144], [191, 138], [193, 131]], ["red0", "red1", "red1", "red2", "red2", "red3"].map((n) => C[n]), { r: 4, ...near }); p.art(197, 134, [".#.#.", "#####", ".###.", "..#.."], { "#": C.red0 });
  // thumb and sleeve
  const thumb = q3([[56, 140, 17], [72, 122, 12], [87, 109, 8.4], [100, 101, 8], [111, 95, 6]]); shade(p, sweep(new Pix(336, 180), bend(thumb)), R, -3, 3, 2);
  limb(p, thumb, S, near); nail(p, 107.5, 96, -0.5, 5.8 * k, 4 * k, S); for (const [a, b, l] of [[88, 109, 4], [91, 107, 5], [94, 105.5, 3]]) crease(p, a, b, -0.6, l, S[4]);
  form(p, [[-10, 200], [10, 158], [34, 128], [58, 122], [78, 138], [80, 158], [62, 200]], youOf(look).lit, { r: 16, ...near });
  form(p, [[34, 124], [50, 108], [66, 116], [84, 134], [86, 150], [78, 158], [66, 142], [50, 130]], youOf(look).lit, { r: 6, ...near, amb: 0.2 });
  for (const [x, y] of [[55, 148], [47, 160]]) { p.oval(x, y, 3, 3, C.ink).oval(x, y, 2, 2, C.lamp1).rect(x, y - 1, 2, 1, C.lamp3); }
  return p;
}
export default {
  id: "bond", w: 320, h: 180, focus: 160,
  layers: (look) => [{ pix: office(), depth: 0 }, { pix: desk(), depth: 0.5 }, { pix: bond(look), depth: 1 }],
  lights: () => [{ x: F.x, y: F.y, r: 100, c: "#ffcb62", a: 0.5, flicker: true }, { x: 185, y: 78, r: 60, c: "#fff0b0", a: 0.2, flicker: true }], water: null, rain: false,
  moves: () => [{ frames: [0, 1, 2, 3].map(flame), x: F.x - 7, y: 45, ms: 140, depth: 0.5 }, { frames: smoke(30, 46, 8, [C.wood2, C.wood3, C.wood4], 4, 0.9), x: F.x - 14, y: 0, ms: 200, depth: 0.5 }],
};

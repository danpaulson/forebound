// MARROW. A neat man behind a neat desk: one green lamp, an iron box with two drawers, and on the wall a hook with nothing on it.
import { Pix, C, fill, planksH, noise, hash, clamp, bay } from "../harbour.js";
import { form, strands, SKIN } from "../faces.js";

const W = 336, H = 180, mix = (s) => s.map((n) => C[n]);
const LAMP = { x: 92, y: 98 };
const near = (x, y, r, sq = 1) => clamp(1 - Math.hypot(x - LAMP.x, (y - LAMP.y) * sq) / r);
const pick = (R, v, x, y) => R[clamp(Math.floor(v + (bay(x, y) - 0.5) * 0.95), 0, R.length - 1)];
const GR = mix(["ink", "night0", "sea0", "green0", "sea1", "green1", "sea2", "green2"]), DESK = mix(["ink", "wood0", "wood1", "wood2", "wood3", "wood4", "wood5", "lamp4"]);

// his head. x, y = between the eyes; the same man under any lamp (sign.js puts him on the dock)
export function head(p, x, y, { skin, hair, Q, glass, rim, open = false, tilt = 0 }) {
  const P = (pts) => pts.map(([a, b, c]) => [x + a, y + b, c]), col = (k) => Object.fromEntries(Object.entries(k).map(([a, b]) => [a, C[b] ?? b]));
  form(p, P([[-29, -2], [-32, -6], [-33, 4], [-30, 14], [-26, 14]]), skin, { ...Q, r: 4 }); form(p, P([[28, -2], [32, -6], [33, 4], [30, 14], [26, 14]]), skin, { ...Q, r: 4 });
  form(p, P([[-29, 6], [-31, -20], [-22, -42], [2, -49], [24, -42], [32, -20], [29, 6], [0, 0]]), hair, { ...Q, r: 16 });
  form(p, P([[0, -40], [18, -36], [27, -18], [27.5, 2], [23, 22], [11, 41], [0, 45], [-11, 41], [-22, 22], [-27.5, 2], [-27, -18], [-18, -36]]), skin, { ...Q, r: 24, rim, rimAt: [0.9, -0.2], rimY: y + 30, bumps: [
    [x - 14, y - 9, 10, 4, 2.6], [x + 12, y - 9, 10, 4, 2.6], [x - 14, y + 1, 8, 5, -3.6], [x + 12, y + 1, 8, 5, -3.6], [x - 1, y + 2, 2.8, 8, 3], [x - 1, y + 11, 3, 7, 4.4], [x - 1.5, y + 18, 3.8, 4, 5], [x - 6, y + 20, 2.4, 2.4, 1.4], [x + 3.5, y + 20, 2.4, 2.4, 1.4],
    [x - 18, y + 14, 8, 5, 3.2], [x + 17, y + 14, 8, 5, 3.2], [x - 16, y + 29, 5, 9, -2.8], [x + 15, y + 29, 5, 9, -2.8], [x - 1, y + 31, 8, 4, 1.8], [x, y + 41, 6, 3, 1.8]] });
  // hair: parted on the left with a ruler
  form(p, P([[-28, 0, 1], [-31, -20], [-22, -42], [-10, -47], [-12, -38], [-22, -28], [-26, -14]]), hair, { ...Q, r: 7, gain: 1.15, tex: strands(1.0, 0.9, 0.12) });
  form(p, P([[-13, -37], [-11, -47], [4, -50], [24, -42], [32, -20], [28, 2, 1], [26, -16], [20, -28], [4, -33]]), hair, { ...Q, r: 11, gain: 1.15, tex: strands(-0.35, 0.8, 0.16), rim, rimAt: [0.8, -0.5] });
  p.line(x - 12, y - 37, x - 11, y - 47, skin[3]);
  p.art(x - 23, y - 14, ["......bbbbbbbb....", "..bbbbbbbbbbbbbbb.", "bbbbb.............", "b................."], { b: hair[1] }).art(x + 4, y - 14, ["....bbbbbbbb......", ".bbbbbbbbbbbbbbb..", ".............bbbbb", ".................b"], { b: hair[0] });
  eyes(p, x, y, skin); mouth(p, x, y, skin, open);
  // round glasses: wire, a glint, and one lens that is only lamp
  for (const [cx, side] of [[x - 14, 0], [x + 12, 1]]) { for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, X = Math.round(cx + Math.cos(a) * 10.5), Y = Math.round(y + 1 + Math.sin(a) * 9.5); p.px(X, Y, Math.cos(a - 3.9) > 0.35 ? glass.hi : side ? glass.lo : glass.mid); }
    if (side) for (let j = -8; j <= 8; j++) for (let i = -9; i <= 9; i++) if ((i * i) / 90 + (j * j) / 74 < 1) { const v = 2.9 - (i + j * 1.1) / 7; const c = v > 1.4 + bay(cx + i, y + j) ? pick(glass.lens, v - 0.6, cx + i, y + j) : 0; if (c) p.px(cx + i, y + 1 + j, c); }
    if (!side) p.line(cx - 6, y - 3, cx - 3, y - 6, glass.lens[2]); }
  p.rect(x - 4, y - 1, 6, 1, glass.hi).line(x + 23, y - 1, x + 31, y - 3, glass.lo).line(x - 25, y - 1, x - 30, y - 3, glass.hi);
  return p;
}
export function eyes(p, x, y, skin, shut) {
  const k = { "#": C.ink, l: skin[3], h: skin[6], w: C.foam, s: C.sea4, i: C.sea2, p: C.ink, g: C.white, u: skin[4], W: C.sea3 };
  p.art(x - 21, y - 4, shut ? [".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".###########.", "..uuuuuuuuu.."] : ["..lllllllll..", ".hhhhhhhhhhh.", ".###########.", "##wwiggpiws##", "..wwipppiss..", "...uuuuuuuu.."], k);
  return p.art(x + 6, y - 4, ["..lllllllll..", ".hhhhhhhhhhh.", ".###########.", "##wsigppiWW##", "..ssippiiWW..", "...uuuuuuuu.."], k);
}
export function mouth(p, x, y, skin, open) {
  const k = { m: C.ink, r: skin[3], o: skin[4], d: skin[3], t: C.foam, k: C.ink };
  return p.art(x - 11, y + 27, open ? ["....rrrr...rrr......", "..rrrrrrrrrrrrrr....", ".mmmmmmmmmmmmmmmmm..", "..mttttttttttkkm....", "...mkkkkkkkkkmm.....", "....oooooooooo......", "......ddddddd......."] : ["....rrrr...rrr......", "..rrrrrrrrrrrrrr....", ".mmmmmmmmmmmmmmmmmm.", "m..oooooooooooo.....", "....oooooooooo......", "......ddddddd.......", "...................."], k);
}

function back() {
  const p = new Pix(320, H);
  fill(p, 0, 0, 320, H, (x, y) => pick(GR, 0.9 + near(x, y, 230) * 4.6 + (noise(x / 26, y / 40) - 0.5) * 0.5 + (y < 10 ? -1 : 0), x, y));
  // pigeonholes: everybody in town, tied with tape
  const holes = (x0, x1) => { fill(p, x0 - 3, 0, x1 - x0 + 4, 130, (x, y) => pick(DESK, 0.6 + near(x, y, 200) * 3.2, x, y)); for (let y = 4; y < 126; y += 21) for (let x = x0; x < x1 - 14; x += 23) { p.rect(x, y, 20, 18, C.ink); const n = 2 + (hash(x, y) * 4 | 0), l = near(x, y, 210); for (let i = 0; i < n; i++) { p.rect(x + 2 + (hash(i, x) * 2 | 0), y + 15 - i * 3, 15, 2, l > 0.45 ? C.stone4 : l > 0.25 ? C.stone2 : C.stone1); p.rect(x + 2, y + 17 - i * 3, 16, 1, C.stone0); } if (hash(x, y + 1) > 0.45) p.rect(x + 9, y + 17 - n * 3, 2, n * 3, l > 0.4 ? C.red2 : C.red0); } };
  holes(2, 96); holes(264, 330);
  p.dither(96, 40, 98, 90, C.green1, (x, y) => 0.75 - Math.hypot(x - LAMP.x - 18, y - 88) / 62); // the shade lets some through
  // the hook. Nothing on it, and the wall a little paler where nothing has been hanging
  fill(p, 194, 8, 48, 60, (x, y) => { const e = x === 194 || y === 8, f = x === 241 || y === 67; return pick(DESK, 1.6 + near(x, y, 240) * 3.4 + (e ? 1.3 : f ? -1.6 : 0) + (planksH(15, 0, 8)(x, y)) * 0.5, x, y); }); p.frame(193, 7, 50, 62, C.ink);
  const G = mix(["ink", "lamp0", "lamp1", "lamp2", "lamp3", "lamp4", "white"]);
  p.line(222, 30, 229, 40, C.ink).line(223, 30, 230, 40, C.ink).line(230, 41, 228, 50, C.ink).line(229, 41, 227, 50, C.ink).line(226, 51, 220, 52, C.ink).line(226, 50, 220, 51, C.ink); // its shadow
  p.rect(209, 17, 16, 14, C.ink); form(p, (m) => m.rect(210, 18, 12, 11, 1), G, { r: 3, light: [-0.7, 0.3, 0.5], amb: 0.1 }); p.px(212, 20, C.ink).px(219, 20, C.ink).px(212, 26, C.ink).px(219, 26, C.ink);
  form(p, [[213, 24], [219, 24], [219, 38], [217, 44], [211, 47], [204, 44], [202, 37, 1], [206, 38], [209, 41], [212, 39]], G, { r: 3, light: [-0.7, 0.2, 0.55], amb: 0.12, soft: 1 }); p.oval(203, 36, 2, 2, C.lamp3).px(202, 35, C.white);
  return p;
}
const QG = { light: [-0.76, 0.26, 0.54], amb: 0.08, gain: 1, dith: 0.4 };
const GREENHAIR = mix(["ink", "ink", "ink", "green0", "sea1", "sea2", "sea3"]), VEST = mix(["ink", "plum0", "plum0", "plum1", "plum2", "plum3"]), SHIRT = mix(["ink", "green0", "sea1", "sea2", "sea4", "foam", "white"]);
function man() {
  const p = new Pix(W, H), X = 158, P = (pts) => pts.map(([a, b, c]) => [X + a, b, c]);
  form(p, P([[-14, 84], [13, 84], [16, 118], [-16, 118]]), SKIN.green, { ...QG, r: 9, gain: 0.6 });
  form(p, P([[-50, 160], [-56, 132], [-46, 114], [-20, 104], [0, 112], [20, 104], [46, 114], [56, 132], [50, 160]]), SHIRT, { ...QG, r: 18, tex: strands(1.3, 0.35, 0.06), rim: C.sea1 });
  form(p, P([[-28, 160], [-32, 124], [-24, 106], [-13, 104], [0, 136], [13, 104], [24, 106], [32, 124], [28, 160]]), VEST, { ...QG, r: 10, tex: (x, y) => ((x + 200) % 7 === 0 ? -0.08 : 0) });
  form(p, P([[-15, 102], [0, 100], [15, 102], [2, 136], [-2, 136]]), SHIRT, { ...QG, r: 7 });
  form(p, P([[-5, 106], [4, 106], [6, 124], [0, 136], [-6, 124]]), mix(["ink", "ink", "green0", "sea1", "sea2"]), { ...QG, r: 4 }); p.rect(X - 1, 118, 3, 3, C.lamp3).px(X - 1, 118, C.white);
  form(p, P([[-20, 98], [-14, 90, 1], [-1, 107], [-10, 116]]), SHIRT, { ...QG, r: 4, amb: 0.15 }); form(p, P([[19, 98], [14, 90, 1], [0, 107], [9, 116]]), SHIRT, { ...QG, r: 4 });
  head(p, X, 54, { skin: SKIN.green, hair: GREENHAIR, Q: QG, glass: { hi: C.green3, mid: C.green2, lo: C.green1, lens: mix(["sea2", "sea4", "foam", "white"]) }, rim: C.sea1 });
  return p;
}
function desk() {
  const p = new Pix(W, H), X = 8, L = LAMP.x + X, P = (pts) => pts.map(([a, b, c]) => [a + X, b, c]);
  const pool = (x, y) => clamp(1.25 - Math.hypot((x - L - 6) / 128, (y - 150) / 40));
  fill(p, 0, 141, W, 39, (x, y) => (y === 141 ? C.ink : y >= 173 ? pick(DESK, (y === 173 ? 3.2 : y === 174 ? 0 : 1.6) + pool(x, 160) * 1.8, x, y) : pick(DESK, 1 + pool(x, y) * 5.2 + (noise(x / 34, (y - 90) * 0.55) - 0.5) * 1.3, x, y)));
  // the leather, square to the edge like everything else
  p.poly(P([[106, 146], [198, 146], [212, 170], [94, 170]]), C.ink).poly(P([[108, 147], [196, 147], [209, 169], [97, 169]]), (x, y) => pick(mix(["ink", "green0", "green0", "green1", "green2", "green3"]), 0.8 + pool(x, y) * 3.6, x, y));
  // one sheet of paper, two signatures' worth of white
  p.poly(P([[127, 151], [176, 151], [181, 167], [122, 167]]), (x, y) => pick(mix(["stone3", "stone4", "stone5", "lamp4", "white"]), 1.6 + pool(x, y) * 3.2, x, y)); p.line(122 + X, 167, 181 + X, 167, C.green0);
  for (const [y, a, b] of [[154, 134, 168], [157, 133, 171], [160, 132, 163]]) for (let x = a; x < b; x++) if (hash(x >> 2, y) > 0.2) p.px(x + X, y, C.stone2); p.art(158 + X, 162, [".b..bb..b.", "b.bb..bb.b"], { b: C.night1 });
  ironBox(p, 184 + X, 95);
  sleeve(p, P); hands(p, P);
  lamp(p, L, 152);
  // his pen, in line with the paper
  p.line(116 + X, 150, 111 + X, 164, C.ink).line(117 + X, 150, 112 + X, 164, C.lamp2).line(118 + X, 146, 117 + X, 150, C.stone5);
  return p;
}
const sleeve = (p, P) => {
  form(p, P([[98, 134], [106, 122], [118, 132], [136, 146], [141, 155], [134, 160], [118, 158], [102, 150]]), SHIRT, { ...QG, r: 10, tex: strands(0.7, 0.5, 0.1) });
  form(p, P([[211, 153], [206, 145], [196, 141], [182, 145], [172, 148], [172, 158], [182, 161], [200, 160]]), SHIRT, { ...QG, r: 10, gain: 0.8, tex: strands(2.3, 0.5, 0.1) });
};
const hands = (p, P) => { // folded on the paper. You can read it when he's finished with it
  const SK = mix(["ink", "green0", "ogre1", "ogre2", "ogre3", "foam", "white"]), K = { ...QG, light: [-0.7, -0.3, 0.6], amb: 0.1, r: 4 };
  form(p, P([[133, 146], [142, 144], [154, 146], [158, 153], [154, 161], [142, 163], [133, 159]]), SK, { ...K, r: 8 }); form(p, P([[179, 146], [170, 144], [158, 146], [154, 153], [158, 161], [170, 163], [179, 159]]), SK, { ...K, r: 8, gain: 0.8 });
  for (let i = 0; i < 4; i++) { const y = 146.5 + i * 3.6, a = 150 + i * 0.7, b = 172 - Math.abs(i - 1) * 2.2; form(p, P([[a - 4, y], [a + 6, y - 1], [b - 2, y - 0.6 + i * 0.3], [b, y + 1.6 + i * 0.3], [b - 2, y + 3.4 + i * 0.3], [a - 4, y + 3.4]]), SK, { ...K, r: 3, soft: 1 }); p.line(a + X8, y + 3.4, b - 2 + X8, y + 3.6 + i * 0.3, C.green0).px(b - 2 + X8, y + 1, C.white); }
  form(p, P([[141, 148], [146, 143], [154, 140], [162, 141], [163, 144], [155, 145], [150, 149]]), SK, { ...K, r: 3 }); // thumb
  for (const x of [131, 177]) form(p, P([[x, 145], [x + 6, 144], [x + 7, 161], [x + 1, 161]]), SHIRT, { ...QG, r: 3, amb: 0.2 }); p.rect(x0c, 157, 2, 2, C.lamp3);
};
const X8 = 8, x0c = 141;
function lamp(p, x, foot) {
  const B = mix(["ink", "wood1", "lamp0", "lamp1", "lamp2", "lamp3", "lamp4"]);
  form(p, (m) => m.oval(x, foot, 19, 5, 1), B, { r: 5, light: [0, -0.8, 0.4], amb: 0.1 }); form(p, (m) => m.oval(x, foot - 3, 11, 3, 1), B, { r: 3, light: [0, -0.8, 0.4], amb: 0.1 });
  form(p, (m) => m.rect(x - 2, foot - 48, 5, 46, 1), B, { r: 2, soft: 1, light: [-0.5, -0.3, 0.6] }); form(p, (m) => m.oval(x, foot - 18, 4, 4, 1), B, { r: 4, light: [-0.4, -0.7, 0.5] });
  const top = foot - 74; // the shade: green glass with the light inside it
  p.oval(x, top + 26, 33, 5, C.ink); p.oval(x, top + 26, 31, 4, C.lamp3).oval(x, top + 26, 24, 3, C.lamp4).oval(x, top + 26, 12, 2, C.white);
  const G = mix(["ink", "green0", "green1", "green2", "green3", "lamp4", "white"]);
  const m = new Pix(W, H); m.poly([[x - 9, top], [x + 9, top], [x + 20, top + 7], [x + 30, top + 18], [x + 33, top + 26], [x - 33, top + 26], [x - 30, top + 18], [x - 20, top + 7]], 1);
  for (let j = -1; j < 27; j++) for (let i = -35; i <= 35; i++) if (m.get(x + i, top + j)) { const q = i / (9 + j * 0.9), g = 1.2 + (j / 26) * 2.6 - q * q * 1.3 + (q > -0.62 && q < -0.45 && j > 4 && j < 20 ? 1.6 : 0); p.px(x + i, top + j, !m.get(x + i - 1, top + j) || !m.get(x + i + 1, top + j) || !m.get(x + i, top + j - 1) ? C.green0 : pick(G, g, x + i, top + j)); }
  p.rect(x - 33, top + 25, 67, 2, C.lamp2).rect(x - 24, top + 25, 46, 1, C.lamp3); p.rect(x - 9, top - 2, 19, 3, C.lamp1).rect(x - 8, top - 2, 9, 1, C.lamp3).rect(x - 2, top - 6, 5, 4, C.lamp1).rect(x - 2, top - 6, 2, 4, C.lamp3);
}
function ironBox(p, x, y) { // 62 wide: a lid, two drawers, no keyhole that he mentions
  const I = mix(["ink", "ink", "stone0", "stone1", "stone2", "stone3", "stone4", "foam"]), w = 62, h = 46, l = (i, j) => 1.5 + clamp(1 - Math.hypot(i / 85, (j - 20) / 70)) * 4.3;
  p.rect(x - 2, y - 7, w + 4, h + 11, C.ink); p.poly([[x + 5, y - 6], [x + w - 5, y - 6], [x + w + 1, y + 1], [x - 1, y + 1]], (X, Y) => pick(I, l(X - x, 0) + 0.4 + (noise(X / 6, Y / 2) - 0.5), X, Y));
  form(p, (m) => m.rect(x + 22, y - 12, 18, 2, 1).rect(x + 22, y - 12, 2, 6, 1).rect(x + 38, y - 12, 2, 6, 1), mix(["stone0", "stone2", "stone3", "stone5"]), { r: 1, soft: 0 });
  fill(p, x - 1, y + 1, w + 2, h, (X, Y) => pick(I, l(X - x, Y - y) - 0.7 + (Y === y + 1 ? 1.6 : 0) + (noise(X / 3, Y / 3) - 0.5) * 0.7, X, Y)); p.rect(x - 1, y + h - 1, w + 2, 2, C.ink);
  for (const [k, name] of [[0, "WREN"], [1, "NELL"]]) {
    const a = x + 3 + k * 29; p.rect(a - 1, y + 6, 29, 35, C.ink); fill(p, a, y + 7, 27, 33, (X, Y) => pick(I, l(X - x, Y - y) + (Y === y + 7 || X === a ? 1.3 : Y === y + 39 || X === a + 26 ? -1.5 : 0) + (noise(X / 4, Y / 4) - 0.5) * 0.6, X, Y));
    p.rect(a + 2, y + 11, 23, 11, C.ink).rect(a + 3, y + 12, 21, 9, k ? C.stone5 : C.lamp4); word(p, a + 4, y + 14, name, C.ink);
    p.rect(a + 7, y + 26, 13, 9, C.ink); form(p, (m) => m.oval(a + 13, y + 30, 4, 4, 1), mix(["lamp0", "lamp1", "lamp2", "lamp3", "white"]), { r: 4, light: [-0.7, -0.2, 0.5] });
  }
  for (const [i, j] of [[0, 3], [w - 2, 3], [0, h - 4], [w - 2, h - 4]]) p.rect(x + i, y + j, 2, 2, i ? C.stone3 : C.foam);
}
const LET = { W: ["b...b", "b...b", "b.b.b", "b.b.b", ".b.b."], R: ["bb.", "b.b", "bb.", "b.b", "b.b"], E: ["bbb", "b..", "bb.", "b..", "bbb"], N: ["b..b", "bb.b", "b.bb", "b..b", "b..b"], L: ["b..", "b..", "b..", "b..", "bbb"] };
const word = (p, x, y, t, c) => { for (const ch of t) { p.art(x, y, LET[ch], { b: c }); x += LET[ch][0].length + 1; } };
function chairs() { // your side: the backs of two chairs. He hasn't asked you to sit
  const p = new Pix(W, H), R = mix(["ink", "ink", "wood0", "green0", "wood1", "wood2"]);
  for (const [x, y] of [[20, 128], [312, 134]]) { form(p, [[x - 40, 190], [x - 37, y + 10], [x - 20, y], [x + 20, y], [x + 37, y + 10], [x + 40, 190]], R, { r: 9, light: [x < 100 ? 0.75 : -0.75, -0.6, 0.15], amb: 0, gain: 0.95 }); for (let i = -28; i <= 28; i += 8) p.rect(x + i, y + 12, 2, 2, x < 100 ? C.lamp1 : C.lamp0); }
  return p;
}
const EMPTY = new Pix(13, 6), SHUT = (() => { const p = new Pix(40, 9), s = SKIN.green; const k = { "#": C.ink, h: s[6], u: s[4] }; return p.art(0, 0, [".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".###########.", "..uuuuuuuuu.."], k); })();
export default {
  id: "marrow", w: 320, h: 180, focus: 164,
  layers: () => [{ pix: back(), depth: 0 }, { pix: man(), depth: 0.3 }, { pix: desk(), depth: 0.3 }, { pix: chairs(), depth: 1 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 100, c: "#86ae58", a: 0.35 }, { x: 98, y: 150, r: 70, c: "#ffe0a0", a: 0.3 }], water: null, rain: false,
  moves: () => [{ frames: [...Array(26).fill(EMPTY), SHUT], x: 150 - 21, y: 50, ms: 180, depth: 0.3 }],
};

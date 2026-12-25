// SIGN. The dock, a bollard, a sheet of paper, a lantern to read it by. Marrow has the pen the right way round for you.
import { Pix, C, sky, water, farBank, fill, lit, tone, M, ground, noise, hash, clamp, bay, warmth, halo } from "../harbour.js";
import { form, strands } from "../faces.js";
import { youOf } from "../you.js";
import { skinOf } from "../hand.js";
import { ferrySide } from "../title.js";
import { head } from "./marrow.js";
import { stormLantern, FLICK } from "./wall.js";

const W = 336, H = 180, mix = (s) => s.map((n) => C[n]);
const LAMP = { x: 101, y: 112 }, L8 = [{ x: LAMP.x + 8, y: LAMP.y, r: 150, s: 1.1 }];
const Q = { light: [-0.74, 0.36, 0.5], amb: 0.04, gain: 1.02, dith: 0.4 };
const PALE = mix(["ink", "ink", "plum0", "skin0", "skin1", "skin2", "skin3", "skin4"]), SLICK = mix(["ink", "ink", "ink", "ink", "night0", "stone0", "stone1"]), COAT = mix(["ink", "ink", "ink", "night0", "stone0", "wood1", "wood3"]), IRON = mix(["ink", "ink", "night0", "stone0", "stone1", "wood2", "wood4"]);
const SHIRT = mix(["ink", "stone0", "stone1", "stone3", "stone5", "lamp4", "white"]), VEST = mix(["ink", "plum0", "plum0", "plum1", "plum2", "plum3"]), BRASS = mix(["ink", "lamp0", "lamp1", "lamp2", "lamp3", "lamp4", "white"]);

function back() {
  const p = new Pix(320, H); sky(p, 92, { moon: { x: 40, y: 20, r: 0, glow: 120 }, seed: 17, stars: 60 }); const far = farBank(p, 0, 320, 92, 6, 1.2);
  water(p, 0, 92, 320, 60, { base: 1.2, horizon: 86, shine: [...far.map((x) => ({ x, w: 3, s: 0.8, warm: true, len: 26 })), ...[190, 216, 240, 262, 284].map((x) => ({ x, w: 7, s: 1, warm: true, len: 60 }))] });
  ferrySide(p, 226, 98, 124);
  fill(p, 0, 138, 320, 42, lit(M.wood, ground({ vx: 160, vy: 84, k: 6, base: 1.3 }), L8.map((l) => ({ ...l, x: l.x - 8, y: 150, r: 130, s: 0.8 })))); p.rect(0, 137, 320, 2, C.ink);
  return p;
}
function man() {
  const p = new Pix(W, H), X = 160, P = (pts) => pts.map(([a, b, c]) => [X + a, b, c]), RIM = { rim: C.night4, rimAt: [0.85, -0.45] };
  form(p, P([[-12, 80], [12, 80], [15, 114], [-15, 114]]), PALE, { ...Q, r: 9, gain: 0.7 });
  form(p, P([[-66, 190], [-62, 140], [-50, 116], [-22, 102], [0, 110], [22, 102], [50, 114], [64, 138], [68, 190]]), COAT, { ...Q, r: 24, tex: (x, y) => (noise(x / 9, y / 24) - 0.5) * 0.18, ...RIM });
  form(p, P([[-22, 104], [0, 100], [22, 104], [14, 150], [0, 178], [-14, 150]]), VEST, { ...Q, r: 11 });
  form(p, P([[-14, 100], [0, 98], [14, 100], [2, 134], [-2, 134]]), SHIRT, { ...Q, r: 7 }); form(p, P([[-5, 104], [4, 104], [6, 122], [0, 134], [-6, 122]]), mix(["ink", "ink", "night0", "sea1", "sea2"]), { ...Q, r: 4 }); p.rect(X - 1, 116, 3, 3, C.lamp3).px(X - 1, 116, C.white);
  form(p, P([[-19, 96], [-14, 87, 1], [-1, 104], [-10, 113]]), SHIRT, { ...Q, r: 4, amb: 0.12 }); form(p, P([[19, 96], [14, 87, 1], [0, 104], [9, 113]]), SHIRT, { ...Q, r: 4 });
  // lapels, collar up against the weather
  form(p, P([[-34, 108], [-26, 88], [-18, 96], [-16, 116], [-4, 160], [-10, 190], [-32, 160], [-38, 128]]), COAT, { ...Q, r: 7, gain: 1.2 }); form(p, P([[34, 108], [27, 88], [18, 96], [16, 116], [4, 160], [10, 190], [32, 160], [38, 128]]), COAT, { ...Q, r: 7, ...RIM });
  head(p, X, 54, { skin: PALE, hair: SLICK, Q, glass: { hi: C.lamp3, mid: C.lamp1, lo: C.lamp0, lens: mix(["lamp1", "lamp2", "lamp3", "lamp4", "white"]) }, rim: C.night3 });
  return p;
}
function front(look) {
  const p = new Pix(W, H), X = 8, P = (pts) => pts.map(([a, b, c]) => [a + X, b, c]);
  halo(p, LAMP.x + X, LAMP.y, 34, 0.5);
  // the bollard: iron, as wide as a table
  form(p, P([[76, 190], [84, 172], [86, 156], [190, 156], [192, 172], [200, 190]]), IRON, { ...Q, light: [-0.8, -0.1, 0.45], r: 26, tex: (x, y) => (noise(x / 6, y / 5) - 0.5) * 0.14 });
  for (const y of [168, 174, 180]) form(p, P([[80, y - 3], [110, y + 1], [140, y + 2], [170, y + 1], [196, y - 3], [196, y + 2], [170, y + 6], [140, y + 7], [110, y + 6], [80, y + 2]]), mix(["ink", "wood0", "wood1", "wood2", "wood3", "wood5"]), { ...Q, light: [-0.6, -0.6, 0.4], r: 3, tex: strands(0.75, 1.5, 0.18), fall: (x) => clamp(1.25 - (x - 90) / 130, 0.25, 1) });
  const IR = [mix(["ink", "ink", "night0", "stone0", "stone1", "stone2", "stone3"]), mix(["wood0", "wood1", "wood1", "wood2", "wood3", "wood4", "wood5"])], m = new Pix(W, H).oval(138 + X, 146, 66, 13, 1), e = new Pix(W, H).oval(138 + X, 151, 67, 14, 1);
  for (let y = 130; y < 170; y++) for (let x = 60; x < 230; x++) if (m.get(x, y)) p.px(x, y, tone(IR, 1.3 + (noise(x / 5, y / 3) - 0.5) * 1.2, warmth([{ x: LAMP.x + X, y: 142, r: 110, s: 0.85, sq: 1.8 }], x, y), x, y)); else if (e.get(x, y)) p.px(x, y, x < 120 + X ? C.lamp0 : x < 170 + X ? C.wood0 : C.ink);
  // the paper, one line left empty
  const pp = P([[118, 138], [166, 137], [186, 154], [130, 157]]); p.poly(pp.map(([a, b]) => [a + 1, b + 2]), C.ink).poly(pp, (x, y) => [C.wood5, C.lamp4, C.white][clamp(Math.floor(3.1 - (x - 118 - X) / 40 + bay(x, y) - 0.5), 0, 2)]);
  for (const [y, a, b] of [[141, 126, 164], [144, 129, 160], [147, 131, 168]]) for (let x = a; x < b; x++) if (hash(x >> 2, y) > 0.2) p.px(x + X, y, C.wood3);
  p.line(144 + X, 153, 176 + X, 152, C.ink).art(138 + X, 150, ["r.r", ".r.", "r.r"], { r: C.red2 });
  stormLantern(p, LAMP.x + X, LAMP.y + 6);
  offer(p, P, look);
  return p;
}
function offer(p, P, look) { // your own arm, with the pen in it
  const SKIN = skinOf(look).ramp, TIP = SKIN.at(-1), SLEEVE = youOf(look).lit;
  const K = { ...Q, light: [-0.78, 0.2, 0.55], amb: 0.1, r: 5 }, X = 8;
  form(p, P([[206, 108], [224, 118], [246, 138], [252, 166], [240, 190], [214, 190], [206, 160], [196, 134]]), SLEEVE, { ...Q, r: 15, gain: 1.1, tex: (x, y) => (noise(x / 7, y / 9) - 0.5) * 0.2, rim: C.night4, rimAt: [0.85, -0.45] });
  form(p, P([[196, 134], [210, 126], [226, 144], [228, 158], [214, 168], [202, 154]]), SHIRT, { ...Q, r: 6 });
  form(p, P([[200, 126], [212, 128], [220, 138], [220, 152], [210, 160], [198, 156], [192, 142]]), SKIN, { ...K, r: 12 });
  for (const [a, b, c] of [[178, 130, 205], [174, 138, 204], [174, 146, 203], [179, 153, 205]]) { form(p, P([[a, b + 4], [a + 3, b], [a + 12, b - 1], [c, b - 1], [c, b + 7], [a + 10, b + 8], [a + 2, b + 7]]), SKIN, { ...K, r: 5, bumps: [[a + 13 + X, b + 3, 2, 4, 0.8]] }); p.line(a + 4 + X, b + 8, c + X, b + 7, SKIN[1]).rect(a + 1 + X, b + 2, 3, 3, TIP); }
  for (const [a, b] of [[226, 122], [232, 130]]) p.line(a + X, b, a + 12 + X, b + 16, C.ink); // creases at the elbow
  p.poly(P([[150, 152], [178, 150], [166, 160], [146, 158]]), (x, y) => (p.get(x, y) === C.white || p.get(x, y) === C.lamp4 ? (bay(x, y) < 0.55 ? C.wood4 : C.wood5) : p.get(x, y))); // the pen's shadow
  // pen, blunt end first
  p.poly(P([[205, 121], [208, 125], [168, 172], [159, 165]]), C.ink).poly(P([[205, 122], [207, 124.5], [167, 170], [160.5, 165]]), (x, y) => { const u = (x - X - 160) * 0.7 + (y - 122) * 0.62, t = (y - 122) / 50; return t > 0.18 && t < 0.24 || t > 0.8 && t < 0.88 ? C.lamp3 : u - 30.5 < -0.6 ? C.red3 : u - 30.5 < 1.6 ? C.red2 : C.red0; });
  form(p, P([[221, 140], [212, 134], [202, 135], [191, 138], [186, 142], [187, 147], [194, 148], [206, 148], [216, 153], [223, 150]]), SKIN, { ...K, r: 6, amb: 0.14 }); p.line(188 + X, 148, 206 + X, 149, SKIN[2]).rect(187 + X, 141, 4, 4, TIP).px(187 + X, 142, C.white); // thumb over the top
}
const EMPTY = new Pix(13, 6), SHUT = (() => { const p = new Pix(13, 6), k = { "#": C.ink, h: PALE[6], u: PALE[4] }; return p.art(0, 0, [".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".hhhhhhhhhhh.", ".###########.", "..uuuuuuuuu.."], k); })();
const PUFF = Array.from({ length: 7 }, (_, n) => { const p = new Pix(38, 20); if (n && n < 6) { const cx = 35 - n * 4.6, r = 2 + n * 1.7; p.dither(0, 0, 38, 20, n < 3 ? C.wood5 : C.stone3, (x, y) => (1 - Math.hypot((x - cx) / r / 1.3, (y - 10 + n * 0.7) / r) + (noise(x / 3 + n, y / 3) - 0.5) * 0.8) * (0.8 - n * 0.09)); } return p; });
export default {
  id: "sign", w: 320, h: 180, focus: 162,
  layers: (look) => [{ pix: back(), depth: 0 }, { pix: man(), depth: 0.4 }, { pix: front(look), depth: 0.8 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 110, c: "#ffb050", a: 0.5, flicker: true }], water: { y0: 98, y1: 137, x0: 0, x1: 320 }, rain: false,
  moves: () => [{ frames: [...Array(31).fill(EMPTY), SHUT], x: 152 - 21, y: 50, ms: 180, depth: 0.4 }, { frames: [...PUFF, ...Array(9).fill(PUFF[0])], x: 106, y: 74, ms: 240, depth: 0.4 }, { frames: [FLICK[0], FLICK[1], FLICK[0], FLICK[3], FLICK[2]], x: LAMP.x - 4, y: LAMP.y + 1, ms: 130, depth: 0.8 }],
};

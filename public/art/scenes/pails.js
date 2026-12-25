// Nell and Wren, coming along the dock as if they did it every night. Wren has the pails, and Nell's other cap.
import { Pix, C, noise, clamp, bay, M, warmth, tone, fill, lit, blocks, slates, ground, sky, water, farBank, halo, lantern, rope } from "../harbour.js";
import { form, cutout, SKIN } from "../faces.js";
import { PEOPLE } from "../people.js";
import { rimlight, breath } from "./four.js";

const H = 180, NEAR = 336, HZ = 86, mix = (s) => s.split(" ").map((n) => C[n]);
const RED = mix("ink plum0 red0 red1 red2"), LINEN = mix("stone0 stone1 stone3 stone4 stone5 lamp4 white"), TEAL = mix("ink sea0 sea1 sea2 sea3 sea3"), TIN = mix("night0 stone1 stone2 stone3 stone4 stone5 white");
const CAP = mix("night1 stone1 stone2 stone3 stone4 stone5 stone5 white"), LAMP = { x: 66, y: 34 }, DOOR = { x: 157, w: 24, y: 62, foot: 116 };
const K = { light: [-0.62, -0.45, 0.62], amb: 0.1, gain: 0.88 };

function far() {
  const p = new Pix(320, H); sky(p, HZ, { moon: { x: 268, y: 24, r: 9, glow: 120 }, seed: 9, stars: 70 }); const L = farBank(p, 190, 320, HZ, 6, 1.1);
  water(p, 0, HZ, 320, H - HZ, { base: 1.4, horizon: HZ - 6, shine: [{ x: 268, w: 20, s: 1, len: 60 }, ...L.map((x) => ({ x, w: 2, s: 0.9, warm: true, len: 16 }))] });
  return p;
}
function dock() {
  const p = new Pix(NEAR, H), dx = DOOR.x + 8, B = [{ x: dx, y: 92, r: 58, s: 0.6 }, { x: LAMP.x + 8, y: LAMP.y, r: 90, s: 0.45 }], b = blocks(15, 8, 1.5);
  // the customs house behind them, and its kitchen door
  fill(p, 0, 34, 214, 86, lit(M.stone, (x, y) => b(x, y) + (x > 208 ? 1 : 0) - (y < 40 ? 1 : 0), B)); p.rect(214, 34, 2, 86, C.ink);
  p.poly([[-10, 36], [-10, 4], [196, 4], [222, 36]], (x, y) => tone(M.slate, slates(9, 4, 1.7, 4)(x, y), 0, x, y)).rect(0, 35, 222, 3, C.ink).line(196, 4, 221, 34, C.night3);
  p.rect(dx - 17, DOOR.y - 6, 35, DOOR.foot - DOOR.y + 6, C.ink).rect(dx - 15, DOOR.y - 4, 31, DOOR.foot - DOOR.y + 4, C.wood3).rect(dx - 13, DOOR.y - 2, 27, 60, C.ink);
  fill(p, dx - 12, DOOR.y, 25, DOOR.foot - DOOR.y, (x, y) => mix("lamp1 lamp2 lamp3 lamp4 white")[clamp(Math.floor(4.2 - Math.hypot(x - dx, (y - DOOR.y - 14) * 0.6) / 7 + bay(x, y) - 0.5), 0, 4)]);
  const w = PEOPLE.warder, s = new Pix(w.w, w.h); s.put(w.back[0], 0, 0); // Corry, with his back turned, being very careful about it
  p.put(s, dx - w.foot[0], DOOR.foot - w.foot[1]);
  const G = [{ x: dx, y: 122, r: 90, s: 0.75, sq: 1.1 }, { x: LAMP.x + 8, y: 134, r: 95, s: 0.5, sq: 1.7 }], g = ground({ vx: dx, vy: 74, k: 6, rows: 5, base: 1.8 });
  fill(p, 0, 117, NEAR, H - 117, (x, y) => { if (x > 226 + (y - 117) * 1.3) return 0; const wet = clamp((noise(x / 20 + 4, y / 6) - 0.42) * 5), m = clamp(1 - Math.abs(x - dx + (noise(x / 5, y) - 0.5) * 8) / (15 + (y - 117) * 0.5)); return tone(M.wood, g(x, y) + wet * 0.6, warmth(G, x, y) * 0.8 + m * wet * 0.6, x, y); });
  for (let y = 117; y < H; y++) { const x = 226 + (y - 117) * 1.3; p.rect(x, y, 4, 1, C.stone3).rect(x + 4, y, 5, 1, C.ink); }
  return p;
}
function pail(p, x, y, s = 1) { // a stack of two dinner tins under one wire. x = middle, y = where the hand holds it
  const w = 13 * s; p.line(x - w, y + 13, x - 3, y, C.stone5).line(x + w, y + 13, x + 3, y, C.stone3).line(x - w - 1, y + 13, x - 4, y, C.ink).line(x + w + 1, y + 13, x + 4, y, C.ink);
  for (const [a, h] of [[30, 17], [13, 17]]) { form(p, (m) => m.poly([[x - w, y + a], [x + w, y + a], [x + w - 1, y + a + h], [x - w + 1, y + a + h]], 1), TIN, { ...K, r: 9, amb: 0.08 }); p.rect(x - w - 1, y + a, w * 2 + 2, 2, C.stone5).rect(x - w - 1, y + a + 2, w * 2 + 2, 1, C.stone1).rect(x - w, y + a + h, w * 2, 1, C.ink).rect(x - w + 2, y + a + 6, w * 2 - 4, 1, C.night3); }
  form(p, [[x - w, y + 13], [x - 5, y + 8], [x + 5, y + 8], [x + w, y + 13]], TIN, { ...K, r: 4 }); p.rect(x - 1, y + 6, 3, 3, C.stone5);
}
function people() {
  const o = new Pix(NEAR, H);
  // Wren, a head taller, dressed as nobody
  let p = new Pix(NEAR, H); const x = 214;
  form(p, [[190, 82], [202, 76], [228, 76], [240, 82], [247, 120], [250, 188], [180, 188], [184, 120]], TEAL, { ...K, r: 13 });
  form(p, [[193, 190], [194, 122], [200, 96], [230, 96], [236, 122], [240, 190]], LINEN, { ...K, r: 12, gain: 0.72, tex: (X, Y) => (Y > 128 ? Math.sin(X / 2.3 + Math.sin(Y / 17)) * 0.08 : (noise(X / 6, Y / 9) - 0.5) * 0.16) }); p.line(200, 97, 206, 78, C.stone5).line(201, 97, 207, 78, C.stone4).line(230, 97, 225, 78, C.stone3).rect(191, 122, 47, 3, C.stone3).rect(191, 125, 47, 1, C.stone1);
  form(p, [[190, 84], [180, 98], [175, 114], [176, 128], [186, 129], [190, 114], [196, 100]], TEAL, { ...K, r: 6 }); form(p, [[239, 84], [249, 98], [254, 114], [254, 128], [244, 129], [239, 114], [234, 100]], TEAL, { ...K, r: 6 });
  p.put(cutout("wren", false, true), x - 27, 28);
  // a kitchen cap: a band, and a low flat top not much wider than the head
  form(p, [[x - 18, 38], [x - 21, 34], [x - 15, 29], [x, 27], [x + 15, 29], [x + 22, 34], [x + 19, 39], [x, 35]], CAP, { ...K, r: 7, amb: 0.1, gain: 0.8, tex: (X, Y) => (noise(X / 9, Y / 5) - 0.5) * 0.14 });
  form(p, [[x - 16, 37], [x, 34], [x + 16, 38], [x + 16, 42], [x, 39], [x - 16, 41]], CAP, { ...K, r: 4, amb: 0.04, gain: 0.72 }); for (let X = x - 16; X < x + 17; X++) p.px(X, 36 + Math.round(((X - x) / 17) ** 2 * 2) - 1, C.stone2);
  pail(p, 180, 129); pail(p, 248, 129); for (const X of [180, 248]) { form(p, [[X - 6, 126], [X, 123], [X + 6, 126], [X + 5, 134], [X - 5, 134]], SKIN.fair, { ...K, r: 4 }); for (const k of [-2, 1]) p.rect(X + k, 129, 1, 5, C.skin1); }
  rimlight(p, -1, 0, C.lamp2, 130); o.put(p.outline(C.ink), 0, 0);
  // Nell, in front, with her own coat and the lantern
  p = new Pix(NEAR, H);
  form(p, [[100, 104], [112, 96], [138, 96], [150, 104], [158, 140], [162, 190], [86, 190], [92, 140]], RED, { ...K, r: 14, tex: (X, Y) => (Math.abs(X - 126) < 1 && Y > 114 ? -0.2 : 0) });
  p.put(cutout("nell", false), 98, 48); for (const y of [124, 140, 156]) p.rect(129, y, 2, 2, C.lamp2).px(129, y, C.lamp4);
  form(p, [[101, 105], [91, 122], [86, 142], [88, 154], [97, 154], [102, 138], [108, 120]], RED, { ...K, r: 6 }); form(p, [[149, 105], [159, 120], [168, 126], [176, 120], [180, 126], [170, 137], [156, 136], [146, 122]], RED, { ...K, r: 6 }); form(p, [[174, 118], [181, 114], [186, 118], [183, 126], [177, 127]], SKIN.fair, { ...K, r: 4 }); // her hand under Wren's elbow
  form(p, [[88, 152], [96, 152], [97, 160], [90, 161]], SKIN.fair, { ...K, r: 3 }); 
  rimlight(p, -1, 0, C.lamp2); o.put(p.outline(C.ink), 0, 0); return o;
}
function near() {
  const p = new Pix(NEAR, H), x = 30;
  p.rect(x - 3, 40, 7, 140, C.ink).rect(x + 1, 44, 2, 136, C.lamp0).rect(x + 2, 44, 1, 60, C.lamp2).rect(x - 3, 40, 24, 4, C.ink).line(x, 60, x + 16, 42, C.ink);
  halo(p, x + 16, 52, 14, 0.8); lantern(p, x + 16, 51); rope(p, 0, 150, x, 156, 6, C.wood2, C.wood0); return p;
}
export default {
  id: "pails", w: 320, h: H, focus: 167,
  layers: () => [{ pix: far(), depth: 0 }, { pix: dock(), depth: 0.3 }, { pix: people(), depth: 0.75 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: DOOR.x, y: 88, r: 52, c: "#ffcb62", a: 0.45, flicker: true }, { x: 60, y: 60, r: 80, c: "#f09a33", a: 0.3 }],
  water: { x0: 236, x1: 320, y0: HZ + 2, y1: 116 }, rain: false,
  moves: () => [{ frames: [0, 0, 1, 2, 3, 4, 0, 0].map((k) => breath(k, true)), x: 180, y: 55, ms: 300, depth: 0.75 }, { frames: [1, 2, 3, 4, 0, 0, 0, 0].map((k) => breath(k, true)), x: 94, y: 75, ms: 330, depth: 0.75 }],
};

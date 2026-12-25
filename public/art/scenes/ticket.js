// The back of the last ticket, and a stub of pencil. Wren holds one, you hold the other.
// Once the ferry has gone (look.how) the paper is the back of the letter instead, by the dock lamp (stay) or at the rail (board); letter.js shows that too.
import { youOf } from "../you.js";
import { form, CLOTH, SKIN } from "../faces.js";
import { M, tone, warmth, noise, hash, halo, fill, water, sky, farBank, win } from "../harbour.js";
import { Pix, C, write, wrap, measure, limb, nail, crease, skinOf, PAPER, shade, sweep, bend } from "../hand.js";

const HULL = [["ink", "ink", "night0", "night1", "night2", "night3"], ["ink", "wood0", "wood1", "wood2", "lamp1", "lamp2"]].map((r) => r.map((n) => C[n]));
const LAMP = { x: 96, y: 14 }, L = [{ ...LAMP, r: 150, s: 1 }];
function ferry(p) { // close enough to touch: side, rail, lit saloon
  const F = [{ x: 210, y: 36, r: 120, s: 0.35 }];
  fill(p, 128, 14, 192, 34, (x, y) => tone(M.plaster, 0.9 + ((x - 128) % 13 === 0 ? -0.8 : 0) - (y - 14) / 60, warmth(F, x, y), x, y)); p.rect(124, 11, 196, 3, C.stone3).rect(124, 14, 196, 2, C.ink);
  for (const x of [139, 177, 215, 253, 291]) win(p, x, 21, 18, 17, true, { rows: 0 });
  p.poly([[104, 46], [320, 46], [320, 92], [128, 92], [114, 74]], (x, y) => tone(HULL, 2.4 - (y - 46) / 20 + (y === 46 ? 1.5 : 0) + ((y - 46) % 11 === 0 ? -0.8 : 0), warmth(F, x, y) * 0.5, x, y)); p.rect(119, 82, 201, 3, C.red0).rect(119, 82, 201, 1, C.red1);
  for (let x = 110; x < 320; x += 12) p.rect(x, 35, 1, 11, C.stone4); p.rect(106, 34, 214, 1, C.stone5).rect(106, 40, 214, 1, C.stone3);
  for (const x of [152, 196, 240, 284]) p.oval(x, 62, 4, 4, C.ink).oval(x, 62, 3, 3, C.lamp2).oval(x - 1, 61, 1, 1, C.lamp4);
}
function dock(how) {
  const p = new Pix(320, 180);
  sky(p, 62, { moon: { x: 20, y: -30, r: 0, glow: 120 }, seed: 9, stars: 40 });
  const far = farBank(p, 0, how ? 320 : 130, 64, 6, 0.8);
  water(p, 0, 64, 320, 76, { base: 1.1, shine: [...far.map((x) => ({ x, w: 2, s: 0.9, warm: true, len: 24 })), ...(how ? [] : [148, 186, 224, 262, 300]).map((x) => ({ x, w: 9, s: 1.1, warm: true, len: 52, y0: 88 }))], horizon: 60 });
  if (!how) ferry(p);
  // boards of the dock
  fill(p, 0, 138, 320, 42, (x, y) => { const d = y - 96, u = (x - 160) / d * 7, f = u - Math.floor(u); return tone(M.wood, 1.7 + (hash(Math.floor(u), 3) - 0.5) + (noise(u * 4, y / 5) - 0.5) * 0.9 - (f * d / 7 < 1.2 ? 1.6 : 0) + (y < 140 ? 1 : 0), warmth(L, x, y + 20) * 0.7, x, y); });
  if (how === "board") for (const [y, h] of [[96, 5], [118, 2], [136, 4]]) { p.rect(0, y - 1, 320, h + 2, C.ink).rect(0, y, 320, h, C.stone3).rect(0, y, 320, 1, C.stone5); } // the rail
  // the lamp on its post
  p.rect(58, 0, 7, 180, C.ink).rect(63, 0, 1, 180, C.lamp1).rect(62, 0, 1, 180, C.wood1).rect(60, 2, 40, 3, C.ink).rect(62, 2, 36, 1, C.wood3).line(64, 18, 78, 5, C.ink).line(64, 17, 77, 5, C.wood2);
  halo(p, LAMP.x, LAMP.y + 8, 56, 0.6);
  p.rect(95, 4, 2, 5, C.ink).poly([[89, 14], [94, 8], [99, 8], [104, 14]], C.ink).rect(90, 14, 14, 18, C.ink); form(p, (m) => m.rect(91, 14, 12, 16, 1), ["lamp1", "lamp2", "lamp3", "lamp4"].map((n) => C[n]), { r: 6, light: [0, 0, 1] }); p.oval(96, 22, 2, 5, C.white).rect(88, 31, 18, 2, C.ink).rect(90, 31, 10, 1, C.wood4);
  return p;
}
const T = -0.035, CX = 168, Y = (x, y) => y + (x - CX) * T;
const near = { light: [-0.55, -0.62, 0.55], amb: 0.2, gain: 0.9 };
function paint(look) {
  const p = new Pix(336, 180), me = skinOf(look), W = SKIN.fair, R = PAPER;
  // Wren's fingers, underneath
  const behind = new Pix(336, 180);
  for (const f of [[[60, 122, 9], [80, 114, 6.4], [104, 104, 5.2], [124, 100, 4.6]], [[58, 130, 9], [80, 127, 6.4], [106, 119, 5.2], [128, 116, 4.6]], [[58, 140, 9], [82, 140, 6.2], [104, 133, 5], [120, 131, 4.2]]]) { limb(p, f, W, near); sweep(behind, bend(f)); }
  // the ticket: clipped corners, a row of holes where the other half was. Or the letter: two folds, and a corner turned down
  const old = !!look.how, x0 = old ? 88 : 82, x1 = old ? 244 : 254, y0 = old ? 28 : 40, y1 = old ? 150 : 140, e = old ? 1 : 5, q = [[x0 + e, y0], [x1 - e, y0], [x1, y0 + e], [x1, y1 - e], [x1 - e, y1], [x0 + e, y1], [x0, y1 - e], [x0, y0 + e]].map(([x, y]) => [x, Y(x, y)]);
  const folds = old ? [y0 + 41, y0 + 82] : [];
  p.poly(q.map(([x, y]) => [x + 1, y + 3]), C.wood0).poly(q.map(([x, y]) => [x, y + 1]), C.wood2);
  p.poly(q, (x, y) => { const v = y - (x - CX) * T; return tone([R, R], 8 - Math.hypot((x - 120) / 96, (y - 40) / 92) * 1.35 + (noise(x / 16, y / 11) - 0.5) * 0.4 - (folds.some((f) => Math.abs(v - f) < 0.6) ? 1.2 : 0) + (folds.some((f) => Math.abs(v - f - 1.5) < 0.6) ? 0.6 : 0), 0, x, y); });
  if (!old) for (let y = y0 + 6; y < y1 - 3; y += 5) p.rect(x1 - 11, Math.round(Y(x1 - 10, y)), 2, 2, C.wood1).px(x1 - 11, Math.round(Y(x1 - 10, y)) + 2, C.lamp4);
  for (let x = x0 + e + 1; x < x1 - e; x++) p.px(x, Math.round(Y(x, y0)), C.white);
  // four words, if there are any: as large as they go, on clean paper
  const words = (look.f?.words || "").slice(0, 48).trim();
  if (words) {
    const wide = 128, high = 68; let size = 1.75, l; for (; size > 1.05; size -= 0.05) { l = wrap(words, wide, size); if (l.length * size * 15 <= high && !words.split(/\s+/).some((w) => measure(w, size) > wide)) break; } l = wrap(words, wide, size);
    const gap = Math.min(16.5 * size, high / l.length), top = (old ? 74 : 78) - (gap * (l.length - 1)) / 2 + 3 * size;
    l.forEach((s, i) => write(p, s, 100, Y(100, top + i * gap), { size, tilt: T, thin: C.night1, thick: C.ink, heavy: size > 1.25, wobble: 0.2, seed: i + 2 }));
  }
  // Wren's thumb
  const th = [[52, 158, 15], [68, 143, 11], [82, 134, 7.6], [92, 127, 7.4], [101, 120, 5.6]]; shade(p, sweep(new Pix(336, 180), bend(th)), R, 3, 3, 2); limb(p, th, W, near); nail(p, 98, 121, -0.7, 5.4, 3.7, W); for (const [a, b, l] of [[81, 135, 4], [83.5, 133, 5], [86, 131, 3]]) crease(p, a, b, -0.7, l, W[4]);
  form(p, [[-10, 176], [14, 142], [42, 124], [62, 140], [70, 160], [40, 200], [-10, 200]], CLOTH.teal, { r: 15, ...near });
  form(p, [[34, 130], [46, 114], [60, 124], [74, 146], [74, 160], [66, 166], [54, 148]], CLOTH.teal, { r: 6, ...near, amb: 0.26 });
  // your hand, with the pencil
  const S = me.ramp, k = me.k, q3 = (f) => f.map(([x, y, r]) => [x, y, r * k]), tip = [197, 130], end = [248, 92];
  const all = new Pix(336, 180), I = q3([[264, 140, 11], [252, 115, 7.6], [234, 104, 6.4], [218, 107, 4.8]]), Th = q3([[262, 164, 14], [244, 148, 8.5], [228, 137, 7], [217, 129, 5]]), Mi = q3([[266, 160, 12], [246, 148, 7], [226, 142, 6], [212, 134, 4.6]]);
  for (const f of [I, Th, Mi]) sweep(all, bend(f)); shade(p, all, R, 5, 6, 2);
  for (const f of [[[276, 170, 13], [250, 166, 8], [232, 162, 6.6], [222, 156, 5]], [[272, 164, 13], [248, 157, 7.6], [228, 152, 6.4], [216, 145, 5]]]) limb(p, q3(f), S, near);
  limb(p, Mi, S, near);
  const dx = end[0] - tip[0], dy = end[1] - tip[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len; // the stub
  for (let t = 0; t <= len; t += 0.4) { const w = Math.min(3.5, t * 0.42); for (let v = -w - 1; v <= w + 1; v += 0.5) { const e = Math.abs(v) > w, c = t < 3 ? C.stone0 : e ? C.wood0 : t < 8 ? (v < 0 ? C.wood5 : C.wood4) : t > len - 2.5 ? C.stone4 : v < -1.4 ? C.red3 : v < 1 ? C.red2 : C.red1; if (t > 3 || !e) p.px(Math.round(tip[0] + ux * t - uy * v), Math.round(tip[1] + uy * t + ux * v), c); } }
  form(p, [[250, 118], [270, 122], [292, 146], [300, 200], [262, 190], [246, 156]], S, { r: 14, ...near });
  limb(p, q3([[266, 134, 10], [250, 132, 8], [240, 140, 6]]), S, { ...near, gain: 0.6 }); limb(p, Th, S, near); limb(p, I, S, near); nail(p, 221, 105.5, 2.85, 4.4 * k, 3.2 * k, S);
  for (const [a, b, l] of [[237, 105, 4], [240, 107, 5]]) crease(p, a, b, 0.4, l, S[4]);
  form(p, [[262, 200], [264, 172], [282, 152], [306, 146], [350, 160], [350, 200]], youOf(look).lit, { r: 14, ...near });
  form(p, [[254, 178], [262, 162], [284, 142], [298, 140], [300, 152], [280, 166], [268, 186]], youOf(look).lit, { r: 6, ...near, amb: 0.26 });
  return p;
}
// two moths that have found the lamp
const moths = (n) => Array.from({ length: n }, (_, k) => { const p = new Pix(52, 44), a = (k / n) * Math.PI * 2; for (const [r, h, f, c, d] of [[17, 9, 0, C.lamp4, C.wood5], [21, 13, 2.4, C.wood5, C.wood4]]) { const x = 26 + Math.cos(a + f) * r, y = 21 + Math.sin(a * 2 + f) * h * 0.6 + Math.sin(a + f) * h * 0.4; p.px(x, y, c); if (k & 1) p.px(x - 1, y - 1, d).px(x + 1, y - 1, d); else p.px(x - 1, y, d).px(x + 1, y, d); } return p; });
export default {
  id: "ticket", w: 320, h: 180, focus: 164, still: true, // something to read: the camera keeps its hands off it
  layers: (look) => [{ pix: dock(look.how), depth: 0 }, { pix: paint(look), depth: 1 }],
  lights: (look) => [{ x: LAMP.x, y: 22, r: 42, c: "#ffcb62", a: 0.4 }, ...(look.how ? [] : [{ x: 270, y: 30, r: 60, c: "#f09a33", a: 0.2 }])],
  water: { y0: 65, y1: 137, x0: 0, x1: 320, layer: 0 }, rain: false,
  moves: () => [{ frames: moths(10), x: LAMP.x - 26, y: 2, ms: 110, depth: 0 }],
};

// Odd in his hut, holding the crank handle out to you. He only had the one tap. The sea is just outside.
import { youOf } from "../you.js";
import { form, CLOTH, SKIN, HAIR, strands } from "../faces.js";
import { M, tone, warmth, noise, hash, clamp, halo, fill, planksV, sky } from "../harbour.js";
import { Pix, C, limb, nail, crease, skinOf, sweep, bend } from "../hand.js";

const mix = (s) => s.map((n) => C[n]);
const LAMP = { x: 83, y: 24 }, L = [{ ...LAMP, r: 185, s: 1.05, sq: 1 }];
const DOOR = { x: 176, y: 12, w: 104, h: 120 };
const SEA = mix(["ink", "sea0", "sea1", "sea2", "sea3", "sea4", "foam", "white"]);
// the wave outside: k = which picture
function wave(k) {
  const { w, h } = DOOR, p = new Pix(w, h), ph = (k / 6) * Math.PI * 2;
  for (let x = 0; x < w; x++) {
    const crest = 44 - 17 * Math.exp(-(((x - 58) / 30) ** 2)) + Math.sin(x / 9 + ph) * 1.6 + (noise(x / 5, k * 0.7) - 0.5) * 4;
    for (let y = Math.round(crest); y < h; y++) {
      const d = y - crest, n = noise(x / 13 + d / 22 + Math.cos(ph) * 0.35, d / 6 - Math.sin(ph) * 0.35), foam = d < 5 + n * 7 || (n > 0.68 && d < 50);
      p.px(x, y, tone([SEA, SEA], foam ? 6.2 - d / 16 : 2.9 - d / 38 + (n - 0.5) * 2.6, 0, x, y));
    }
    for (let i = 0; i < 3; i++) { const y = crest - 2 - hash(x, i + k * 7) ** 3 * 20 * Math.exp(-(((x - 58) / 32) ** 2)); if (hash(x, i + 40 + k * 5) > 0.72) p.px(x, y, hash(x, i) > 0.5 ? C.foam : C.sea4); }
  }
  return p;
}
function hut() {
  const p = new Pix(320, 180), { x: dx, y: dy, w: dw, h: dh } = DOOR;
  const out = new Pix(dw, dh); sky(out, 60, { moon: { x: 82, y: 14, r: 7, glow: 80 }, seed: 5, stars: 20, base: 0.3 }); out.rect(0, 60, dw, 60, C.sea0);
  fill(p, 0, 0, 320, 180, (x, y) => tone(M.wood, planksV(17, 1.1)(x, y), warmth(L, x, y) * 0.75, x, y));
  for (const y of [16, 138]) fill(p, 0, y, 320, 8, (X, Y) => tone(M.wood, Y === y ? 3 : Y === y + 7 ? -1 : 1.9, warmth(L, X, Y) * 0.8, X, Y));
  p.rect(dx - 8, dy - 8, dw + 16, dh + 14, C.ink); fill(p, dx - 7, dy - 7, dw + 14, dh + 13, (x, y) => tone(M.wood, x < dx - 5 || y < dy - 5 ? 3 : 2, warmth(L, x, y) * 0.9, x, y)); p.rect(dx - 1, dy - 1, dw + 2, dh + 2, C.ink);
  p.put(out, dx, dy).put(wave(0), dx, dy);
  // the empty hook, a net, floats, a coil
  p.rect(147, 27, 13, 17, C.wood0).rect(148, 28, 11, 14, C.wood3).rect(148, 28, 11, 1, C.wood5).rect(152, 31, 3, 11, C.ink).rect(152, 31, 2, 10, C.stone5).rect(152, 40, 6, 2, C.stone4).rect(157, 36, 2, 5, C.stone5).px(151, 29, C.ink).px(155, 29, C.ink);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { const x = -4 + i * 7 + j * 1.2, y = 44 + j * 9 + Math.sin(i / 2) * 5; p.line(x, y, x + 7, y + 7, C.wood4).line(x + 7, y, x, y + 7, C.wood2); }
  for (const [x, y] of [[8, 60], [26, 86], [12, 110]]) { p.oval(x, y, 7, 7, C.ink); form(p, (m) => m.oval(x, y, 6, 6, 1), mix(["sea0", "sea1", "sea2", "sea3", "sea4", "foam"]), { r: 6, light: [0.7, -0.5, 0.5] }); }
  fill(p, 0, 146, 320, 34, (x, y) => tone(M.wood, 0.8 + (noise(x / 20, y / 2) - 0.5) + (y % 9 === 2 ? -1 : 0), warmth(L, x, y) * 0.8, x, y));
  halo(p, LAMP.x, LAMP.y, 50, 0.6);
  return p;
}
function lamp() { // a ship's oil lamp on a chain
  const p = new Pix(336, 180), x = LAMP.x + 8, y = LAMP.y, g = CLOTH.gold;
  for (let j = 0; j < 2; j += 3) p.rect(x - (j % 2), j, 2, 2, C.stone4);
  form(p, [[x - 3, 1], [x + 3, 1], [x + 6, 6], [x + 13, 11, 1], [x - 13, 11, 1], [x - 6, 6]], g, { r: 6, light: [-0.3, 0.4, 0.7] });
  p.oval(x, y, 11, 13, C.lamp1); form(p, (m) => m.oval(x, y, 10, 12, 1), mix(["lamp1", "lamp2", "lamp3", "lamp3", "lamp4", "lamp4"]), { r: 9, light: [0, 0, 1], amb: 0 });
  form(p, [[x - 12, 36, 1], [x + 12, 36, 1], [x + 9, 45], [x - 9, 45]], g, { r: 5, light: [0, -0.6, 0.7] });
  for (const d of [-13, 13]) p.line(x + d, 11, x + d, 37, C.ink).line(x + d + 1, 11, x + d + 1, 37, C.ink); p.rect(x - 13, 23, 27, 1, C.lamp1).rect(x - 14, 11, 29, 1, C.ink).rect(x - 13, 36, 27, 1, C.wood2).oval(x, y + 2, 3, 7, C.white);
  return p;
}
const lit = { light: [-0.72, -0.42, 0.55], amb: 0.14, gain: 0.92 };
function odd() { // the portrait's Odd, seen from nearer
  const p = new Pix(336, 180), z = 1.62, ox = 78, oy = 30, sk = SKIN.ruddy, Q = (pts) => pts.map(([x, y, c]) => [ox + x * z, oy + y * z, c]), F = (pts, r, o) => form(p, Q(pts), r, { ...lit, ...o }), B = (b) => b.map(([x, y, rx, ry, h]) => [ox + x * z, oy + y * z, rx * z, ry * z, h * z]);
  const at = (x, y, rows, k) => p.art(Math.round(ox + x * z), Math.round(oy + y * z), rows, k), ln = (a, b, c, d, k) => p.line(Math.round(ox + a * z), Math.round(oy + b * z), Math.round(ox + c * z), Math.round(oy + d * z), k);
  F([[-14, 120], [-12, 74], [-2, 58], [14, 48], [42, 48], [58, 57], [68, 74], [70, 120]], CLOTH.oil, { r: 22, rim: C.sea4, tex: (x, y) => Math.sin((x - ox) / 9 + (y - oy) / 26) * 0.07 });
  F([[13, 32], [9, 15], [28, 8], [47, 15], [44, 34]], CLOTH.oil, { r: 8, gain: 0.45 });
  F([[10, 23], [8, 27], [10, 33], [14, 34], [15, 24]], sk, { r: 4 });
  const head = [[28, 9], [39, 12], [42, 20], [42.5, 29], [41, 39], [35, 47], [20, 47], [15, 39], [13.5, 29], [14, 20], [17, 12]];
  F(head, sk, { r: 20, dith: 0.3, amb: 0.17, gain: 0.86, rim: C.sea3, bumps: B([[19, 20, 5, 2.2, 1.8], [33, 20, 5, 2.2, 1.8], [19, 25.5, 4.4, 2.8, -2.2], [33, 25.5, 4.4, 2.8, -2.2], [26, 24, 1.7, 3, 2.2], [26, 28, 2, 3, 3], [25.7, 32, 3.3, 2.8, 4.6], [22, 33, 1.8, 1.8, 1.8], [29.5, 33, 1.8, 1.8, 1.8], [16.5, 32, 4, 3, 2.8], [35.5, 32, 4, 3, 2.8]]) });
  p.dither(ox + 22.5 * z, oy + 30 * z, 6 * z, 4 * z, C.red3, (x, y) => 1.25 - Math.hypot(x - ox - 25.5 * z, y - oy - 32 * z) / 5); at(23.6, 30.4, ["hh", "h."], { h: C.white }); // a nose that has been out in it
  const K = { "#": C.ink, l: C.skin1, w: C.stone5, s: C.stone4, i: C.sea2, I: C.sea4, p: C.ink, h: C.white, u: C.skin1, U: C.skin0, c: C.skin4 };
  at(14.8, 23.4, ["...lllllll..", "..#########.", ".#wwiIhp#ww#", "#wwwiippiws.", ".uswwiiiwsu.", "..uuuuuuuu..", "...ccccc...."], K); at(28.6, 23.4, ["...UUUUUU...", ".#########..", "#wwiIhp#ws#.", ".swiippiwss#", ".Usssiiisu..", "..UUUUUUU..."], K);
  for (const [a, b, c, d, k] of [[13.6, 24, 11.5, 22, C.skin1], [13.6, 26.5, 11, 27.5, C.skin1], [14, 28.5, 12, 31, C.skin1], [16, 30, 20.5, 30.5, C.skin2], [31.5, 30.5, 36.5, 30, C.skin0], [40, 24, 42, 22.5, C.skin0], [40, 26.5, 42, 28, C.skin0], [18, 16.6, 34, 16.8, C.skin1], [20, 18.4, 31, 18.6, C.skin2]]) ln(a, b, c, d, k);
  F([[13, 23], [16, 19], [24, 20.5], [24.5, 23], [18, 22]], HAIR.white, { r: 4, tex: strands(0.9, 1.1, 0.12) }); F([[28.5, 21], [36, 18], [40.5, 22.5], [36, 22], [29, 23.4]], HAIR.silver, { r: 4, tex: strands(-0.9, 1.1, 0.12) });
  F([[11.5, 31], [16, 36], [25, 35], [35, 36], [43, 31], [44, 43], [39, 56], [29, 63], [19, 58], [11, 45]], HAIR.white, { r: 17, gain: 0.85, tex: strands(0.05, 1.05, 0.13), rim: C.sea4 });
  // he is saying something short
  p.oval(ox + 26 * z, oy + 41 * z, 9, 4, C.red0).oval(ox + 26 * z, oy + 41 * z, 8, 3, C.ink); at(22.6, 39.6, ["ttt.tt.TT", ".t..t...."], { t: C.stone5, T: C.stone4 }); p.rect(ox + 26 * z - 4, oy + 42.4 * z, 9, 1, C.red2);
  F([[13, 41], [18, 36], [25.5, 35.4], [33, 36], [39, 41], [32, 40.4], [26, 39], [19, 40.6]], HAIR.white, { r: 5, tex: strands(0.6, 1.1, 0.14) });
  // sou'wester
  F([[13, 17], [14, 5], [26, -3], [40, 2], [44, 17]], CLOTH.oil, { r: 15, rim: C.sea4 }); F([[2, 22], [9, 15], [28, 12], [47, 14.5], [56, 23], [47, 21.5], [28, 18], [11, 22.5]], CLOTH.oil, { r: 5, rim: C.sea4 }); ln(27, -2, 28, 11, C.lamp0); ln(15, 13, 42, 13, C.lamp0);
  // collar and toggles
  F([[7, 60], [10, 47], [17, 50], [26, 64], [22, 72]], CLOTH.oil, { r: 7, amb: 0.2 }); F([[48, 60], [45, 47], [39, 50], [30, 64], [33, 72]], CLOTH.oil, { r: 7 }); ln(27.5, 66, 28.5, 110, C.lamp0); for (const y of [73, 87]) { p.rect(ox + 24 * z, oy + y * z, 14, 4, C.ink).rect(ox + 24 * z + 1, oy + y * z + 1, 12, 2, C.wood4); }
  return p;
}
function give(look) { // his fist round the iron, the red grip turned towards you, your hand coming up for it
  const p = new Pix(336, 180), sk = SKIN.ruddy, { ramp: S, k } = skinOf(look), iron = mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4", "wood5", "lamp4"]), o = { ...lit, amb: 0.2 };
  form(p, [[60, 200], [70, 158], [98, 134], [132, 118], [158, 112], [168, 126], [164, 146], [134, 162], [112, 200]], CLOTH.oil, { r: 18, ...o, tex: strands(0.9, 0.35, 0.07) });
  form(p, [[146, 108], [160, 104], [172, 118], [172, 138], [162, 150], [154, 146], [160, 130]], CLOTH.oil, { r: 6, ...o, amb: 0.26 });
  for (const [a, b, c, d] of [[158, 112, 168, 140], [161, 111, 171, 138]]) p.line(a, b, c, d, C.lamp1);
  // palm, then the crank, then his fingers
  form(p, [[160, 116], [176, 104], [194, 106], [204, 122], [198, 142], [180, 148], [164, 140]], sk, { r: 12, ...o });
  limb(p, [[202, 66, 7], [196, 96, 7], [190, 142, 7]], iron, { ...o, edge: C.ink }); // arm
  limb(p, [[202, 66, 7.5], [190, 60, 7], [180, 55, 6]], iron, { ...o, edge: C.ink }); form(p, [[167, 43], [181, 45], [185, 53], [182, 63], [170, 61], [166, 52]], iron, { r: 4, ...o }); p.poly([[170, 48], [179, 49], [178, 58], [170, 57]], C.ink).line(170, 48, 178, 49, C.white); // the square eye that fits a spindle, and one other thing
  limb(p, [[190, 142, 7.6], [204, 150, 7.4], [212, 152, 7]], iron, { ...o, edge: C.ink });
  limb(p, [[212, 151, 7], [224, 155, 10], [240, 160, 11], [252, 164, 9]], CLOTH.red.concat(C.red3), { ...o, edge: C.ink, amb: 0.28 }); p.oval(255, 165, 4, 7, C.red1).oval(255, 165, 2, 4, C.lamp1).px(254, 163, C.lamp3);
  for (const [x, y] of [[202, 67], [190, 142]]) p.oval(x, y, 3, 3, C.stone1).oval(x - 1, y - 1, 1, 1, C.white);
  for (const [x, y] of [[199, 82], [201, 76], [195, 100], [205, 150], [190, 59]]) p.rect(x, y, 2, 1, C.lamp0).px(x + 1, y + 1, C.lamp1); // forty years of rust
  const F = [[[172, 106, 8], [186, 97, 7.6], [203, 98, 7], [210, 107, 6]], [[170, 117, 8], [186, 109, 7.6], [204, 111, 7], [211, 120, 6]], [[168, 128, 8], [184, 121, 7.4], [202, 124, 6.6], [208, 132, 5.6]], [[168, 138, 7], [182, 133, 6.6], [197, 136, 6], [202, 142, 5]]];
  for (const f of F.reverse()) limb(p, f, sk, o); for (const [a, b] of [[187, 97], [187, 109], [185, 121], [183, 133]]) { crease(p, a, b, 0.05, 4, C.skin1); crease(p, a - 3, b + 1, 0.05, 4, C.skin2); }
  limb(p, [[164, 128, 11], [171, 110, 9], [183, 96, 7.6], [195, 89, 5.8]], sk, o); nail(p, 191.5, 91, -0.6, 5.6, 4.2, sk); for (const [a, b] of [[174, 105], [177, 101.5]]) crease(p, a, b, -1, 4, C.skin1);
  // yours, palm up
  const q = (f) => f.map(([x, y, r]) => [x - 8, y - 3, r * k]), n = { ...lit, amb: 0.2 };
  form(p, [[232, 200], [230, 180], [246, 170], [270, 164], [292, 166], [312, 200]].map(([x, y]) => [x - 8, y - 3]), S, { r: 14, ...n });
  for (const f of [[[266, 180, 8], [250, 178, 6.6], [234, 178, 6], [221, 173, 5]], [[262, 189, 8], [246, 187, 6.6], [230, 187, 6], [215, 182, 5]]]) limb(p, q(f), S, n);
  limb(p, q([[286, 172, 10], [275, 156, 8], [264, 145, 6.8], [256, 138, 5.4]]), S, n); nail(p, 250.5, 138, -2.3, 5 * k, 3.6 * k, S);
  form(p, [[256, 200], [268, 176], [292, 158], [336, 150], [346, 200]].map(([x, y]) => [x - 8, y - 2]), youOf(look).lit, { r: 12, ...n });
  return p;
}
export default {
  id: "handle", w: 320, h: 180, focus: 161,
  layers: (look) => [{ pix: hut(), depth: 0 }, { pix: lamp(), depth: 0.3 }, { pix: odd(), depth: 0.55 }, { pix: give(look), depth: 1 }],
  lights: () => [{ x: LAMP.x, y: LAMP.y, r: 95, c: "#ffcb62", a: 0.5, flicker: true }, { x: 190, y: 96, r: 60, c: "#ffcb62", a: 0.15 }], water: null, rain: false,
  moves: () => [{ frames: [0, 1, 2, 3, 4, 5].map(wave), x: DOOR.x, y: DOOR.y, ms: 170, depth: 0 }],
};

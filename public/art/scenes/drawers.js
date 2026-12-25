// The iron box from behind: the sluice handle in the back of it, and both drawers coming out at once.
import { youOf } from "../you.js";
import { form, CLOTH } from "../faces.js";
import { M, tone, warmth, noise, hash, clamp, halo, fill } from "../harbour.js";
import { Pix, C, limb, crease, skinOf, sweep, bend } from "../hand.js";

const mix = (s) => s.map((n) => C[n]);
const IRON = [mix(["ink", "ink", "stone0", "stone1", "stone2", "stone3", "stone4", "stone5"]), mix(["ink", "wood0", "stone1", "stone2", "wood3", "wood5", "lamp4", "white"])];
const LEATHER = [mix(["ink", "green0", "green0", "green1"]), mix(["green0", "green1", "green2", "green3"])];
const LAMP = { x: 160, y: 20 }, L = [{ x: 160, y: 34, r: 150, s: 1.1, sq: 1 }];
// a camera behind the box, looking down on it. X across, Y up, Z away; the box stands on Y = 0
const A = 0.8, D = 330, sa = Math.sin(A), ca = Math.cos(A);
const P = (X, Y, Z) => { const y = Y * ca + Z * sa, z = D + Z * ca - Y * sa, s = D / z; return [168 + X * s, 162 - y * s]; };
const quad = (p, pts, f) => p.poly(pts.map((v) => P(...v)), f);
const seg = (p, a, b, c) => { const [x0, y0] = P(...a), [x1, y1] = P(...b); p.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), c); };
function office() {
  const p = new Pix(320, 180);
  fill(p, 0, 0, 320, 44, (x, y) => tone(M.wood, 0.3 + (x % 40 < 1 ? -0.8 : x % 40 === 1 ? 0.7 : 0) + (noise(x / 4, y / 30) - 0.5) * 0.8, warmth(L, x, y) * 0.6, x, y));
  fill(p, 0, 26, 320, 154, (x, y) => { const d = Math.abs(y - 30); return y < 30 ? tone(M.wood, y === 26 ? 2.5 : 1, warmth(L, x, y), x, y) : tone(LEATHER, 1.1 + (noise(x / 12, y / 6) - 0.5) * 0.5 - (d < 2 ? 1 : 0), warmth(L, x, y) * 0.85, x, y); });
  const gilt = (y) => fill(p, 0, y, 320, 1, (x) => (warmth(L, x, y) > 0.12 ? C.lamp2 : C.wood3)); gilt(35); gilt(37);
  // ledgers, an ink stand, things with edges for the light to find
  for (const [x, y, w, h, c] of [[22, 40, 62, 9, "red"], [28, 32, 52, 8, "blue"], [20, 25, 56, 7, "brown"]]) { form(p, (m) => m.rect(x, y, w, h, 1), CLOTH[c], { r: 3, light: [0.7, -0.6, 0.4], amb: 0.1 }); p.rect(x + w, y + 1, 2, h - 2, C.wood5).rect(x + 6, y, 2, h, C.lamp1).rect(x + w - 9, y, 2, h, C.lamp2).rect(x, y + h, w + 2, 1, C.ink); }
  p.oval(262, 52, 22, 6, C.ink); form(p, (m) => m.oval(260, 48, 19, 5, 1), CLOTH.gold, { r: 4, light: [-0.7, -0.6, 0.4], gain: 0.7 }); form(p, [[250, 47], [248, 34], [254, 30], [266, 30], [272, 34], [270, 47]], mix(["ink", "night0", "night1", "night3", "night4", "mist"]), { r: 6, light: [-0.8, -0.4, 0.4] }); p.oval(260, 30, 6, 2, C.ink);
  p.line(262, 30, 284, -4, C.stone4).line(263, 30, 285, -4, C.stone5); for (let i = 0; i < 20; i++) p.line(271 + i * 0.62, 16 - i, 266 + i * 0.62, 11 - i, i % 3 ? C.stone4 : C.mist).line(271 + i * 0.62, 16 - i, 277 + i * 0.62, 14 - i, i % 3 ? C.stone5 : C.white);
  p.poly([[18, 96], [60, 84], [74, 122], [28, 138]], C.ink).poly([[16, 93], [58, 81], [72, 119], [26, 135]], (x, y) => tone(M.canvas, 2.2 + (x - 44) / 40, warmth(L, x, y) * 0.6, x, y)); for (let i = 0; i < 7; i++) p.line(24 + i * 1.6, 98 + i * 4.6, 54 + i * 1.6 - (i === 6 ? 12 : 0), 89 + i * 4.6 + (i === 6 ? 3 : 0), C.stone0); // his figures
  // the banker's lamp, right behind it
  p.oval(LAMP.x, 46, 26, 6, C.wood0); form(p, (m) => m.oval(LAMP.x, 43, 22, 5, 1), CLOTH.gold, { r: 4, light: [0, -0.8, 0.5] }); p.rect(158, 12, 5, 30, C.lamp1).rect(159, 12, 2, 30, C.lamp4);
  halo(p, 160, 24, 60, 0.5);
  form(p, [[120, 13, 1], [128, 2], [142, -6], [178, -6], [192, 2], [200, 13, 1]], mix(["green0", "green1", "green2", "green2", "green3", "green3"]), { r: 12, light: [0, 0.7, 0.6], amb: 0.25 }); p.rect(120, 13, 81, 1, C.lamp4).rect(122, 14, 77, 2, C.lamp3).rect(128, 16, 65, 1, C.lamp2).oval(160, 17, 11, 3, C.lamp4).oval(160, 17, 7, 2, C.white);
  return p;
}
const W = 68, H = 58, Z0 = 40, OUT = 84; // half width, height, depth, how far the drawers have come
const v = (base) => (x, y) => tone(IRON, base + (noise(x / 5, y / 4) - 0.5) * 0.7 + (noise(x / 1.7, y / 1.7) - 0.5) * 0.35, warmth(L, x - 8, y) * 0.62, x, y);
function box(look) {
  const p = new Pix(336, 180), top = H - 6;
  // its shadow comes towards us
  p.dither(50, 140, 236, 40, C.ink, (x, y) => 1.5 - Math.hypot((x - 168) / 86, (y - 160) / 17));
  for (const s of [-1, 1]) {
    const a = s < 0 ? -W + 6 : 4, b = s < 0 ? -4 : W - 6, z = Z0 + OUT, y0 = 10, m = (a + b) / 2;
    quad(p, [[a - 3, 0, Z0], [b + 3, 0, Z0], [b + 3, 0, z + 5], [a - 3, 0, z + 5]], C.ink);
    quad(p, [[a, y0, Z0], [b, y0, Z0], [b, y0, z], [a, y0, z]], (x, y) => tone(M.wood, 0.7, warmth(L, x - 8, y) * 0.55, x, y)); // floor
    quad(p, [[a, y0, z], [b, y0, z], [b, top, z], [a, top, z]], v(0.7)); // the inside of its front
    for (const X of [a, b]) quad(p, [[X, y0, Z0], [X, y0, z], [X, top, z], [X, top, Z0]], v(X === (s < 0 ? b : a) ? 1.5 : 0.4));
    // what is in it, standing up into the light
    const deed = s > 0, lay = (h, dx, f) => quad(p, [[a + 5 + dx, h, Z0 - 4], [b - 5 + dx, h, Z0 - 4], [b - 5 + dx, h + 10, z - 8], [a + 5 + dx, h + 10, z - 8]], f);
    if (deed ? look.f?.deed !== "gone" : true) {
      lay(30, 1, C.wood1); lay(33, 0, (x, y) => tone(M.canvas, 3.4 + (noise(x / 6, y / 3) - 0.5) * 0.5, warmth(L, x - 8, y) * 0.8, x, y));
      const at = (u, w) => P(a + 5 + (b - a - 10) * u, 33 + 10 * w, Z0 - 4 + (OUT - 4) * w);
      if (deed) { // the deed: blue thread round it
        const c = (u0, w0, u1, w1, k) => { const [x0, y0] = at(u0, w0), [x1, y1] = at(u1, w1); p.line(x0, y0, x1, y1, k); };
        for (const o of [0, 0.04]) { c(0, 0.62 + o, 1, 0.62 + o, o ? C.night3 : C.night4); c(0.48 + o, 0, 0.48 + o, 1, o ? C.night3 : C.night4); }
        const [x, y] = at(0.5, 0.63); p.oval(x - 4, y - 2, 3, 2, C.night3).oval(x + 4, y - 2, 3, 2, C.night3).px(x - 4, y - 2, C.wood5).px(x + 4, y - 2, C.wood5).rect(x - 1, y - 2, 3, 3, C.night4).line(x, y, x - 4, y + 5, C.night4).line(x, y, x + 5, y + 5, C.night3);
      } else { // the bond: one sheet, a seal
        for (let r = 0; r < 5; r++) { const [x0, y0] = at(0.14, 0.86 - r * 0.12), [x1] = at(r === 4 ? 0.5 : 0.86, 0.86 - r * 0.12); for (let x = x0; x < x1; x++) if (hash((x / 4) | 0, r) > 0.22) p.px(x, y0, C.wood3); }
        const [x, y] = at(0.76, 0.22); p.oval(x, y, 4, 3, C.red1).oval(x - 1, y - 1, 2, 1, C.red3);
      }
    }
    // rims catch the lamp
    for (const [q, r, c] of [[[a, top, z], [b, top, z], C.lamp4], [[a, top, Z0], [a, top, z], s < 0 ? C.wood4 : C.lamp3], [[b, top, Z0], [b, top, z], s < 0 ? C.lamp3 : C.wood4]]) { seg(p, q, r, c); }
    for (const X of [a - 2, b + 2]) seg(p, [X, top, Z0], [X, top, z + 3], C.ink);
    quad(p, [[a - 2, top, z + 1], [b + 2, top, z + 1], [b + 2, top, z + 5], [a - 2, top, z + 5]], (x, y) => tone(IRON, 3, warmth(L, x - 8, y), x, y)); // front plate, on edge
    const [hx, hy] = P(m, top - 14, z + 9); p.rect(hx - 6, hy - 1, 13, 2, C.lamp1);
  }
  // the box: lid, then the back
  quad(p, [[-W - 1, H + 1, -1], [W + 1, H + 1, -1], [W + 1, H + 1, Z0 + 1], [-W - 1, H + 1, Z0 + 1]], C.ink); quad(p, [[-W, H, 0], [W, H, 0], [W, H, Z0], [-W, H, Z0]], (x, y) => v(2.4 + 2.1 * Math.max(0, 1 - Math.abs(x - 168) / 34) * clamp((124 - y) / 34))(x, y));
  for (const [a, b, c] of [[[-W, H, Z0], [W, H, Z0], C.lamp4], [[-W + 7, H, 7], [W - 7, H, 7], C.stone1], [[-W + 7, H, Z0 - 7], [W - 7, H, Z0 - 7], C.wood3], [[-W + 7, H, 7], [-W + 7, H, Z0 - 7], C.stone1], [[W - 7, H, 7], [W - 7, H, Z0 - 7], C.stone1]]) seg(p, a, b, c);
  quad(p, [[-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0]], (x, y) => v(1.75 + (y < 134 ? 0.45 : 0) - Math.abs(x - 168) / 260)(x, y));
  for (const [a, b, c, d] of [[-W, 0, W, 6], [-W, H - 6, W, H], [-W, 0, -W + 7, H], [W - 7, 0, W, H], [-3, 0, 3, H]]) quad(p, [[a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0]], v(3)); // straps
  // one spindle: a rod to each drawer, through its brackets
  for (const d of [-1, 1]) { const [x0, y0] = P(d * 10, 29, 0), [x1] = P(d * 57, 29, 0), l = Math.min(x0, x1); p.rect(l, y0 - 3, Math.abs(x1 - x0), 7, C.ink); fill(p, l, y0 - 2, Math.abs(x1 - x0), 4, (x, y) => [C.stone5, C.stone4, C.stone3, C.stone1][Math.round(y - Math.floor(y0 - 2))] ?? C.stone1);
    for (const X of [27, 50]) { const [x, y] = P(d * X, 29, 0); p.rect(x - 4, y - 7, 9, 15, C.ink); form(p, (m) => m.rect(x - 3, y - 6, 7, 13, 1), CLOTH.gold, { r: 3, light: [0, -0.7, 0.6], gain: 0.75 }); p.px(x, y - 4, C.wood0).px(x, y + 4, C.wood0); } }
  seg(p, [-W, H, 0], [W, H, 0], C.stone5); seg(p, [-W + 7, 6, 0], [W - 7, 6, 0], C.ink); seg(p, [-W + 7, H - 6, 0], [W - 7, H - 6, 0], C.ink); seg(p, [-W + 7, 6, 0], [-W + 7, H - 6, 0], C.ink); seg(p, [W - 7, 6, 0], [W - 7, H - 6, 0], C.ink);
  for (const X of [-W + 3.5, -44, -22, 22, 44, W - 3.5]) for (const Y of [3, H - 3]) { const [x, y] = P(X, Y, 0); p.oval(x, y + 1, 2, 1, C.ink).oval(x, y, 1, 1, C.stone4).px(x - 1, y - 1, C.white); }
  for (const Y of [18, 29, 40]) for (const X of [-W + 3.5, W - 3.5]) { const [x, y] = P(X, Y, 0); p.oval(x, y + 1, 2, 1, C.ink).oval(x, y, 1, 1, C.stone4); }
  return p;
}
function crank(look) { // the handle, and your hand on it
  const p = new Pix(336, 180), { ramp: S, k } = skinOf(look), o = { light: [-0.25, -0.75, 0.55], amb: 0.2, gain: 0.9 }, [x, y] = P(0, 29, 0), steel = CLOTH.steel;
  p.oval(x, y + 1, 15, 12, C.ink); form(p, (m) => m.oval(x, y, 13, 10, 1), mix(["wood0", "lamp0", "lamp1", "lamp2", "lamp3", "lamp4"]), { r: 4, ...o }); p.oval(x, y, 7, 6, C.ink); // brass collar
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; p.px(x + Math.cos(a) * 10, y + Math.sin(a) * 8, C.wood0); }
  const q3 = (f) => f.map(([a, b, r]) => [a, b, r * k]), gx = x + 53, gy = y + 10, dy = y - 123;
  // palm and sleeve lie under the grip, fingers over it
  form(p, [[222, 154], [236, 140], [258, 144], [272, 156], [272, 200], [232, 200], [222, 170]], S, { r: 12, ...o });
  limb(p, [[x, y, 5], [x + 4, y + 7, 5]], steel, { ...o, edge: C.ink }); limb(p, [[x + 4, y + 7, 5], [x + 26, y, 4.6], [gx - 3, y - 8, 5]], steel, { ...o, edge: C.ink }); p.oval(x + 4, y + 7, 3, 3, C.stone1).oval(x + 3, y + 6, 1, 1, C.white);
  limb(p, [[gx - 3, y - 10, 4.4], [gx, y - 1, 6], [gx + 3, gy + 6, 5.6], [gx + 6, gy + 22, 5.6], [gx + 8, gy + 34, 4.6]], CLOTH.red.concat(C.red3), { ...o, edge: C.ink, amb: 0.26 });
  const F = [[[250, 134, 7], [238, 124, 6.4], [222, 122, 5.8], [212, 129, 5]], [[254, 143, 7], [240, 133.5, 6.4], [223, 132, 5.8], [212, 139, 5]], [[258, 153, 7], [243, 143.5, 6.2], [226, 142, 5.6], [215, 149, 4.8]], [[262, 163, 6.6], [247, 153, 5.6], [231, 152, 5], [221, 158, 4.2]]].map((f) => q3(f.map(([a, b, r]) => [a, b + dy, r]))).reverse();
  for (const f of F) limb(p, f, S, o);
  for (const [a, b] of [[238, 123], [240, 132.5], [243, 142.5]]) { crease(p, a, b + dy, 0.4, 4, S[4]); crease(p, a + 3, b + dy + 1.5, 0.5, 4, S[5]); }
  form(p, [[232, 200], [240, 172], [262, 150], [292, 150], [340, 170], [340, 200]], youOf(look).lit, { r: 14, ...o }); form(p, [[236, 182], [242, 164], [262, 146], [282, 142], [288, 153], [268, 162], [254, 178], [250, 192]], youOf(look).lit, { r: 6, ...o, amb: 0.26 });
  return p;
}
// dust in the lamplight, going round
const dust = (n) => Array.from({ length: n }, (_, k) => { const p = new Pix(168, 70); for (let i = 0; i < 26; i++) { const a = ((k + i * 3) / n) * Math.PI * 2, x = 6 + hash(i, 1) * 156 + Math.cos(a) * 3, y = 6 + hash(i, 2) * 56 + Math.sin(a) * 2, d = Math.hypot(x - 84, (y - 10) * 1.4); if (d < 74 && Math.sin(a + i) > -0.3) p.px(x, y, d < 40 ? C.lamp4 : C.lamp2); } return p; });
export default {
  id: "drawers", w: 320, h: 180, focus: 160,
  layers: (look) => [{ pix: office(), depth: 0 }, { pix: box(look), depth: 0.6 }, { pix: crank(look), depth: 0.7 }],
  lights: () => [{ x: 160, y: 22, r: 90, c: "#ffcb62", a: 0.5, flicker: true }, { x: 160, y: 60, r: 70, c: "#fff0b0", a: 0.18 }], water: null, rain: false,
  moves: () => [{ frames: dust(8), x: 76, y: 18, ms: 220, depth: 0.4 }],
};

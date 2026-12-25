// Four words, two hands, the lamp over the bar. After the ferry (look.how) it is turned over, and the back is ticket.js's to draw.
import { youOf } from "../you.js";
import back from "./ticket.js";
import { form, CLOTH } from "../faces.js";
import { M, tone, warmth, noise, hash, clamp, halo, fill, planksV } from "../harbour.js";
import { Pix, C, write, limb, nail, crease, skinOf, paper, PAPER, shade, sweep, bend, smoke } from "../hand.js";

const LAMP = { x: 160, y: 17, r: 190, s: 1.05 };
const GLASS = [["green0", "green1", "green2", "green3"], ["red0", "red1", "red2", "lamp2"], ["sea0", "sea1", "sea2", "sea4"], ["wood1", "lamp0", "lamp1", "lamp3"], ["wood0", "wood1", "wood3", "wood5"]].map((r) => r.map((n) => C[n]));
function bar() {
  const p = new Pix(320, 180), L = [LAMP];
  fill(p, 0, 0, 320, 180, (x, y) => tone(M.wood, planksV(20, 0.7)(x, y) - 0.6, warmth(L, x, y) * 0.62, x, y));
  for (const y of [62, 118]) {
    for (let x = 4, i = 0; x < 312; i++) { // bottles: out of focus, so big soft shapes and one glint each
      const w = 9 + ((hash(i, y) * 5) | 0), h = 25 + ((hash(i, y + 1) * 14) | 0), g = GLASS[(hash(i, y + 2) * 5) | 0], near = clamp(1.25 - Math.hypot(x - 160, y - 40) / 150), side = x < 160 ? 1 : -1;
      if (hash(i, y + 3) > 0.14) {
        fill(p, x, y - h + 12, w, h - 12, (X, Y) => { const u = side > 0 ? 1 - (X - x) / w : (X - x) / w; return g[clamp(Math.round((1 - Math.abs(u - 0.3) * 1.7) * 2.6 * near + hash(X, Y) * 0.3), 0, 2)]; });
        p.poly([[x, y - h + 13], [x + w / 2 - 2, y - h + 7], [x + w / 2 + 2, y - h + 7], [x + w, y - h + 13]], g[near > 0.6 ? 1 : 0]).rect(x + w / 2 - 2, y - h, 4, 8, g[near > 0.6 ? 1 : 0]).rect(x + w / 2 - 2, y - h, 4, 2, C.wood2);
        if (near > 0.35) p.rect(side > 0 ? x + w - 3 : x + 2, y - h + 14, 1, h - 20, g[3]);
        if (hash(i, y + 5) > 0.5) fill(p, x + 1, y - 13, w - 2, 7, (X, Y) => tone(M.canvas, 0.4, near * 0.8, X, Y));
      }
      x += w + 2 + ((hash(i, y + 4) * 4) | 0);
    }
    fill(p, 0, y, 320, 5, (x, Y) => (Y === y + 4 ? C.ink : tone(M.wood, Y === y ? 2.4 : 1, warmth(L, x, Y) * 0.9, x, Y)));
  }
  fill(p, 0, 146, 320, 34, (x, y) => tone(M.wood, 1.2 + (noise(x / 30, y / 2) - 0.5) * 1.4 + (y === 146 ? 1.6 : 0), warmth(L, x, y) * 0.9, x, y));
  halo(p, 160, 22, 60, 0.45);
  // the glass you haven't touched
  const gx = 262, gy = 122; p.oval(gx + 9, 163, 17, 4, C.ink); fill(p, gx, gy, 19, 40, (x, y) => { const u = (x - gx) / 18; return y < gy + 5 ? (u < 0.12 || u > 0.9 ? C.stone4 : C.wood0) : y < gy + 10 ? (noise(x / 2, y / 2) > 0.4 ? C.lamp4 : C.wood5) : y > gy + 36 ? C.wood4 : [C.wood1, C.lamp0, C.lamp1, C.lamp2, C.lamp3][clamp(Math.round((1 - Math.abs(u - 0.25) * 1.5) * 3.4 + (hash(x, y) - 0.5)), 0, 4)]; }); p.rect(gx + 2, gy + 2, 1, 33, C.lamp4).rect(gx, gy, 19, 1, C.stone5).rect(gx - 1, gy, 1, 40, C.ink).rect(gx + 19, gy, 1, 40, C.ink).rect(gx, gy + 39, 19, 1, C.lamp3);
  return p;
}
function lamp() { // green glass shade on a brass rod
  const p = new Pix(336, 180), x = 168;
  p.rect(x - 1, 0, 3, 5, C.lamp1).rect(x, 0, 1, 5, C.lamp3);
  form(p, [[x - 9, -2], [x + 9, -2], [x + 26, 8], [x + 35, 18, 1], [x - 35, 18, 1], [x - 26, 8]], ["ink", "green0", "green1", "green1", "green2", "green3"].map((n) => C[n]), { r: 12, light: [0, 0.75, 0.6], amb: 0.2 });
  p.rect(x - 35, 18, 71, 1, C.green3).rect(x - 34, 19, 69, 1, C.lamp3).rect(x - 30, 20, 61, 1, C.lamp2);
  p.oval(x, 21, 9, 4, C.lamp3).oval(x, 21, 7, 3, C.lamp4).oval(x, 21, 4, 2, C.white);
  return p;
}
const T = -0.035; // the sheet hangs a little to the left
function hands(look) {
  const p = new Pix(336, 180), { ramp: S, k } = skinOf(look), top = { light: [0, -0.72, 0.6], amb: 0.22, gain: 0.86 };
  const both = (f) => { f((x) => x + 8, 1, (y) => y - 2); f((x) => 328 - x, -1, (y) => y + 4); }; // drawn for the left hand; the right one holds on a little lower
  const Y = (x, y) => y + (x - 168) * T;
  // the fingers behind the sheet, and the heel of the hand
  const behind = new Pix(336, 180);
  both((X, d, V) => {
    const F = [[[74, 138, 9], [84, 118, 6.5], [104, 104, 5.4], [120, 104, 4.6]], [[72, 146, 9], [82, 130, 6.6], [106, 119, 5.4], [126, 119, 4.6]], [[74, 156, 9], [84, 146, 6.4], [106, 135, 5.2], [123, 136, 4.4]]].map((f) => f.map(([x, y, r]) => [X(x), V(y), r * k]));
    for (const f of F) { limb(p, f, S, top); sweep(behind, bend(f)); }
  });
  const quad = [[97, Y(97, 38)], [229, Y(229, 38)], [238, Y(238, 46)], [241, Y(241, 98)], [239, Y(239, 158)], [97, Y(97, 159)], [99, Y(99, 98)]];
  const light = (x, y) => {
    const q = y - (x - 168) * T, fold = q < 78 ? 0 : q < 118 ? 1 : 2, f = fold === 0 ? 0.25 : fold === 1 ? -0.35 : 0.05, e = Math.abs(q - 78) < 0.6 || Math.abs(q - 118) < 0.6;
    return 8.1 - Math.hypot((x - 168) / 74, (q - 30) / 84) * 1.75 + f + (noise(x / 16, y / 11) - 0.5) * 0.5 - (e ? 1.3 : 0) + (Math.abs(q - 79.5) < 0.6 || Math.abs(q - 119.5) < 0.6 ? 0.6 : 0) - (Math.abs(x - 168) < 0.6 ? 0.55 : 0);
  };
  p.poly(quad.map(([x, y]) => [x + (x < 168 ? -1 : 1), y + (y < 90 ? 0 : 1)]), C.wood0).poly(quad, paper(light));
  // lamplight comes through: you can see your own fingers
  const page = new Pix(336, 180).poly(quad, 1), through = new Pix(336, 180); for (let i = 0; i < page.d.length; i++) through.d[i] = page.d[i] & behind.d[i]; shade(p, through, PAPER);
  p.poly([[229, Y(229, 38)], [238, Y(238, 46)], [228, Y(228, 47)]], C.wood5).line(228, Y(228, 47), 237, Y(237, 46), C.wood3).line(228, Y(228, 39), 228, Y(228, 47), C.lamp4); // a corner turned down
  p.line(98, Y(98, 38), 228, Y(228, 38), C.white);
  write(p, "Customs house.", 110, Y(110, 69), { size: 1.42, tilt: T, seed: 3, thin: C.night1, thick: C.ink });
  write(p, "Before midnight.", 109, Y(109, 103), { size: 1.4, tilt: T, seed: 8, thin: C.night1, thick: C.ink });
  both((X, d, V) => {
    const q = (pts) => pts.map(([x, y, r]) => [X(x), V(y), r * k]), A = (a) => (d > 0 ? a : Math.PI - a);
    const thumb = q([[68, 172, 16], [81, 157, 11.5], [95, 144, 8], [107, 135, 7.8], [117, 127.5, 5.8]]), m = sweep(new Pix(336, 180), bend(thumb)); shade(p, m, PAPER, d * 1, 4, 2);
    limb(p, thumb, S, top);
    nail(p, X(114), V(128.5), A(-0.68), 5.6 * k, 3.9 * k, S);
    for (const [a, b, l] of [[96, 143.5, 4], [98.5, 141.5, 5], [101, 140, 3]]) crease(p, X(a), V(b), A(-0.65), l, S[4]);
    form(p, [[40, 200], [48, 164], [62, 152], [80, 160], [92, 172], [96, 200]].map(([x, y]) => [X(x), V(y)]), youOf(look).lit, { r: 12, ...top });
    form(p, [[52, 162], [64, 148], [86, 158], [97, 170], [92, 177], [76, 166], [60, 166]].map(([x, y]) => [X(x), V(y)]), youOf(look).lit, { r: 5, ...top, amb: 0.2 });
  });
  return p;
}
export default {
  id: "letter", w: 320, h: 180, focus: 160,
  layers: (look) => look.how ? back.layers(look) : [{ pix: bar(), depth: 0 }, { pix: lamp(), depth: 0.35 }, { pix: hands(look), depth: 1 }],
  lights: (look) => look.how ? back.lights(look) : [{ x: 160, y: 20, r: 42, c: "#ffcb62", a: 0.45, flicker: true }], still: true, water: (look) => (look.how ? back.water : null), rain: false,
  moves: (look) => look.how ? back.moves() : [{ frames: smoke(40, 110, 8, [C.wood1, C.wood2, C.wood3], 2), x: 222, y: 10, ms: 260, depth: 0.2 }],
};

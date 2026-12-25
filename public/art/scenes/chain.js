// The bonded hands going aboard, seven cuffs on one chain. The fifth is Wren; or the fifth is a cuff with nobody in it.
import { Pix, C, hash, noise, clamp, M, warmth, tone, fill, ground, sky, water, halo } from "../harbour.js";
import { form, cutout, SKIN } from "../faces.js";
import { ferry } from "../rooms/dock.js";
import { PEOPLE } from "../people.js";
import { coatBack, headBack, rimlight, breath } from "./four.js";

const H = 180, NEAR = 336, mix = (s) => s.split(" ").map((n) => C[n]);
const ASH = mix("ink stone0 stone1 stone2 stone3 stone4"), STRAW = mix("ink wood0 wood1 wood2 wood3 wood4"), TEAL = mix("ink sea0 sea1 sea2 sea3 sea3"), BLUE = mix("ink night0 night1 night2 night3"), SILVER = mix("stone0 stone1 stone2 stone3 stone4 stone5"), DARK = mix("ink ink wood0 wood0 wood1"), IRON = mix("ink stone0 stone1 stone3 stone4 stone5 white");
const DARKHAIR = mix("ink ink night0 stone0 stone1"), FX = 134, FY = -2; // where the ferry lies

// a hanging chain of long links; k = how big
export function chain(p, x0, y0, x1, y1, sag, k) {
  const n = Math.max(3, Math.round((Math.hypot(x1 - x0, y1 - y0) + sag) / (k * 2.6)));
  for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)), a = Math.round(k * 1.5), b = Math.max(1, Math.round(k * 0.8));
    if (i % 2) { p.rect(x - a - 1, y - b - 1, a * 2 + 3, b * 2 + 3, C.ink).rect(x - a, y - b, a * 2 + 1, b * 2 + 1, C.stone3).rect(x - a, y - b, a * 2 + 1, 1, C.lamp4); if (k > 1.4) p.rect(x - a + 2, y - b + 1, a * 2 - 3, b * 2 - 1, C.ink); }
    else p.rect(x - 1, y - a - 1, 3, a * 2 + 3, C.ink).rect(x, y - a, 1, a * 2 + 1, C.stone4); }
}
function far() {
  const p = new Pix(320, H); sky(p, 98, { moon: { x: 40, y: 20, r: 0, glow: 100 }, seed: 17, stars: 90, base: -0.1 });
  water(p, 0, 96, 320, H - 96, { base: 1.2, horizon: 88, shine: [170, 200, 240, 280].map((x) => ({ x, w: 10, s: 0.8, warm: true, len: 30 })) });
  p.put(ferry({ minute: 285, f: {} }).pix, FX, FY); halo(p, FX + 113, 76, 22, 0.6);
  return p;
}
function dock(free) {
  const p = new Pix(NEAR, H), gx = FX + 118 + 8, L = [{ x: gx, y: 122, r: 130, s: 0.85, sq: 1.6 }], g = ground({ vx: gx, vy: 78, k: 6.6, rows: 5, base: 1.7 });
  fill(p, 0, 123, NEAR, H - 123, (x, y) => { const wet = clamp((noise(x / 22 + 1, y / 6) - 0.42) * 5), m = clamp(1 - Math.abs(x - gx + (y - 123) * 0.9) / (20 + (y - 123) * 0.8)); const e = free ? clamp(1 - Math.hypot((x - 140) / 46, (y - 168) / 13)) * 0.7 : 0; return tone(M.wood, g(x, y) + wet * 0.6 + e, warmth(L, x, y) * 0.8 + m * wet * 0.5 + e, x, y); });
  p.rect(0, 121, NEAR, 2, C.stone2).rect(0, 123, NEAR, 1, C.ink);
  // the first two are on the plank already
  const at = (n, x, y, part) => { const s = PEOPLE[n]; p.put(s[part][0], x + 8 - s.foot[0], y - s.foot[1]); };
  at("bonded3", FX + 114, 101, "back"); at("bonded2", FX + 118, 114, "back"); at("foreman", FX + 150, 129, "idle");
  return p;
}
const L = { light: [0.55, -0.4, 0.4], amb: 0.06, gain: 0.8 }; // the ship lights them from the front
const HAND = { w: [142, 140], six: [74, 134], four: [206, 122], three: [240, 104] }; // where the chain is made fast, on the near paper
const cuff = (p, x, y, w, h) => { form(p, (m) => m.rect(x - w, y - h, w * 2, h * 2, 1), IRON, { r: h + 1, light: [-0.3, -0.8, 0.4], amb: 0.1 }); p.rect(x - w - 1, y - h - 1, w * 2 + 2, 1, C.ink).rect(x - w - 1, y + h, w * 2 + 2, 1, C.ink); };
function hand(p, x, y, s, K) { cuff(p, x, y, 6 * s, 2.4 * s); form(p, [[x - 6 * s, y + 3 * s], [x + 6 * s, y + 3 * s], [x + 6 * s, y + 10 * s], [x, y + 13 * s], [x - 6 * s, y + 10 * s]], SKIN.ruddy, { ...K, r: 4 * s }); }
function bonded(o, x, y, s, coat, hair, opt = {}) { // from behind, no collar to turn up
  const p = new Pix(NEAR, H), K = { ...L, ...opt, coat, hair, collar: false };
  coatBack(p, x, y + 3 * s, s, coat, { ...K, long: 84 }); for (let i = 0; i < 9; i++) { const u = x + (hash(i, y) - 0.5) * 24 * s, v = y + (44 + hash(y, i) * 34) * s; p.line(u, v, u + 4 * s, v + 2 * s, coat[1]); } form(p, [[-11, 27], [0, 24], [11, 27], [13, 33], [0, 36], [-13, 33]].map(([a, b]) => [x + a * s, y + b * s]), coat, { ...K, r: 4 * s });
  const q = new Pix(NEAR, H); for (const d of [-1, 1]) form(q, [[2, 80], [15, 80], [14, 110], [13, 130], [4, 130], [3, 110]].map(([a, b]) => [x + a * d * s, y + b * s]), ASH, { ...K, r: 6 * s, gain: 0.5 }); q.put(p, 0, 0); // legs
  headBack(q, x, y, s, K); rimlight(q, 1, -1, opt.rim || C.lamp3); q.outline(C.ink); o.put(q, 0, 0);
}
function file(free) {
  const o = new Pix(NEAR, H);
  bonded(o, 240, 66, 0.6, BLUE, mix("ink ink ink night0 stone0"));
  chain(o, ...HAND.three, 262, 92, 4, 1);
  bonded(o, 206, 50, 0.92, ASH, DARK, { look: 1, messy: true });
  chain(o, HAND.four[0] + 20, HAND.four[1] - 6, HAND.three[0] - 12, HAND.three[1] + 4, 5, 1.2);
  if (!free) {
    const K = { light: [-0.55, -0.35, 0.66], amb: 0.06, gain: 0.8 }, x = HAND.w[0], p = new Pix(NEAR, H);
    form(p, [[x - 26, 88], [x - 14, 80], [x + 14, 80], [x + 27, 88], [x + 34, 126], [x + 36, 190], [x - 36, 190], [x - 33, 126]], TEAL, { ...K, r: 16, tex: (X, Y) => (Math.abs(X - x) < 1 && Y > 100 ? -0.2 : (noise(X / 6, Y / 14) - 0.5) * 0.16) });
    for (const t of [[[-13, 44], [-19, 40], [-14, 36]], [[-9, 37], [-8, 31], [-1, 35]], [[4, 35], [12, 34], [12, 40]], [[13, 46], [19, 45], [15, 52]], [[-14, 60], [-20, 65], [-13, 67]]]) form(p, t.map(([a, b], i) => [x + a, b, i === 1 ? 1 : 0]), DARKHAIR, { ...K, r: 3 });
    p.put(cutout("wren", false, true), x - 27, 30);
    for (const d of [-1, 1]) form(p, [[x + 26 * d, 88], [x + 36 * d, 108], [x + 33 * d, 130], [x + 18 * d, 143], [x + 10 * d, 138], [x + 20 * d, 124], [x + 20 * d, 104]], TEAL, { ...K, r: 7 });
    for (const d of [1, -1]) { form(p, [[x + 15 * d, 134], [x + 6 * d, 135], [x + 1 * d, 141], [x + 2 * d, 150], [x + 9 * d, 151], [x + 17 * d, 144]], SKIN.fair, { ...K, r: 5, amb: 0.14 }); for (const k of [3, 6]) p.line(x + k * d, 143, x + (k + 0.5) * d, 150, C.skin1); for (let k = -6; k <= 6; k++) for (let j = 0; j < 5; j++) p.px(x + 15 * d + j * d, 138 + k + j * 0.4, j === 0 || j === 4 || Math.abs(k) === 6 ? C.ink : j === 1 ? C.stone5 : k < 0 ? C.stone4 : C.stone2); }
    rimlight(p, 1, 0, C.lamp3); p.outline(C.ink); o.put(p, 0, 0);
    chain(o, x + 20, 142, HAND.four[0] - 22, HAND.four[1] + 4, 9, 2);
  }
  return o;
}
function near(free) {
  const o = new Pix(NEAR, H); bonded(o, 58, 30, 1.5, STRAW, SILVER, { gain: 0.6, messy: true, rim: C.lamp2 }); hand(o, 92, 137, 1.3, { ...L });
  if (free) { chain(o, 96, 138, MID.x + 8, MID.y, 7, 2.6); chain(o, MID.x + 8, MID.y, 178, 128, 8, 2.1); }
  else chain(o, 96, 138, HAND.w[0] - 20, 143, 7, 2.6);
  return o;
}
const MID = { x: 132, y: 138 }; // the fifth place
// nobody's cuff, open, turning on its last two links. a = how far it has swung
function empty(a) {
  const p = new Pix(48, 44), at = (u, v) => [24 + u * Math.cos(a) - v * Math.sin(a), v * Math.cos(a) + u * Math.sin(a)], ringAt = (t, r) => at(Math.cos(t) * r, 24 + Math.sin(t) * r);
  chain(p, 24, 1, ...at(0, 11), 0, 2.4);
  for (const [r, c] of [[13.5, C.ink], [13, C.ink], [12, C.stone5], [11, C.stone4], [10, C.stone3], [9, C.stone1], [8, C.ink]]) for (let i = 0; i < 260; i++) { const t = -1.2 + (i / 260) * 5.1, [x, y] = ringAt(t, r); p.rect(Math.round(x), Math.round(y), 2, 2, r === 12 && t > 2.4 && t < 3.6 ? C.white : r === 12 && (t < 0.4) ? C.lamp4 : c); }
  for (const t of [-1.2, 3.9]) { const [x, y] = ringAt(t, 10.5); p.rect(x - 3, y - 3, 7, 7, C.ink).rect(x - 2, y - 2, 5, 5, C.stone3).rect(x - 2, y - 2, 5, 1, C.lamp4).rect(x, y, 2, 2, C.ink); }
  return p;
}
export default {
  id: "chain", w: 320, h: H, focus: 156,
  layers: (look) => { const free = !!look?.f?.free; return [{ pix: far(), depth: 0 }, { pix: dock(free), depth: 0.25 }, { pix: file(free), depth: 0.7 }, { pix: near(free), depth: 1 }]; },
  lights: (look) => [{ x: FX + 113, y: 78, r: 60, c: "#ffcb62", a: 0.45, flicker: true }, ...(look?.f?.free ? [{ x: MID.x, y: 160, r: 46, c: "#fff0b0", a: 0.4 }] : [])],
  water: null, rain: false,
  moves: (look) => (look?.f?.free ? [{ frames: [0.1, 0.05, 0, -0.06, -0.1, -0.06, 0, 0.05].map(empty), x: MID.x - 24, y: MID.y + 1, ms: 260, depth: 1 }] : [{ frames: [0, 0, 1, 2, 3, 4, 0, 0].map((k) => breath(k, true)), x: 109, y: 56, ms: 320, depth: 0.7 }]),
};

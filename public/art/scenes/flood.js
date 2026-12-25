// The street from `doors`, from the same spot, at half past twelve. Four feet of black sea in it, and where somebody stood and whistled, one lamp.
import { Pix, C, M, hash, noise, clamp, bay, sky, tone, halo, rope } from "../harbour.js";
import { mix, dab, chair, CLOTHES } from "./arrive.js";
import { street, sx, sy, HY, CX, F, A, EYE, END } from "./doors.js";

const W = 320, H = 180, O = 8, DEEP = 1.2, UP = EYE - DEEP, LZ = 4.4; // the water stands DEEP metres up; the lamp is LZ metres off
const lamp = { at: (z, h) => 0.52 * Math.exp(-Math.abs(z - LZ) * 0.55) * Math.exp(-Math.abs(h - 1.7) * 0.42) };
const wl = (z) => HY + (UP * F) / z; // where the water is on the screen
const BLACK = mix("ink ink night0 sea0 night1 sea1 night2 sea2"), FIRE = mix("wood0 lamp0 lamp1 lamp2 lamp3 lamp4");
// what a colour looks like lying on black water
const SUNK = {}; for (const [k, v] of Object.entries({ ink: "ink", night0: "ink", night1: "night0", night2: "sea0", night3: "night1", night4: "night2", mist: "night3", stone0: "ink", stone1: "night0", stone2: "night0", stone3: "stone0", stone4: "stone1", wood0: "ink", wood1: "wood0", lamp0: "wood0", wood3: "wood1", wood2: "wood0", wood4: "wood1", lamp1: "lamp0", lamp2: "lamp0", red0: "ink", red1: "red0", red2: "red0", red3: "red1", sea2: "sea0", sea3: "sea1", sea4: "sea1", green0: "ink", green1: "green0", green2: "green0", green3: "green1", plum0: "ink", plum1: "plum0", plum2: "plum0", plum3: "plum1", foam: "sea2" })) SUNK[C[k]] = C[v];

// two pictures: the street, and the water by itself, so that only the water ripples
function back() {
  const p = new Pix(W, H), sea = new Pix(W, H), dry = new Pix(336, H); sky(p, 100, { moon: { x: 160, y: 22, r: 0, glow: 70 }, seed: 31, cover: 0.4, base: -0.5, stars: 0 });
  p.rect(0, 80, W, H - 80, C.ink).put(street(lamp), -O, 0); dry.put(p, O, 0);
  // the sea comes over the far wall in three places
  for (const [x, w] of [[-9, 3], [1, 5], [10, 2]]) for (let y = 62; y < 81; y++) for (let i = 0; i < w; i++) if (hash(x + i, y >> 1) > 0.3) p.px(160 + x + i, y, hash(i, y) > 0.6 ? C.sea4 : C.sea2);
  for (let y = 56; y < 82; y++) for (let x = 134; x < 186; x++) { const c = p.get(x, y), i = [C.foam, C.sea4, C.sea3, C.sea2].indexOf(c); if (i >= 0) p.px(x, y, [C.sea4, C.sea3, C.sea2, C.sea1][i]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = Math.abs(x + 0.5 - 160), top = Math.max(wl(END), HY + (UP * dx) / A); if (y < top) continue; // the waterline runs along the walls
    const z = (UP * F) / (y + 0.5 - HY), X = ((x - 160) * z) / F, n = noise(X * 2.2 + 9, z * 5) * 0.6 + noise(X * 6, z * 13) * 0.4, wob = (n - 0.5) * (3 + 26 / z);
    const s = dry.get(clamp(Math.round(x + O + wob), 0, 335), Math.max(0, Math.round(2 * HY + (2 * UP * dx) / A - y + (n - 0.5) * 6))) || C.ink;
    let c = SUNK[s] ?? C.ink; if (n > 0.63 && z < 14) c = BLACK[dab(2.4 + (n - 0.63) * 9 + clamp(1 - dx / 90) * 1.6, x, y, 8)];
    if (y - top < 1.2) c = lamp.at((A * F) / dx, 1.2) > 0.24 ? C.lamp1 : hash(x >> 2, 4) > 0.5 ? C.night3 : C.night1; // it laps
    sea.px(x, y, c);
  }
  return [p, sea];
}
const Y0 = Math.round(wl(LZ)); // the lamp's own waterline
function light(p, f = 0) { // the lamp on its post, up to its neck, and the light it lays on the water
  for (let y = Y0; y < H; y++) { const d = y - Y0, w = 4 + d * 0.2, k = Math.round((noise(y * 0.55 + f * 3, 3) - 0.5) * (3 + d * 0.13)), g = noise(y * 0.8 - f * 2, 9); if (g < 0.24 + d / 240) continue; for (let i = -Math.round(w * g * 1.5); i <= w * g * 1.5; i++) { const q = 1 - Math.abs(i) / (w * g * 1.5 + 1); p.px(CX + k + i, y, FIRE[dab(1.2 + q * 3.8 - d / 26 + (d < 9 ? 1 : 0), CX + k + i, y, 6)]); } }
}
function post(p) {
  const x = CX, y = Y0; p.rect(x - 2, y - 8, 5, 9, C.ink).rect(x + 1, y - 8, 1, 8, C.lamp1).rect(x - 9, y - 9, 19, 2, C.ink).rect(x - 8, y - 9, 17, 1, C.lamp1);
  p.art(x - 8, y - 34, ["........k........", "........k........", ".......kkk.......", ".....kkkkkkk.....", "...kkkkkkkkkkk...", "..kkkkkkkkkkkkk..", ".kkkkkkkkkkkkkkk.", "..k12233333221k..", "..k12334443321k..", "..k12344444321k..", "..k1234www4321k..", "...k234www432k...", "...k234www432k...", "...k234www432k...", "...k2344w4432k...", "...k1234w4321k...", "....k23333321k...", "....k12222221k...", "....k11222211k...", "....kkkkkkkkk....", ".....kkkkkkk.....", "......kkkkk......", ".......kkk.......", ".......kkk.......", ".......kkk......."], { k: C.ink, 1: C.lamp1, 2: C.lamp2, 3: C.lamp3, 4: C.lamp4, w: C.white });
}
const ringlet = (p, x, y, w) => { for (let i = -w; i <= w; i++) { const e = Math.sqrt(1 - (i / w) ** 2) * w * 0.17; if (hash(i, w) > 0.25) p.px(x + i, y + e, C.night3); if (hash(i, w + 1) > 0.6) p.px(x + i, y - e, C.night2); } };
const WOOD = mix("ink wood0 wood1 wood2 wood4");
function chairAt(h, flip, f) { // on its back in the water: only the back and the front of the seat are out
  const p = new Pix(h * 2, h * 2), q = new Pix(h * 2, h * 2), wy = Math.round(h * 1.15); chair(q, h, wy + Math.round(h * 0.42) + f, h, WOOD, flip); ringlet(p, h, wy, Math.round(h * 0.7));
  for (let y = 0; y < h * 2; y++) for (let x = 0; x < h * 2; x++) { const tilt = Math.round((x - h) * (flip ? 0.22 : -0.22)), c = q.get(x, y + tilt); if (c && y < wy) p.px(x, y, c); else if (c && y - wy < 0) p.px(x, y, c); const r = q.get(x + ((hash(y, 3) * 3) | 0) - 1, 2 * wy - y + tilt); if (r && y > wy + 1 && y < wy + h * 0.6 && bay(x, y) < 0.55) p.px(x, y, SUNK[r] ?? C.ink); }
  return p;
}
const bob = (h, flip) => [0, 1, 2, 1].map((f) => chairAt(h, flip, f));
const hat = (f) => { const p = new Pix(26, 16), y = 3 + (f === 1 ? 1 : 0); ringlet(p, 13, y + 6, 11); p.art(8, y - 1, ["...kkkk...", "..krrrRk..", ".krrrrRRk.", ".kyyyyyyk.", "krrrrrrRRk", ".kkkkkkkk."], { k: C.ink, r: C.red2, R: C.red3, y: C.lamp3 }); for (let i = 0; i < 7; i++) if (i % 2 === 0) p.px(10 + i, y + 7, C.red0).px(9 + i, y + 9, C.red0); return p; };
function washing(f) { // the line is still tied at one end
  const p = new Pix(146, 84), at = (t) => [2 + t * 118 + Math.sin(t * 7 + f * 0.5) * 2, 20 + 46 * Math.pow(t, 0.7) + Math.sin(t * 9 + f * 0.8) * 2.2 - (t < 0.2 ? (0.2 - t) * 88 : 0)];
  for (let i = 0; i <= 300; i++) { const [x, y] = at(i / 300); p.px(x, y, i % 5 < 3 ? C.stone3 : C.stone1); }
  const cloth = (t, w, h, r, kind) => { for (let i = 0; i < w; i += 0.5) for (let j = 0, [x0, y0] = at(t + i / 128); j < h; j += 0.7) { const u = i / w, v = j / h; if (kind === "shirt" && ((v > 0.34 && (u < 0.27 || u > 0.73)) || (v < 0.14 && Math.abs(u - 0.5) < 0.13))) continue; if (kind === "legs" && v > 0.35 && Math.abs(u - 0.5) < 0.1) continue; const x = x0 - j * 0.12 + Math.sin(j / 3.4 + f * 0.7) * 1.3, y = y0 + j * 0.66 + Math.sin(i / 4.2 + f * 0.8 + t * 9) * 1.1; p.px(x, y, r[dab(2.5 + Math.sin(i / 2.1 + j / 3 + f * 0.5) * 1.2 + (j < 1 ? 1 : 0) - (j > h - 1.8 ? 2 : 0), Math.round(x), Math.round(y), r.length)]); } };
  cloth(0.17, 26, 25, mix("night2 night4 mist stone5 stone5"), "shirt"); cloth(0.41, 15, 27, mix("ink red0 red1 red1 red2"), "legs"); cloth(0.57, 27, 17, mix("night3 night4 mist stone5 foam")); cloth(0.85, 17, 17, mix("sea0 sea1 sea2 sea3"), "shirt");
  return p;
}
function middle() { const p = new Pix(336, H); light(p); halo(p, CX, Y0 - 22, 20, 0.4); post(p); return p; }
function near() { // a chair that has come all the way down to us
  const p = new Pix(336, H), c = chairAt(66, false, 0); p.put(c, 186, 96); return p;
}
export default {
  id: "flood", w: W, h: H, focus: 160,
  layers: () => [...back().map((pix) => ({ pix, depth: 0 })), { pix: middle(), depth: 0.4 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: 160, y: Y0 - 22, r: 54, c: "#ffcb62", a: 0.55, flicker: true }, { x: 160, y: Y0 + 12, r: 30, c: "#f09a33", a: 0.3, flicker: true }],
  water: { y0: Math.round(wl(END)) + 2, y1: H, x0: 0, x1: W }, rain: false,
  moves: () => [{ frames: bob(24, false), x: 86, y: 86, ms: 700, depth: 0.4 }, { frames: bob(15, true), x: 186, y: 76, ms: 820, depth: 0.4 }, { frames: [hat(0), hat(1)], x: 172, y: 134, ms: 900, depth: 0.6 }, { frames: [0, 1, 2, 3, 4, 3, 2, 1].map(washing), x: 6, y: 88, ms: 420, depth: 0.5 }],
};

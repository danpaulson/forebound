// LOW WATER. The only daylight in the game: the same wall as in `arrive`, the morning after. The sea has gone right out and the whole Lane has brought its chairs up.
import { youOf } from "../you.js";
import { Pix, C, fill, hash, noise, clamp, bay, tone, warmth, slates, blocks } from "../harbour.js";
import { form } from "../faces.js";
import { PEOPLE } from "../people.js";
import { mix, dab, person, anybody, chair, cottage, puffs, gull, CLOTHES } from "./arrive.js";

const W = 320, H = 180, HY = 66, VX = 150, F = 100, EYE = 2.2, L = -3.3, R = 2.05, O = 8; // the wall top runs from L to R metres either side of us
const sx = (X, z) => VX + O + (X * F) / z, sy = (h, z) => HY + ((EYE - h) * F) / z, SUN = { x: 150, y: 50 };
const SKY = mix("night4 night4 mist mist foam stone5 skin4 lamp4 lamp4 white"), SAND = mix("stone3 wood4 stone4 wood5 stone5 skin4 lamp4 white"), POOL = mix("night4 mist mist foam foam lamp4 white"), FLAG = mix("stone2 stone3 stone4 stone5 stone5 lamp4 white"), SHADE = mix("night3 stone3 night4 drow3 stone4");
const DAYSLATE = [mix("night2 night3 night3 night4 mist stone5"), mix("night2 night3 night3 night4 mist stone5")], DAYWALL = [mix("stone2 stone3 stone4 stone5 stone5 white"), mix("wood3 wood4 wood5 lamp4 lamp4 white")];

function far() {
  const p = new Pix(W, H);
  for (let y = 0; y <= HY; y++) for (let x = 0; x < W; x++) {
    const f = (Y) => noise(x / 62 + 11, Y / 7 + 5) * 0.6 + noise(x / 21, Y / 3 + 9) * 0.4, n = f(y), e = clamp((f(y + 2) - n) * 8, -1, 1), c = clamp((n - 0.55) * 8) * clamp((HY - y) / 14), q = 1 - Math.hypot((x - SUN.x) / 250, (y - SUN.y) / 78);
    p.px(x, y, SKY[dab(q * 8.4 - 0.4 + c * (1.2 + e * 1.3), x, y, 10)]);
  }
  p.oval(SUN.x, SUN.y, 9, 9, C.lamp4).oval(SUN.x, SUN.y, 8, 8, C.white);
  for (let x = 0; x < W; x++) { const h = 2 + noise(x / 24, 8) * 4 + noise(x / 7, 3); const k = Math.abs(x - SUN.x); for (let j = 1; j <= h; j++) p.px(x, HY - j, mix("lamp4 stone5 mist night4")[dab(k / 42 + 0.2, x, HY - j, 4)]); } // the other shore, hardly there
  // the sea, a long way off, and all that it has left behind
  for (let y = HY; y < H; y++) for (let x = 0; x < W; x++) {
    const d = y - HY; if (d < 5) { p.px(x, y, d === 4 ? (noise(x / 9, 1) > 0.4 ? C.white : C.foam) : Math.abs(x - SUN.x) < 26 - d * 3 && hash(x >> 2, y) > 0.35 ? C.white : hash(x >> 3, y) > 0.6 ? C.sea4 : C.sea3); continue; }
    const z = 200 / d, X = ((x - SUN.x) * z) / 60, w = noise(X * 0.55 + 7, z * 0.75 + 2) * 0.65 + noise(X * 1.7, z * 2.1) * 0.35, q = clamp(1 - Math.abs(x - SUN.x) / (30 + d * 1.1));
    if (w > 0.56) p.px(x, y, POOL[dab(1.3 + q * 3.6 + (w - 0.56) * 6 + (hash(x >> 2, y) - 0.5) * 0.9, x, y, 7)]); else if (w > 0.535) p.px(x, y, C.wood4);
    else p.px(x, y, SAND[dab(3 + q * 2.4 + Math.sin(d * 1.1 + noise(x / 12, y / 5) * 8) * 0.8 + (w - 0.4) * 2 - d / 70, x, y, 8)]);
  }
  // boats sitting where it put them down
  const boat = (x, y, s, f, hull, mast) => { const P = (pts) => pts.map(([a, b]) => [x + a * s * f, y + b * s]); for (let i = 0; i < 34 * s; i++) for (let j = 0; j < 3 * s; j++) if (bay(i, j) < 0.7) p.px(x - 14 * s + i, y + j, C.stone3); p.poly(P([[-18, -11], [16, -5], [19, -8], [12, 2], [-10, 2]]), C.night2).poly(P([[-16, -9.5], [16, -4], [12, 1], [-10, 1]]), (X, Y) => hull[dab(1.6 + ((Y - y) / s + 6) * -0.12 + ((X - x) * f) / s / 22, X, Y, hull.length)]).line(...P([[-18, -11]])[0], ...P([[18, -7]])[0], C.lamp4); if (mast) p.line(x - 2 * s * f, y - 7 * s, x + 5 * s * f, y - 34 * s, C.night2).line(x + 5 * s * f, y - 34 * s, x - 15 * s * f, y - 10 * s, C.stone3).line(x + 1 * s * f, y - 17 * s, x + 14 * s * f, y - 21 * s, C.night2); };
  boat(34, 88, 0.8, 1, mix("red0 red1 red2 red3"), true); boat(97, 75, 0.36, -1, mix("sea1 sea2 sea3"), true); boat(66, 77, 0.3, 1, mix("wood2 wood3 wood4"), false);
  return p;
}
const lampsAt = [3.3, 5, 7.6, 11.5, 17];
function town() { // to the right, below the wall, waking up
  const p = new Pix(336, H), smoke = [];
  // the wall goes on round behind it
  for (let x = VX + O; x < 336; x++) { const t = x - VX - O, y = HY + 3 + 9 * Math.pow(t / 180, 1.6), h = 4 + t * 0.07; for (let j = 0; j < H - y; j++) p.px(x, y + j, j < 1 ? C.white : j < h ? FLAG[dab(1.8 + (noise(x / 5, j / 2) - 0.5) - j / h * 0.8, x, y + j, 6)] : C.night4); }
  [[80, 85, 92, 13], [89, 97, 107, 21], [104, 116, 130, 30], [127, 143, 162, 42], [160, 182, 200, 56]].forEach(([r, e, f, w], k) => { let x = VX + O + [16, 26, 40, 60, 90][k], i = 0; while (x < 340) { const ww = Math.round(w * (0.8 + hash(i, r) * 0.5)), jog = Math.round((hash(i, r + 1) - 0.4) * 4); cottage(p, x, f, ww, f - e + jog, e - r + jog, { seed: i * 5 + r + 2, dim: -0.5 - (2 - k) * 0.25, on: 0, flue: k > 0, rim: C.lamp4, slate: k < 2 ? [mix("night3 night4 night4 mist mist stone5"), DAYSLATE[1]] : DAYSLATE, wall: hash(i, r + 7) > 0.5 ? [DAYWALL[1], DAYWALL[1]] : DAYWALL, dark: k < 2 ? C.night3 : C.night2, pane: C.night3, stack: C.red1, smoke }); x += ww + 1 + (hash(i, r + 2) > 0.6 ? 3 : 0); i++; }
    if (k < 3) for (let Y = r; Y < f + 6; Y++) for (let X = VX + O; X < 336; X++) if (p.get(X, Y) && bay(X, Y) < [0.42, 0.24, 0.1][k] * (0.4 + noise(X / 20, Y / 5)) * 1.3) p.px(X, Y, k ? C.mist : C.foam); });
  const cx = 276; p.rect(cx - 9, 46, 19, 72, C.night2); fill(p, cx - 8, 47, 17, 70, (x, y) => DAYWALL[0][dab(2.4 + (blocks(6, 4, 0)(x, y)) * 0.8 - (x - cx) / 7, x, y, 6)]); p.rect(cx - 11, 45, 23, 2, C.lamp4).rect(cx - 11, 47, 23, 1, C.night2).poly([[cx - 12, 45], [cx + 0.5, 17], [cx + 13, 45]], (x, y) => (x < cx - 1 ? (y % 3 ? C.mist : C.night4) : y % 3 ? C.night3 : C.night2)).rect(cx, 9, 1, 9, C.night2).rect(cx - 2, 12, 5, 1, C.night2); p.oval(cx, 60, 7, 7, C.night2).oval(cx, 60, 6, 6, C.white).line(cx, 60, cx - 2, 63, C.ink).line(cx, 60, cx, 55, C.ink); for (const y of [80, 96]) p.rect(cx - 1, y, 3, 6, C.night2);
  return p;
}
const shadow = (p, X, z, len, w) => { const a = sx(X, z), b = sy(0, z), z1 = Math.max(1.75, z - len), ex = (X * z) / z, a1 = sx(ex, z1), b1 = sy(0, z1); for (let y = Math.round(b); y < Math.min(H, b1); y++) { const t = (y - b) / (b1 - b), zz = (EYE * F) / (y + 0.5 - HY), c = sx(X, zz) , h = (w * F) / zz / 2; for (let x = Math.round(c - h); x < c + h; x++) if (FLAG.includes(p.get(x, y)) && bay(x, y) > (t - 0.55) * 1.8) p.px(x, y, SHADE[dab(2 + (noise(x / 4, y / 3) - 0.5) * 1.6, x, y, 5)]); } };
const day = { light: [0, -0.7], both: true, v: 0.5, rim: C.lamp4, rimTo: -21, line: C.night1 };
function wall(look) {
  const p = new Pix(336, H);
  for (let y = HY + 4; y < H; y++) { const z = (EYE * F) / (y + 0.5 - HY), a = sx(L, z), b = sx(R, z), rows = Math.max(0.5, z * 0.16), j = Math.floor(z / rows), g = z / rows - j;
    for (let x = Math.floor(a); x <= b; x++) { const X = ((x + 0.5 - VX - O) * z) / F, u = X * 0.9 + (j & 1) * 0.5 + hash(j, 2) * 0.4, i = Math.floor(u), f = u - i, joint = (f * F) / z / 0.9 < 1 || (z < 9 && g * rows * EYE * F / z / z < 1), q = clamp(1 - Math.abs(x - VX - O) / (16 + (y - HY) * 0.7)), edge = X - L < 0.34 || R - X < 0.3;
      p.px(x, y, X - L < 0.34 && X - L > 0.34 - z / F ? C.stone3 : R - X < 0.3 && R - X > 0.3 - z / F ? C.stone3 : FLAG[dab((edge ? 4.4 : 3.2) + q * 1.7 + (hash(i, j) - 0.5) * 0.9 + (noise(X * 3, z * 2) - 0.5) * 0.8 - (joint ? 1.7 : 0), x, y, 7)]); }
    p.rect(b, y, 2, 1, C.stone2); // the drop to the town
  }
  const S = []; // who sits where: [X, z, seed]
  for (let z = 2.95, i = 0; z < 24; i++) { S.push([-2.3, z, i]); z += 0.95 + i * 0.13; } for (let z = 3.7, i = 40; z < 20; i++) { S.push([1.5, z, i]); z *= 1.42; }
  S.sort((a, b) => b[1] - a[1]);
  for (const z of lampsAt) shadow(p, L + 0.55, z, 3, 0.14); for (const [X, z] of S) shadow(p, X, z, 1.5, 0.75); shadow(p, -0.34, 4.9, 2.4, 0.42); shadow(p, 0.36, 4.9, 2.4, 0.42);
  const post = (z) => { const x = Math.round(sx(L + 0.55, z)), y0 = Math.round(sy(3.3, z)), y1 = sy(0, z), k = F / z / 30, w = k > 0.5 ? 3 : k > 0.3 ? 2 : 1; p.rect(x - (w >> 1), y0, w, y1 - y0, C.night1); if (w > 1) p.rect(x + (w >> 1), y0 + 2, 1, y1 - y0 - 3, C.lamp4); if (k < 0.3) return p.rect(x - 1, y0 - 3, 3, 3, C.night2);
    const P = (a) => a.map(([q, t]) => [x + 0.5 + q * k, y0 + t * k]); p.rect(x - 4 * k, y1 - 4 * k, 8 * k + 1, 4 * k, C.night1).poly(P([[-4, 0], [-7, -12], [7, -12], [4, 0]]), C.night1).poly(P([[-2.6, -1], [-5, -11], [5, -11], [2.6, -1]]), (X, Y) => (X > x + k ? C.lamp4 : bay(X, Y) < 0.5 ? C.foam : C.mist)).poly(P([[-9, -11.5], [0, -18], [9, -11.5]]), C.night1).rect(x, y0 - 20 * k, 1, 4 * k, C.night1); };
  lampsAt.slice().reverse().forEach(post);
  for (const [X, z, i] of S) { const g = F / z, x = sx(X, z), y = sy(0, z), s = X < 0, odd = i === 1, w = odd ? { coat: CLOTHES[7], hair: mix("stone2 stone4 stone5 white white"), hat: { k: "brim", r: CLOTHES[7] }, wide: 1 } : anybody(i + 5); chair(p, x, y, 0.95 * g, CLOTHES[3], s, { edge: g > 9 ? C.night1 : 0 });
    if (i === 41) continue; person(p, x, y - 0.02 * g, 1.66 * g, { ...w, ...day, both: false, rimTo: 9, light: [s ? 0.85 : -0.85, -0.5], v: 0.42, line: g > 9 ? C.night1 : 0, view: "side", sit: 1, flip: s, R: i % 3 === 0 ? [7, -28] : [9, -21], L: [10, -20], over: (q, A, B, k) => { if (k > 0.4) { q.rect(A(i % 3 ? 9 : 7), B(i % 3 ? -23 : -30), Math.ceil(4 * k), Math.ceil(4 * k), C.white).rect(A(i % 3 ? 9 : 7), B(i % 3 ? -23 : -30) + Math.ceil(4 * k) - 1, Math.ceil(4 * k), 1, C.mist); } } }); }
  return p;
}
function pair(look) { // the two of them, going off along it
  const p = new Pix(336, H), z = 4.9, h = Math.round((1.74 * F) / z), coat = look?.f?.coat, me = youOf(look), blue = mix("wood1 wood2 wood3 wood4 wood5"), linen = mix("stone2 stone4 stone5 white white"), y = sy(0, z);
  const you = { hair: me.hair, skin: me.skin, wide: me.wide }, wren = { hair: mix("ink ink night0 night1 night2") }, inCoat = { coat: blue, skirt: 14, legs: CLOTHES[6] };
  person(p, sx(-0.34, z), y, h, { ...day, view: "back", step: 1, ...wren, ...(coat ? { ...inCoat, wide: 1.12 } : { coat: CLOTHES[2], legs: CLOTHES[3], skirt: 3, wide: 0.92 }), R: [8, -17], L: [-8, -17] });
  person(p, sx(0.36, z), y + 1, Math.round((h + 2) * me.tall), { ...day, view: "back", step: -1, ...you, ...(coat ? { coat: linen, legs: CLOTHES[3], over: (q, X, Y) => q.line(X(-3), Y(-32), X(2), Y(-19), C.wood2).line(X(3), Y(-32), X(-2), Y(-19), C.wood2) } : inCoat), R: [8, -17], L: [-8, -17] });
  return p;
}
function near() {
  const p = new Pix(336, H), cat = PEOPLE.cat.extra.hat?.[0] || PEOPLE.cat.idle[0];
  chair(p, 238, 186, 66, CLOTHES[3], true, { edge: C.night1 }); p.put(cat, 222, 132, true);
  // somebody's front door across two chairs, and breakfast on it
  const D = [[-8, 158], [74, 151], [98, 163], [-8, 174]]; p.poly(D.map(([x, y]) => [x + 1, y + 7]), C.night1).poly([[-8, 172], [98, 162], [98, 167], [-8, 180]], C.red0).poly(D, (x, y) => mix("red1 red2 red2 red3")[dab(2 + (x - 50) / 60 - (Math.abs(((y - 158 + x * 0.09) % 6)) < 1 ? 1.6 : 0) + (noise(x / 9, y) - 0.5), x, y, 4)]).line(-8, 158, 74, 151, C.lamp4).line(74, 151, 97, 162, C.skin4); p.rect(82, 158, 4, 2, C.night1).rect(82, 157, 4, 2, C.lamp3); // the knob
  for (const x of [84, 14]) p.rect(x, 168, 5, 12, C.night1).rect(x + 1, 168, 2, 12, C.wood3);
  const steel = mix("sea1 sea2 sea3 sea4 foam"); p.oval(48, 162, 15, 3, C.red0); form(p, [[24, 160], [23, 148], [30, 141], [40, 141], [46, 148], [45, 160], [35, 163]], steel, { r: 10, light: [0.6, -0.6, 0.45] }); form(p, [[44, 156], [52, 148], [55, 142], [58, 143], [56, 151], [46, 160]], steel, { r: 4, light: [0.6, -0.6, 0.45] }); p.rect(30, 139, 11, 2, C.night1).rect(31, 138, 9, 2, C.sea3).rect(34, 135, 3, 3, C.sea2).px(36, 135, C.foam); for (let i = 0; i < 22; i++) { const t = 1.2 + (i / 21) * 3.7; p.rect(24 + Math.cos(t) * 7, 151 + Math.sin(t) * 7 * -1, 2, 2, C.wood1); }
  form(p, [[58, 164], [57, 157], [63, 152], [74, 151], [81, 155], [82, 162], [72, 165]], mix("wood2 wood3 wood4 wood5 lamp4"), { r: 7, light: [0.5, -0.7, 0.4] }); for (const x of [64, 70, 76]) p.line(x, 154, x + 2, 158, C.wood2); p.rect(8, 157, 9, 9, C.night1).rect(9, 157, 7, 8, C.stone5).rect(14, 157, 2, 8, C.white).rect(9, 157, 7, 1, C.wood2);
  return p;
}
export default {
  id: "low", w: W, h: H, focus: 150,
  layers: (look) => [{ pix: far(), depth: 0 }, { pix: town(), depth: 0.25 }, { pix: wall(look).put(pair(look), 0, 0), depth: 0.45 }, { pix: near(), depth: 1 }],
  lights: () => [{ x: SUN.x, y: SUN.y, r: 80, c: "#fff0b0", a: 0.35 }],
  water: { y0: HY + 1, y1: HY + 4, x0: 0, x1: W }, rain: false,
  moves: () => [{ frames: puffs(14, 26, 2, C.white, C.foam), x: 46, y: 114, ms: 340, depth: 1 }, { frames: puffs(14, 26, 4, C.foam, C.mist), x: 292, y: 66, ms: 420, depth: 0.25 }, { frames: puffs(14, 24, 1, C.foam, C.mist), x: 233, y: 60, ms: 460, depth: 0.25 }, { frames: gull(C.night2), x: 206, y: 30, ms: 240, depth: 0 }, { frames: gull(C.night3).reverse(), x: 92, y: 24, ms: 300, depth: 0 }, { frames: gull(C.night3), x: 220, y: 38, ms: 210, depth: 0 }],
};

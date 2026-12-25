// Low Lane, woken: a dark street in which every door is suddenly open. Painted by working out, for every pixel, where in the street it is.
import { youOf } from "../you.js";
import { Pix, C, M, fill, tone, hash, noise, clamp, bay, slates, blocks, planksH, sky, rope, halo } from "../harbour.js";
import { mix, dab, person, anybody, chair, puffs, CLOTHES } from "./arrive.js";

export const HY = 76, CX = 168, F = 100, A = 3.8, EYE = 2.3, END = 27;
const W = 320, H = 180, O = 8; // half the street is A metres wide, our eyes are EYE up
const GOLD = mix("wood0 wood1 lamp0 wood3 lamp1 lamp2 lamp3 lamp4"), COLD = mix("ink ink night0 stone0 stone1 night2 stone2"), ROOM = mix("lamp1 lamp2 lamp3 lamp4 white");
const PAINT = [["red0", "red1", "red2", "red3"], ["sea0", "sea2", "sea3", "sea4"], ["green0", "green1", "green2", "green3"], ["plum0", "plum1", "plum2", "plum3"], ["wood1", "wood3", "wood4", "wood5"], ["night1", "night3", "night4", "mist"]].map((a) => a.map((n) => C[n]));
// the houses, near to far; s = -1 left, 1 right
const HOUSES = [-1, 1].flatMap((s) => { const o = []; let z = s < 0 ? 1.5 : 0.9; for (let i = 0; z < END; i++) { const w = 2.5 + hash(i, s + 5) * 0.7, k = i * 2 + (s > 0 ? 1 : 0); o.push({ s, i, k, z0: z, z1: z + w, e: 2.75 + hash(i, s + 9) * 0.75, d: z + 0.85 + hash(i, s + 12) * 0.25, n: z + w - 0.62, m: ["plaster", "wood", "brick", "plaster"][(hash(i, s + 15) * 4) | 0], c: PAINT[(i * 2 + (s > 0 ? 3 : 0)) % 6] }); z += w; } return o; });
export const sx = (X, z) => CX + (X * F) / z, sy = (h, z) => HY + ((EYE - h) * F) / z;
// how much door light falls on the ground at X, z
const spill = (X, z) => { let v = 0; for (const h of HOUSES) { const dz = Math.abs(z - h.d); if (dz > 3) continue; const u = A - h.s * X, w = 0.5 + u * 0.13, q = 1 - clamp((dz - w * 0.75) / (w * 0.45)); if (q > 0) v += q * 0.92 * Math.exp(-u / 2.7); } return v; };

function back() {
  const p = new Pix(W, H); sky(p, 100, { moon: { x: 160, y: 22, r: 8, glow: 105 }, seed: 23, cover: 0.55, base: -0.25, stars: 80 }); p.rect(0, 100, W, 80, C.ink); return p;
}
// lamp = null when the Lane is awake; { z, s } when it is dark and drowned, with one lamp burning at z (used by flood.js, which paints the water over it)
export function street(lamp = null) {
  const p = new Pix(336, H), gold = (v, x, y) => GOLD[dab(v, x, y, 8)];
  // the sea wall across the far end, and the sea looking over it
  const x0 = Math.round(sx(-A - 3, END)), x1 = Math.round(sx(A + 3, END)), wt = Math.round(sy(5.2, END));
for (let x = x0; x < x1; x++) { const n = noise(x / 5, 2), k = Math.round(n * 3), m = Math.abs(x - CX) < 13; p.rect(x, wt - 3 - k, 1, 4 + k, C.sea2).rect(x, wt - 3 - k, 1, 2, m ? C.foam : n > 0.5 ? C.sea4 : C.sea3); } fill(p, x0, wt, x1 - x0, 24, (x, y) => tone(M.stone, blocks(7, 4, 2.2)(x, y), (y - wt) * 0.022 - 0.1, x, y));
  // the ground: wet setts, and the light of thirty-one doors
  if (!lamp || lamp.dry) for (let y = Math.ceil(sy(0, END)); y < H; y++) {
    const z = (EYE * F) / (y + 0.5 - HY), rows = Math.max(0.24, z * z * 0.022);
    for (let x = 0; x < 336; x++) {
      const X = ((x + 0.5 - CX) * z) / F; if (Math.abs(X) > A + 0.1) continue;
      const j = Math.floor(z / rows), g = z / rows - j, u = X * 2.6 + (j & 1) * 0.5 + hash(j, 2) * 0.3, i = Math.floor(u), f = u - i, pw = F / z / 2.6, joint = f * pw < 1 || (g > 0.8 && z < 6), wet = noise(X * 1.3 + 4, z * 0.9);
      const l = lamp ? lamp.at(z, 0) * 0.5 : spill(X, z) + clamp((z - 9) / 16) * 0.45, t = (hash(i, j) - 0.5) * 0.9 + (wet - 0.5) * 1.3 - (joint ? 1.3 : 0) + (g < 0.3 && z < 6 ? 0.4 : 0), gutter = Math.abs(X) > A - 0.22 ? -0.8 : 0;
      p.px(x, y, l > 0.16 + bay(x, y) * 0.1 ? gold(1 + l * 6.4 + t + gutter, x, y) : COLD[dab(2.3 + t + l * 3, x, y, 7)]);
    }
  }
  const order = [...HOUSES].sort((a, b) => b.z0 - a.z0);
  for (const h of order) house(p, h, lamp);
  return p;
}
function house(p, h, lamp) {
  const { s, z0, z1, e, d, n, m, c } = h, lo = Math.max(z0, 1.7), T = 2.1, RT = 2.0, RS = 0.8, tex = m === "wood" ? 0 : m === "brick" ? 1 : 2, xa = sx(s * A, z1), xb = sx(s * (A + RT), lo), a = Math.max(0, Math.floor(Math.min(xa, xb)) - 1), b = Math.min(336, Math.ceil(Math.max(xa, xb)) + 1);
  for (let x = a; x < b; x++) {
    const dx = (x + 0.5 - CX) * s; if (dx <= 0) continue; const z = (A * F) / dx, thin = (z * z) / (A * F); // metres of wall in one pixel
    for (let y = 0; y < H; y++) {
      const hh = EYE - ((y + 0.5 - HY) * z) / F, pix = z / F;
      if (z >= z0 && z < z1 && hh > 0 && hh < e) { // wall
        const dd = Math.abs(z - d), dw = Math.abs(z - n), wh = Math.abs(hh - 1.45);
        if (lamp && dd < 0.52 && hh < T) { const g = lamp.at(z, hh); p.px(x, y, (hh > T - 0.1 || dd > 0.52 - thin * 0.8 || Math.abs(hh - 1.72) < 0.05) ? C.ink : c[dab(0.5 + g * 3.4 + (noise(z * 9, hh * 2) - 0.5) * 0.8 - (z < 6 && ((z - d + 0.52) * 5) % 1 < 0.2 ? 0.8 : 0), x, y, 4)]); continue; }
        if (dd < 0.52 && hh < T) { const v = 3.9 - Math.hypot(dd / 0.6, (hh - 1.25) / 1.15) * 1.7 - (hh < 0.1 ? 1 : 0); p.px(x, y, ROOM[dab(v + (z > 9 ? 0.4 : 0), x, y, 5)]); continue; }
        if (dd < 0.52 + Math.max(0.1, thin) && hh < T + Math.max(0.1, pix)) { p.px(x, y, lamp ? (lamp.at(z, hh) > 0.3 ? C.wood3 : C.stone1) : z > d ? C.lamp3 : C.wood2); continue; }
        if (dw < 0.36 && wh < 0.42) { const bar = z < 8 && (Math.abs(z - n) < thin * 0.6 || Math.abs(hh - 1.5) < pix * 0.6); p.px(x, y, lamp ? (bar ? C.ink : (z - n) + (hh - 1.45) * 0.7 > 0.12 ? C.night2 : C.night0) : bar ? C.wood2 : ROOM[dab(2.6 - Math.hypot(dw / 0.4, wh / 0.5) * 1.5, x, y, 5)]); continue; }
        if (dw < 0.36 + Math.max(0.08, thin) && wh < 0.42 + Math.max(0.09, pix)) { p.px(x, y, lamp ? C.ink : hh < 1.2 ? C.lamp1 : C.wood1); continue; }
        const near = Math.exp(-Math.max(0, dd - 0.5) * 1.5 - Math.max(0, hh - T) * 1.4) * 0.62, across = Math.exp(-hh * 1.1) * 0.26, l = lamp ? lamp.at(z, hh) : near + across + Math.exp(-Math.max(0, Math.hypot(dw, wh) - 0.4) * 3) * 0.28 + clamp((z - 7) / 14) * 0.25;
        const t = (tex === 0 ? (((hh * 6) % 1) * F / z / 6 < 1 ? -1 : (hash(Math.floor(hh * 6), h.k) - 0.5) * 0.9) : tex === 1 ? (((hh * 7) % 1) * F / z / 7 < 1 ? -0.9 : (hash(Math.floor(hh * 7), Math.floor(z * 4 + (Math.floor(hh * 7) & 1) * 0.5)) - 0.5) * 1.1) : (noise(z * 3 + h.k, hh * 3) - 0.5) * 1.5) - clamp((hh - e + 0.35) * 4) * 1.6 - (z - z0 < thin * 1.2 ? 1.6 : 0);
        p.px(x, y, l > 0.2 + bay(x, y) * 0.12 ? GOLD[dab(0.6 + l * 4.6 + t, x, y, 7)] : COLD[dab(2.6 + t + (tex === 2 ? 0.6 : 0), x, y, 7)]); continue;
      }
      // roof: a slope going up and away from the street
      const g = (HY - y - 0.5) / dx, u = (e - EYE - g * A) / (g - RS), k = ((A + u) * F) / dx;
      if (u >= -0.22 && u <= RT && k >= z0 && k < z1) {
        const up = clamp(u / RT), row = (u * 5) % 1, edge = u < -0.05; if (edge) { p.px(x, y, u < -0.13 && !lamp ? C.lamp0 : C.ink); continue; }
        p.px(x, y, u > RT - Math.max(0.07, k / F) ? C.night4 : k - z0 < 0.1 ? C.ink : M.slate[0][dab(1.7 + up * 1.4 + (hash(Math.floor(u * 5), Math.floor(k * 4 + (Math.floor(u * 5) & 1) * 0.5)) - 0.5) * 1.1 - (row < 0.22 && k < 9 ? 0.9 : 0), x, y, 6)]);
      }
    }
  }
  // chimney
  if (z0 > 1 && z1 < 20) { const z = z0 + 0.6 + hash(h.k, 31), X = s * (A + RT - 0.1), q = F / z, x = sx(X, z), y = sy(e + RT * RS + 0.75, z), w = Math.max(2, 0.5 * q), t = Math.max(3, 1 * q); p.rect(x - w / 2 - 1, y - 1, w + 2, t + 1, C.ink); fill(p, Math.round(x - w / 2), Math.round(y), Math.round(w), Math.round(t), (i, j) => (j === Math.round(y) ? C.stone3 : (s < 0) === (i > x) ? C.stone1 : C.plum0)); if (w > 5) p.rect(x - w / 4, y - 3, 2, 3, C.wood2).rect(x + w / 6, y - 3, 2, 3, C.wood2); }
  if (lamp) return;
  // the door itself, thrown back against the night, catching the light of its own hall
  const dz = d + 0.52; if (dz < 19) {
    const o = [s * A, dz], f = [s * (A - 0.82), dz + 0.34], N = Math.abs(sx(o[0], o[1]) - sx(f[0], f[1]));
    for (let i = 0; i <= N; i++) { const t = i / Math.max(1, N), z = o[1] + (f[1] - o[1]) * t, x = Math.round(sx(o[0], o[1]) + (sx(f[0], f[1]) - sx(o[0], o[1])) * t), y0 = Math.round(sy(T, z)), y1 = Math.round(sy(0.06, z));
      for (let y = y0; y <= y1; y++) { const v = (y - y0) / (y1 - y0), ed = i < 1 || i >= N || y === y0 || y === y1, brace = N > 6 && (Math.abs(v - 0.2) < 0.03 || Math.abs(v - 0.8) < 0.03), board = N > 9 && Math.round(t * 20) % 5 === 0; p.px(x, y, ed ? (i >= N ? C.lamp3 : C.ink) : brace ? C.wood0 : c[dab(3.6 - t * 1.4 - Math.abs(v - 0.45) * 1.2 - (board ? 1.2 : 0), x, y, 4)]); } }
  }
  // the step
  const st = (z) => [sx(s * (A - 0.02), z), sx(s * (A - 0.4), z)]; const [q0, q1] = st(d - 0.6), [r0, r1] = st(d + 0.6); if (d > 2 && d < 14) p.poly([[q0, sy(0.1, d - 0.6)], [q1, sy(0.1, d - 0.6)], [r1, sy(0.1, d + 0.6)], [r0, sy(0.1, d + 0.6)]], C.lamp3).poly([[q0, sy(0.1, d - 0.6)], [q1, sy(0.1, d - 0.6)], [q1, sy(0, d - 0.6) + 1], [q0, sy(0, d - 0.6) + 1]], C.wood1);
  // whoever lives there
  if (d < 2.2) return;
  const out = (u, z, i, o = {}) => { const g = F / z, w = anybody(i), kid = o.kid ? 0.62 : 1; person(p, sx(s * (A - u), z), sy(0, z) + 1, Math.max(6, (1.62 + hash(i, 71) * 0.18) * g * kid), { ...w, view: o.view || "side", flip: s > 0, light: [-1, -0.35], v: 0.34, rim: C.lamp3, line: g > 9 ? C.ink : 0, ...o }); };
  const k = h.k, shade = (u, z) => { const g = F / z, x = sx(s * (A - u), z), y = sy(0, z), w = 0.75 * g; for (let i = 0; i < w; i++) for (let j = -1; j <= 1; j++) if (bay(x - s * i, y + j) > i / w * 0.8) p.px(x - s * i, y + j + 1, C.wood1); };
  shade(0.8, d + 0.05);
  const POSE = [{ R: [9, -31] }, { L: [7, -26], R: [5, -24] }, { R: [4, -36] }, { over: lamp, R: [9, -28] }, { L: [8, -21], R: [8, -20], over: seat }, { R: [3, -19], L: [4, -19] }, { over: shovel, R: [5, -26] }];
  if (d < 17) out(0.5 + hash(k, 72) * 0.5, d + 0.1, k + 3, { step: 0.7, ...POSE[(k * 3 + 1) % 7] });
  if (hash(k, 73) > 0.22 && d < 16) out(1.25 + hash(k, 74) * 0.6, d - 0.4, k + 40, { step: 0.5, kid: k % 4 === 1, ...(k % 4 === 1 ? { R: [8, -33] } : POSE[(k * 5 + 4) % 7]) });
  if (hash(k, 75) > 0.5 && d > 4 && d < 15) out(0.12, d - 0.15, k + 70, { view: "front", v: 0.1, light: [0, -0.3], ...POSE[5] });
}
const lamp = (p, X, Y, s) => { const x = X(9), y = Y(-25), k = Math.max(2, Math.round(4 * s)); p.rect(x - 1, y - 1, k + 2, k * 1.5 + 2, C.ink).rect(x, y, k, Math.round(k * 1.5), C.lamp4); };
const lampUp = (f) => (p, X, Y) => p.rect(X(10) - 1, Y(-31 - f * 3) - 1, 5, 6, C.ink).rect(X(10), Y(-31 - f * 3), 3, 4, C.lamp4);
const seat = (p, X, Y, s) => chair(p, X(9), Y(-12), 22 * s, CLOTHES[9], true);
const shovel = (p, X, Y, s) => { p.line(X(6), Y(-1), X(4), Y(-46), C.ink).line(X(7), Y(-2), X(5), Y(-46), C.wood4); if (s > 0.4) p.rect(X(3), Y(-54), Math.round(5 * s), Math.round(8 * s), C.stone4).rect(X(3), Y(-54), 1, Math.round(8 * s), C.lamp3); };

const ASLEEP = { dry: true, at: (z, h) => 0.13 + 0.16 * Math.exp(-Math.abs(z - 16) * 0.12) - h * 0.02 }; // the same street a moment before: shut doors, and the moon
function whistler(look) {
  const it = look?.by === "wren", good = look?.f?.coat, you = youOf(look), me = it ? { tall: 0.98, wide: good ? 1.1 : 0.92, lit: good ? mix("wood1 wood2 wood3 wood4 wood5") : CLOTHES[2], hair: mix("ink ink night0 night1 night2") } : you, p = new Pix(336, H), z = 3.9, y = Math.round(sy(0, z)), q = F / z;
  person(p, CX, y, Math.round(1.72 * q * me.tall), { view: "back", wide: me.wide, skin: me.skin, coat: me.shirt ? CLOTHES[8] : me.lit, legs: CLOTHES[6], hair: me.hair, skirt: it ? (good ? 15 : 3) : good ? 0 : 15, light: [0, -0.2], v: 0.3, both: true, rim: look?.shut ? C.night4 : C.lamp3, whistle: true, rimTo: -5 });
  return p;
}
function near() {
  const p = new Pix(336, H);
  const dark = mix("ink ink ink night0 stone0"), warm = mix("ink ink wood0 wood1 red0");
  person(p, 8, 214, 118, { view: "back", light: [1, -0.2], v: 0.2, rim: C.lamp2, hat: { k: "shawl", r: warm }, coat: warm, skirt: 14, R: [9.5, -15.5], L: [-9.5, -15.5], skin: dark });
  person(p, 328, 214, 122, { view: "back", skin: dark, light: [-1, -0.2], v: 0.16, rim: C.lamp2, hat: { k: "cap", r: dark }, coat: dark, hair: dark, skirt: 6, R: [9, -15.5], L: [-12, -41], over: (q, X, Y) => { q.rect(X(-10), Y(-50), 4, 90, C.ink).rect(X(-10) + 1, Y(-50), 1, 90, C.lamp1); q.rect(X(-10) - 5, Y(-60), 14, 28, C.ink).rect(X(-10) - 4, Y(-60) + 1, 12, 25, C.stone1).rect(X(-10) + 6, Y(-60) + 1, 2, 25, C.lamp2); } });
  return p;
}
export default {
  id: "doors", w: W, h: H, focus: 160,
  layers: (look) => [{ pix: back(), depth: 0 }, { pix: street(look?.shut ? ASLEEP : null), depth: 0.3 }, { pix: whistler(look), depth: 0.55 }, ...(look?.shut ? [] : [{ pix: near(), depth: 1 }])],
  lights: (look) => look?.shut ? [] : HOUSES.filter((h) => h.d > 2.4 && h.d < 9).map((h) => ({ x: sx(h.s * (A - 0.4), h.d) - O, y: sy(1, h.d), r: Math.min(60, 190 / h.d), c: "#ffcb62", a: 0.4, flicker: h.i % 2 === 1 })).slice(0, 5).concat([{ x: 160, y: HY + 14, r: 34, c: "#ffcb62", a: 0.4 }]),
  water: null, rain: false,
  moves: (look) => look?.shut ? [] : [{ frames: [0, 1, 2, 1].map((f) => { const p = new Pix(30, 40); person(p, 15, 37, 25, { ...anybody(8), coat: CLOTHES[1], skirt: 13, hat: { k: "bun" }, view: "side", light: [-1, -0.35], v: 0.34, rim: C.lamp3, R: [10, -34 - f * 3], L: [3, -20], over: lampUp(f) }); return p; }), x: 97, y: 85, ms: 520, depth: 0.3 }, { frames: puffs(16, 26, 1), x: 47, y: -17, ms: 380, depth: 0.3 }, { frames: puffs(14, 24, 2), x: 87, y: 8, ms: 420, depth: 0.3 }, { frames: puffs(14, 24, 3), x: 227, y: 9, ms: 400, depth: 0.3 }],
};

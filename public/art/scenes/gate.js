// The sluice gate comes down. Behind it, higher than the wall, is the sea.
import { youOf } from "../you.js";
import { Pix, C, M, fill, tone, warmth, hash, noise, clamp, bay, blocks, planksV, halo, lantern, ring } from "../harbour.js";
import { mix, dab, person, CLOTHES } from "./arrive.js";

const W = 320, H = 180, O = 8, GX = 156, HALF = 50, TOP = 78, SILL = 156, FOOT = 134; // the opening, the top of the wall, the floor, and how far down the plate has got
const SEA = mix("ink ink night0 sea0 sea0 sea1 sea2 sea3 sea4 foam"), HOT = { x: 262, y: 112, r: 96, s: 0.85 };
const crest = (x) => 9 + Math.pow(Math.abs(x - 150) / 175, 1.7) * 40 + Math.sin(x / 19) * 1.8 + noise(x / 11, 3) * 6;

function sea() {
  const p = new Pix(W, H);
  for (let y = 0; y < 90; y++) for (let x = 0; x < W; x++) { const n = noise(x / 44 + 3, y / 13) * 0.6 + noise(x / 15 + y / 9, y / 5) * 0.4, md = 1 - Math.hypot(x - 246, (y - 14) * 1.3) / 120; p.px(x, y, mix("ink night0 night0 night1 night2 night3 night4")[dab(0.6 + (n - 0.4) * 3.4 + clamp(md) * 3.4, x, y, 7)]); }
  // one wave as wide as the town, standing up
  for (let x = 0; x < W; x++) { const c = crest(x); for (let y = Math.round(c); y < H; y++) { const d = y - c, u = x - 150, bow = u * u / 420, n = noise(x / 26 + 4, (y + bow) / 5) * 0.6 + noise(x / 8, (y + bow * 1.4) / 2.6) * 0.4, back = clamp(1 - d / 34) ** 2 * (0.5 + 0.5 * clamp(1 - Math.abs(x - 228) / 110)); p.px(x, y, SEA[dab(1.7 + (n - 0.45) * 5.4 + back * 4.4 - d / 50, x, y, 10)]); }
    const f = noise(x / 6, 1) * 6 + 1.5; for (let j = 0; j < f; j++) p.px(x, c + j - 1, j < f * 0.45 ? C.white : bay(x, j) < 0.6 ? C.foam : C.sea4); // the lip
    for (let k = 0; k < 3; k++) if (hash(x, k + 60) > 0.72) p.px(x + 2, c - 2 - hash(x, k + 70) * 13 * (0.4 + noise(x / 12, 9)), k ? C.foam : C.sea4); // spindrift
    const s = noise(x / 5, 40); if (s > 0.5) for (let j = 0; j < (s - 0.5) * 110 * hash(x, 90); j++) if (hash(x, (j >> 2) + 5) > 0.25) p.px(x + (x - 150) * j * 0.0035, c + 5 + j, j < 7 ? C.sea4 : j < 18 ? C.sea3 : C.sea2); } // foam running down its face
  return p;
}
const LAMPS = [{ x: HOT.x + O, y: HOT.y, r: HOT.r, s: HOT.s }];
function wall() {
  const p = new Pix(336, H), bl = blocks(24, 11, 2.3, 1.4), cx = GX + O, wm = (x, y) => warmth(LAMPS, x, y);
  // the wall, wet, with a hole in it
  for (let y = TOP; y < SILL + 2; y++) for (let x = 0; x < 336; x++) { const dx = Math.abs(x - cx); if (dx < HALF) continue; const run = noise(x / 3.2, 7) > 0.6 && y < TOP + 14 + noise(x / 9, 2) * 90; p.px(x, y, y > SILL - 5 ? (hash(x >> 1, y) > 0.45 ? C.sea3 : C.sea1) : y < TOP + 2 ? (hash(x >> 2, 1) > 0.4 ? C.foam : C.stone4) : y === TOP + 7 ? C.ink : run ? (hash(x, y >> 2) > 0.55 ? C.sea3 : C.sea2) : tone(M.stone, bl(x, y) + (y < TOP + 7 ? 1.3 : 0) - (y - TOP) / 70, wm(x, y), x, y)); }
  // sea already coming over
  for (const [x, w] of [[20, 9], [74, 5], [230, 4], [306, 12]]) for (let y = TOP - 3; y < SILL; y++) for (let i = -w; i <= w; i++) { const n = noise((x + i) / 2, y / 11) - Math.abs(i) / w * 0.35; if (n > 0.3) p.px(x + i, y, n > 0.56 ? C.foam : n > 0.42 ? C.sea4 : C.sea3); }
  // two stone piers with iron guides
  for (const s of [-1, 1]) { const x0 = cx + (s < 0 ? -HALF - 24 : HALF), y0 = 52; p.rect(x0 - 1, y0, 26, SILL + 4 - y0, C.ink); fill(p, x0, y0 + 1, 24, SILL + 2 - y0, (x, y) => tone(M.stone, blocks(12, 13, 2.7, 1.6)(x, y) + (s * (x - x0 - 12) < -7 ? 1 : 0) - (s < 0 && x < x0 + 5 ? 0.8 : 0), wm(x, y) * 0.95, x, y)); p.rect(x0 - 3, y0 - 3, 30, 5, C.ink).rect(x0 - 2, y0 - 2, 28, 2, C.stone4); const gx = s < 0 ? cx - HALF - 5 : cx + HALF; p.rect(gx - 1, y0 + 2, 7, SILL - y0, C.ink).rect(gx, y0 + 2, 5, SILL - y0, C.stone1).rect(gx + (s < 0 ? 3 : 1), y0 + 2, 1, SILL - y0, C.stone4); }
  // the floor: sheeted with water
  for (let y = SILL; y < H; y++) for (let x = 0; x < 336; x++) { const d = (y - SILL) / 24, n = noise(x / (6 + d * 9), y / 2.2), w = wm(x, y - 26) * 1.2, g = clamp(1 - Math.abs(x - cx) / (HALF + d * 60)); p.px(x, y, w > 0.16 + bay(x, y) * 0.1 && n > 0.42 ? M.water[1][dab(0.6 + w * 4 + (n - 0.5) * 3, x, y, 6)] : SEA[dab(2.2 + g * 4 + (n - 0.5) * 5, x, y, 10)]); }
  return p;
}
function plate() {
  const p = new Pix(336, H), cx = GX + O, x0 = cx - HALF - 3, w = HALF * 2 + 6, y0 = 57, L = [{ ...LAMPS[0], r: 120, s: 0.75 }], bd = planksV(14, 2.6, x0 + 1);
  // beam over the top, wheel and chains
  p.rect(cx - HALF - 30, 38, HALF * 2 + 60, 13, C.ink); fill(p, cx - HALF - 29, 39, HALF * 2 + 58, 11, (x, y) => tone(M.wood, 2.6 + (noise(x / 14, y) - 0.5) * 1.6 + (y < 41 ? 1.4 : 0) - (y > 47 ? 1 : 0), warmth(L, x, y + 40), x, y));
  for (const s of [-1, 1]) { const x = cx + s * 28; p.oval(x, 44, 12, 12, C.ink); ring(p, x, 44, 11, 11, C.stone4, C.stone2, 2); ring(p, x, 44, 9, 9, C.ink, C.stone0); p.rect(x - 9, 43, 19, 3, C.stone1).rect(x - 1, 35, 3, 19, C.stone1).rect(x - 9, 43, 19, 1, C.stone3).rect(x, 35, 1, 19, C.stone3).oval(x, 44, 3, 3, C.ink).oval(x, 44, 2, 2, C.stone5); for (let y = 50; y < 62; y += 1) p.rect(x - 1, y, 4, 1, y % 6 < 1 ? C.ink : y % 6 < 4 ? C.stone4 : C.stone2); }
  // the plate
  p.rect(x0, y0, w, FOOT - y0, C.ink); fill(p, x0 + 1, y0 + 1, w - 2, FOOT - y0 - 2, (x, y) => tone(M.wood, bd(x, y) + (y < y0 + 4 ? 1.6 : 0) - (noise(x / 5, y / 26) > 0.66 ? 0.9 : 0) + (y - y0) / 130, warmth(L, x, y), x, y));
  for (const y of [y0 + 8, y0 + 33, FOOT - 19]) { p.rect(x0, y - 1, w, 13, C.ink); fill(p, x0 + 1, y, w - 2, 11, (x, Y) => { const q = warmth(L, x, Y), v = 2.4 + (Y === y ? 1.7 : 0) - (Y > y + 8 ? 1 : 0) + (noise(x / 7, Y / 3) - 0.5) * 1.6; return (q > 0.12 + bay(x, Y) * 0.1 ? mix("wood0 wood1 lamp0 wood3 wood4 lamp3") : mix("ink stone0 stone1 stone2 stone3 stone4"))[dab(v + q * 1.8, x, Y, 6)]; }); for (let x = x0 + 8; x < x0 + w; x += 13) p.rect(x - 1, y + 3, 5, 5, C.ink).rect(x, y + 3, 3, 3, C.stone3).px(x, y + 3, C.stone5); }
  p.rect(x0, FOOT - 4, w, 5, C.ink).rect(x0 + 1, FOOT - 3, w - 2, 1, C.stone3);
  // streaks: it is falling
  for (let i = 0; i < 26; i++) { const x = x0 + 3 + hash(i, 3) * (w - 6), l = 8 + hash(i, 4) * 26; for (let j = 0; j < l; j++) if ((j + i) % 3) p.px(x, y0 - j * 0.6 + 2, j < l / 2 ? C.sea4 : C.sea2); }
  for (let i = 0; i < 20; i++) { const x = x0 + 2 + hash(i, 13) * (w - 4), y = y0 + hash(i, 14) * 50, l = 8 + hash(i, 15) * 24; for (let j = 0; j < l; j++) p.px(x, y + j, (j & 3) < 3 ? C.sea3 : C.sea4); }
  // what is still getting under it
  for (let y = FOOT; y < H; y++) { const t = (y - FOOT) / (H - FOOT), sp = HALF - 2 + t * t * 64; for (let x = Math.round(cx - sp); x < cx + sp; x++) { const u = (x - cx) / sp, n = noise(u * 26, y / 9 - t * 3) * 0.6 + noise(u * 60, y / 4) * 0.4, e = Math.abs(u); if (e > 0.8 && n < (e - 0.8) * 4) continue; p.px(x, y, n > 0.58 ? C.white : n > 0.45 ? C.foam : n > 0.34 ? C.sea4 : n > 0.25 ? C.sea3 : C.sea2); } }
  return p;
}
const burst = (f) => { // spray thrown up both sides of the sill
  const p = new Pix(180, 90), t = f / 3; for (const s of [-1, 1]) for (let i = 0; i < 95; i++) { const q = (hash(i, 20 + s) + t) % 1, a = 0.35 + hash(i, 23 + s) * 1.1, v = 26 + hash(i, 26 + s) * 46, x = 90 + s * (46 + Math.cos(a) * v * q * 0.8), y = 80 - Math.sin(a) * v * q * 1.9 + q * q * 62, r = q < 0.35 ? 3 : q < 0.7 ? 2 : 1; p.rect(x, y, r, r, q < 0.3 ? C.white : i % 3 ? C.foam : C.sea4); }
  for (let i = 0; i < 60; i++) { const x = 38 + hash(i, 40) * 104, y = 78 - hash(i, 41 + f) * 12; p.oval(x, y, 3 + hash(i, 42) * 3, 2, hash(i, 43 + f) > 0.45 ? C.white : C.foam); }
  return p;
};
function crew(look) {
  const p = new Pix(336, H), x = HOT.x + O;
  // a winding post, and the handle spinning on its own
  p.rect(x - 34, 116, 13, 46, C.ink); fill(p, x - 33, 117, 11, 44, (X, Y) => tone(M.wood, planksV(5, 2.3, x)(X, Y), warmth(LAMPS, X, Y), X, Y)); p.rect(x - 36, 113, 17, 4, C.ink).rect(x - 35, 114, 15, 1, C.lamp2);
  const lit = { light: [0.5, -0.4], v: 0.42, rim: C.lamp3 };
  person(p, x - 6, 164, 50, { view: "side", flip: true, light: [0.6, -0.5], v: 0.55, rim: C.lamp4, coat: CLOTHES[7], skirt: 12, legs: CLOTHES[6], hair: mix("stone2 stone4 stone5 white white"), hat: { k: "brim", r: CLOTHES[7] }, lean: -4, step: 1, R: [7, -39], L: [11, -36] });
  const me = youOf(look); person(p, x + 28, 172, Math.round(54 * me.tall), { hair: me.hair, skin: me.skin, wide: me.wide, view: "back", ...lit, light: [-0.8, -0.3], coat: me.shirt ? CLOTHES[8] : me.lit, skirt: look?.f?.coat ? 3 : 14, R: [9, -16], L: [-9, -16] });
  halo(p, x + 10, 98, 20, 0.4); p.rect(x + 9, 86, 2, 78, C.ink).rect(x + 2, 86, 16, 2, C.ink); lantern(p, x + 10, 98); p.rect(x + 10, 88, 1, 4, C.ink);
  return p;
}
const crank = (f) => { const p = new Pix(44, 44), a = f * 1.05, x = 22, y = 22; for (let k = 0; k < 26; k++) { const b = a - k * 0.09; if (k % 2 === 0 && k > 3) p.px(x + Math.cos(b) * 17, y + Math.sin(b) * 17, k < 14 ? C.lamp3 : C.lamp1); } const ex = x + Math.cos(a) * 16, ey = y + Math.sin(a) * 16; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) p.line(x + i, y + j, ex + i, ey + j, C.ink); p.line(x, y, ex, ey, C.stone5).rect(ex - 2, ey - 2, 5, 5, C.ink).rect(ex - 1, ey - 1, 3, 3, C.red2).oval(x, y, 3, 3, C.ink).oval(x, y, 2, 2, C.stone4); return p; };
const sparks = (f) => { const p = new Pix(26, 44); for (let i = 0; i < 15; i++) { const q = (hash(i, 80) + f * 0.33) % 1, x = 13 + (hash(i, 81) - 0.5) * 24 * q, y = 4 + q * q * 34; p.px(x, y, q < 0.4 ? C.lamp4 : q < 0.7 ? C.lamp3 : C.lamp1).px(x, y - 1, q < 0.5 ? C.lamp3 : C.lamp0); } p.oval(13, 5, 2, 2, C.lamp4).px(13, 5, C.white); return p; };
export default {
  id: "gate", w: W, h: H, focus: 187,
  layers: (look) => [{ pix: sea(), depth: 0 }, { pix: wall(), depth: 0.35 }, { pix: plate(), depth: 0.45 }, { pix: crew(look), depth: 0.7 }],
  lights: () => [{ x: HOT.x + 10, y: 98, r: 78, c: "#ffcb62", a: 0.55, flicker: true }, { x: GX - HALF, y: 95, r: 20, c: "#ffcb62", a: 0.5, flicker: true }, { x: GX + HALF, y: 95, r: 20, c: "#ffcb62", a: 0.5, flicker: true }],
  water: { y0: SILL + 2, y1: H, x0: 0, x1: W }, rain: true,
  moves: () => [{ frames: [0, 1, 2].map(burst), x: GX - 90, y: 80, ms: 110, depth: 0.45 }, { frames: [0, 1, 2].map(sparks), x: GX - HALF - 16, y: 90, ms: 90, depth: 0.5 }, { frames: [1, 2, 0].map(sparks), x: GX + HALF - 10, y: 90, ms: 90, depth: 0.5 }, { frames: [0, 1, 2, 3, 4, 5].map(crank), x: HOT.x - 50, y: 101, ms: 70, depth: 0.7 }],
};

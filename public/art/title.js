// The title: Underlow at night, a town that sits lower than the sea behind its wall. Four layers, back to front, and the logo.
import { Pix, C } from "./pix.js";
import { sky, water, farBank, halo, lantern, lampPost, fill, lit, tone, slates, blocks, noise, hash, clamp, bay, M, warmth } from "./harbour.js";
import { form, HAIR, curve } from "./faces.js";

const H = 180, HZ = 86, WALL = 108; // the horizon, and the top of the sea wall

// The ferry from the side, small. x,y = middle of the waterline; w = length
export function ferrySide(p, x, y, w = 60) {
  const u = w / 60, R = (a, b, c, d, col) => p.rect(Math.round(x + a * u), Math.round(y + b * u), Math.max(1, Math.round(c * u)), Math.max(1, Math.round(d * u)), col);
  for (let i = 0; i < 46; i++) { const t = i / 46; p.dither(x + 8 * u + t * 62 * u, y - (29 + t * 13) * u - Math.sin(t * 6) * 2.4, 4 + t * 13, 3 + t * 5, i % 3 ? C.stone1 : C.night3, 0.75 - t * 0.6); }
  R(4, -28, 7, 13, C.ink); R(4.6, -27, 5.6, 12, C.red0); R(4.6, -27, 2.2, 12, C.red2); R(4.6, -23, 5.6, 2.4, C.stone4); R(3.4, -29, 8, 1.4, C.ink);
  R(-15, -22, 12, 7, C.ink); R(-14, -21, 10, 6, C.stone2); for (let i = 0; i < 4; i++) R(-13 + i * 2.5, -20, 1.6, 2.6, C.lamp3);
  p.line(x - 17 * u, y - 30 * u, x - 17 * u, y - 14 * u, C.ink).px(x - 17 * u, y - 31 * u, C.lamp4);
  R(-23, -15.5, 46, 6, C.stone1); R(-24, -16, 48, 1, C.stone4); R(-27, -10, 54, 6, C.stone1); R(-28, -10, 56, 1, C.stone4);
  for (let i = 0; i < 12; i++) { R(-21 + i * 3.6, -14, 2, 2.6, i % 5 === 3 ? C.lamp2 : C.lamp3); R(-25 + i * 4.2, -8, 2.4, 3, i % 4 === 2 ? C.lamp2 : C.lamp3); }
  p.poly([[x - 30 * u, y - 4.6 * u], [x + 30 * u, y - 4.6 * u], [x + 28 * u, y + 1], [x - 27 * u, y + 1]], C.night0); R(-30, -5, 60, 1, C.stone3); R(-27, 0, 55, 1, C.red0);
  p.oval(x - 4 * u, y - 3 * u, 8 * u, 8 * u, C.ink).oval(x - 4 * u, y - 3 * u, 6.4 * u, 6.4 * u, C.red1); for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + i / 6); p.line(x - 4 * u, y - 3 * u, x - 4 * u + Math.cos(a) * 6 * u, y - 3 * u + Math.sin(a) * 6 * u, C.ink); }
  for (let i = 0; i < 18 * u; i += 2) p.px(x - 13 * u + i, y + 1, C.foam).px(x - 13 * u + i, y + 2, C.sea4);
  for (let i = -30; i < 34; i++) if (hash(i, 5) > 0.45) p.px(x + i * u, y + 1, hash(i, 6) > 0.5 ? C.foam : C.sea3);
}

const windowGlow = (p, x, y, w, h, on) => {
  p.rect(x - 1, y - 1, w + 2, h + 2, C.ink);
  if (!on) return p.rect(x, y, w, h, C.night0).px(x, y, C.night2).px(x + 1, y, C.night2);
  p.rect(x, y, w, h, C.lamp3).rect(x, y + h - 1, w, 1, C.lamp2).rect(x + (w >> 1), y, 1, h, C.wood2).rect(x - 1, y + h, w + 2, 1, C.lamp1); if (w > 4) p.rect(x, y + (h >> 1), w, 1, C.wood2);
};
// x = left, base = foot of the walls. gable: the roof's end faces us
function house(p, x, base, w, h, rh, o) {
  const { gable, seed, dim = 0, on = 0.5, far } = o, lamps = [], ws = [], ww = far ? 3 : 5, wh = far ? 4 : 7, stepX = far ? 7 : 11;
  for (let j = 0; j * (wh + 6) + wh + 3 < h; j++) for (let i = 0; i * stepX + ww + 3 < w; i++) { const X = x + 4 + i * stepX, Y = base - h + 4 + j * (wh + 6), a = hash(X, Y + seed) < on; ws.push([X, Y, a]); if (a) lamps.push({ x: X + 2, y: Y + wh, r: far ? 7 : 13, s: far ? 0.3 : 0.42 }); }
  p.rect(x - 1, base - h, w + 2, h, C.ink);
  fill(p, x, base - h, w, h, lit(seed % 3 ? M.brick : M.slate, (X, Y) => 1.5 - dim + (noise(X / 7, Y / 5) - 0.5) * 1.3 + ((Y & 3) === 3 ? -0.35 : 0) + (X > x + w - 4 ? 0.6 : 0) - (Y < base - h + 3 ? 1 : 0), lamps));
  const top = base - h, sl = slates(far ? 4 : 6, far ? 2 : 3, 2 - dim, top - rh);
  const roof = gable ? [[x - 3, top + 2], [x + w / 2, top - rh], [x + w + 3, top + 2]] : [[x - 3, top + 2], [x + 3, top - rh], [x + w - 3, top - rh], [x + w + 3, top + 2]];
  if (gable) { p.poly(roof, (X, Y) => tone(M.brick, 1.2 - dim + (noise(X / 6, Y / 5) - 0.5), 0, X, Y)); for (const k of [0, 1, 2]) p.line(roof[0][0], roof[0][1] - k, roof[1][0], roof[1][1] - k, k === 2 ? C.night2 : C.ink).line(roof[2][0], roof[2][1] - k, roof[1][0], roof[1][1] - k, k === 2 ? (far ? C.night3 : C.night4) : C.ink); }
  else { p.poly(roof, (X, Y) => tone(M.slate, sl(X, Y) + (X - x) / w * 0.5, 0, X, Y)); p.rect(x + 3, top - rh, w - 6, 1, far ? C.night3 : C.night4).rect(x - 3, top + 1, w + 6, 1, C.ink); }
  for (const [X, Y, a] of ws) windowGlow(p, X, Y, ww, wh, a);
  if (!gable || seed % 2) { const cx = x + (seed % 2 ? w * 0.72 : w * 0.2) | 0, cy = top - rh - (far ? 4 : 7); p.rect(cx - 1, cy, far ? 5 : 8, far ? 9 : 14, C.ink).rect(cx, cy + 1, far ? 3 : 6, far ? 8 : 12, C.plum0).rect(cx + (far ? 2 : 4), cy + 1, far ? 1 : 2, far ? 8 : 12, C.stone2).rect(cx - 1, cy, far ? 5 : 8, 1, C.stone3); if (!far) p.rect(cx + 1, cy - 3, 2, 3, C.lamp0).rect(cx + 4, cy - 3, 2, 3, C.lamp0); o.smoke?.push([cx + 2, cy - 2]); }
}

export function title(w = 480) {
  const s = new Pix(w, H), moon = { x: Math.round(w * 0.8), y: 30, r: 13, glow: 150 };
  sky(s, 100, { moon, seed: 9, cover: 0.5, stars: Math.round(w / 4) }); s.rect(0, 100, w, H - 100, C.sea0);

  const far = new Pix(w, H), fx = Math.round(w * 0.57), fy = 98, L = farBank(far, 0, w, HZ, 6, 0.9);
  const shine = [{ x: moon.x, w: 26, s: 1, len: 60 }, ...L.map((x) => ({ x, w: 1.6, s: 0.8, warm: true, len: 12 }))]; for (let i = -4; i <= 4; i++) shine.push({ x: fx + i * 7, y0: fy, w: 3.2, s: 1, warm: true, len: 40 });
  water(far, 0, HZ, w, H - HZ, { base: 1.7, shine, horizon: HZ - 5 }); far.rect(0, HZ, w, 1, C.sea0);
  ferrySide(far, fx, fy, 66);
  // the sea leans on the wall: a long swell with a white lip
  for (let x = 0; x < w; x++) { const y = WALL - 4 + Math.sin(x / 13) * 1.4 + noise(x / 9, 3) * 2; far.px(x, y, C.sea4).px(x, y + 1, C.sea3); if (hash(x >> 2, 8) > 0.55) far.px(x, y - 1, C.foam); }

  const t = new Pix(w, H), wall = blocks(15, 7, 2.1), smoke = [];
  // the sea wall, seen from below, with its lamps
  const lamps = []; for (let x = 22; x < w; x += 74) lamps.push({ x, y: WALL - 9, r: 34, s: 0.75 });
  fill(t, 0, WALL, w, 40, lit(M.stone, (x, y) => wall(x, y) - (y - WALL) / 26 + (y < WALL + 2 ? 1.3 : 0) - (y === WALL + 4 ? 1.4 : 0), lamps));
  for (let x = 40; x < w; x += 58) { t.rect(x, WALL + 5, 6, 35, C.ink); fill(t, x + 1, WALL + 5, 4, 35, lit(M.stone, (X, Y) => 2.4 - (Y - WALL) / 24, lamps)); } // buttresses
  for (let i = 0; i < w / 26; i++) { const x = (hash(i, 44) * w) | 0, n = 5 + hash(i, 45) * 16; for (let k = 0; k < n; k++) t.px(x + (k >> 3), WALL + 5 + k, k & 2 ? C.sea2 : C.sea1); } // where it weeps
  // stairs down from the wall
  const sx = Math.round(w * 0.43); for (let i = 0; i < 15; i++) t.rect(sx + i * 3, WALL + 3 + i * 2, 4, 40, C.stone0).rect(sx + i * 3, WALL + 3 + i * 2, 4, 1, C.stone4); t.line(sx, WALL - 5, sx + 44, WALL + 24, C.ink);
  for (const l of lamps) { t.rect(l.x, WALL - 14, 1, 14, C.ink).rect(l.x - 1, WALL - 18, 3, 4, C.lamp3).px(l.x, WALL - 17, C.white).px(l.x, WALL - 19, C.ink).rect(l.x - 1, WALL - 14, 3, 1, C.ink); }
  // three rows of roofs, each lower and nearer
  const row = (base, lo, hi, hh, rr, o) => { for (let x = -6, i = 0; x < w; i++) { const W = (lo + hash(i, base) * (hi - lo)) | 0; house(t, x, base + 30, W, 30 + hh + ((hash(i, base + 1) * 8) | 0), rr + ((hash(i, base + 2) * 5) | 0), { ...o, gable: hash(i, base + 3) > 0.6, seed: (hash(i, base + 4) * 50) | 0, smoke }); x += W + 1 + (hash(i, base + 5) > 0.7 ? 5 : 0); } };
  row(139, 18, 32, 0, 8, { far: true, dim: 0.5, on: 0.42 });
  // the harbour clock
  const cx = Math.round(w * 0.24), cl = [{ x: cx, y: 70, r: 30, s: 0.55 }];
  t.rect(cx - 13, 54, 26, 100, C.ink); fill(t, cx - 12, 55, 24, 98, lit(M.stone, (x, y) => blocks(8, 5, 2)(x, y) + (x > cx + 7 ? 1 : 0) + (x < cx - 9 ? -0.8 : 0), cl));
  t.rect(cx - 15, 52, 30, 3, C.stone2).rect(cx - 15, 52, 30, 1, C.stone4).rect(cx - 15, 55, 30, 1, C.ink).rect(cx - 14, 84, 28, 2, C.stone3).rect(cx - 14, 86, 28, 1, C.ink);
  t.poly([[cx - 16, 52], [cx, 22], [cx + 16, 52]], (x, y) => tone(M.slate, slates(5, 3, 1.8)(x, y) + (x > cx ? 1 : -0.4), 0, x, y)).line(cx, 22, cx + 15, 51, C.night4).line(cx, 22, cx - 16, 52, C.ink).rect(cx, 12, 1, 11, C.ink).rect(cx - 4, 15, 9, 1, C.ink).px(cx + 5, 14, C.lamp2).px(cx + 4, 14, C.lamp2).px(cx, 11, C.lamp3);
  halo(t, cx, 69, 18, 0.5); t.oval(cx, 69, 11, 11, C.ink).oval(cx, 69, 10, 10, C.wood3).oval(cx, 69, 9, 9, C.lamp3).oval(cx - 1, 68, 7, 7, C.lamp4); for (let i = 0; i < 12; i++) t.px(cx + 0.5 + Math.sin(i * 0.5236) * 8, 69.5 - Math.cos(i * 0.5236) * 8, C.wood1);
  t.line(cx, 69, cx - 3, 65, C.ink).line(cx - 1, 69, cx - 4, 65, C.ink).line(cx, 69, cx - 4, 62, C.ink).px(cx, 69, C.red2); // twenty to midnight or so
  for (const y of [94, 110, 126]) { t.rect(cx - 2, y, 5, 8, C.ink).rect(cx - 1, y + 1, 3, 6, y === 110 ? C.lamp2 : C.night1); }
  row(155, 28, 46, 3, 11, { dim: 0.1, on: 0.5 });
  for (const [x, y] of smoke) if (hash(x, 3) > 0.5) for (let i = 0; i < 15; i++) t.dither(x + i * 0.5 + Math.sin(i / 3.5) * 1.6, y - 2 - i * 1.3, 2 + i / 7, 2, i < 11 ? C.stone2 : C.stone1, 0.55 - i / 34);
  // mist lies in the low streets
  for (let y = 134; y < 150; y++) for (let x = 0; x < w; x++) if (t.get(x, y) && ![C.lamp3, C.lamp4, C.lamp2].includes(t.get(x, y)) && bay(x, y) < (noise(x / 30, y / 6 + 4) - 0.42) * 1.5) t.px(x, y, C.night2);

  const f = new Pix(w, H); // the roof we are looking over, nearly black
  const top = (x) => 163 + Math.sin(x / 90) * 2;
  for (let x = 0; x < w; x++) for (let y = Math.round(top(x)); y < H; y++) f.px(x, y, tone(M.slate, slates(11, 5, 0.7, 160)(x, y) - (y - 160) / 40, 0, x, y));
  for (let x = 0; x < w; x++) f.px(x, top(x) - 1, C.ink).px(x, top(x), (x % 9) < 7 ? C.night2 : C.ink);
  const stack = (x, y, sw) => { f.rect(x - 1, y, sw + 2, H - y, C.ink); fill(f, x, y + 1, sw, H - y, (X, Y) => tone(M.brick, blocks(7, 4, 1.1)(X, Y) + (X > x + sw - 4 ? 1.1 : 0) - (X < x + 4 ? 0.6 : 0), 0, X, Y)); f.rect(x - 3, y, sw + 6, 3, C.ink).rect(x - 3, y, sw + 6, 1, C.stone1); for (let i = 0; i < 2; i++) { const X = x + 3 + i * (sw >> 1); f.rect(X - 1, y - 9, 8, 9, C.ink).rect(X, y - 8, 6, 8, C.wood1).rect(X + 4, y - 8, 2, 8, C.wood2).rect(X - 1, y - 9, 8, 2, C.wood0).rect(X + 4, y - 9, 3, 1, C.wood3); } };
  stack(8, 138, 24); stack(w - 58, 132, 28);
  // somebody's cat is watching the water too
  const kx = Math.round(w * 0.34), fur = [C.ink, C.ink, C.night0, C.stone1, C.stone2, C.stone4], o = { r: 5, light: [0.75, -0.5, 0.3], amb: 0.02 };
  form(f, [[kx - 7, 162], [kx - 18, 164], [kx - 22, 157], [kx - 19, 155], [kx - 16, 160], [kx - 6, 158]], fur, { ...o, r: 2 });
  form(f, [[kx - 8, 167], [kx - 9, 157], [kx - 4, 148], [kx + 2, 146], [kx + 6, 151], [kx + 8, 167]], fur, o);
  form(f, [[kx - 5, 146], [kx - 5, 136, 1], [kx - 1, 139], [kx + 3, 139], [kx + 7, 136, 1], [kx + 7, 146], [kx + 1, 149]], fur, { ...o, r: 4 });
  return { sky: s, far, town: t, front: f };
}
// all four on top of each other, to look at
export const titleFlat = (w) => { const t = title(w), p = new Pix(t.sky.w, H); for (const k of ["sky", "far", "town", "front"]) p.put(t[k], 0, 0); return p; };

// ---------- the logo: a slab letter cut by hand, one polygon at a time ----------
// Every letter is drawn into a mask, h high with stems s wide, and says how wide it was.
const GLYPH = {
  T: (r, h, s, t) => { const w = h * 0.84, m = (w - s) / 2; r([[0, 0], [w, 0], [w + 1, h * 0.33], [w - t, h * 0.33], [w - t * 1.8, t * 1.5], [m + s, t * 1.4], [m + s, h - t], [m + s + t, h], [m - t, h], [m, h - t], [m, t * 1.4], [t * 1.8, t * 1.5], [t, h * 0.33], [-1, h * 0.33]]); return w; },
  H: (r, h, s, t) => { const w = h * 0.92; for (const x of [0, w - s - t * 1.4]) foot(r, x, h, s, t, true); r([[s, h * 0.44], [w - s, h * 0.4], [w - s, h * 0.4 + t * 1.4], [s, h * 0.44 + t * 1.4]]); return w; },
  E: (r, h, s, t) => { const w = h * 0.74; foot(r, 0, h, s, t, true); r([[s, 0], [w, 0], [w + 1, h * 0.29], [w - t, h * 0.29], [w - t * 1.8, t * 1.4], [s, t * 1.4]]); r([[s, h - t * 1.4], [w - t * 1.6, h - t * 1.4], [w, h * 0.68], [w + t * 0.6, h * 0.68], [w, h], [s, h]]); mid(r, h, s, t, w); return w; },
  F: (r, h, s, t) => { const w = h * 0.74; foot(r, 0, h, s, t, true); r([[s, 0], [w, 0], [w + 1, h * 0.31], [w - t, h * 0.31], [w - t * 1.8, t * 1.4], [s, t * 1.4]]); mid(r, h, s, t, w); return w - t * 0.6; },
  L: (r, h, s, t) => { const w = h * 0.72; foot(r, 0, h, s, t, true); r([[s, h - t * 1.4], [w - t * 1.6, h - t * 1.4], [w - t * 0.2, h * 0.62], [w + t * 0.6, h * 0.62], [w, h], [s, h]]); return w; },
  A: (r, h, s, t) => { const w = h * 0.98, m = w / 2; r([[m - s * 0.45, 0], [m + s * 0.45, 0], [w - t, h - t], [w, h], [w - s - t * 1.7, h], [w - s - t, h - t], [m - t * 0.4, h * 0.2], [t * 2.1, h - t], [t * 3, h], [0, h], [t, h - t]]); r([[m - h * 0.2, h * 0.6], [m + h * 0.2, h * 0.6], [m + h * 0.24, h * 0.6 + t * 1.3], [m - h * 0.24, h * 0.6 + t * 1.3]]); return w; },
  S: (r, h, s, t) => { const w = h * 0.7, P = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u < 0.5 ? -0.35 - u * 2 * 4.1 : 0, b = (u - 0.5) * 2; const R = h * 0.265, x = u < 0.5 ? w / 2 + Math.cos(a) * w * 0.4 : w / 2 + Math.cos(-1.31 + b * 4.1) * w * 0.4, y = u < 0.5 ? h * 0.27 + Math.sin(a) * R : h * 0.73 + Math.sin(-1.31 + b * 4.1) * R; P.push([x, y]); }
    P.forEach(([x, y], i) => { const k = t * 0.75 + (s * 0.62 - t * 0.75) * Math.pow(Math.sin((Math.PI * i) / 40), 1.5); r([[x - k, y - k * 0.72], [x + k, y - k * 0.72], [x + k, y + k * 0.72], [x - k, y + k * 0.72]]); }); r([[w * 0.8, h * 0.02], [w * 0.98, 0], [w * 0.98, h * 0.34], [w * 0.82, h * 0.34]]); r([[w * 0.02, h * 0.66], [w * 0.18, h * 0.66], [w * 0.2, h * 0.98], [w * 0.02, h]]); return w; },
  R: (r, h, s, t) => { const w = h * 0.86; foot(r, 0, h, s, t, true); r([[s, 0], [w * 0.62, 0], [w * 0.82, h * 0.06], [w * 0.9, h * 0.26], [w * 0.82, h * 0.46], [w * 0.62, h * 0.54], [s, h * 0.54], [s, h * 0.54 - t * 1.3], [w * 0.5, h * 0.54 - t * 1.3], [w * 0.58, h * 0.38], [w * 0.58, h * 0.16], [w * 0.5, t * 1.3], [s, t * 1.3]]); r([[w * 0.42, h * 0.5], [w * 0.7, h * 0.48], [w * 0.92, h * 0.88], [w * 1.02, h - t], [w * 1.02, h], [w * 0.76, h]]); return w; },
  Y: (r, h, s, t) => { const w = h * 0.96, m = w / 2; r([[0, 0], [s + t * 2, 0], [s + t, t], [m + s * 0.1, h * 0.42], [w - s - t * 0.1, t], [w - s - t, 0], [w, 0], [w - t, t], [m + s / 2, h * 0.6], [m + s / 2, h - t], [m + s / 2 + t, h], [m - s / 2 - t, h], [m - s / 2, h - t], [m - s / 2, h * 0.6], [t, t]]); return w; },
};
const foot = (r, x, h, s, t) => r([[x, 0], [x + s + t * 1.4, 0], [x + s + t * 0.7, t], [x + s + t * 0.7, h - t], [x + s + t * 1.4, h], [x, h], [x + t * 0.7, h - t], [x + t * 0.7, t]]);
const mid = (r, h, s, t, w) => r([[s, h * 0.43], [w * 0.68, h * 0.43], [w * 0.68, h * 0.34], [w * 0.68 + t, h * 0.34], [w * 0.68 + t, h * 0.67], [w * 0.68, h * 0.67], [w * 0.68, h * 0.43 + t * 1.3], [s, h * 0.43 + t * 1.3]]);
function word(p, text, x, y, h, s, t, gap, ramp) {
  for (const ch of text) {
    if (ch === " ") { x += h * 0.42; continue; }
    const m = new Pix(p.w, p.h); const w = GLYPH[ch]((pts) => m.poly(pts.map(([a, b]) => [Math.round(x + a), Math.round(y + b)]), 1), h, s, t);
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (m.get(i, j)) {
      const up = !m.get(i, j - 1), lf = !m.get(i - 1, j), dn = !m.get(i, j + 1), rt = !m.get(i + 1, j), v = ((j - y) / h) * (ramp.length - 1), k = Math.floor(v), c = ramp[Math.min(ramp.length - 1, k + (bay(i, j) < clamp((v - k - 0.3) * 2.5) ? 1 : 0))];
      p.px(i, j, up || (lf && !dn) ? C.white : dn || rt ? C.lamp1 : c);
    }
    x += Math.round(w) + gap;
  }
  return x - gap;
}
export function logo() {
  const p = new Pix(200, 82), q = new Pix(200, 82), G = [C.lamp4, C.lamp3, C.lamp3, C.lamp2];
  word(q, "THE LAST", 17, 5, 24, 5, 2, 3, G); word(q, "FERRY", 16, 36, 36, 9, 3, 4, G);
  // a dark edge two pixels thick, and a wooden depth underneath
  for (let y = 0; y < 82; y++) for (let x = 0; x < 200; x++) if (q.get(x, y)) for (let j = -2; j <= 5; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.max(0, Math.abs(j) - (j > 0 ? 3 : 0)) < 4) p.px(x + i, y + j, C.ink);
  for (let k = 3; k > 0; k--) for (let y = 0; y < 82; y++) for (let x = 0; x < 200; x++) if (q.get(x, y)) p.px(x, y + k, k === 3 ? C.wood1 : C.lamp0);
  return p.put(q, 0, 0);
}

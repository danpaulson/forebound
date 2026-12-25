// Arriving: the top of the wall stairs at dusk. The sea on the left stands higher than the roofs on the right; that is the whole town in one look.
// Also here, because doors, digging, gate and low use them too: `person` (anybody, any size), `chair` and `rnd`.
import { youOf, COATLIT } from "../you.js";
import { Pix, C, M, lit, fill, tone, warmth, hash, noise, clamp, bay, blocks, slates, halo, lantern, water } from "../harbour.js";
import { form, curve } from "../faces.js";
import { ferrySide } from "../title.js";

export const mix = (s) => s.split(" ").map((n) => C[n]);
export const dab = (v, x, y, n, hard = 1.6) => { const k = Math.floor(v), f = clamp((v - k - 0.5) * hard + 0.5); return clamp(k + (bay(x, y) < f ? 1 : 0), 0, n - 1); };
export const CLOTHES = ["night0 night1 night2 night3 night4", "plum0 red0 red1 red2 red3", "sea0 sea1 sea2 sea3 sea4", "wood0 wood1 wood2 wood3 wood4", "ink green0 green1 green2 green3", "ink plum0 plum1 plum2 plum3", "ink stone0 stone1 stone2 stone3", "wood1 lamp0 lamp1 lamp2 lamp3", "stone1 stone2 stone3 stone4 stone5", "wood1 wood2 wood3 wood4 wood5"].map(mix);
const SKINS = ["plum0 skin0 skin1 skin2 skin3", "plum0 skin0 skin2 skin3 skin4", "wood0 wood1 skin0 skin1 skin2"].map(mix), HAIRS = ["ink wood0 wood1 wood2 wood3", "stone0 stone2 stone3 stone4 stone5", "ink ink night0 stone1 stone2", "red0 lamp0 lamp1 lamp1 lamp2", "wood1 wood2 wood3 wood4 wood5"].map(mix);

// Somebody, h pixels tall, feet at (x, y). Drawn from capsules, lit from one side, with a rim where the light is behind them.
// view: "back" | "front" | "side" (faces right; flip turns them). light = [x, y], v = how lit (0 dark .. 1 bright). L, R = where the hands go, in 44ths of the height from the feet.
export function person(to, x, y, h, o = {}) {
  const { view = "back", flip = false, light = [-0.8, -0.5], v = 0.5, rim = 0, both = false, coat = CLOTHES[0], legs = CLOTHES[6], skin = SKINS[0], hair = HAIRS[0], skirt = 0, hat, L, R, step = 0, lean = 0, sit = 0, wide = 1, line = C.ink, under, over, scarf, whistle, rimTo = 9 } = o;
  const s = h / 44, n = Math.ceil(h * 1.5), cx = n, base = Math.ceil(h * 1.45), p = new Pix(n * 2, base + Math.ceil(h * 0.25) + 3), lx = flip ? -light[0] : light[0], ly = light[1], side = view === "side";
  const X = (a) => cx + a * s, Y = (b) => base + b * s, put = (i, j, r, k) => p.px(i, j, r[clamp(Math.round(k * (r.length - 1) + (bay(i, j) - 0.5) * 0.35), 0, r.length - 1)]);
  const lvl = (nx, ny) => v + (nx * lx + ny * ly) * 0.42 + (both ? Math.abs(nx) * 0.3 - 0.1 : 0);
  const tube = (r, ...pts) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], x0 = X(ax), y0 = Y(ay), dx = X(bx) - x0, dy = Y(by) - y0, q0 = Math.max(0.55, ar * s), q1 = Math.max(0.55, br * s), m = Math.max(q0, q1) + 1.2, dd = dx * dx + dy * dy || 1;
      for (let j = Math.floor(Math.min(y0, y0 + dy) - m); j <= Math.max(y0, y0 + dy) + m; j++) for (let k = Math.floor(Math.min(x0, x0 + dx) - m); k <= Math.max(x0, x0 + dx) + m; k++) {
        const u = clamp(((k + 0.5 - x0) * dx + (j + 0.5 - y0) * dy) / dd), ex = k + 0.5 - x0 - dx * u, ey = j + 0.5 - y0 - dy * u, q = q0 + (q1 - q0) * u, d = Math.hypot(ex, ey);
        if (d <= q) put(k, j, r, lvl(ex / q, ey / q)); else if (d <= q + 0.9 && s > 0.55 && p.get(k, j) && i === 0) p.px(k, j, r[0]);
      }
    }
  };
  const slab = (r, rows, folds = 0) => { for (let i = 0; i + 1 < rows.length; i++) { const [a, l0, r0] = rows[i], [b, l1, r1] = rows[i + 1], y0 = Math.round(Y(a)), y1 = Math.round(Y(b)); for (let j = y0; j < y1; j++) { const t = (j - y0) / Math.max(1, y1 - y0), l = X(l0 + (l1 - l0) * t), e = X(r0 + (r1 - r0) * t); for (let k = Math.round(l); k < Math.round(e); k++) { const u = ((k + 0.5 - l) / (e - l)) * 2 - 1; put(k, j, r, lvl(u, -0.2) - (folds && s > 0.5 && Math.sin(u * 7 + 1) > 0.62 ? 0.17 : 0)); } } } };
  const arm = (sx, sy, hand, bend) => { if (!hand) return; const [hx, hy] = hand, d = Math.min(16, Math.hypot(hx - sx, hy - sy)) || 1, k = Math.sqrt(Math.max(0, 60 - (d * d) / 4)), ux = (hx - sx) / d, uy = (hy - sy) / d; tube(coat, [sx, sy, 2.7], [sx + (ux * d) / 2 - uy * k * bend, sy + (uy * d) / 2 + ux * k * bend, 2.4], [sx + ux * (d - 1), sy + uy * (d - 1), 2]); tube(skin, [sx + ux * d, sy + uy * d, 1.7], [sx + ux * d + 0.1, sy + uy * d, 1.7]); };
  const up = sit ? -13 : -19, sh = up - 14.5, a = lean, neck = [a, sh - 1], hd = [a * 1.35 + (side ? 1 : 0), sh - 6.6], w = (side ? 4.6 : 6.6) * wide;
  under?.(p, X, Y, s);
  if (side) arm(a + 0.5, sh + 2.5, L, 1);
  if (whistle) for (const d of [-1, 1]) tube(coat, [a + d * 5.5, sh + 3, 2.8], [a + d * 11.5, sh + 4.5, 2.5], [a + d * 3.5, sh - 3.5, 2]); // two fingers in the mouth, elbows out
  if (sit) { const f = side ? 10 : 0; for (const d of side ? [1, -1] : [-3, 3]) tube(legs, [side ? 0 : d, up, 3], [side ? f : d * 1.3, up + (side ? 0 : 4), 2.8], [side ? f + d : d * 1.3, -2, 2.1], [side ? f + d + 2 : d * 1.3, -1.3, 1.7]); }
  else for (const d of [1, -1]) { const g = side ? d * step * 6 : d * 3; tube(legs, [side ? 0 : g, up, 3], [side ? g * 0.55 + (d > 0 ? 1 : 0) : g, -9, 2.6], [g, -2 - (side ? 0 : d > 0 ? step * 2 : 0), 2.1], [side ? g + 2.4 : g, -1.4 - (side ? 0 : d > 0 ? step * 2 : 0), 1.8]); }
  slab(coat, [[sh - 1.5, a - w * 0.5, a + w * 0.5], [sh + 0.6, a - w * 0.93, a + w * 0.93], [sh + 4, a - w, a + w], [up - 3, a * 0.3 - w * 0.86, a * 0.3 + w * 0.86], [up + 1.5, -w * 0.96, w * 0.96]]);
  if (skirt && !sit) slab(coat, [[up - 2, -w * 0.9, w * 0.9], [up + skirt, -w * 1.32 - (side ? step : 0), w * 1.32]], 1);
  if (!side && !whistle) { arm(a - w, sh + 3, L || [a - w - 2, up + 1], 1); arm(a + w, sh + 3, R || [a + w + 2, up + 1], -1); }
  if (scarf) tube(scarf, [neck[0] - 2, neck[1], 2.4], [neck[0] + 2, neck[1], 2.4]); else tube(view === "back" ? coat : skin, [neck[0], neck[1] + 1, 2.4], [neck[0], neck[1] - 2, 2.2]);
  if (view === "back") tube(hair, [hd[0], hd[1] - 0.6, 4.9], [hd[0], hd[1] + 0.8, 4.5]);
  else { tube(skin, [hd[0], hd[1], 4.6], [hd[0], hd[1] + 1, 4.2]); if (side) tube(skin, [hd[0] + 3, hd[1] + 1, 1.8], [hd[0] + 5, hd[1] + 1.4, 1]); tube(hair, [hd[0] - (side ? 1.8 : 2), hd[1] - 2.6, 3.6], [hd[0] + (side ? 0.6 : 2), hd[1] - 3, 3.2]); if (side) tube(hair, [hd[0] - 2.8, hd[1] - 1, 3], [hd[0] - 3, hd[1] + 1.4, 2.2]);
    if (s > 0.6) for (const e of side ? [3] : [-1.6, 1.9]) p.rect(X(hd[0] + e), Y(hd[1] + 0.2), 1, Math.max(1, Math.round(1.6 * s)), C.ink); }
  if (hat) { const H = hat.r || coat; if (hat.k === "cap") { tube(H, [hd[0] - 2, hd[1] - 4.4, 3], [hd[0] + 2, hd[1] - 4.4, 3]); if (side) tube(H, [hd[0] + 3, hd[1] - 3, 1.2], [hd[0] + 6.5, hd[1] - 2.6, 1]); } else if (hat.k === "brim") { tube(H, [hd[0] - 1.6, hd[1] - 5, 3.4], [hd[0] + 1.6, hd[1] - 5, 3.4]); tube(H, [hd[0] - 7, hd[1] - 2.6, 1.3], [hd[0], hd[1] - 3.2, 1.6], [hd[0] + 7, hd[1] - 2.6, 1.3]); } else if (hat.k === "shawl") { tube(H, [hd[0] - (side ? 1.5 : 0), hd[1] - 1.4, 5.5], [hd[0] - 1, hd[1] + 5, 5]); if (view !== "back") tube(skin, [hd[0] + (side ? 2.6 : 0), hd[1] + 0.4, 2.8], [hd[0] + (side ? 2.8 : 0), hd[1] + 1.4, 2.6]); } else if (hat.k === "bun") tube(hair, [hd[0] - (side ? 4.5 : 0), hd[1] - 5, 2.4], [hd[0] - (side ? 4.5 : 0), hd[1] - 5.2, 2.4]); }
  if (side) arm(a + 0.3, sh + 3, R || [a + 1.5, up + 1], -1);
  over?.(p, X, Y, s);
  // rim, then a dark line round everything
  if (rim) { const q = p.d.slice(), g = (i, j) => q[j * p.w + i], sx = lx < -0.2 ? -1 : lx > 0.2 ? 1 : 0; for (let j = 1; j < Math.min(p.h - 1, Y(rimTo)); j++) for (let i = 1; i < p.w - 1; i++) if (g(i, j) && ((sx && !g(i + sx, j)) || (both && (!g(i - 1, j) || !g(i + 1, j))) || (ly < -0.4 && !g(i, j - 1)))) p.px(i, j, rim); }
  if (line) p.outline(line);
  to.put(p, Math.round(x - (flip ? p.w - 1 - cx : cx)), Math.round(y - base), flip);
  return to;
}
export const anybody = (i) => { const a = hash(i, 201), b = hash(i, 202), c = hash(i, 203); return { coat: CLOTHES[(a * CLOTHES.length) | 0], skin: SKINS[(b * 3) | 0], hair: HAIRS[(c * 5) | 0], skirt: hash(i, 204) > 0.45 ? 10 + hash(i, 205) * 5 : 4, wide: 0.88 + hash(i, 206) * 0.32, hat: [null, { k: "cap", r: CLOTHES[(b * 9) | 0] }, { k: "brim", r: CLOTHES[(c * 9) | 0] }, { k: "shawl", r: CLOTHES[(b * 10) | 0] }, { k: "bun" }, null][(hash(i, 207) * 6) | 0] }; };

// a kitchen chair, h tall, seen a little from the side; its back is on the left unless flipped. x, y = middle of the feet
export function chair(p, x, y, h, r = CLOTHES[9], flip = false, o = {}) {
  const s = h / 26, d = flip ? -1 : 1, X = (a) => Math.round(x + a * s * d), Y = (b) => Math.round(y + b * s), t = Math.max(1, Math.round(1.7 * s)), q = o.edge ?? C.ink;
  const bar = (a, b, a2, b2, c) => { const m = Math.max(Math.abs(X(a2) - X(a)), Math.abs(Y(b2) - Y(b)), 1); for (let i = 0; i <= m; i++) { const u = X(a) + ((X(a2) - X(a)) * i) / m, w = Y(b) + ((Y(b2) - Y(b)) * i) / m; p.rect(Math.round(u), Math.round(w), t, t, c); } };
  const all = (k) => { const f = (c) => (k ? q : c), e = k; 
    bar(-1, -3, -1, -12, f(r[1])); bar(9, -3, 9, -12, f(r[1])); // far legs
    if (e) { p.rect(Math.min(X(-7), X(8)) - 1, Y(-13) - 1, Math.abs(X(8) - X(-7)) + t + 2, Math.round(3 * s) + 3, q); }
    bar(-7, 0, -6, -13, f(r[2])); bar(6, 0, 5, -12, f(r[3])); bar(-6, -13, -8, -26, f(r[3])); bar(-1, -14, -3, -27, f(r[2]));
    for (const b of [-25, -21, -17]) bar(-7.6, b, -2, b - 1, f(r[4])); if (h > 16) bar(-6, -5, 5, -5, f(r[2])); };
  if (q) { const z = new Pix(p.w, p.h); const keep = p; p = z; all(false); z.outline(q); p = keep; p.put(z, 0, 0); } else all(false);
  const w = Math.abs(X(8) - X(-7)) + t; for (let j = 0; j < Math.max(2, Math.round(3 * s)); j++) p.rect(Math.min(X(-7), X(8)) + (flip ? 0 : 0), Y(-13) + j, w, 1, j ? r[2] : r[4]);
}

// ---------- the picture ----------
const W = 320, H = 180, HZ = 60;
const glowAt = { x: 236, y: HZ + 3 }, DUSK = mix("night0 night0 night1 night2 plum1 plum2 red1 red2 red3 lamp2 lamp3");
// a small house from above. x = left, base = foot of the wall, rim = what the sky puts on the ridge
export function cottage(p, x, base, w, h, rh, { seed = 1, dim = 0, on = 0.6, rim = C.night4, warm = [], smoke, slate = M.slate, wall = M.brick, dark = C.ink, glass = C.lamp3, pane = C.night0, stack = C.plum0, flue = true } = {}) {
  const top = base - h, gable = hash(seed, 61) > 0.62, small = w < 20, ww = small ? 2 : 4, wh = small ? 3 : 5, gap = small ? 6 : 10, L = [...warm], ws = [];
  for (let i = 0; 4 + i * gap + ww < w - 1; i++) for (let y = top + 4; y + wh < base; y += wh + 6) { const a = hash(seed * 7 + i, y - base) < on; ws.push([x + 3 + i * gap + (w % gap >> 1), y, a]); if (a) L.push({ x: x + 4 + i * gap, y: y + wh, r: small ? 8 : 14, s: 0.45 }); }
  p.rect(x - 1, top, w + 2, h, dark); fill(p, x, top, w, h, (X, Y) => tone(wall, 1.7 - dim + (noise(X / 6, Y / 4) - 0.5) - (Y < top + 3 ? 1 : 0), warmth(L, X, Y), X, Y));
  const sl = slates(small ? 4 : 6, small ? 2 : 3, 2.1 - dim, top - rh), ry = top - rh;
  const pts = gable ? [[x - 3, top + 2], [x + w / 2, ry], [x + w + 3, top + 2]] : [[x - 3, top + 2], [x + 4, ry], [x + w - 4, ry], [x + w + 3, top + 2]];
  if (gable) { p.poly(pts, (X, Y) => tone(wall, 1.3 - dim + (noise(X / 5, Y / 4) - 0.5), warmth(L, X, Y), X, Y)); for (let k = 0; k < 3; k++) for (const e of [0, 2]) p.line(pts[e][0], pts[e][1] - k, pts[1][0], pts[1][1] - k, k === 2 ? rim : dark); if (rh > 8) ws.push([x + (w >> 1) - 1, top - 3, hash(seed, 62) < on]); }
  else { p.poly(pts, (X, Y) => tone(slate, sl(X, Y) + (noise(X / 9 + seed, Y / 5) - 0.5) * 1.2, warmth(warm, X, Y) * 0.8, X, Y)); p.rect(x + 4, ry, w - 8, 1, rim).rect(x - 3, top + 1, w + 6, 1, dark); }
  for (const [X, Y, a] of ws) { p.rect(X - 1, Y - 1, ww + 2, wh + 2, dark).rect(X, Y, ww, wh, a ? glass : pane); if (a && !small) p.rect(X + (ww >> 1), Y, 1, wh, C.wood3).rect(X, Y + wh - 1, ww, 1, C.lamp2); }
  const cx = Math.round(x + (hash(seed, 63) > 0.5 ? w * 0.72 : w * 0.2)), cw = small ? 3 : 6, ch = small ? 6 : 9; if (!flue || hash(seed, 64) > 0.55) return;
  p.rect(cx - 1, ry - ch + 3, cw + 2, ch + 3, dark).rect(cx, ry - ch + 4, cw, ch + 1, stack).rect(cx + cw - 1, ry - ch + 4, 1, ch, C.stone3).rect(cx - 1, ry - ch + 3, cw + 2, 1, rim); if (!small) p.rect(cx + 1, ry - ch, 2, 3, C.wood2).rect(cx + 4, ry - ch + 1, 2, 2, C.wood2);
  smoke?.push([cx + 1, ry - ch - 1]);
}
export const plume = (p, x, y, n, c, d, drift = 0.5) => { for (let i = 0; i < n; i++) p.dither(x + i * drift + Math.sin(i / 3.4 + x) * 1.5, y - i * 1.2, 2 + i / 6, 2, i < n * 0.6 ? c : d, 0.6 - (i / n) * 0.45); };

const SETT = mix("wood1 lamp0 lamp1 lamp2 lamp3");
// chimney smoke that goes round, four pictures; and a gull
export const puffs = (w = 14, h = 24, seed = 0, c = C.stone2, d = C.night3) => [0, 1, 2, 3].map((f) => { const p = new Pix(w, h); for (let i = 0; i < h; i++) { const t = i / h, k = (i + f * 3) % 12, r = 1 + t * 3 + (k < 7 ? 1 : 0); p.dither(3 + t * (w - 8) + Math.sin((i - f * 1.6) / 3 + seed) * 1.4 - r / 2, h - 1 - i, r, 1, t < 0.55 ? c : d, 0.95 - t * 0.75 - (k > 8 ? 0.35 : 0)); } return p; });
export const gull = (c = C.night4) => ["a.....a,.aa.aa.,...a...", "...,aaa.aaa,...a...", "...a...,.aa.aa.,a.....a", "...,aaa.aaa,...a..."].map((r) => new Pix(7, 4).art(0, 0, r.split(","), { a: c }));
const topOf = (x) => { const u = x < 190 ? (190 - x) / 204 : (x - 190) / 260; return 148 - 66 * Math.sqrt(Math.max(0, 1 - u * u)); }; // the top of the far wall
const LAMPS = [24, 56, 92, 130, 168, 208, 248, 286, 318];

function far() {
  const p = new Pix(W, H);
  for (let y = 0; y < HZ + 1; y++) for (let x = 0; x < W; x++) {
    const n = noise(x / 58 + 3, y / 7 + 2) * 0.6 + noise(x / 19, y / 3.2 + 7) * 0.4, m = noise(x / 58 + 3, (y + 2) / 7 + 2) * 0.6 + noise(x / 19, (y + 2) / 3.2 + 7) * 0.4, q = 1 - Math.hypot((x - glowAt.x) / 250, (y - glowAt.y) / 66), c = clamp((n - 0.53) * 9);
    p.px(x, y, DUSK[dab(q * 10.4 - 0.7 + c * (clamp((n - m) * 9, -1, 1) * 1.5 - 0.6), x, y, 11)]);
  }
  for (let i = 0; i < 46; i++) { const x = hash(i, 301) * W, y = hash(i, 302) * 34; if (p.get(x, y) <= C.night1) p.px(x, y, i % 4 ? C.night3 : C.mist); }
  // the sea, all of it higher than the town
  const glint = [{ x: glowAt.x, w: 24, s: 0.8, warm: true, len: 34, y0: HZ }, { x: 153, w: 4, s: 1, warm: true, len: 26, y0: HZ + 6 }, { x: 161, w: 4, s: 0.9, warm: true, len: 22, y0: HZ + 6 }];
  water(p, 0, HZ, W, 92, { base: 2.1, shine: glint, horizon: HZ - 4, far: 0.9, fade: -0.5 }); fill(p, 0, HZ, W, 1, (x) => (Math.abs(x - glowAt.x) < 60 ? C.plum2 : C.night3));
  ferrySide(p, 157, HZ + 6, 30); p.rect(0, 150, W, 30, C.sea0);
  return p;
}
function bowl() { // the wall, and what lies inside it
  const p = new Pix(336, H), o = 8, lamps = LAMPS.map((x) => ({ x: x + o, y: topOf(x) - 7, r: 24, s: 0.6 })), wall = blocks(11, 6, 2.2), smoke = [];
  for (let X = 0; X < 336; X++) { const x = X - o, t = topOf(x), near = clamp((86 - x) / 90), thick = 2 + near * near * 13;
    for (let y = Math.round(t); y < H; y++) { const d = y - t; p.px(X, y, d < thick ? tone(M.stone, d < 1 ? 4.6 : 3.2 + (noise(X / 5, y) - 0.5), warmth(lamps, X, y) * 0.7, X, y) : d < thick + 1 ? C.ink : tone(M.stone, wall(X, y) - (d - thick) / 26 - (noise(X / 4, 9) > 0.68 ? 0.8 : 0), warmth(lamps, X, y) * 0.8, X, y)); }
    if (hash(X >> 1, 8) > 0.35) p.px(X, t - 1, C.foam); if (hash(X >> 2, 9) > 0.5) p.px(X, t - 2, C.sea4); } // the tide is at the lip already
  // roofs, back to front: [ridge, eaves, foot, width]. One bright street comes down through them
  const lane = (y) => 212 + o + Math.sin((y - 96) / 17) * 9 - (y - 96) * 0.06, half = (y) => 1.6 + (y - 92) * 0.075;
  [[91, 98, 108, 17], [106, 115, 127, 23], [125, 136, 151, 31], [148, 163, 182, 42]].forEach(([r, e, f, w], k) => {
    const warm = [{ x: lane(e + 4), y: f - 3, r: 14 + k * 6, s: 1, sq: 1.2 }]; let x = [116, 92, 90, 100][k], i = 0;
    while (x < 340) {
      const ww = Math.round(w * (0.8 + hash(i, r) * 0.5)), jog = Math.round((hash(i, r + 1) - 0.3) * 4) - (k ? 0 : 1), low = k ? 0 : Math.max(0, Math.round(topOf(x + ww / 2 - o) + 9 - r)), l = lane(f) - half(f), q = lane(f) + half(f);
      if (x < q && x + ww > l) { if (l - x >= 12) cottage(p, x, f, Math.floor(l - x) - 1, f - e, e - r, { seed: i + r * 3, on: 1, dim: 0, rim: C.night4, warm }); x = Math.ceil(q) + 2; i++; continue; }
      cottage(p, x, f + low, ww, f - e + jog, e - r + jog, { flue: k > 0, seed: i * 5 + r, dim: 0.1, on: 0.6, rim: k ? C.night4 : C.plum3, warm, smoke }); x += ww + 1 + (hash(i, r + 2) > 0.6 ? 3 : 0); i++;
    }
    const n = [106, 125, 148, 182][k]; for (let Y = k ? [0, 113, 133, 158][k] : 97; Y < n + 8; Y++) { const c = lane(Y), h = half(Y); for (let X = Math.floor(c - h - 1); X <= c + h; X++) { const u = Math.abs(X - c) / h; p.px(X, Y, u > 1 ? C.wood0 : SETT[dab(3.6 - u * 2.2 + (hash(X >> 1, Y >> 1) - 0.5) * 1.8 - (Y % 4 === 0 ? 0.8 : 0) + Math.sin(Y / 6) * 0.7, X, Y, 5)]); } }
    if (k < 2) for (let Y = r - 9; Y < f; Y++) for (let X = 0; X < 336; X++) if ([C.ink, C.night0, C.stone0, C.plum0].includes(p.get(X, Y)) && Y > topOf(X - o) + 12 && bay(X, Y) < [0.6, 0.25][k]) p.px(X, Y, k ? C.night1 : C.plum1); // evening haze
  });
  // the harbour clock stands up out of it, against the last of the light
  const cx = 247, cl = [{ x: cx, y: 64, r: 22, s: 0.55 }]; p.rect(cx - 8, 52, 17, 74, C.ink); fill(p, cx - 7, 53, 15, 72, (x, y) => tone(M.stone, blocks(6, 4, 1.5)(x, y) + (x < cx - 4 ? 1.2 : 0), warmth(cl, x, y), x, y));
  p.rect(cx - 10, 51, 21, 2, C.stone3).rect(cx - 10, 53, 21, 1, C.ink).rect(cx - 9, 78, 19, 1, C.stone3).rect(cx - 9, 79, 19, 1, C.ink).poly([[cx - 11, 51], [cx + 0.5, 25], [cx + 12, 51]], (x, y) => tone(M.slate, 0.9 + (y % 3 === 0 ? -0.6 : 0.3), 0, x, y)).line(cx - 11, 50, cx, 25, C.red3).rect(cx, 17, 1, 9, C.ink).rect(cx - 2, 20, 5, 1, C.ink);
  p.oval(cx, 65, 7, 7, C.ink).oval(cx, 65, 6, 6, C.lamp3).oval(cx, 65, 4, 4, C.lamp4).line(cx, 65, cx - 2, 68, C.ink).line(cx, 65, cx, 60, C.ink); for (const y of [88, 102]) p.rect(cx - 1, y, 3, 5, y === 88 ? C.lamp2 : C.ink);
  for (const x of LAMPS) { const t = Math.round(topOf(x)), k = x < 60 ? 2 : 1, X = x + o; if (x > 60 && x < 140) continue; halo(p, X, t - 10 * k, 7 * k, 0.5); p.rect(X, t - 8 * k, 1, 8 * k + 1, C.ink).rect(X - 1, t - 11 * k + 1, 3, 3 * k, C.lamp3).px(X, t - 11 * k + 2, C.white).rect(X - 1, t - 11 * k, 3, 1, C.ink); }
  return p;
}
function near(look) {
  const p = new Pix(336, H), lamp = [{ x: 190, y: 92, r: 92, s: 0.9 }], pool = [{ x: 186, y: 160, r: 84, s: 0.72, sq: 2 }], flag = blocks(26, 9, 2.4, 1.2);
  // the landing
  const edge = (x) => 153 + noise(x / 11, 4) * 1.4 + (x < 60 ? (60 - x) * 0.12 : 0);
  for (let x = 0; x < 206; x++) for (let y = Math.round(edge(x)); y < H; y++) p.px(x, y, y < edge(x) + 2 ? tone(M.stone, 5, warmth(pool, x, y), x, y) : tone(M.stone, flag(x + (y - 150) * ((x - 170) / 60), y) - (y - 150) / 40, warmth(pool, x, y), x, y));
  // the stairs, going down to the right
  for (let i = 0; i < 14; i++) { const x = 204 + i * 9, y = 154 + i * 4; p.rect(x, y, 11, H - y, C.ink); fill(p, x, y, 10, H - y, (X, Y) => tone(M.stone, Y < y + 2 ? 4.8 : 1.5 + (noise(X / 3, Y / 3) - 0.5), warmth(pool, X, Y) * (Y < y + 2 ? 1 : 0.6), X, Y)); }
  const hx = (i) => 200 + i * 16, hy = (i) => 128 + i * 7.1; for (let i = 0; i < 6; i++) { p.rect(hx(i) - 1, hy(i), 4, 32, C.ink).rect(hx(i), hy(i), 1, 30, i < 2 ? C.lamp1 : C.stone2); } for (let k = -1; k < 3; k++) p.line(hx(0) - 2, hy(0) + k, hx(6), hy(6) + k, k === 0 ? C.lamp1 : C.ink);
  // the lamp at the top
  p.rect(188, 100, 5, 58, C.ink).rect(191, 100, 1, 54, C.lamp1).rect(184, 153, 13, 6, C.ink).rect(186, 150, 9, 4, C.ink).rect(192, 153, 4, 1, C.lamp1).rect(184, 100, 13, 2, C.ink); halo(p, 190, 88, 20, 0.5);
  p.art(182, 76, ["........k........", ".......kkk.......", ".....kkkkkkk.....", "...kkkkkkkkkkk...", "..kkkkkkkkkkkkk..", "..k22333333322k..", "..k23344444332k..", "..k23344w44332k..", "...k3344w4433k...", "...k3344w4433k...", "...k3344w4433k...", "...k2344w4432k...", "...k2344444432k..", "....k23444332k...", "....k22333322k...", "....k12222221k...", "....kkkkkkkkkk...", ".....kkkkkkkk....", "......kkkkkk.....", ".......kkkk......", ".......kkkk......", ".......kkkk......", ".......kkkk......", ".......kkkk......"], { k: C.ink, 1: C.lamp1, 2: C.lamp2, 3: C.lamp3, 4: C.lamp4, w: C.white });
  const me = youOf(look); you(p, 116, 173, Math.round(96 * me.tall), { shirt: me.shirt, hair: me.hair, skin: me.skin, wide: me.wide, light: [0.75, -0.3, 0.42], rim: C.lamp2, rimAt: [0.9, -0.2], bag: true });
  return p;
}
const COAT = COATLIT, LINEN = mix("stone0 stone1 stone2 stone4 stone5 white"), TROUSER = mix("ink ink night0 stone0 stone1 stone2"), BROWN = mix("ink wood0 wood0 wood1 wood2 wood3");
// You, from behind, in the good coat. h = height, y = the feet
export function you(p, x, y, h, { light = [0.6, -0.4, 0.4], rim = 0, rimAt = [1, -0.3], bag, shirt, coat = COAT, hair = BROWN, gain = 0.85, amb = 0.06, blow = 5, skin = mix("plum0 skin0 skin1 skin2 skin3"), wide = 1 } = {}) {
  const s = h / 100, P = (pts) => pts.map(([a, b, c]) => [x + a * s * (b > -80 ? wide : 1 + (wide - 1) * 0.5), y + b * s, c]), L = { light, rim, rimAt, gain, amb }, leather = mix("ink wood0 wood1 wood2 wood3 wood4"), f = (pts, r, o) => form(p, P(pts), r, { ...L, r: 5 * s, ...o });
  f([[-9, -34], [-1, -34], [-2, -4], [-10, -4]], TROUSER, { r: 4 * s }); f([[1, -34], [10, -34], [11, -4], [3, -4]], TROUSER, { r: 4 * s });
  f([[-12, -7], [-2, -7], [-2, 0], [-13, 0]], leather); f([[2, -7], [11, -7], [13, 0], [2, 0]], leather);
  const top = shirt ? LINEN : coat;
  if (bag) { const bx = Math.round(x + 13 * s), by = Math.round(y - 27 * s), bw = Math.round(27 * s), bh = Math.round(19 * s); p.rect(bx + bw * 0.35, by - 4, bw * 0.3, 4, C.ink).rect(bx - 1, by - 1, bw + 2, bh + 2, C.ink); fill(p, bx, by, bw, bh, (X, Y) => leather[dab(2.3 + (X - bx) / bw * 1.6 - (Y - by) / bh * 1.2, X, Y, 6)]); p.rect(bx + bw - 1, by, 1, bh, rim || C.wood4).rect(bx, by, bw, 1, C.wood4).rect(bx + 4, by, 2, bh, C.wood0).rect(bx + bw - 7, by, 2, bh, C.wood0).rect(bx + 4, by + 5, 2, 2, C.lamp3).rect(bx + bw - 7, by + 5, 2, 2, C.lamp3); }
  if (shirt) f([[0, -80], [13, -76], [15, -64], [11, -38], [-11, -38], [-15, -64], [-13, -76]], top, { r: 9 * s });
  else f([[0, -81], [13, -77], [15, -64], [12, -48], [15, -32], [18 + blow, -15], [8 + blow, -11], [1, -12], [0.5, -20, 1], [-1, -12], [-9, -11], [-16, -15], [-15, -32], [-12, -48], [-15, -64], [-13, -77]], top, { r: 11 * s, tex: (X, Y) => (Y > y - 47 * s ? (Math.abs(X - x - 1) < 1 ? -0.3 : Math.sin((X - x) / s / 2.2) * 0.1) : Math.abs(X - x) < 1 ? -0.14 : 0) });
  if (!shirt) { f([[-11, -49], [11, -49], [11, -46], [-11, -46]], top, { r: 2 }); }
  for (const d of [-1, 1]) { f([[13 * d, -76], [18 * d, -72], [21 * d, -56], [23 * d, -40], [17 * d, -39], [13 * d, -56]], top, { r: 4 * s }); f([[17 * d, -40], [23 * d, -41], [23 * d, -34], [18 * d, -33]], skin, { r: 3 * s }); }
  f([[-5, -90], [5, -90], [6, -78], [-6, -78]], skin, { r: 4 * s });
  f([[0, -101], [6.5, -99], [9.5, -92], [8, -84], [0, -81], [-8, -84], [-9.5, -92], [-6.5, -99]], hair, { r: 7 * s, tex: (X, Y) => Math.sin(X * 1.1 + Y * 0.3) * 0.07 });
  if (!shirt) f([[-9, -76], [-9.5, -86], [-4, -87], [4, -87], [9.5, -86], [9, -76], [0, -74]], top, { r: 4 * s, amb: amb + 0.06 });
}

export default {
  id: "arrive", w: W, h: H, focus: 164,
  layers: (look) => [{ pix: far(), depth: 0 }, { pix: bowl(), depth: 0.3 }, { pix: near(look), depth: 1 }],
  lights: () => [{ x: 182, y: 87, r: 46, c: "#ffcb62", a: 0.55, flicker: true }, { x: glowAt.x, y: HZ, r: 90, c: "#f09a33", a: 0.22 }, { x: 239, y: 65, r: 20, c: "#ffcb62", a: 0.35 }, { x: 226, y: 140, r: 44, c: "#f09a33", a: 0.25, flicker: true }],
  water: { y0: HZ + 9, y1: 82, x0: 0, x1: W }, rain: false,
  moves: () => [...[[156, 138, 0.3], [246, 142, 0.3], [283, 117, 0.3]].map(([x, y, depth], i) => ({ frames: puffs(14, 24, i), x, y: y - 24, ms: 420, depth })), { frames: gull(), x: 118, y: 34, ms: 260, depth: 0 }],
};

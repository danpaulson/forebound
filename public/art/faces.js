// Close-ups for the talking box: 56x56, lamplight from the left, two pictures each (mouth closed, mouth open).
// Everything is modelled: a shape gets height from its own outline plus bumps, a lamp shines on it, and the light is cut into palette steps.
// Eyes, mouths and brows are then drawn by hand on top. endings.js and title.js use the same brushes.
import { Pix, C } from "./pix.js";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// closed soft curve through points; a point with a third value of 1 is a hard corner
export function curve(p, pts, c = 1) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], d = pts[(i + 1) % n], e = pts[(i + 2) % n];
    const m0 = b[2] ? [0, 0] : [(d[0] - a[0]) / 2, (d[1] - a[1]) / 2], m1 = d[2] ? [0, 0] : [(e[0] - b[0]) / 2, (e[1] - b[1]) / 2];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, D = -2 * t3 + 3 * t2, E = t3 - t2;
      out.push([A * b[0] + B * m0[0] + D * d[0] + E * m1[0], A * b[1] + B * m0[1] + D * d[1] + E * m1[1]]);
    }
  }
  return p.poly(out, c);
}

// draw(mask) paints 1s; the shape is blown up like a cushion (r = how far in it goes on rising) and lit.
export function form(p, draw, ramp, o = {}) {
  const { r = 6, amb = 0.13, gain = 0.86, dith = 0.45, light = [-0.62, -0.42, 0.68], bumps = [], tex, rim, rimAt = [1, -0.35], rimW = 1.2, rimY = 999, soft = 2, fall } = o;
  const W = p.w, H = p.h, m = new Pix(W, H); if (Array.isArray(draw)) curve(m, draw); else draw(m);
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.d[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return m;
  const w = x1 - x0 + 3, h = y1 - y0 + 3, d = new Float32Array(w * h), inside = (x, y) => m.d[y * W + x] !== 0;
  // off the picture counts as more of the same shape, so a coat cut by the frame has no edge there
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i + x0 - 1, y = j + y0 - 1; d[j * w + i] = x < 0 || y < 0 || x >= W || y >= H ? 99 : inside(x, y) ? 99 : 0; }
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 99 : d[j * w + i]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[j * w + i]) d[j * w + i] = Math.min(d[j * w + i], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.4, at(i + 1, j - 1) + 1.4);
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) if (d[j * w + i]) d[j * w + i] = Math.min(d[j * w + i], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.4, at(i - 1, j + 1) + 1.4);
  let z = new Float32Array(w * h);
  for (let k = 0; k < z.length; k++) { const q = 1 - Math.min(d[k], r) / r; z[k] = Math.sqrt(1 - q * q) * r; }
  for (let s = 0; s < soft; s++) { const b = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0, n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I = i + u, J = j + v; if (I >= 0 && J >= 0 && I < w && J < h) { t += z[J * w + I]; n++; } } b[j * w + i] = t / n; } z = b; }
  for (const [bx, by, rx, ry, bh] of bumps) for (let j = Math.max(0, (by - ry * 2.6 - y0) | 0); j < Math.min(h, by + ry * 2.6 - y0 + 2); j++) for (let i = Math.max(0, (bx - rx * 2.6 - x0) | 0); i < Math.min(w, bx + rx * 2.6 - x0 + 2); i++) {
    const u = (i + x0 - 1 - bx) / rx, v = (j + y0 - 1 - by) / ry; z[j * w + i] += bh * Math.exp(-u * u - v * v);
  }
  const L = Math.hypot(...light), l = light.map((v) => v / L), n = ramp.length;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const x = i + x0 - 1, y = j + y0 - 1; if (!inside(x, y)) continue;
    const gx = (z[j * w + i - 1] - z[j * w + i + 1]) / 2, gy = (z[(j - 1) * w + i] - z[(j + 1) * w + i]) / 2, g = Math.hypot(gx, gy, 1);
    let v = amb + gain * Math.max(0, (gx * l[0] + gy * l[1] + l[2]) / g);
    if (tex) v += tex(x, y); if (fall) v *= fall(x, y);
    let c = ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n + (bay(x, y) - 0.5) * dith)))];
    if (rim && y < rimY && d[j * w + i] <= rimW && gx * rimAt[0] + gy * rimAt[1] > 0.45) c = rim;
    p.d[y * W + x] = c;
  }
  return m;
}
// only where the mask is set
export const inside = (m, x, y) => m.get(x, y) !== 0;
export const strands = (a, f, s) => (x, y) => Math.sin((x * Math.cos(a) + y * Math.sin(a)) * f + Math.sin(y * 0.35 + x * 0.12) * 1.3) * s;
const mix = (seq) => seq.map((n) => C[n]);

export const SKIN = {
  fair: mix(["ink", "plum0", "skin0", "skin1", "skin2", "skin3", "skin3", "skin4"]),
  tan: mix(["ink", "plum0", "red0", "skin0", "skin1", "skin2", "skin3", "skin3"]),
  dark: mix(["ink", "ink", "wood0", "wood1", "skin0", "skin1", "skin2", "skin3"]),
  ruddy: mix(["ink", "plum0", "red0", "skin0", "skin1", "skin2", "skin3", "skin4"]),
  green: mix(["ink", "ink", "green0", "sea1", "ogre1", "ogre2", "ogre3", "foam"]),
  ogre: mix(["ink", "ink", "green0", "ogre1", "ogre1", "ogre2", "ogre3", "ogre3"]),
  drow: mix(["ink", "ink", "plum0", "drow1", "drow1", "drow2", "drow3", "drow3"]),
};
export const HAIR = {
  silver: mix(["night0", "stone1", "stone2", "stone3", "stone4", "stone5", "white"]),
  white: mix(["stone1", "stone2", "stone3", "stone4", "stone5", "white", "white"]),
  dark: mix(["ink", "ink", "wood0", "wood0", "wood1", "wood2"]),
  black: mix(["ink", "ink", "ink", "night0", "stone0", "stone0", "stone1"]),
  brown: mix(["ink", "wood0", "wood1", "wood1", "wood2", "wood3", "wood4"]),
  red: mix(["ink", "red0", "lamp0", "lamp0", "lamp1", "lamp2"]),
  fair: mix(["wood0", "wood1", "wood2", "wood3", "wood4", "wood5", "lamp4"]),
  moss: mix(["ink", "wood0", "green0", "wood2", "green2", "green3"]),
};
export const CLOTH = {
  blue: mix(["ink", "night0", "night1", "night2", "night3", "night4"]),
  teal: mix(["ink", "sea0", "sea1", "sea2", "sea3"]),
  green: mix(["ink", "green0", "green0", "green1", "green2", "green3"]),
  red: mix(["ink", "plum0", "red0", "red1", "red2"]),
  brown: mix(["ink", "wood0", "wood1", "wood2", "wood3", "wood4"]),
  linen: mix(["stone0", "stone1", "stone2", "stone4", "stone5", "lamp4"]),
  black: mix(["ink", "ink", "night0", "stone1", "stone2"]),
  steel: mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4", "stone4", "stone5"]),
  oil: mix(["ink", "wood1", "lamp0", "lamp1", "lamp2", "lamp3"]),
  grey: mix(["ink", "night0", "stone1", "stone2", "stone3", "stone4"]),
  plum: mix(["ink", "plum0", "plum1", "plum2", "plum3"]),
  gold: mix(["wood0", "wood2", "wood3", "lamp2", "lamp3", "lamp4"]),
};

const S = 56;
// a dark room with some lamplight in the air on the left
let bare = false; // true while cutting a figure out for a bigger picture
function room(cols, glow, gy = 16) {
  if (bare) return new Pix(S, S);
  const p = new Pix(S, S).rect(0, 0, S, S, C[cols[0]]);
  p.dither(0, 0, S, S, C[cols[1]], (x, y) => 1.5 - Math.hypot(x - 14, y - gy - 6) / 30);
  if (cols[2]) p.dither(0, 0, S, S, C[cols[2]], (x, y) => 1.5 - Math.hypot(x - 2, y - gy) / 17);
  if (glow) p.dither(0, 0, S, S, C[glow], (x, y) => 1.3 - Math.hypot(x + 5, y - gy) / 13);
  return p;
}
// The head: an outline and a landscape of brow, sockets, nose, cheekbones, lips and chin. Returns its mask.
function head(p, f, o = {}) {
  const { cx = 28, top = 9, bot = 47, w = 14, jaw = 11, chin = 5, temple = w - 1, turn = -2, ey = 26, gap = 7, ny = 34, my = 39, nose = 3.2, nw = 2.4, brow = 1.6, cheek = 1.8, socket = 2, lips = 1.1, extra = [] } = f;
  const H = bot - top, fx = cx + turn;
  const pts = [[cx, top], [cx + temple * 0.75, top + H * 0.08], [cx + temple, top + H * 0.28], [cx + w, top + H * 0.5], [cx + jaw, top + H * 0.8], [cx + chin + turn * 0.6, bot - 1], [cx - chin + turn * 0.8, bot - 1], [cx - jaw, top + H * 0.8], [cx - w, top + H * 0.5], [cx - temple, top + H * 0.28], [cx - temple * 0.75, top + H * 0.08]];
  const b = [
    [fx - gap, ey - 5, 5, 2, brow], [fx + gap, ey - 5, 5, 2, brow], [fx - gap, ey, 4.4, 2.8, -socket], [fx + gap, ey, 4.4, 2.8, -socket],
    [fx, ey - 1, 1.7, 3, nose * 0.5], [fx, ey + 3, 1.8, 3, nose * 0.7], [fx - 0.3, ny - 1.5, nw, 2.4, nose], [fx - nw - 0.8, ny, 1.6, 1.6, nose * 0.4], [fx + nw + 0.8, ny, 1.6, 1.6, nose * 0.4],
    [fx - gap - 2, ey + 7, 4, 3, cheek], [fx + gap + 2, ey + 7, 4, 3, cheek], [fx, my, 6, 4, lips], [fx, my + 4, 4, 1.2, -0.9], [fx, bot - 4, chin * 0.9, 2.4, 1.4], ...extra,
  ];
  return form(p, pts, o.skin || SKIN.fair, { r: 13, bumps: b, dith: 0.3, amb: 0.17, gain: 0.82, rim: C.night3, rimY: top + H * 0.74, ...o });
}
// rows with the shared letters: # lash, l lid, w white, s white in shade, i iris, p pupil, h glint, u under the eye, b brow
// m mouth line, r upper lip, o lower lip, k dark inside, t teeth, T teeth in shade, d shadow under the lip
const key = (o = {}) => ({ "#": C.ink, l: C.skin1, w: C.stone5, s: C.stone4, i: C.wood2, p: C.ink, h: C.white, u: C.skin1, U: C.skin0, b: C.stone4, B: C.stone2, m: C.red0, r: C.skin1, o: C.red2, k: C.ink, t: C.white, T: C.stone4, d: C.skin1, g: C.lamp3, c: C.skin2, ...o });
const EYE_L = [".#####.", "#whpis#", ".swiis.", "..uuu.."], EYE_R = [".#####.", "#shpis#", ".ssiis#", "..UUU.."];
const pair = (make) => [make(false), make(true)];
const ear = (p, x, y, skin, rx = 3, ry = 5, o = {}) => form(p, (m) => m.oval(x, y, rx, ry, 1), skin, { r: 4, bumps: [[x, y, 1.5, 3, -1.6]], ...o });
const stripe = (p, x, y, rows, c) => p.art(x, y, rows, { "#": C[c] });

export const PORTRAITS = {
  nell: (open) => {
    const p = room(["wood0", "wood1"], "wood2");
    if (!bare) for (const [x, h, c, l] of [[42, 11, "green1", "green2"], [47, 14, "sea1", "sea2"], [52, 10, "lamp0", "lamp1"]]) p.rect(x, 20 - h, 4, h, C[c]).rect(x + 1, 17 - h, 2, 3, C[c]).rect(x, 21 - h, 1, h - 2, C[l]); if (!bare) p.rect(39, 20, 17, 1, C.wood3).rect(39, 21, 17, 1, C.ink);
    form(p, [[24, 7], [21, 1], [28, -3], [35, 0], [34, 7]], HAIR.silver, { r: 6, tex: strands(1.2, 1.7, 0.1) });
    form(p, [[13, 21], [15, 9], [27, 3], [40, 8], [44, 20], [43, 32], [39, 37], [18, 37], [13, 31]], HAIR.silver, { r: 9, tex: strands(0.2, 1.6, 0.09), rim: C.night4 });
    form(p, [[22, 40], [34, 40], [36, 56], [20, 56]], SKIN.fair, { r: 6, gain: 0.5 });
    const k = key({ b: C.stone4, B: C.stone2, i: C.wood1 });
    head(p, { w: 13.5, jaw: 12, chin: 5.5, top: 10, bot: 48, nose: 2.8, extra: [[18.5, 37, 1, 3.6, -1.5], [33, 37, 1, 3.6, -1.5], [15.5, 42, 3, 3, 1], [36, 42, 3, 3, 1]] });
    form(p, [[12, 24], [13, 10], [26, 6], [23, 12], [17, 16], [15, 24], [14, 32]], HAIR.silver, { r: 5, tex: strands(0.6, 1.8, 0.1) });
    form(p, [[25, 6], [38, 8], [44, 20], [42, 33], [39, 22], [34, 14]], HAIR.silver, { r: 5, tex: strands(-0.6, 1.8, 0.1), rim: C.night4 });
    p.line(17, 14, 15, 20, C.stone5).line(16, 33, 17, 40, C.stone4).line(42, 33, 41, 41, C.stone2);
    // brows go up in the middle: she hopes it'll be all right
    p.art(15, 20, ["....bbb", ".bbb...", "b......"], k).art(30, 20, ["BBB....", "...BBB.", "......B"], k);
    p.art(16, 25, [".#####.", "#whpis#", "#wiiiw.", ".uwwwu.", "..uuu.."], k).art(30, 25, [".#####.", "#shpis#", ".siiis#", ".UsssU.", "..UUU.."], k);
    p.line(20, 16, 24, 15, C.skin3).line(19, 18, 25, 17, C.skin3).line(28, 15, 33, 16, C.skin1).line(28, 17, 34, 18, C.skin1); // and the years
    p.line(14, 25, 13, 24, C.skin2).line(14, 27, 13, 28, C.skin2).line(17, 31, 21, 31, C.skin2).line(38, 25, 39, 24, C.skin0).line(38, 27, 39, 28, C.skin0).line(31, 31, 35, 31, C.skin0);
    if (open) p.art(20, 38, ["...rr.rr...m", "mmmmmmmmmmmm", ".mtttkttTTm.", "..mttkttTm..", "...okkkko...", "....oooo....", ".....dd....."], { ...k, o: C.red3 });
    else p.art(20, 38, ["m...rr.rr..m", ".mm......mm.", "...mmmmmm...", "....oooo....", ".....dd....."], { ...k, o: C.red3 });
    form(p, [[4, 60], [7, 50], [18, 45], [27, 55], [38, 46], [50, 50], [54, 60]], CLOTH.red, { r: 7 });
    form(p, [[16, 46], [19, 44], [28, 53], [37, 45], [40, 47], [29, 58]], CLOTH.linen, { r: 3 }); form(p, [[25, 51], [31, 51], [33, 60], [24, 60]], CLOTH.linen, { r: 3, gain: 0.7 });
    return p;
  },
  barman: (open) => {
    const p = room(["wood0", "wood1"], "wood2");
    p.rect(0, 13, 56, 1, C.wood3).rect(0, 14, 56, 1, C.ink);
    for (const [x, h, c, l] of [[1, 8, "sea2", "sea3"], [6, 10, "lamp0", "lamp2"], [46, 9, "sea1", "sea2"], [51, 11, "green0", "green2"]]) p.rect(x, 13 - h, 4, h, C[c]).rect(x, 14 - h, 1, h - 1, C[l]).rect(x + 1, 11 - h, 2, 2, C[c]);
    const sk = SKIN.ruddy;
    form(p, [[-2, 60], [0, 50], [14, 43], [42, 43], [56, 49], [58, 60]], CLOTH.linen, { r: 9 }); form(p, [[9, 60], [12, 47], [20, 45], [36, 45], [45, 47], [48, 60]], CLOTH.green, { r: 6 });
    form(p, [[16, 38], [41, 38], [42, 52], [28, 55], [15, 52]], sk, { r: 7, gain: 0.45 });
    ear(p, 10, 27, sk, 3, 5); ear(p, 46, 27, sk, 3, 5);
    form(p, [[10, 24], [10, 13], [16, 8], [40, 8], [46, 14], [46, 24], [42, 28], [14, 28]], HAIR.dark, { r: 5, tex: strands(0.1, 1.9, 0.08) });
    head(p, { w: 17, temple: 14, jaw: 17, chin: 10, top: 5, bot: 50, ey: 25, gap: 7.5, ny: 34, my: 41, nose: 4, nw: 3.4, cheek: 2.2, extra: [[13, 41, 5, 5, 1.6], [40, 41, 5, 5, 1.6], [27, 48, 8, 1.2, -1], [17, 38, 1.2, 4, -1], [35, 38, 1.2, 4, -1]] }, { skin: sk });
for (let y = 37; y < 50; y++) for (let x = 9; x < 45; x++) if (Math.hypot(x - 26, (y - 33) * 1.3) > 8) { const c = p.get(x, y); if (c === C.skin4) p.px(x, y, C.skin3); else if (c === C.skin3) p.px(x, y, (x * 5 + y * 3) % 7 < 3 ? C.skin2 : c); else if (c === C.skin2 && (x * 5 + y * 3) % 7 < 2) p.px(x, y, C.skin1); }
    form(p, [[9, 22], [9, 13], [14, 9], [14, 17], [12, 25]], HAIR.brown, { r: 4, tex: strands(0.1, 2, 0.1) });
    const k = key({ b: C.wood1, B: C.wood0, i: C.night2, l: C.skin2, r: C.skin1, o: C.skin2 });
    p.art(13, 19, ["....bbbb", ".bbbbbb.", "bbb....."], k).art(30, 19, ["BBBB....", ".BBBBBB.", ".....BBB"], k);
    p.art(15, 24, ["..lll...", ".lllll..", "#######.", "#whpis#.", ".uwwwu..", "u.....u.", ".uuuuu.."], k).art(30, 24, ["..rrr...", ".rrrrr..", "#######.", "#shpis#.", ".UsssU..", "U.....U.", ".UUUUU.."], k);
    form(p, [[25, 36], [32, 38], [37, 42], [35, 44], [25, 41], [15, 44], [13, 42], [18, 38]].map(([x, y]) => [x, y + (open ? -1 : 0)]), HAIR.brown, { r: 3, tex: strands(1, 1.5, 0.1) });
    if (open) p.art(19, 41, ["..............", ".mkkkttTkkkm..", "..mkkkkkkkm...", "...mookkom....", "....oooo......", ".....ddd......"], { ...k, o: C.red2 });
    else p.art(18, 42, ["..mmm...mmm...", "....mmmmm.....", "...oooooo.....", ".....dddd....."], { ...k, o: C.skin3 });
    form(p, [[13, 60], [15, 51], [28, 55], [42, 51], [44, 60]], CLOTH.linen, { r: 4 });
    form(p, [[2, 60], [3, 48], [9, 45], [14, 49], [13, 60]], CLOTH.linen, { r: 4, tex: strands(0.2, 1.2, 0.08) });
    return p;
  },
  wren: (open, day) => {
    const p = room(["ink", "night0", "stone0"]);
    if (!bare) for (let y = 3; y < 56; y += 9) { p.rect(0, y, 56, 1, C.ink); for (let x = (y % 2) * 8 + 4; x < 56; x += 15) p.rect(x, y, 1, 9, C.ink); }
    const T = CLOTH.teal, o = day ? { light: [-0.6, -0.4, 0.7], amb: 0.36, gain: 0.66 } : { light: [-0.9, -0.3, 0.4], amb: 0, gain: 1 }, H = HAIR.black;
    form(p, [[13, 24], [12, 11], [22, 3], [36, 4], [44, 13], [44, 30], [40, 40], [35, 36], [18, 34]], H, { r: 8, ...o, gain: 1.1, tex: strands(0.3, 1.5, 0.08) });
    form(p, [[23, 40], [33, 40], [35, 56], [21, 56]], SKIN.fair, { r: 5, ...o, gain: 0.7 });
    form(p, [[3, 60], [8, 50], [20, 45], [27, 55], [36, 46], [50, 51], [54, 60]], T, { r: 6, ...o }); form(p, [[14, 52], [15, 43], [21, 42], [27, 55], [20, 58]], T, { r: 4, ...o }); form(p, [[40, 52], [40, 43], [35, 42], [28, 55], [36, 58]], T, { r: 4, ...o });
    head(p, { w: 12, temple: 12, jaw: 9, chin: 3.2, top: 9, bot: 49, nose: 3.4, nw: 1.8, cheek: 3, my: 40, gap: 6.5, extra: [[17, 39, 3, 4, -1.8]] }, { ...o, rim: C.night2 });
    const k = key({ b: C.night0, B: C.ink, i: C.green2, s: C.stone2, U: C.red0 });
    form(p, [[12, 27], [12, 11], [22, 3], [36, 4], [42, 12], [38, 15, 1], [33, 12], [31, 18, 1], [27, 13], [23, 21, 1], [21, 14], [17, 22, 1], [16, 17], [14, 31, 1]], H, { r: 5, ...o, gain: 1.15, amb: 0.1, tex: strands(0.5, 1.8, 0.1) });
    p.art(16, 20, ["...bbbb", ".bbb...", "b......"], k).art(29, 22, ["#......", ".####..", "....##."], k); // one brow says so
    p.art(16, 25, [".######", "#whpis#", ".wiiiu.", "..uuu.."], k).art(29, 25, ["#####.", "#hpis#", ".siiU.", "..UU.."], day ? { ...k, s: C.stone4 } : { ...k, h: C.stone5, s: C.stone2, i: C.green1 });
    if (open) p.art(19, 38, ["m...........", "mmm.rrrr....", ".mkttttkm...", "..mkkkkm....", "...ooo......", "....dd......"], k);
    else p.art(18, 38, ["m..........", ".mm..rrr...", "...mmmmmmm.", "....ooo....", ".....dd...."], k);
    if (!bare) for (const x of [3, 49]) p.rect(x, 0, 5, 56, C.ink).rect(x + 1, 0, 3, 56, C.stone1).rect(x + 1, 0, 1, 56, x < 9 ? C.lamp1 : C.stone2);
    return p;
  },
  warder: (open) => {
    const p = room(["ink", "night0", "wood0"], "lamp0", 52); const o = { light: [-0.45, 0.62, 0.62], amb: 0.06, gain: 0.95 }, sk = SKIN.ruddy;
    form(p, [[-2, 60], [1, 50], [15, 45], [41, 45], [55, 50], [58, 60]], CLOTH.blue, { r: 8, ...o });
    form(p, [[17, 40], [40, 40], [42, 54], [15, 54]], CLOTH.blue, { r: 5, ...o });
    ear(p, 12, 28, sk, 2, 5, o); ear(p, 45, 28, sk, 2, 5, o);
    head(p, { w: 16, temple: 15, jaw: 15, chin: 9, top: 6, bot: 50, ey: 25, gap: 7, ny: 33, my: 41, nose: 4.2, nw: 3.2, cheek: 2.6, socket: 2.6, extra: [[12, 40, 4, 5, 1.4], [40, 40, 4, 5, 1.4]] }, { skin: sk, ...o, rim: C.night2 });
    form(p, [[11, 21], [11, 14], [15, 12], [15, 25], [12, 31]], HAIR.brown, { r: 3, ...o }); form(p, [[41, 12], [45, 14], [45, 30], [42, 26]], HAIR.brown, { r: 3, ...o });
    const k = key({ b: C.wood2, B: C.wood1, i: C.night2, l: C.skin2, w: C.stone5 });
    p.art(14, 20, ["bbbb....", "bbbbbbb.", "....bbbb"], k).art(30, 20, ["....BBBB", ".BBBBBBB", "BBBB...."], k);
    p.art(16, 24, [".#####.", "#whpis#", ".wwiws.", "..ccc.."], k).art(30, 24, [".#####.", "#shpis#", ".ssiss.", "..UUU.."], k);
    if (open) p.rect(19, 40, 14, 7, C.ink).rect(20, 45, 12, 2, C.red1).rect(22, 47, 8, 1, C.red2); else p.rect(21, 44, 10, 1, C.red0).rect(22, 45, 8, 1, C.red2);
    // the moustache came first and the man was built behind it
    form(p, [[26, 35], [31, 35], [38, 39], [45, 38], [46, 42], [39, 46], [31, 44], [26, 42], [20, 44], [12, 46], [6, 42], [7, 38], [14, 39], [21, 35]].map(([x, y]) => [x, y - (open ? 1 : 0)]), HAIR.brown, { r: 5, ...o, amb: 0.12, tex: strands(1, 1.5, 0.12) });
    form(p, [[10, 15], [8, 5], [16, -1], [28, -3], [42, -1], [49, 5], [46, 15], [28, 12]], CLOTH.blue, { r: 7, ...o });
    form(p, [[10, 11], [28, 9], [46, 11], [46, 15], [28, 13], [10, 15]], CLOTH.gold, { r: 2, ...o });
    form(p, [[8, 16], [18, 13], [28, 12], [39, 13], [48, 16], [40, 19], [28, 18], [16, 19]], CLOTH.black, { r: 3, ...o, gain: 1.2 });
    form(p, (m) => m.oval(27, 5, 4, 4, 1), CLOTH.gold, { r: 3, ...o }); p.rect(26, 4, 3, 3, C.lamp0);
    for (const y of [50, 54]) p.rect(27, y, 2, 2, C.lamp3).px(28, y, C.lamp1);
    p.dither(0, 44, 16, 12, C.lamp2, (x, y) => 0.9 - Math.hypot(x, y - 56) / 11);
    return p;
  },
  tall: (open) => {
    const p = room(["ink", "night0", "night1"], "wood1"); const sk = SKIN.fair;
    p.rect(44, 0, 1, 56, C.ink).rect(51, 0, 1, 56, C.ink);
    form(p, [[5, 60], [9, 53], [20, 49], [36, 49], [48, 53], [52, 60]], CLOTH.brown, { r: 6 });
    ear(p, 15, 24, sk, 3, 5); ear(p, 41, 24, sk, 3, 5);
    head(p, { w: 12.5, temple: 11, jaw: 12, chin: 5, top: 3, bot: 53, ey: 20, gap: 6, ny: 28, my: 38, nose: 3.6, nw: 2, cheek: 3, lips: 2.2, extra: [[13, 34, 2, 4, 1.4], [39, 34, 2, 4, 1.4]] }, { skin: sk });
    const k = key({ b: C.wood1, B: C.wood0, i: C.sea2 });
    p.art(16, 14, ["..bbbb.", "bb....b"], k).art(29, 14, [".BBBB..", "B....BB"], k);
    p.art(17, 19, [".#####", "#whpi#", "uuuuu.", ".u.u.."], k).art(29, 19, ["#####.", "#hpis#", ".UUUUU", "..U.U."], k);
    if (open) p.art(16, 32, ["m..................m", "mrrrrrrrrrrrrrrrrrrm", ".mtTttTggTttTttTsTm.", ".mtTttTggTttTttTsTm.", ".mkkkkkkkkkkkkkkkkm.", "..mkkkkkkkkkkkkkkm..", "..mkkkRRRRRRkkkkkm..", "...mkRRRRRRRRkkkm...", "...mTTtttttTTTkkm...", "....mmTTTTTTTmm.....", ".....ooooooooo......", ".......ddddd........"], { ...k, R: C.red2 });
    else p.art(16, 33, ["m..................m", "mmrrrrrrrrrrrrrrrrmm", ".mtTttTggTttTttTsTm.", ".mtTttTggTttTttTsTm.", "..mTttTttTttTttTsm..", "...mmtTttTttTttmm...", ".....mmmmmmmmm......", "......oooooooo......", ".......ddddd........"], k);
    form(p, [[21, 45], [25, 43 + (open ? 1 : 0)], [30, 45], [28, 54], [25, 56], [22, 53]], HAIR.brown, { r: 3, tex: strands(0, 1.6, 0.1) });
    form(p, [[10, 10], [12, 7], [27, 9], [44, 5], [47, 8], [40, 12], [27, 14], [14, 13]], CLOTH.black, { r: 3, gain: 1.1 });
    form(p, [[14, 9], [14, -2], [24, -5], [38, -4], [41, 7], [28, 10]], CLOTH.black, { r: 6, gain: 1.1, rim: C.night3 });
    p.art(15, 6, ["rrr........................", "rrrrrrrrrrrrrrrrrrrrrrrrrr.", "...rrrrrrrrrrrrrrrrrrr....."], { r: C.red1 });
    form(p, [[14, 52], [20, 49], [28, 53], [37, 49], [43, 53], [38, 60], [18, 60]], CLOTH.red, { r: 4, tex: strands(0.8, 1.2, 0.12) });
    return p;
  },
  short: (open) => {
    const p = room(["ink", "night0", "night1"], "wood1"); const sk = SKIN.tan;
    form(p, [[-4, 60], [-2, 48], [12, 42], [44, 42], [58, 48], [60, 60]], CLOTH.grey, { r: 9 });
    form(p, [[11, 36], [45, 36], [48, 52], [28, 56], [8, 52]], sk, { r: 8, gain: 0.55 });
    ear(p, 9, 32, sk, 2, 4); ear(p, 47, 32, sk, 2, 4);
    head(p, { w: 17.5, temple: 15, jaw: 17, chin: 11, top: 10, bot: 53, ey: 30, gap: 7, ny: 39, my: 46, nose: 4.4, nw: 3.4, brow: 3.4, socket: 3.2, cheek: 2.4, extra: [[24.5, 34, 1.6, 2.4, 1.6], [28, 36, 1.4, 1.6, -1.6], [14, 46, 4, 4, 1.8], [40, 46, 4, 4, 1.8]] }, { skin: sk, amb: 0.12 });
    for (let y = 42; y < 54; y++) for (let x = 10; x < 46; x++) { const c = p.get(x, y); if (Math.hypot(x - 26, (y - 40) * 1.3) > 9 && (x * 5 + y * 3) % 7 < 2) p.px(x, y, c === C.skin3 ? C.skin2 : c === C.skin2 ? C.skin1 : c); } // yesterday's razor
    const k = key({ b: C.wood1, B: C.wood0, i: C.night4, w: C.stone4, s: C.stone3 });
    p.art(12, 25, ["bbbbbb....", ".bbbbbbbb.", "......bbbb"], k).art(29, 25, ["....BBBBBB", ".BBBBBBBB.", "BBBB......"], k);
    // he looks. that's all he does
    p.art(15, 29, open ? ["#######", "#sipis#", ".uuuuu."] : [".######", "#whpis#", "#siiis.", ".uuuu.."], k).art(30, 29, open ? ["#######", "#sipis#", ".UUUUU."] : ["######.", "#shpis#", ".siiis#", "..UUUU."], k);
    p.art(18, 45, open ? [".............m", ".mmmmmmmmmmmm.", "m..oooooooo...", "....dddddd...."] : ["..............", "mmmmmmmmmmmmmm", "...oooooooo...", "....dddddd...."], { ...k, o: C.skin2 });
    p.line(38, 24, 41, 38, C.skin3).line(39, 24, 42, 38, C.skin0);
    form(p, [[11, 26], [11, 17], [15, 15], [15, 24], [13, 33]], HAIR.brown, { r: 3 }); form(p, [[43, 15], [46, 18], [46, 33], [43, 26]], HAIR.dark, { r: 3 });
    form(p, [[9, 20], [8, 10], [17, 3], [36, 2], [48, 9], [48, 20], [28, 17]], CLOTH.brown, { r: 7 }); form(p, [[7, 22], [12, 16], [27, 14], [44, 16], [49, 22], [40, 21], [28, 20], [14, 22]], CLOTH.brown, { r: 3 });
    form(p, [[3, 60], [6, 50], [16, 52], [28, 55], [40, 52], [51, 49], [54, 60]], CLOTH.red, { r: 4, tex: strands(1.3, 1.1, 0.08) });
    return p;
  },
  marrow: (open) => {
    const p = room(["ink", "green0", "sea1"], "green1", 26); const o = { light: [-0.7, 0.1, 0.65], amb: 0.1, gain: 0.95 }, sk = SKIN.green;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) p.rect(43 + i * 8, 1 + j * 9, 7, 8, C.green0).rect(43 + i * 8, 1 + j * 9, 7, 1, C.green1).rect(45 + i * 8, 4 + j * 9, 3, 1, C.green2).rect(45 + i * 8, 5 + j * 9, 3, 1, C.ink);
    form(p, [[4, 60], [8, 51], [20, 46], [36, 46], [48, 51], [52, 60]], mix(["ink", "green0", "sea1", "sea2", "sea4", "foam"]), { r: 6, ...o, gain: 0.8 }); form(p, [[12, 60], [14, 50], [21, 47], [35, 47], [42, 50], [44, 60]], CLOTH.plum, { r: 5, ...o, gain: 0.85 });
    form(p, [[21, 40], [35, 40], [36, 54], [20, 54]], sk, { r: 5, ...o, gain: 0.7 });
    ear(p, 15, 27, sk, 2, 4, o); ear(p, 41, 27, sk, 2, 4, o);
    const H = mix(["ink", "ink", "ink", "green0", "sea1", "sea2"]);
    form(p, [[14, 24], [14, 10], [27, 4], [40, 9], [42, 24], [28, 30]], H, { r: 6, ...o });
    head(p, { w: 12.5, temple: 12.5, jaw: 9.5, chin: 4, top: 8, bot: 48, nose: 3.4, nw: 1.7, cheek: 2.6, my: 40, gap: 6.5, extra: [[17, 38, 2.4, 4, -1.4], [35, 38, 2.4, 4, -1.4]] }, { skin: sk, ...o, rim: C.sea1 });
    form(p, [[14, 24, 1], [13, 11], [24, 4], [25, 10], [17, 14]], H, { r: 4, ...o, light: [-0.7, -0.5, 0.5], gain: 1.2, tex: strands(0.9, 1.6, 0.1) }); form(p, [[26, 10], [25, 4], [38, 7], [43, 14], [42, 25, 1], [38, 14]], H, { r: 4, ...o, light: [-0.7, -0.5, 0.5], gain: 1.2, tex: strands(-0.9, 1.6, 0.1) });
    const k = key({ b: C.green0, B: C.ink, i: C.sea2, w: C.foam, s: C.sea4, u: C.ogre1, U: C.green0, r: C.ogre1, o: C.ogre2, d: C.ogre1, m: C.ink, t: C.foam, T: C.sea4 });
    p.art(16, 19, [".bbbbbb", "b......"], k).art(29, 19, ["BBBBBB.", "......B"], k);
    p.art(16, 24, [".#####.", "swhpis.", ".uiiiu."], k).art(29, 24, [".#####.", ".shpis.", ".UiiiU."], k);
    // round glasses; the far lens is only lamp
    const ring = ["..ggggg..", ".g.....g.", "g.......g", "g.......g", "g.......g", "g.......g", ".g.....g.", "..ggggg.."];
    p.art(15, 21, ring, { g: C.green3 }).art(28, 21, ring, { g: C.green1 }).rect(24, 24, 4, 1, C.green2).line(37, 25, 41, 24, C.green1);
    p.art(28, 21, ["..ggggg..", ".gfffaag.", "gfffaaaag", "gffaaaa.g", "gfaaa...g", "gaa.....g", ".g.....g.", "..ggggg.."], { g: C.green2, f: C.foam, a: C.sea4 });
    if (open) p.art(20, 38, ["............", ".rrrr.rrrr..", ".mttttTTkkm.", "..mkkkkkkm..", "...oooooo...", "....dddd...."], k);
    else p.art(20, 38, ["...........m", ".rrrr.rrrr..", "mmmmmmmmmmm.", "...oooooo...", "....dddd...."], k);
    const L = mix(["green0", "sea1", "sea2", "sea4", "foam", "white"]);
    form(p, [[17, 48], [19, 43, 1], [27, 52], [36, 43, 1], [38, 48], [28, 57]], L, { r: 3, ...o });
    form(p, [[24, 52], [28, 51], [32, 52], [35, 60], [21, 60]], mix(["ink", "green0", "sea1", "sea2"]), { r: 3, ...o }); p.rect(27, 54, 2, 2, C.lamp3);
    return p;
  },
  odd: (open) => {
    const p = room(["night0", "night1", "night2"], "wood1"); const sk = SKIN.ruddy;
    for (let i = 0; i < 9; i++) { const x = 40 + ((i * 7) % 16), y = (i * 13) % 50; p.line(x, y, x - 1, y + 4, C.night2); }
    form(p, [[0, 60], [3, 50], [16, 44], [40, 44], [53, 50], [57, 60]], CLOTH.oil, { r: 8 });
    form(p, [[13, 30], [10, 15], [28, 8], [46, 15], [43, 32]], CLOTH.oil, { r: 5, gain: 0.5 });
    ear(p, 13, 28, sk, 2, 4);
    head(p, { w: 14.5, jaw: 13, chin: 7, top: 9, bot: 48, ey: 25, ny: 33, my: 40, nose: 4.2, nw: 3.2, cheek: 2.8, extra: [[13, 28, 1, 3, -1]] }, { skin: sk });
    p.rect(24, 32, 3, 2, C.red3).rect(25, 34, 3, 1, C.red2);
    const k = key({ b: C.white, B: C.stone4, i: C.sea2, r: C.stone4 });
    p.art(16, 25, ["#######", "#hpiss#", ".uuuuu."], k).art(30, 25, ["#######", "#hpis#.", ".UUUUU."], k);
    p.line(13, 25, 11, 23, C.skin1).line(13, 27, 11, 28, C.skin1).line(38, 27, 40, 28, C.skin0).line(17, 30, 21, 30, C.skin2).line(31, 30, 36, 30, C.skin0);
    form(p, [[13, 23], [17, 19], [24, 21], [24, 24], [17, 23]], HAIR.white, { r: 2 }); form(p, [[29, 21], [36, 19], [40, 23], [36, 23], [29, 24]], HAIR.silver, { r: 2 });
    form(p, [[12, 31], [17, 36], [26, 35], [35, 36], [42, 31], [43, 42], [38, 52], [28, 57], [18, 53], [12, 43]], HAIR.white, { r: 10, gain: 0.8, tex: strands(0.05, 1.5, 0.11), rim: C.stone3 });
    if (open) p.art(20, 40, [".kkkkkkkkkk.", "kkttkktTkkkk", ".kkkRRRRkkk.", "..kkkkkkkk.."], { ...k, R: C.red2 }); else p.art(20, 41, ["k..........k", ".kkkkkkkkkk.", "...oooooo..."], { ...k, k: C.wood1 });
    form(p, [[14, 40], [19, 36], [26, 36], [33, 36], [38, 40], [32, 40], [26, 39], [20, 40]], HAIR.white, { r: 3, tex: strands(0.6, 1.5, 0.12) });
    form(p, [[14, 16], [15, 4], [27, -2], [40, 3], [43, 16]], CLOTH.oil, { r: 9 });
    form(p, [[4, 21], [10, 14], [28, 12], [46, 14], [53, 22], [47, 21], [28, 18], [11, 22]], CLOTH.oil, { r: 3 });
    p.line(28, 0, 28, 11, C.lamp0);
    return p;
  },
  girl: (open) => {
    const p = room(["night0", "night1", "night2"], "wood1"); const H = HAIR.red;
    form(p, [[12, 34], [10, 16], [18, 7], [30, 5], [42, 10], [45, 24], [43, 38]], H, { r: 8, tex: strands(0.2, 1.5, 0.08) });
    form(p, [[8, 60], [12, 52], [22, 48], [34, 48], [44, 52], [47, 60]], CLOTH.linen, { r: 6 }); form(p, [[15, 60], [18, 51], [23, 49], [28, 54], [34, 49], [38, 51], [41, 60]], CLOTH.green, { r: 4 });
    form(p, [[23, 42], [33, 42], [34, 52], [22, 52]], SKIN.fair, { r: 5, gain: 0.55 });
    head(p, { w: 15, temple: 14, jaw: 13, chin: 5, top: 9, bot: 48, ey: 30, gap: 7, ny: 36, my: 41, nose: 1.7, nw: 1.8, brow: 0.8, socket: 1.2, cheek: 2, lips: 1 }, { amb: 0.27, gain: 0.72 });
    p.rect(15, 35, 4, 1, C.red3).rect(14, 36, 6, 1, C.red3).rect(35, 36, 4, 1, C.skin1);
    form(p, [[11, 30, 1], [10, 16], [19, 7], [30, 5], [41, 10], [45, 24], [43, 32, 1], [40, 21], [36, 21, 1], [28, 20], [24, 22, 1], [17, 21], [14, 25]], H, { r: 7, tex: strands(0.05, 1.9, 0.1) });
    const k = key({ b: C.lamp0, B: C.red0, i: C.green2, w: C.white, s: C.stone5, u: C.skin2, U: C.skin1 });
    p.art(16, 24, ["bbbbbb"], k).art(30, 24, ["BBBBBB"], k);
    const E = [".#####.", "#whhpi#", "#whppi#", "#wippi#", ".wiiis.", "..uuu.."]; p.art(15, 27, E, k).art(30, 27, [".#####.", "#shhpi#", "#shppi#", "#sippi#", ".siiis.", "..UUU.."], k);
    if (open) p.art(23, 41, [".rrrr.", "mkttkm", "mkkkkm", ".oooo.", "..dd.."], k); else p.art(22, 41, [".rr.rr..", "mmmmmmm.", "..ooo...", "...dd..."], k);
    // plaits
    for (const [x, d] of [[9, 0], [45, 1]]) { for (let i = 0; i < 4; i++) form(p, (m) => m.oval(x + (i & 1), 35 + i * 4, 3, 3, 1), H, { r: 3, tex: () => (d ? -0.12 : 0.05) }); p.rect(x - 2, 49, 6, 2, d ? C.night3 : C.night4).px(x - 2, 49, C.mist); form(p, [[x - 2, 51], [x + 3, 51], [x + 2, 58], [x - 1, 58]], H, { r: 2 }); }
    // the cat, in its hat
    form(p, [[29, 60], [29, 50], [30, 41, 1], [35, 44], [41, 44], [46, 41, 1], [47, 50], [48, 60]], mix(["ink", "stone0", "stone1", "stone2", "stone3", "stone4"]), { r: 7 });
    p.rect(31, 44, 2, 3, C.lamp1).rect(44, 44, 1, 3, C.lamp0);
    form(p, [[33, 46], [34, 39], [38, 37], [42, 39], [43, 46], [38, 45]], CLOTH.red, { r: 4, amb: 0.3 }); p.rect(34, 44, 9, 2, C.lamp3).rect(40, 44, 3, 2, C.lamp1); form(p, (m) => m.oval(38, 36, 2, 2, 1), HAIR.white, { r: 2 });
    p.art(32, 47, [".ggg...ggg.", "ggkgg.ggkgg", ".gkg...gkg.", "...........", "...WnnnW...", "..WWWnWWW..", "..WWW.WWW.."], { g: C.green3, k: C.ink, n: C.red3, W: C.white }).rect(26, 52, 4, 1, C.stone4).rect(26, 54, 4, 1, C.stone4).rect(46, 52, 4, 1, C.stone3).rect(46, 54, 4, 1, C.stone3);
    return p;
  },
  foreman: (open) => {
    const p = room(["night0", "night1", "night2"], "wood1"); const sk = SKIN.dark, H = HAIR.black;
    form(p, [[-3, 60], [0, 49], [14, 44], [42, 44], [55, 50], [58, 60]], CLOTH.linen, { r: 8 }); form(p, [[8, 60], [11, 47], [20, 45], [36, 45], [44, 47], [46, 60]], CLOTH.oil, { r: 7, gain: 0.75 });
    form(p, [[38, 60], [36, 44], [46, 36], [60, 36], [60, 60]], CLOTH.linen, { r: 7, tex: strands(0.8, 2, 0.05) }); p.line(46, 38, 43, 46, C.stone2);
    ear(p, 12, 27, sk, 3, 5); ear(p, 45, 27, sk, 2, 5);
    form(p, [[11, 24], [11, 14], [28, 9], [45, 14], [45, 27], [40, 34], [14, 32]], H, { r: 5 });
    const D = open ? 3 : 0;
    head(p, { w: 15.5, temple: 14, jaw: 14, chin: 8, top: 7, bot: 48 + D, ey: 24, ny: 32, my: 40, nose: 4, nw: 3, brow: 2.6, cheek: 2.6 }, { skin: sk });
    form(p, [[12, 26], [15, 34], [20, 37], [26, 36], [33, 37], [39, 34], [44, 26], [44, 40], [39, 50 + D], [28, 54 + D], [17, 51 + D], [11, 40]], H, { r: 8, gain: 1.05, tex: strands(0.3, 1.4, 0.12), rim: C.night2 });
    const k = key({ b: C.ink, B: C.ink, i: C.wood3, u: C.wood1, U: C.wood0, r: C.skin0, d: C.ink, o: C.red1 });
    p.art(14, 17, ["bbb......", "bbbbbb...", "..bbbbbb.", ".....bbbb"], k).art(29, 17, ["......BBB", "...BBBBBB", ".BBBBBB..", "BBBB....."], k); p.line(25, 19, 25, 22, C.skin0).line(27, 19, 27, 22, C.wood1);
    p.art(16, 23, ["#######", "#whpis#", ".uiiuu.", "..uuu.."], k).art(30, 23, ["#######", "#shpis#", ".UiiUU.", "..UUU.."], k);
    if (open) p.art(18, 37, ["..kkkkkkkkkkk...", ".kkttttttTTTkk..", ".kttttttttTTTkk.", ".kkkkkkkkkkkkkk.", ".kkkkkkkkkkkkkk.", ".kkkRRRRRRRkkkk.", "..kkRRRRRRRRkk..", "..kkttttTTTkkk..", "...oooooooook...", ".....ooooo......"], { ...k, R: C.red2 });
    else p.art(19, 40, ["..rrrrrrrrr...", "mmmmmmmmmmmmm.", "m..ooooooo..m."], k);
    form(p, [[10, 18], [9, 8], [18, 1], [34, -1], [47, 6], [47, 16], [28, 12]], CLOTH.grey, { r: 6, tex: (x, y) => ((x + y) % 5 === 0 || (x - y + 60) % 5 === 0 ? -0.07 : 0) });
    form(p, [[5, 20], [9, 14], [25, 11], [40, 13], [44, 16], [28, 16], [14, 20]], CLOTH.grey, { r: 3 });
    p.dither(4, 47, 34, 9, C.stone5, (x, y) => (Math.sin(x * 0.5) + Math.sin(y * 1.3 + x * 0.3) > 1.35 ? 0.7 : 0), true); // salt gets into everything
    return p;
  },
  eel: (open) => {
    const p = room(["ink", "sea0", "sea1"], "wood1", 20), G = mix(["ink", "ink", "sea0", "sea0", "sea1", "ogre1", "ogre2", "ogre3"]), o = { gain: 0.92, amb: 0.08, dith: 0.3 };
    const mottle = (x, y) => (Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 0.8 - x * 0.35) > 1.05 ? -0.2 : 0);
    for (let i = 0; i < 8; i++) { p.frame(4, i * 8 - 4, 5, 7, C.stone1).rect(4, i * 8 - 4, 1, 7, C.stone2); p.rect(6, i * 8 + 2, 1, 4, C.stone2); } // the gate chain
    form(p, [[60, 34], [46, 36], [30, 44], [22, 60], [60, 62]], G, { ...o, r: 12, tex: mottle });
    form(p, [[60, -2], [44, 1], [33, 6], [30, 10], [44, 12], [60, 8]], CLOTH.teal, { r: 4, tex: strands(1.2, 1.4, 0.12) }); // fin
    form(p, [[62, 4], [46, 5], [34, 8], [32, 30], [44, 44], [62, 48]], G, { ...o, r: 14, tex: mottle, bumps: [[47, 30, 2, 8, -2.5], [52, 32, 2, 8, -2.5]] });
    const D = open ? 7 : 0; // it turns its head to the light
    if (open) form(p, [[46, 24], [24, 26], [12, 27], [14, 38], [28, 42], [46, 40]], mix(["ink", "red0", "red1", "red2"]), { r: 6, amb: 0, gain: 0.8 });
    form(p, [[50, 30], [38, 30 + D * 0.4], [22, 31 + D], [12, 29 + D], [11, 33 + D], [18, 39 + D], [34, 41 + D * 0.8], [50, 42]], G, { ...o, r: 7, tex: mottle });
    const U = open ? 3 : 0;
    form(p, [[52, 6], [40, 5], [28, 6 - U], [17, 11 - U], [9, 18 - U], [7, 24 - U], [10, 28 - U], [22, 29 - U], [36, 29], [50, 34]], G, { ...o, r: 12, tex: mottle, bumps: [[22, 12 - U, 5, 3, 2], [10, 20 - U, 3, 2, 1]] });
    if (!open) p.line(9, 29, 22, 31, C.ink).line(22, 31, 34, 30, C.ink).line(34, 30, 43, 25, C.ink);
    for (let i = 0; i < 8; i++) { const x = 10 + i * 4, y = open ? 26 + (i > 4 ? i - 4 : 0) : 29 + (i > 1 ? 1 : 0), n = open ? 5 - (i >> 2) : 2; p.line(x, y, x + 1, y + n, C.white).line(x + 1, y, x + 1, y + (n >> 1), C.sea4); if (open && i < 6) p.line(x + 2, 31 + D, x + 2, 27 + D, C.sea4); }
    p.oval(23, 16 - U, 5, 5, C.ink); form(p, (m) => m.oval(23, 16 - U, 4, 4, 1), mix(["lamp1", "lamp2", "lamp3", "lamp4", "lamp4"]), { r: 5 }); p.oval(22, 16 - U, 2, 2, C.ink).rect(20, 14 - U, 2, 2, C.white);
    p.rect(8, 17 - U, 2, 3, C.ink).rect(7, 15 - U, 2, 2, C.ogre2).px(13, 14 - U, C.ink).px(14, 14 - U, C.ink);
    for (let i = 0; i < 5; i++) { const x = 1 + i * 11, y = 49 + ((i * 3) % 6); p.rect(x, y, 9, 1, C.sea2).rect(x + 2, y, 4, 1, C.sea4); }
    return p;
  },
};
export const cutout = (name, open = false, how) => { bare = true; try { return PORTRAITS[name](open, how); } finally { bare = false; } };
export const FACES = {};
const lazy = (o, k, f) => { let v; Object.defineProperty(o, k, { enumerable: true, get: () => (v ??= f()) }); };
for (const k of Object.keys(PORTRAITS)) lazy(FACES, k, () => pair(PORTRAITS[k]));
lazy(FACES, "friend", () => pair((open) => cutout("wren", open))); // Wren, with nothing in the way

// ---------- you: six peoples, six trades, one set of parts ----------

const PEOPLES = {
  human: { skin: "fair", hair: "brown", iris: "night3", f: { w: 14, jaw: 11.5, chin: 6 }, ear: [3, 5] },
  dwarf: { skin: "ruddy", hair: "red", iris: "wood3", f: { w: 16.5, temple: 15, jaw: 15, chin: 9, top: 13, bot: 49, ey: 28, ny: 36, my: 42, nose: 4.6, nw: 3.6, brow: 2.6, cheek: 2.6 }, ear: [3, 5], beard: true },
  gnome: { skin: "ruddy", hair: "fair", iris: "green2", f: { w: 14, temple: 14, jaw: 10, chin: 5, top: 13, bot: 49, ey: 28, gap: 7, ny: 36, my: 42, nose: 4.4, nw: 3.4, cheek: 2.4 }, ear: [5, 6], big: true },
  "wood elf": { skin: "fair", hair: "red", iris: "green3", f: { w: 12.5, jaw: 9, chin: 3.6, top: 9, bot: 48, nose: 2.8, nw: 1.8, cheek: 2.8, gap: 6.5 }, point: true },
  "dark elf": { skin: "drow", hair: "white", iris: "lamp2", f: { w: 12.5, jaw: 9, chin: 3.6, top: 9, bot: 48, nose: 2.8, nw: 1.8, cheek: 3, gap: 6.5 }, point: true },
  ogre: { skin: "ogre", hair: "dark", iris: "lamp1", f: { w: 18, temple: 14, jaw: 18, chin: 12, top: 8, bot: 52, ey: 25, gap: 7, ny: 34, my: 43, nose: 4.6, nw: 4.2, brow: 3.6, socket: 2.8, cheek: 2.6 }, ear: [3, 4], tusks: true },
};
const paintHero = (race, cls, open) => {
  const R = PEOPLES[race] || PEOPLES.human, sk = SKIN[R.skin], H = HAIR[R.hair], f = { cx: 28, top: 9, bot: 47, w: 14, temple: (R.f.w || 14) - 1, turn: -2, ey: 26, gap: 7, ny: 34, my: 39, ...R.f }, { cx, top, ey, gap, my, w } = f, fx = cx - 2, og = R.tusks;
  const p = room(["night0", "night1", "night2"], "wood1"), hood = cls === "ranger" || cls === "rogue", X = (m) => (v) => [cx + v[0] * m, v[1], v[2]];
  const wide = X(w / 14), sh = og ? -4 : 0; // shoulders sit wider on an ogre
  const hoodRamp = mix(cls === "ranger" ? ["ink", "green0", "green0", "green1", "green1", "green2"] : ["ink", "plum0", "plum0", "plum1", "plum1", "plum2"]);
  if (cls === "shaman") for (const [a, c, e] of [[-0.95, "lamp2", "lamp0"], [0.95, "sea4", "sea2"], [-0.5, "red2", "red0"], [0.5, "red2", "red0"], [0, "white", "stone3"]]) { // feathers, tips dipped in ink
    const q = (u, v) => [cx + 1 + Math.sin(a) * v + Math.cos(a) * u + a * 7, top + 6 + Math.abs(a) * 3 - Math.cos(a) * v + Math.sin(a) * u], F = CLOTH.linen;
    form(p, [q(-1.5, 0), q(-3, 9), q(-2.5, 17), q(0, 21), q(2.5, 17), q(3, 9), q(1.5, 0)], mix(["ink", e, e, c, c, c === "white" ? "white" : c]), { r: 3 }); p.line(...q(0, 0), ...q(0, 17), C.stone1).px(...q(0, 19), C.ink).px(...q(0, 18), C.ink);
  }
  if (hood) form(p, [[0, top - 9], [-13, top - 4], [-19, top + 10], [-18, top + 28], [-22, 50], [0, 54], [22, 50], [18, top + 28], [18, top + 8], [12, top - 5]].map(wide), hoodRamp, { r: 8, rim: cls === "rogue" ? C.plum1 : C.green1 });
  else if (cls !== "wizard" && !og) form(p, [[0, top - 4], [-12, top - 1], [-w - 2, top + 13], [-w - 2, top + (R.point ? 34 : 22)], [0, top + 30], [w + 2, top + (R.point ? 34 : 22)], [w + 2, top + 12], [12, top - 1]].map(([x, y]) => [cx + x, y]), H, { r: 7, tex: strands(0.1, 1.6, 0.09), rim: C.night3 });
  else if (cls === "wizard") form(p, [[-w - 1, top + 8], [-w - 2, top + (R.point ? 36 : 25)], [0, top + 30], [w + 2, top + (R.point ? 36 : 25)], [w + 1, top + 8]].map(([x, y]) => [cx + x, y]), H, { r: 6, tex: strands(0.1, 1.6, 0.09) });
  // shoulders
  const body = { warrior: CLOTH.brown, ranger: CLOTH.green, shaman: CLOTH.brown, rogue: CLOTH.black, wizard: CLOTH.blue, paladin: CLOTH.linen }[cls];
  form(p, [[3 + sh, 60], [6 + sh, 51], [19 + sh, 46], [37 - sh, 46], [50 - sh, 51], [53 - sh, 60]], body, { r: 7 });
  form(p, [[cx - 7 + sh, 38], [cx + 7 - sh, 38], [cx + 8 - sh, 55], [cx - 8 + sh, 55]], sk, { r: 6, gain: 0.5 });
  if (cls === "warrior" || cls === "paladin") {
    const g = cls === "paladin";
    form(p, [[15 + sh, 50], [18 + sh, 46], [28, 50], [38 - sh, 46], [41 - sh, 50], [36, 60], [20, 60]], CLOTH.steel, { r: 5 });
    for (const d of [-1, 1]) { form(p, [[cx + d * (13 - sh), 60], [cx + d * (13 - sh), 52], [cx + d * (20 - sh), 47], [cx + d * (28 - sh), 52], [cx + d * (30 - sh), 60]], CLOTH.steel, { r: 7, rim: C.night4 }); if (g) p.line(cx + d * (13 - sh), 53, cx + d * (20 - sh), 48, C.lamp3).line(cx + d * (20 - sh), 48, cx + d * (28 - sh), 53, d < 0 ? C.lamp3 : C.lamp1); }
    if (g) { form(p, [[18 + sh, 60], [19, 49], [28, 53], [37, 49], [38 - sh, 60]], CLOTH.linen, { r: 5 }); if (!R.beard) p.rect(27, 52, 3, 4, C.red2).rect(24, 54, 9, 2, C.red2); }
  }
  if (cls === "shaman") { form(p, [[6 + sh, 60], [9 + sh, 50], [18, 45], [28, 53], [38, 45], [48 - sh, 50], [50 - sh, 60]], HAIR.silver, { r: 5, tex: strands(0.5, 2.1, 0.17), gain: 0.65 }); for (let i = -2; i <= 2; i++) p.rect(cx + i * 4, 54 - Math.abs(i), 2, 3, C.wood5).px(cx + i * 4, 54 - Math.abs(i), C.white); }
  if (cls === "wizard") { form(p, [[12 + sh, 60], [15, 47, 1], [28, 56], [41, 47, 1], [44 - sh, 60]], CLOTH.blue, { r: 4, amb: 0.2 }); p.line(15, 48, 28, 57, C.lamp2).line(41, 48, 28, 57, C.lamp1); }
  if (hood) { form(p, [[9 + sh, 60], [13, 48], [20, 47], [28, 54], [37, 47], [44, 48], [47 - sh, 60]], cls === "rogue" ? CLOTH.red : CLOTH.green, { r: 5, tex: strands(1.1, 1.1, 0.08) }); if (cls === "ranger") { p.oval(28, 53, 2, 2, C.lamp1); p.rect(27, 52, 2, 1, C.lamp4); } }
  // ears
  if (R.point) { form(p, [[cx - w + 2, ey - 1], [cx - w - 5, ey - 7], [cx - w - 11, ey - 12, 1], [cx - w - 6, ey], [cx - w + 1, ey + 5]], sk, { r: 3 }); form(p, [[cx + w - 2, ey - 1], [cx + w + 5, ey - 7], [cx + w + 10, ey - 12, 1], [cx + w + 6, ey], [cx + w - 1, ey + 5]], sk, { r: 3, gain: 0.65 }); }
  else if (!hood || R.big) { const [a, b] = R.ear; ear(p, cx - w - (R.big ? 2 : 0), ey + 1, sk, a, b); ear(p, cx + w + (R.big ? 2 : 0), ey + 1, sk, a, b, { gain: 0.65 }); }
  const m = head(p, f, { skin: sk, amb: race === "dark elf" ? 0.24 : 0.17 });
  const deep = { drow: ["drow1", "plum0"], ogre: ["ogre1", "green0"], tan: ["skin1", "skin0"] }[R.skin] || ["skin1", "skin0"], elf = !!R.point;
  const k = key({ b: { white: C.stone5, red: C.lamp1, fair: C.wood3, moss: C.wood1 }[R.hair] || C.wood1, B: { white: C.stone3, red: C.lamp0, fair: C.wood2 }[R.hair] || C.wood0, i: C[R.iris], u: C[deep[0]], U: C[deep[1]], r: C[deep[0]], d: C[deep[0]], m: og ? C.ink : R.skin === "drow" ? C.plum0 : C.red0, o: og ? C.ogre1 : R.skin === "drow" ? C.plum2 : R.skin === "tan" ? C.red2 : C.red3 });
  if (race === "human" || race === "gnome") p.rect(fx - 1, f.ny - 3, 3, 1, p.get(fx - 1, f.ny - 3));
  // a trade shows in the brows
  const L = fx - gap - 3, Q = fx + gap - 3, by = ey - (og ? 4 : 6);
  if (cls === "warrior" || og) p.art(L - 1, by, ["bbb.....", ".bbbbbb.", "....bbbb"], k).art(Q, by, [".....BBB", ".BBBBBB.", "BBBB...."], k);
  else if (cls === "rogue") p.art(L, by - 1, ["..bbb...", "bb...bb."], k).art(Q, by + 1, [".BBBBB..", "B....BB."], k);
  else if (elf) p.art(L - 1, by, ["bb......", ".bbbb...", "....bbb."], k).art(Q, by, ["......BB", "...BBBB.", ".BBB...."], k);
  else p.art(L, by, [".bbbbb.", "bb...bb"], k).art(Q, by, [".BBBBB.", "BB...BB"], k);
  p.art(L, ey - 1, elf ? ["##.....", ".#####.", "#whpis#", ".uiiiu.", "..uuu.."] : [".......", ".#####.", "#whpis#", ".wiiiu.", "..uuu.."], k).art(Q, ey - 1, elf ? [".....##", ".#####.", "#shpis#", ".UiiiU.", "..UUU.."] : [".......", ".#####.", "#shpis#", ".siiiU.", "..UUU.."], k);
  if (cls === "shaman") { p.rect(fx - 12, ey + 5, 7, 1, C.red2).rect(fx - 11, ey + 7, 6, 1, C.red2).rect(fx + 5, ey + 5, 7, 1, C.red1).rect(fx + 5, ey + 7, 6, 1, C.red1).rect(fx - 1, ey - 10, 2, 5, C.red2); }
  // beards before mouths
  if (R.beard) form(p, [[cx - w, ey + 2], [cx - w + 4, my - 5], [fx, my - 3], [cx + w - 4, my - 5], [cx + w, ey + 2], [cx + w, my], [cx + 10, 58], [cx, 62], [cx - 10, 58], [cx - w, my]], H, { r: 9, tex: strands(0.15, 1.4, 0.13), rim: C.red0 });
  const mx = fx - 5;
  if (open) p.art(mx, my - 1, og ? ["mmmmmmmmmmmm", "mkttkkkkttkm", ".kkkkkkkkkk.", ".mkRRRRRkkm.", "..mmmmmmmm..", "...oooooo..."] : ["..rrr.rrr..", ".mmmmmmmmm.", ".mttttTTTm.", "..mkkkkkm..", "...ooooo...", "....ddd...."], { ...k, R: C.red1 });
  else p.art(mx, my - 1, og ? ["............", "mmmmmmmmmmmm", "..oooooooo..", "...dddddd..."] : cls === "rogue" ? ["m.rrr.rrr..", ".mmmmmmmm..", "...ooooo...", "....ddd...."] : cls === "warrior" ? ["..rrr.rrr..", ".mmmmmmmmm.", "m..ooooo..m", "....ddd...."] : ["..rrr.rrr.m", "mmmmmmmmmm.", "...ooooo...", "....ddd...."], k);
  if (og) for (const [x, c] of [[fx - 7, C.stone5], [fx + 6, C.stone4]]) p.rect(x, my - 4, 3, 5, C.ink).rect(x, my - 2, 2, 3, c).px(x, my - 3, C.white).px(x, my - 4, C.white);
  if (R.beard) { form(p, [[fx, my - 6], [fx + 6, my - 5], [fx + 12, my + 1], [fx + 6, my], [fx, my - 3], [fx - 6, my], [fx - 12, my + 1], [fx - 6, my - 5]], H, { r: 3, tex: strands(0.8, 1.5, 0.1) }); for (const d of [-6, 6]) p.rect(cx + d - 1, 51, 4, 2, C.lamp3).rect(cx + d + 1, 51, 2, 2, C.lamp1); }
  // hair over the brow
  const at = ([x, y, z]) => [cx + (x * (f.temple + (og ? -0.5 : 1))) / 14, top + y, z];
  if (cls === "wizard" || cls === "rogue") { /* under the hat */ }
  else if (og && !hood) form(p, [[-4, 1], [-3, -6], [2, -9], [7, -5], [6, 2], [1, 0]].map(at), H, { r: 4, amb: 0.3, tex: strands(0.3, 1.6, 0.1) });
  else if (elf) { form(p, [[-14, 22, 1], [-13, 6], [-6, -2], [2, -2], [-4, 5], [-9, 10]].map(at), H, { r: 5, tex: strands(0.6, 1.7, 0.1) }); form(p, [[1, -2], [10, 0], [14, 9], [14, 24, 1], [10, 11], [4, 4]].map(at), H, { r: 5, tex: strands(-0.6, 1.7, 0.1), rim: C.night3 }); }
  else form(p, [[-15, 13, 1], [-14, 3], [-5, -4], [7, -4], [14, 3], [14, 14, 1], [10, 6], [5, 7, 1], [1, 4], [-5, 8, 1], [-9, 6]].map(at), H, { r: 6, tex: strands(0.5, 1.7, 0.1), rim: C.night3 });
  // and what goes on top
  if (cls === "warrior") p.line(fx - 12, ey + 9, fx - 6, ey + 6, C[deep[0]]).px(fx - 10, ey + 7, C[deep[0]]).px(fx - 8, ey + 8, C[deep[0]]); // somebody nearly had that eye
  if (cls === "wizard") {
    form(p, [[-13, 5], [-10, -7], [-3, -22], [8, -30], [9, -12], [13, 5], [0, 3]].map(at), CLOTH.blue, { r: 8, rim: C.night4 });
    p.art(cx - 6, top - 5, ["..h..", ".hhh.", "hhghh", ".ggg.", ".g.g."], { h: C.lamp4, g: C.lamp2 });
    form(p, [[-13, 1], [0, -1], [13, 1], [13.5, 5], [0, 3], [-13.5, 5]].map(at), CLOTH.gold, { r: 2 });
    form(p, [[-25, 9], [-14, 3], [0, 1], [14, 3], [25, 8], [14, 7], [0, 6], [-13, 8]].map(at), CLOTH.blue, { r: 3 });
  }
  if (hood) form(p, [[-15, 28, 1], [-16, 10], [-12, -1], [0, -7], [12, -1], [16, 10], [15, 28, 1], [13.5, 11], [8, 5], [0, 3], [-8, 5], [-13, 12]].map(at), hoodRamp, { r: 5, amb: 0.2, rim: cls === "rogue" ? C.plum1 : C.green1 });
  if (cls === "rogue") for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (y < ey - 2 - ((x + y) & 1) && inside(m, x, y) && sk.includes(p.get(x, y))) p.px(x, y, sk[Math.max(1, sk.indexOf(p.get(x, y)) - 2)]); // the hood keeps the lamp off
  if (cls === "shaman") { form(p, [[-15, 7], [-14, 3], [0, 0], [14, 3], [15, 7], [0, 4]].map(at), CLOTH.red, { r: 2 }); for (const [x, y, c] of [[-13, 7, "lamp3"], [-10, 8, "stone5"]]) { const [a, b] = at([x, y]); p.line(a - 1, b, a - 4, b + 13, C[c]).line(a, b, a - 3, b + 13, C.stone2); } }
  if (cls === "paladin") { form(p, [[-15, 8], [-14, 4], [0, 1], [14, 4], [15, 8], [0, 4]].map(at), CLOTH.gold, { r: 2 }); const [a, b] = at([-1.5, 1]); p.art(a - 1, b, [".g.", "ghg", "ghg", ".g."], { g: C.lamp2, h: C.sea4 }); }
  return p;
};
const heroes = {};
export const HEROFACE = (race, cls) => (heroes[`${race}/${cls}`] ??= pair((open) => paintHero(race, cls, open)));
export const heroSheet = (i = 0) => { const o = {}; for (const r in PEOPLES) for (const c of ["warrior", "ranger", "shaman", "rogue", "wizard", "paladin"]) o[`${r} ${c}`] = HEROFACE(r, c)[i]; return o; };
export const sheets = () => { const o = {}; for (const k in FACES) FACES[k].forEach((p, i) => (o[`${k}${i}`] = p)); for (const i of [0, 1]) for (const [k, p] of Object.entries(heroSheet(i))) o[`${k} ${i}`] = p; return o; };

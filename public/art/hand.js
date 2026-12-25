// Two kinds of hand: handwriting, and the ones that hold things. Shared by the close-up scenes.
//   write(p, "Before midnight.", x, y, { size: 1.4 })     x, y = left end of the baseline
//   limb(p, [[x, y, r], ...], skinOf(look).ramp)          a finger, a wrist or a sleeve: joints with a thickness
import { Pix, C } from "./pix.js";
import { form, SKIN } from "./faces.js";
import { hash, noise, tone } from "./harbour.js";

// ---------- handwriting ----------
// Pen strokes, not bitmaps, so one hand can write small, large and slanted. A stroke is points, two characters each: across, up.
// Up is 0 on the line, 5 for a small letter, 9 for a tall one, a..d below the line. "|" lifts the pen. First number = how far to the next letter.
const G = {
  a: "6 45 25 03 11 20 43 45|45 41 50 61", b: "5 09 05 01 20 42 35 14|42 53", c: "5 44 25 03 11 20 40 51", d: "6 45 25 03 11 20 42|49 41 50 61", e: "5 02 43 44 25 03 11 20 40 51", f: "4 59 38 25 20 1b|05 45",
  g: "6 45 25 03 11 20 43 45|45 4a 2c 0b|4a 61", h: "6 09 00|03 25 44 40 51 61", i: "3 05 01 10 31|18 18", j: "4 25 2b 1c 0b|38 38", k: "5 09 00|45 02|13 40 51", l: "3 09 01 10 31", m: "8 05 00|03 25 34 30|33 55 64 60 71 81",
  n: "6 05 00|03 25 44 40 51 61", o: "6 25 03 11 20 42 44 25|44 54 65", p: "5 05 0d|04 25 43 31 10 01|31 51", q: "6 45 25 03 11 20 43 45|45 4d 6b", r: "5 05 00|02 14 35 45", s: "6 45 25 14 33 42 30 10 01|42 51", t: "5 28 21 30 41 52|06 46",
  u: "6 05 01 10 30 45|45 41 50 61", v: "5 05 20|20 45 54", w: "8 05 02 10 20 32 35|35 32 40 50 62 65|65 74", x: "5 05 40 51|45 00", y: "6 05 02 11 31 45|45 4a 2c 0b|4a 61", z: "5 05 45|45 00|00 40 51",
  A: "8 00 59|59 60 81|13 73", B: "7 09 00|08 39 57 35 05|35 64 51 20 00", C: "8 77 59 29 06 03 10 40 62", D: "8 19 10|09 49 75 51 00", E: "7 68 39 17 35 45|35 03 10 40 62", F: "6 09 69|29 20 01|05 55", G: "8 77 59 29 06 03 10 40 63 64|44 74|64 6b 3c", H: "8 09 00|69 60 81|05 65", I: "5 09 49|29 20|00 40",
  J: "6 29 69|59 5a 3c 0b", K: "7 09 00|69 04|25 60 71", L: "6 19 10|00 50 62", M: "9 00 19|19 43|43 79|79 80 91", N: "8 00 19|19 60|60 79", O: "8 49 17 03 20 50 74 68 49|49 77", P: "7 09 00|08 39 67 44 04", Q: "8 49 17 03 20 50 74 68 49|42 80", R: "7 09 00|08 39 67 44 04|34 60 71",
  S: "7 68 49 28 16 35 53 51 30 01", T: "7 09 79|39 30 11", U: "8 09 03 20 40 63 69|69 60 81", V: "7 09 30|30 79", W: "a 09 20|20 46|46 60|60 99", X: "7 09 60 71|69 00", Y: "7 09 35|69 35 10", Z: "7 09 69|69 00|00 60 71",
  0: "6 38 15 13 30 52 55 38", 1: "4 06 28|28 20", 2: "6 06 28 47 45 00|00 50", 3: "6 07 28 47 25|25 53 40 10 01", 4: "6 38 03|03 53|45 40", 5: "6 58 18|18 15|15 34 52 30 01", 6: "6 48 15 02 20 42 34 12", 7: "6 08 58|58 20", 8: "6 28 06 25 43 41 20 02 25 47 28", 9: "6 44 24 07 28 47 44 20",
  ".": "3 10 10|11 11", ",": "3 11 0b", "!": "3 29 13|10 10", "?": "6 07 28 47 24 23|20 20", "'": "3 19 16", "-": "5 03 33", " ": "4 ",
};
const AIR = 0.25; // between letters
const num = (c) => (c >= "a" && c <= "d" ? 96 - c.charCodeAt(0) : +c), glyphs = {};
const glyph = (ch) => (glyphs[ch] ??= (() => { const s = G[ch] ?? G["-"], w = s[0] === "a" ? 10 : +s[0]; return { w, s: s.slice(2).split("|").filter(Boolean).map((k) => k.trim().split(" ").map((q) => [num(q[0]), num(q[1])])) }; })());
export const measure = (text, size = 1) => [...text].reduce((n, ch) => n + (glyph(ch).w + AIR) * size, 0);
// words onto lines no wider than w; a word longer than a line is broken
export function wrap(text, w, size = 1) {
  const out = [""];
  for (let word of text.trim().split(/\s+/)) {
    if (out.at(-1) && measure(`${out.at(-1)} ${word}`, size) <= w) { out[out.length - 1] += ` ${word}`; continue; }
    if (out.at(-1)) out.push("");
    while (measure(word, size) > w) { let n = word.length; while (n > 1 && measure(word.slice(0, n), size) > w) n--; out[out.length - 1] = word.slice(0, n); word = word.slice(n); out.push(""); }
    out[out.length - 1] = word;
  }
  return out;
}
// tilt: how much the line climbs or falls per pixel. thin/thick: ink of the up and the down strokes. heavy: down strokes two pixels wide
export function write(p, text, x, y, { size = 1, slant = 0.18, tilt = 0, thin = C.night2, thick = C.night0, heavy = size >= 1.4, wobble = 0.35, seed = 1 } = {}) {
  [...text].forEach((ch, n) => {
    const g = glyph(ch), dy = (hash(n, seed) - 0.5) * 2 * wobble * size;
    for (const s of g.s) {
      const path = [], at = (i) => s[Math.max(0, Math.min(s.length - 1, i))];
      for (let i = 0; i < Math.max(1, s.length - 1); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], N = Math.ceil((Math.abs(b[0] - c[0]) + Math.abs(b[1] - c[1])) * size * 2) + 1;
        for (let k = 0; k <= N; k++) {
          const t = k / N, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
          const u = x + (f(0) + f(1) * slant) * size, X = Math.round(u), Y = Math.round(y + dy - f(1) * size + (u - x) * tilt), q = path.at(-1);
          if (q && q[0] === X && q[1] === Y) continue;
          const r = path.at(-2); if (r && Math.abs(r[0] - X) === 1 && Math.abs(r[1] - Y) === 1) path.pop(); // no stairs in a pen line
          path.push([X, Y, c[1] < b[1]]);
        }
      }
      for (const [X, Y, down] of path) if (!down) p.px(X, Y, thin);
      for (const [X, Y, down] of path) if (down || path.length < 3) { p.px(X, Y, thick); if (heavy) p.px(X + 1, Y, thick); }
    }
    x += (g.w + AIR) * size; y += (g.w + AIR) * size * tilt;
  });
  return x;
}

// ---------- hands ----------
const PEOPLES = { human: ["fair", 1], dwarf: ["ruddy", 1.14], gnome: ["ruddy", 0.96], "wood elf": ["fair", 0.92], "dark elf": ["drow", 0.92], ogre: ["ogre", 1.2] };
// { ramp: 8 colours dark to light, k: how thick the fingers are }
export const skinOf = (look) => { const [n, k] = PEOPLES[look?.who?.race] || PEOPLES.human; return { ramp: SKIN[n], k }; };
export function sweep(m, pts, grow = 0, c = 1) { // a thick line through [x, y, r]
  for (let i = 0; i + 1 < Math.max(2, pts.length); i++) {
    const a = pts[i], b = pts[i + 1] || a, n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1])) + 1;
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t + grow;
      for (let Y = Math.ceil(y - r); Y <= y + r; Y++) { const h = Math.sqrt(Math.max(0, r * r - (Y - y) ** 2)); for (let X = Math.ceil(x - h); X <= x + h; X++) m.px(X, Y, c); }
    }
  }
  return m;
}
export const bend = (pts, n = 5) => { // round the corners of a joint line
  const out = [], at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  out.push(pts.at(-1)); return out;
};
export function limb(p, pts, ramp, o = {}) {
  const q = bend(pts); if (o.edge !== 0) sweep(p, q, 1, o.edge ?? ramp[1]);
  return form(p, (m) => sweep(m, q), ramp, { r: Math.max(...pts.map((v) => v[2])) * 1.1, amb: 0.16, gain: 0.84, dith: 0.35, soft: 1, ...o });
}
// a nail: x, y = middle, a = which way the finger points
export function nail(p, x, y, a, l, w, ramp) {
  const c = Math.cos(a), s = Math.sin(a);
  for (let j = -l - 2; j <= l + 2; j++) for (let i = -l - 2; i <= l + 2; i++) {
    const u = (i * c + j * s) / l, v = (-i * s + j * c) / w, d = Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6; if (d > 1) continue;
    p.px(Math.round(x + i), Math.round(y + j), u > 0.66 ? ramp[7] : d > 0.6 ? ramp[v > 0.2 || u < -0.5 ? 3 : 4] : v < 0 && u > -0.3 ? ramp[7] : u < -0.45 ? ramp[7] : ramp[6]);
  }
}
export const crease = (p, x, y, a, l, c) => { for (let k = -l; k <= l; k += 0.5) p.px(Math.round(x - Math.sin(a) * k + Math.cos(a) * (k * k) / (l * 3)), Math.round(y + Math.cos(a) * k + Math.sin(a) * (k * k) / (l * 3)), c); };
// what is under the mask goes n steps darker on its ramp
export function shade(p, mask, ramp, dx = 0, dy = 0, n = 1) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (mask.get(x - dx, y - dy)) { const i = ramp.lastIndexOf(p.get(x, y)); if (i > 0) p.px(x, y, ramp[Math.max(0, i - n)]); } }

// ---------- paper, flames, smoke ----------
export const PAPER = ["ink", "wood0", "wood1", "wood2", "wood3", "wood4", "wood5", "lamp4", "white"].map((n) => C[n]);
export const paper = (v) => (x, y) => tone([PAPER, PAPER], v(x, y), 0, x, y);
// one flame picture, 13 x 30; k = which one, foot at the bottom middle
export function flame(k = 0) {
  const p = new Pix(15, 34), lean = [0, 1, 0.3, -0.8][k & 3], tall = [27, 25, 29, 26][k & 3];
  for (const [c, w, h, up] of [[C.lamp1, 5.6, 1, 0], [C.lamp2, 4.9, 0.94, 0], [C.lamp3, 4, 0.82, 1], [C.lamp4, 3, 0.66, 2], [C.white, 1.9, 0.46, 4]])
    for (let j = 0; j < tall * h; j++) { const t = j / (tall * h), r = w * Math.sin(Math.min(1, t * 2.1 + 0.16) * 1.571) * (1 - Math.max(0, t - 0.25) / 0.75) ** 0.85, x = 7 + lean * t * t * 2.4; for (let X = Math.ceil(x - r); X <= x + r; X++) p.px(X, 32 - up - j, c); }
  p.rect(6, 28, 3, 4, C.lamp1).rect(7, 26, 1, 7, C.ink).px(5, 30, C.night3).px(9, 30, C.night3).px(5, 31, C.night3).px(9, 31, C.night3).px(6, 32, C.night3).px(8, 32, C.night3);
  return p;
}
// smoke that rises, spreads and comes apart: n pictures that loop
export const smoke = (w, h, n = 6, cols = [C.stone1, C.stone2, C.stone3], seed = 1, thick = 1) => Array.from({ length: n }, (_, k) => {
  const p = new Pix(w, h), ph = (k / n) * Math.PI * 2;
  for (let y = 0; y < h; y++) {
    const t = 1 - y / h, g = h - y, x = w / 2 + (Math.sin(g / 17 - ph + seed) * 0.13 + Math.sin(g / 7.5 - ph + seed * 2) * 0.05) * w * Math.min(1, g / 40), r = (1.3 + t ** 1.5 * w * 0.3) * thick;
    for (let i = Math.floor(-r); i <= r; i++) {
      const u = i / r, edge = Math.abs(Math.abs(u + Math.sin(t * 8 - ph) * 0.3) - 0.45) < 0.28 ? 1 : 0.55, v = (1 - u * u) * Math.min(1, (1 - t) * 1.5) * (t < 0.15 ? 1 : edge) * (0.55 + 0.7 * noise(t * 9 + seed + Math.cos(ph) * 0.6, u * 1.4 + Math.sin(ph) * 0.6));
      if (v > 0.12) p.dither(x + i, y, 1, 1, v > 0.8 ? cols[2] : v > 0.45 ? cols[1] : cols[0], v * 0.95);
    }
  }
  return p;
});
export { Pix, C };

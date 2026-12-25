// Pixel art as code. A Pix is a small picture of palette numbers; 0 is see-through.
// Runs in the browser (texture) and in node (tools/shot.mjs makes PNGs to look at).
export const PALETTE = {
  none: null,
  ink: "#0b0e1a", night0: "#111a2e", night1: "#1a2a44", night2: "#27405f", night3: "#3b5f80", night4: "#6189a3", mist: "#9db9c2",
  sea0: "#0c2230", sea1: "#12384a", sea2: "#1d5866", sea3: "#358288", sea4: "#74b8ae", foam: "#d2ebe0",
  stone0: "#1d2030", stone1: "#33384a", stone2: "#505668", stone3: "#767c88", stone4: "#a3a7a8", stone5: "#cfcfc4",
  wood0: "#21140f", wood1: "#3d2418", wood2: "#613a22", wood3: "#8c5a30", wood4: "#b98448", wood5: "#dfb472",
  lamp0: "#7a3b12", lamp1: "#c2661c", lamp2: "#f09a33", lamp3: "#ffcb62", lamp4: "#fff0b0", white: "#fdfaf0",
  red0: "#4a1420", red1: "#8a2430", red2: "#c8433e", red3: "#ec7f62", 
  green0: "#15301f", green1: "#285233", green2: "#4b7f43", green3: "#86ae58",
  plum0: "#261634", plum1: "#472a5a", plum2: "#73488a", plum3: "#ab7fb8",
  skin0: "#5a3026", skin1: "#8d5238", skin2: "#c08058", skin3: "#e6b088", skin4: "#f8d8b4",
  ogre1: "#4d6b4a", ogre2: "#7b9a62", ogre3: "#a9c284", drow1: "#4a4470", drow2: "#77709f", drow3: "#a8a4c8",
};
const NAMES = Object.keys(PALETTE);
export const C = Object.fromEntries(NAMES.map((n, i) => [n, i])); // C.lamp3 is a number to draw with
export const RGB = NAMES.map((n) => (PALETTE[n] ? [1, 3, 5].map((i) => parseInt(PALETTE[n].slice(i, i + 2), 16)) : [0, 0, 0]));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); this.seed = 1; }
  rnd() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; } // same picture every time
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y | 0) * this.w + (x | 0)]; }
  px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); return this; }
  frame(x, y, w, h, c) { return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) return this; const f = 2 * e; if (f >= dy) { e += dy; x0 += sx; } if (f <= dx) { e += dx; y0 += sy; } }
  }
  oval(cx, cy, rx, ry, c) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.1) + (y * y) / (ry * ry + 0.1) <= 1) this.px(cx + x, cy + y, c); return this; }
  poly(pts, c) { // filled; pts [[x,y],...]; c may be a function (x,y) => colour
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.px(x, y, typeof c === "function" ? c(x, y) : c);
    }
    return this;
  }
  // amount 0..1 of c over what is there, in an ordered pattern. Only on painted pixels if `on` is true.
  dither(x, y, w, h, c, amount, on = false) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = (x + i) | 0, Y = (y + j) | 0, a = typeof amount === "function" ? amount(X, Y) : amount;
      if ((BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < a && (!on || this.get(X, Y))) this.px(X, Y, c);
    }
    return this;
  }
  // top-to-bottom ramp through a list of colours, dithered where they meet
  ramp(x, y, w, h, colours) {
    const n = colours.length - 1;
    for (let j = 0; j < h; j++) { const v = (j / Math.max(1, h - 1)) * n, k = Math.min(n - 1, Math.floor(v)); this.rect(x, y + j, w, 1, colours[k]).dither(x, y + j, w, 1, colours[k + 1], v - k); }
    return this;
  }
  // a glow: moves pixels up a ramp, e.g. glow(x,y,r,[C.wood1,C.wood2,C.wood3,C.wood4]) makes wood near a lamp lighter
  glow(cx, cy, r, colours, strength = 1) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const q = 1 - Math.hypot(x, y * 1.3) / r; if (q <= 0) continue;
      const X = (cx + x) | 0, Y = (cy + y) | 0, i = colours.indexOf(this.get(X, Y)); if (i < 0) continue;
      const v = q * strength * 2, up = Math.floor(v) + ((BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < v % 1 ? 1 : 0);
      this.px(X, Y, colours[Math.min(colours.length - 1, i + up)]);
    }
    return this;
  }
  // rows of letters with a key: art(x, y, ["..aa", ".abb"], { a: C.ink, b: C.red2 }); "." is see-through
  art(x, y, rows, key, flip = false) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (key[ch]) this.px(x + (flip ? r.length - 1 - i : i), y + j, key[ch]); })); return this;
  }
  put(o, x, y, flip = false) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.d[j * o.w + (flip ? o.w - 1 - i : i)]; if (c) this.px(x + i, y + j, c); } return this; }
  outline(c) { const s = this.d.slice(), at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : s[y * this.w + x]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.px(x, y, c); return this; }
  swap(map) { for (let i = 0; i < this.d.length; i++) if (map[this.d[i]] !== undefined) this.d[i] = map[this.d[i]]; return this; }
  rgba() { const o = new Uint8ClampedArray(this.d.length * 4); this.d.forEach((c, i) => { if (c) { const [r, g, b] = RGB[c]; o.set([r, g, b, 255], i * 4); } }); return o; }
}

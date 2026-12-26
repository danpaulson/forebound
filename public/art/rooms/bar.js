// The Half Measure: a warm, low pub with a counter, a clock and one customer who isn't drinking.
// Also holds the small lighting kit that customs.js and office.js paint with.
import { Pix, C } from "../pix.js";

// ---------- lighting kit: every surface is a ramp of palette colours, and light picks the step ----------
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, sx, sy = sx) => { // smooth, 0..1
  const X = x / sx, Y = y / sy, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
export const tone = (ramp, v, x, y) => { // solid steps with a narrow dithered seam between them
  const n = ramp.length - 1, q = Math.max(0, Math.min(1, v)) * n, k = Math.floor(q), f = (q - k - 0.5) * 2.3 + 0.5;
  return ramp[Math.min(n, k + ((B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < f ? 1 : 0))];
};
export const lamps = (amb, list) => (x, y) => { let v = amb; for (const l of list) { const d = Math.hypot(x - l.x, (y - l.y) * (l.sy || 1)) / l.r; if (d < 1) v += l.a * (1 - d) * (1 - d * 0.35); } return v; };
// paint a box of one material: light L, plus a texture t(x, y) added to it
export const paint = (p, x, y, w, h, ramp, L, t = 0) => { x |= 0; y |= 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) p.px(i, j, tone(ramp, L(i, j) + (typeof t === "function" ? t(i, j) : t), i, j)); return p; };
export const shape = (p, pts, ramp, L, t = 0) => p.poly(pts, (x, y) => tone(ramp, L(x, y) + (typeof t === "function" ? t(x, y) : t), x, y));

// Something that hung straight once: draw(q) paints it, and it lands on p turned by a radians about (ax, ay). [x, y, w, h] is where it was.
export const tilted = (p, draw, [x, y, w, h], ax, ay, a) => { const q = new Pix(p.w, p.h), c = Math.cos(a), s = Math.sin(a); draw(q); for (let Y = y - 9; Y < y + h + 9; Y++) for (let X = x - 9; X < x + w + 9; X++) { const v = q.get(Math.round(ax + (X - ax) * c + (Y - ay) * s), Math.round(ay - (X - ax) * s + (Y - ay) * c)); if (v) p.px(X, Y, v); } };
// a candle just gone out: a red wick, and a thread of smoke
export const wisp = (p, x, y, n = 12) => { p.px(x, y, C.red2); for (let i = 2; i < n; i++) if (i < 6 || i % 3) p.px(x + Math.round(Math.sin(i / 2.6) * (0.6 + i / 9)), y - i, i < 6 ? C.stone4 : i < 10 ? C.stone3 : C.stone2); };

// ---------- the room ----------
const WOOD = [C.ink, C.wood0, C.wood1, C.wood2, C.wood3, C.wood4, C.wood5];
const DARKWOOD = [C.ink, C.wood0, C.wood0, C.wood1, C.wood2, C.wood3];
const PLASTER = [C.wood0, C.wood1, C.wood2, C.wood3, C.wood4, C.wood5];
const BRICK = [C.ink, C.wood0, C.red0, C.lamp0, C.wood3, C.lamp1];
const STONE = [C.ink, C.stone0, C.stone1, C.stone2, C.stone3, C.stone4];
const BRASS = [C.wood1, C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4];

const CLOCK = { x: 238, y: 38, r: 15 };
const FIRE = { x: 128, y: 112 };
const TOP = 98, EDGE = 106, BASE = 138, END = 178; // the counter: back of the top, front of the top, floor, left end

const lit = (look) => !look.late && !look.f.candleout; // the candle on the table
const light = (look) => lamps(look.late ? 0.13 : 0.17, [
  { x: FIRE.x, y: FIRE.y, r: look.f.firebig ? 128 : 105, a: look.f.firebig ? 0.76 : 0.62 }, { x: 206, y: 40, r: 128, a: look.late ? 0.4 : 0.48 }, { x: 284, y: 40, r: 124, a: look.late ? 0.1 : 0.42 },
  { x: 26, y: 48, r: 74, a: look.f.lanternout ? 0 : 0.42 }, { x: 128, y: 70, r: 34, a: look.f.mantelout ? 0 : 0.1 },
  { x: 74, y: 122, r: 46, a: lit(look) ? 0.36 : 0 },
]);
const grain = (x, y) => (noise(x, y, 14, 1.6) - 0.5) * 0.16;
const upgrain = (x, y) => (noise(x, y, 1.6, 16) - 0.5) * 0.16;

function stool(p, x, y, L, up = false) { // y = floor, or the counter it stands on upside down
  const v = (i, j) => L(x, j) + 0.14 + (i < x - 1 ? 0.14 : i > x + 2 ? -0.12 : 0);
  if (up) {
    paint(p, x - 6, y - 3, 13, 3, WOOD, v, 0.12); p.rect(x - 6, y - 4, 13, 1, C.wood4);
    for (const s of [-1, 1]) { p.line(x + s * 4, y - 4, x + s * 6, y - 19, s < 0 ? C.wood4 : C.wood3); p.line(x + s * 4 + 1, y - 4, x + s * 6 + 1, y - 19, C.wood1); }
    p.rect(x - 5, y - 12, 11, 1, C.wood3).line(x, y - 4, x, y - 17, C.wood2);
    return;
  }
  p.oval(x, y, 8, 2, C.ink);
  for (const s of [-1, 1]) { p.line(x + s * 4, y - 16, x + s * 6, y, s < 0 ? C.wood4 : C.wood3); p.line(x + s * 4 + 1, y - 16, x + s * 6 + 1, y, C.wood0); }
  p.line(x - 1, y - 16, x - 1, y - 2, C.wood0).line(x, y - 16, x, y - 2, C.wood1);
  paint(p, x - 5, y - 6, 11, 1, WOOD, v, 0.08);
  paint(p, x - 7, y - 19, 15, 3, WOOD, v, 0.02); paint(p, x - 6, y - 20, 13, 1, WOOD, v, 0.24); p.rect(x - 6, y - 16, 13, 1, C.ink);
}

function bottles(p, x0, x1, y, L, seed) { // stand on y
  const glass = [[C.green0, C.green1, C.green2, C.green3], [C.lamp0, C.lamp1, C.lamp2, C.lamp4], [C.sea0, C.sea2, C.sea3, C.foam], [C.wood0, C.wood2, C.wood4, C.lamp4], [C.red0, C.red1, C.red2, C.red3]];
  let x = x0, n = seed;
  while (x < x1 - 5) {
    const r = hash(n, seed * 7), g = glass[Math.floor(hash(n, 3) * 5)], w = r > 0.75 ? 6 : 4, h = 9 + Math.floor(hash(n, 9) * 6), b = L(x, y - 6);
    if (hash(n, 17) > 0.1) {
      p.rect(x, y - h + 4, w, h - 4, g[1]).rect(x + w - 1, y - h + 4, 1, h - 4, g[0]).rect(x + 1, y - h + 5, 1, h - 6, b > 0.42 ? g[2] : g[1]);
      p.rect(x + (w >> 1) - 1, y - h, 2, 4, g[1]).px(x + (w >> 1), y - h + 1, g[0]).rect(x + (w >> 1) - 1, y - h - 1, 2, 1, C.wood3);
      if (r > 0.3) p.rect(x, y - 5, w - 1, 3, C.wood4).rect(x + 1, y - 4, w - 2, 1, C.wood2);
      if (b > 0.36) p.px(x + 1, y - h + 5, g[3]).px(x + 1, y - h + 6, r > 0.5 ? C.lamp4 : g[3]);
    }
    x += w + 1 + (r < 0.15 ? 2 : 0); n++;
  }
}

function half(p, x, y, full) { // Nell's glass, standing on y
  p.rect(x, y - 8, 5, 8, C.night4).rect(x + 1, y - (full ? 7 : 3), 3, full ? 7 : 3, C.lamp2).rect(x + 1, y - (full ? 7 : 3), 1, full ? 7 : 3, C.lamp3).rect(x, y - 8, 1, 7, C.foam).rect(x, y - 1, 5, 1, C.mist);
  if (full) p.rect(x + 1, y - 7, 3, 1, C.white);
}

function counterTop(p, L) { // the part people behind the counter are cut off by
  paint(p, END, TOP, 320 - END, EDGE - TOP, WOOD, L, (x, y) => 0.12 + grain(x, y) + (y === TOP ? -0.2 : 0));
  // lamps mirrored in the polish
  for (const cx of [206, 284]) p.dither(cx - 13, TOP + 2, 27, 4, C.lamp2, (x, y) => 0.8 - Math.abs(x - cx) / 14).dither(cx - 5, TOP + 3, 11, 2, C.lamp3, 0.6);
  paint(p, END - 2, EDGE, 322 - END, 1, WOOD, L, 0.38);
  paint(p, END - 2, EDGE + 1, 322 - END, 2, WOOD, L, 0.08); p.rect(END - 1, EDGE + 3, 321 - END, 1, C.ink);
}

function pump(p, x, L) {
  for (let i = 0; i < 3; i++) {
    const X = x + i * 9;
    p.rect(X, TOP - 13, 3, 9, C.stone5).rect(X + 2, TOP - 13, 1, 9, C.stone3).rect(X, TOP - 14, 3, 1, C.white).rect(X, TOP - 9, 3, 1, C.red2);
    p.rect(X, TOP - 4, 3, 6, C.lamp2).rect(X + 2, TOP - 4, 1, 6, C.lamp0).px(X, TOP - 3, C.lamp4);
  }
  p.rect(x - 2, TOP + 2, 25, 2, C.lamp1).rect(x - 2, TOP + 2, 25, 1, C.lamp3);
}

function hangLamp(p, x, on) {
  p.line(x, 0, x, 26, C.ink); p.rect(x - 2, 25, 5, 2, C.lamp0);
  p.poly([[x - 3, 27], [x + 4, 27], [x + 10, 34], [x - 9, 34]], (i) => (i < x - 3 ? C.green2 : i < x + 3 ? C.green1 : C.green0)); p.rect(x - 9, 34, 19, 1, on ? C.lamp3 : C.green0);
  if (on) p.oval(x, 36, 5, 2, C.lamp4).rect(x - 2, 35, 5, 3, C.white).rect(x - 6, 35, 13, 1, C.lamp3); else p.oval(x, 35, 3, 1, C.stone2);
}

export default {
  id: "bar", w: 320, h: 180, clock: CLOCK,
  back(look) {
    const p = new Pix(320, 180), L = light(look);
    // wall: old plaster gone brown with smoke, boarded below
    paint(p, 0, 14, 320, 114, PLASTER, L, (x, y) => (noise(x, y, 22, 16) - 0.5) * 0.24 + (noise(x, y, 5) - 0.5) * 0.08 - (y < 40 ? (40 - y) / 110 : 0) - 0.04);
    paint(p, 0, 98, 178, 28, WOOD, L, (x, y) => (x % 9 === 0 ? -0.24 : x % 9 === 1 ? 0.07 : -0.05) + upgrain(x, y));
    paint(p, 0, 95, 178, 3, WOOD, L, (x, y) => (y === 95 ? 0.16 : -0.06));
    paint(p, 0, 123, 178, 3, DARKWOOD, L, 0.02);
    // timber posts and a brace
    for (const x of [48, 98, 162]) { paint(p, x, 14, 8, 110, DARKWOOD, L, (i, j) => upgrain(i, j) + (i === x ? 0.18 : i === x + 7 ? -0.25 : 0.03)); }
    // --- floor: long boards running away from us
    const vx = 168, vy = -40;
    for (let y = 126; y < 180; y++) for (let x = 0; x < 320; x++) {
      const u = ((x - vx) * 140) / (y - vy) + 400, b = Math.floor(u / 13), f = u - b * 13, cut = Math.floor((y * y) / 260 + hash(b, 1) * 60) % 38 === 0;
      let v = L(x, y) * 0.9 + (hash(b, 5) - 0.5) * 0.12 + (noise(u, y, 1.4, 14) - 0.5) * 0.14 - (y > 164 ? (y - 164) / 90 : 0) + 0.03;
      if (f < 0.9) v -= 0.2; else if (f < 1.7) v += 0.05; if (cut) v -= 0.16;
      v += Math.max(0, 1 - Math.hypot((x - 128) / (22 + (y - 126) * 1.1), (y - 126) / 40)) * 0.42; // firelight, fanning out
      if (x > 184) v += Math.max(0, 1 - Math.hypot((x - 245) / 80, (y - 160) / 17)) * 0.14; // the lamps, over the counter
      p.px(x, y, tone(WOOD, v, x, y));
    }
    // firelight on the boards
    this.door(p, L, look); this.window(p, L, look); this.hearth(p, L, look);
    // --- behind the bar
    paint(p, 178, 46, 142, 80, DARKWOOD, L, (x, y) => (x % 11 === 0 ? -0.2 : 0) + upgrain(x, y) - 0.12);
    for (const [y, s] of [[66, 11], [84, 41]]) {
      bottles(p, 184, 306, y, L, s);
      paint(p, 180, y, 128, 3, WOOD, L, (i, j) => (j === y ? 0.2 : -0.08)); paint(p, 180, y + 3, 128, 2, DARKWOOD, L, -0.3);
    }
    for (const x of [178, 306]) paint(p, x, 44, 5, 60, WOOD, L, (i, j) => (i === x ? 0.14 : -0.06) + upgrain(i, j));
    paint(p, 176, 45, 137, 4, WOOD, L, (x, y) => (y === 45 ? 0.2 : y === 48 ? -0.2 : 0.02));
    for (let x = 187; x < 304; x += 7) if (Math.abs(x - CLOCK.x) > 20) { p.line(x, 49, x, 51, C.lamp1); p.rect(x - 1, 51, 4, 3, C.stone3).px(x - 1, 51, C.foam); } // mugs on hooks
    // --- the clock
    const { x: cx, y: cy, r } = CLOCK;
    p.oval(cx + 1, cy + 2, r + 5, r + 5, C.ink); p.oval(cx, cy, r + 4, r + 4, C.wood1); p.oval(cx, cy, r + 3, r + 3, C.wood3);
    for (let a = 0; a < 6.283; a += 0.02) { const X = Math.round(cx + Math.cos(a) * (r + 2)), Y = Math.round(cy + Math.sin(a) * (r + 2)); p.px(X, Y, Math.cos(a) + Math.sin(a) < -0.4 ? C.lamp3 : Math.cos(a) + Math.sin(a) < 0.6 ? C.wood4 : C.wood2); }
    p.oval(cx, cy, r, r, C.wood1); p.oval(cx, cy, r - 1, r - 1, C.lamp4); p.dither(cx - r, cy, r * 2, r, C.wood5, (x, y) => (Math.hypot(x - cx, y - cy) < r - 1 ? (x - cx + y - cy) / 34 : 0));
    for (let h = 0; h < 12; h++) { const a = (h * Math.PI) / 6, s = Math.sin(a), c = -Math.cos(a); for (let k = h % 3 ? r - 3 : r - 5; k <= r - 3; k++) { p.px(Math.round(cx + s * k), Math.round(cy + c * k), C.wood1); if (h % 3 === 0) p.px(Math.round(cx + s * k) + (c ? 1 : 0), Math.round(cy + c * k) + (s ? 1 : 0), C.wood1); } }
    // --- the counter
    counterTop(p, L);
    paint(p, END, EDGE + 4, 320 - END, BASE - EDGE - 4, WOOD, L, (x, y) => upgrain(x, y) - (y - EDGE) / 160 + 0.02);
    for (let x = END + 5; x < 318; x += 28) { // panels
      paint(p, x, EDGE + 8, 22, 1, DARKWOOD, L, -0.2); paint(p, x, EDGE + 8, 1, 18, DARKWOOD, L, -0.2);
      paint(p, x + 1, EDGE + 26, 22, 1, WOOD, L, 0.14); paint(p, x + 22, EDGE + 9, 1, 18, WOOD, L, 0.1);
      paint(p, x + 1, EDGE + 9, 21, 17, WOOD, L, (i, j) => upgrain(i, j) - 0.14);
    }
    p.rect(END, BASE - 1, 142, 1, C.ink).rect(END, BASE, 142, 2, C.wood0);
    for (let x = END; x < 320; x++) { p.px(x, BASE - 5, tone(BRASS, L(x, 110) * 1.3, x, 1)); p.px(x, BASE - 4, C.lamp0); } // foot rail
    paint(p, END, EDGE + 4, 2, BASE - EDGE - 5, WOOD, L, 0.2);
    // --- table under the window
    this.table(p, 74, 148, L, lit(look), look.f.candleout);
    if (look.minute >= 150 && look.minute < 215) p.rect(56, 127, 13, 2, C.stone4).rect(57, 126, 11, 2, C.white).rect(59, 124, 6, 2, C.wood4).rect(60, 124, 3, 1, C.lamp2); // Marrow's supper
    // --- stools. Nell's is the first one and never goes up
    stool(p, 165, 148, L);
    for (const x of look.late ? [214] : [214, 252, 288]) stool(p, x, 149, L);
    // --- ceiling
    paint(p, 0, 0, 320, 14, DARKWOOD, L, (x, y) => (y % 7 === 6 ? -0.2 : 0) + grain(x, y) - 0.1);
    for (const x of [22, 92, 162, 234, 302]) shape(p, [[x - 8 + (x - 160) * 0.12, 0], [x + 9 + (x - 160) * 0.12, 0], [x + 6, 13], [x - 6, 13]], DARKWOOD, L, (i, j) => 0.06 + upgrain(i, j) + (i < x - 5 ? 0.1 : 0));
    paint(p, 0, 11, 320, 9, WOOD, L, (x, y) => grain(x, y) + (y === 11 ? 0.08 : y > 17 ? 0.02 : -0.1)); p.rect(0, 20, 320, 1, C.ink);
    p.dither(0, 21, 320, 3, C.wood0, 0.45);
    hangLamp(p, 206, true); hangLamp(p, 284, !look.late);
    return p;
  },
  door(p, L, look) {
    paint(p, 8, 60, 36, 66, DARKWOOD, L, 0.12); p.rect(11, 63, 30, 63, C.ink);
    paint(p, 12, 64, 28, 61, WOOD, L, (x, y) => ((x - 12) % 7 === 6 ? -0.24 : (x - 12) % 7 === 0 ? 0.1 : 0) + upgrain(x, y) + 0.02);
    for (const y of [72, 110]) { p.rect(12, y, 20, 3, C.stone1).rect(12, y, 20, 1, C.stone2); for (const x of [14, 21, 28]) p.px(x, y + 1, C.stone4); }
    p.rect(19, 80, 14, 14, C.wood0).rect(20, 81, 12, 12, C.night1).ramp(20, 81, 12, 12, [C.night1, C.night3]).rect(25, 81, 2, 12, C.wood0).rect(20, 86, 12, 1, C.wood0);
    p.px(22, 83, C.night4).px(29, 89, C.night4); p.rect(35, 98, 3, 5, C.lamp1).rect(35, 98, 2, 2, C.lamp3);
    shape(p, [[6, 131], [46, 131], [48, 139], [2, 139]], [C.wood0, C.red0, C.red1, C.red2], L, (x, y) => (y === 132 || y === 137 ? 0.2 : 0)); // mat
    // ship's lantern on a bracket over the door
    p.rect(20, 40, 8, 1, C.stone1).rect(25, 40, 1, 4, C.stone2).rect(23, 43, 5, 1, C.lamp1).rect(22, 44, 7, 2, C.lamp0).rect(22, 46, 7, 7, look.f.lanternout ? C.stone1 : C.lamp3).rect(24, 47, 3, 5, look.f.lanternout ? C.stone0 : C.lamp4).rect(25, 48, 1, 3, look.f.lanternout ? C.stone2 : C.white).rect(22, 46, 1, 7, C.wood1).rect(28, 46, 1, 7, C.wood1).rect(21, 53, 9, 2, C.lamp0).rect(21, 53, 9, 1, C.lamp1);
  },
  window(p, L, look) {
    const x = 60, y = 48, w = 34, h = 42;
    paint(p, x - 3, y - 3, w + 6, h + 6, DARKWOOD, L, 0.16); p.rect(x - 1, y - 1, w + 2, h + 2, C.ink);
    p.ramp(x, y, w, 30, [C.night1, C.night2, C.night3, C.night4]);
    p.rect(x, y + 30, w, 12, C.sea1).dither(x, y + 30, w, 3, C.sea3, 0.5);
    for (const [m, t] of [[7, 9], [19, 4], [28, 13]]) { p.rect(x + m, y + t, 1, 30 - t, C.ink).line(x + m - 4, y + t + 7, x + m + 4, y + t + 7, C.ink).line(x + m - 3, y + t + 13, x + m + 3, y + t + 13, C.ink).line(x + m, y + t, x + m + 5, y + 30, C.night1); }
    p.poly([[x + 1, y + 28], [x + 32, y + 28], [x + 29, y + 33], [x + 4, y + 33]], C.ink); p.rect(x + 13, y + 26, 2, 2, C.lamp3).rect(x + 13, y + 35, 2, 5, C.lamp1).px(x + 13, y + 37, C.lamp3);
    for (let i = 0; i < 9; i++) { const X = x + Math.floor(hash(i, 2) * w), Y = y + Math.floor(hash(i, 4) * (h - 8)), n = 2 + Math.floor(hash(i, 6) * 5); p.rect(X, Y, 1, n, C.night4).px(X, Y + n, C.mist); }
    p.rect(x + 16, y, 2, h, C.wood1).rect(x, y + 21, w, 2, C.wood1).rect(x, y + 21, w, 1, C.wood2);
    paint(p, x - 5, y + h + 1, w + 10, 3, WOOD, L, (i, j) => (j === y + h + 1 ? 0.24 : 0));
    if (look.f.curtainshut) for (let j = 0; j < 45; j++) for (let i = -2; i < w + 2; i++) { const m = Math.abs(i - w / 2 + 0.5) < 1, hem = j > 42; p.px(x + i, y - 2 + j, m || j === 44 ? C.wood0 : tone([C.wood0, C.red0, C.red1, C.red2, C.red3], L(x + i, y + j) + Math.sin(i * 1.15 + Math.sin(j / 17)) * 0.16 - (hem ? 0.2 : 0.02), i, j)); } // drawn across: the harbour can see to itself
    // short red curtains, drawn back
    else for (const s of [0, 1]) for (let j = 0; j < 40; j++) { const n = 8 - Math.round(4 * Math.sin((j / 40) * 3.1)); for (let i = 0; i < n; i++) p.px(s ? x + w + 1 - i : x - 2 + i, y - 2 + j, tone([C.wood0, C.red0, C.red1, C.red2], L(x, y + j) + (i % 3 === 1 ? 0.15 : -0.12), i, j)); }
    paint(p, x - 6, y - 4, w + 12, 2, BRASS, L, 0);
  },
  hearth(p, L, look) {
    const x0 = 106, x1 = 150;
    paint(p, x0, 20, 44, 58, PLASTER, L, (x, y) => (noise(x, y, 12) - 0.5) * 0.2 + (x === x0 ? 0.12 : x > x1 - 4 ? -0.14 : 0.02)); // breast
    const brick = (x, y) => { const r = Math.floor(y / 5), o = (x + (r % 2) * 5) % 10; return y % 5 === 0 || o === 0 ? -0.18 : (hash(Math.floor((x + (r % 2) * 5) / 10), r) - 0.5) * 0.2 + 0.02; };
    paint(p, x0 - 4, 80, 52, 47, BRICK, L, brick);
    // opening
    for (let y = 91; y < 127; y++) for (let x = 112; x < 145; x++) if (y > 95 - Math.sqrt(Math.max(0, 1 - ((x - 128) / 17) ** 2)) * 5) p.px(x, y, tone([C.ink, C.wood0, C.red0, C.lamp0, C.lamp1], 1.05 - Math.hypot(x - 128, (y - 119) * 0.9) / 24, x, y));
    p.rect(109, 125, 39, 3, C.stone2).rect(109, 125, 39, 1, C.stone4);
    // logs, flames
    p.rect(117, 121, 23, 3, C.wood0).rect(119, 118, 19, 3, C.wood1).rect(117, 121, 3, 3, C.wood3).rect(136, 118, 3, 3, C.lamp1); p.rect(121, 122, 14, 1, C.lamp1).rect(124, 119, 8, 1, C.lamp2);
    const flame = (cx, b, w, h, c) => { for (let j = 0; j < h; j++) { const q = j / h, n = w * Math.sqrt(1 - q) * (0.7 + 0.5 * Math.sin(q * 3)), k = Math.sin(q * 5 + cx) * 1.6 * q; for (let i = -n; i <= n; i++) p.px(Math.round(cx + i + k), b - j, c); } };
    if (look.f.firebig) { p.rect(116, 115, 25, 4, C.wood0).rect(118, 114, 21, 3, C.wood2).rect(116, 115, 3, 3, C.wood4).rect(138, 114, 3, 3, C.lamp2); for (const [q, w, h] of [[0, 1, 0], [1, 0.72, 5], [2, 0.45, 11], [3, 0.24, 15]]) { const c = [C.lamp1, C.lamp2, C.lamp3, C.lamp4][q]; flame(128, 118, 11 * w, 27 - h, c); flame(119, 118, 5 * w, 20 - h, c); flame(138, 118, 5 * w, 22 - h, c); } p.px(124, 89, C.lamp2).px(133, 86, C.lamp3).px(120, 94, C.lamp3); }
    else { flame(128, 119, 8, 19, C.lamp1); flame(121, 119, 4, 11, C.lamp1); flame(135, 119, 4, 13, C.lamp1);
    flame(128, 119, 6, 15, C.lamp2); flame(121, 119, 2, 7, C.lamp2); flame(135, 119, 2, 8, C.lamp2); flame(128, 119, 4, 10, C.lamp3); flame(127, 118, 2, 6, C.lamp4); }
    for (const x of [115, 140]) p.rect(x, 112, 2, 13, C.stone1).rect(x, 111, 2, 2, C.lamp2);
    // mantel and what lives on it
    paint(p, x0 - 8, 77, 60, 5, WOOD, L, (x, y) => (y === 77 ? 0.24 : y === 81 ? -0.24 : grain(x, y) - 0.02)); p.rect(x0 - 6, 82, 56, 1, C.ink);
    p.rect(110, 70, 3, 7, C.lamp4).rect(112, 70, 1, 7, C.wood4).rect(109, 75, 5, 2, C.lamp1); p.rect(142, 71, 3, 6, C.lamp4).rect(141, 75, 5, 2, C.lamp1);
    for (const [x, y] of [[111, 69], [143, 70]]) if (look.f.mantelout) wisp(p, x, y, 11); else p.rect(x, y - 3, 1, 3, C.lamp3).px(x, y - 1, C.white).px(x, y - 4, C.lamp2);
    p.rect(118, 74, 5, 3, C.night3).rect(119, 73, 3, 1, C.night4);
    // picture: a ship that did come back
    const picture = (p) => { paint(p, 116, 38, 26, 22, BRASS, L, -0.14); p.rect(118, 40, 22, 18, C.wood0).ramp(119, 41, 20, 10, [C.night2, C.night4, C.lamp3]).ramp(119, 51, 20, 6, [C.sea3, C.sea1]);
    p.poly([[123, 50], [136, 50], [134, 54], [125, 54]], C.wood0).rect(129, 42, 1, 8, C.wood0).poly([[130, 43], [135, 49], [130, 49]], C.stone5).poly([[128, 44], [125, 49], [128, 49]], C.stone4); };
    if (look.f.piccrooked) { tilted(p, (q) => q.rect(116, 38, 28, 24, C.wood1), [116, 38, 28, 24], 130, 36, 0.15); tilted(p, picture, [116, 38, 26, 22], 129, 36, 0.15); } else picture(p);
  },
  table(p, x, y, L, candle, blown) {
    p.oval(x, y - 1, 17, 3, C.wood0); p.rect(x - 2, y - 17, 4, 15, C.wood1).rect(x - 2, y - 17, 1, 15, C.wood3); p.line(x - 9, y - 1, x - 1, y - 6, C.wood1).line(x + 9, y - 1, x + 1, y - 6, C.wood0).line(x - 9, y, x - 1, y - 5, C.wood0);
    for (const s of [-1, 1]) { // chairs, backs to the wall
      const X = x + s * 25 - 5; paint(p, X, y - 34, 11, 3, WOOD, L, 0.08); for (const i of [0, 5, 10]) paint(p, X + i, y - 31, 1 + (i === 0), 14, WOOD, L, i === 0 ? 0.06 : -0.08);
      paint(p, X - 1, y - 17, 13, 3, WOOD, L, (i, j) => (j === y - 17 ? 0.2 : -0.08)); p.rect(X, y - 14, 2, 13, C.wood1).rect(X + 9, y - 14, 2, 13, C.wood0);
    }
    for (let j = -4; j <= 4; j++) for (let i = -21; i <= 21; i++) if ((i * i) / 441 + (j * j) / 17 <= 1) p.px(x + i, y - 19 + j, tone(WOOD, L(x + i, y - 19) + 0.1 + grain(x + i, y + j), i + 40, j + 40));
    for (let i = -20; i <= 20; i++) { const j = Math.round(Math.sqrt(Math.max(0, 1 - (i * i) / 441)) * 4); p.px(x + i, y - 18 + j, C.wood1).px(x + i, y - 17 + j, C.wood0); }
    p.rect(x - 1, y - 28, 3, 8, C.lamp4).rect(x + 1, y - 28, 1, 8, C.wood5).rect(x - 3, y - 20, 7, 1, C.lamp1);
    if (candle) p.rect(x, y - 32, 1, 3, C.lamp3).px(x, y - 30, C.white).px(x, y - 33, C.lamp2); else if (blown) wisp(p, x, y - 29, 15);
    p.rect(x + 8, y - 25, 5, 6, C.stone3).rect(x + 8, y - 25, 1, 6, C.stone5).rect(x + 8, y - 25, 5, 1, C.stone1).px(x + 13, y - 23, C.stone3).px(x + 13, y - 22, C.stone3);
  },
  mid(look) { // the counter and what stands on it: in front of the barman and of whoever sits at its end, behind everybody on this side of it
    const p = new Pix(320, 180), L = light(look);
    counterTop(p, L); pump(p, 262, L);
    half(p, 184, 104, !look.f.walked && !look.late);
    if (look.f.walked) p.rect(182, 94, 9, 2, C.wood5).rect(182, 95, 9, 1, C.wood3); // the coaster on top
    else p.rect(182, 104, 9, 1, C.wood5);
    p.rect(213, 97, 9, 5, C.stone4).rect(213, 97, 9, 1, C.white).rect(220, 98, 2, 4, C.stone2).rect(214, 95, 6, 2, C.stone5); // folded cloth
    if (look.late) { stool(p, 202, 102, L, true); stool(p, 252 + 46, 102, L, true); }
    if (look.f.pursed && !look.f.walked) p.oval(199, 101, 4, 3, C.ink).oval(199, 101, 3, 2, C.sea2).rect(197, 100, 3, 1, C.sea4).rect(197, 98, 5, 1, C.lamp3).px(199, 97, C.lamp4); // her purse, with her again
    return { pix: p, z: 150 };
  },
  front() { // the near post, dark against the room
    const p = new Pix(320, 180); p.rect(311, 0, 9, 180, C.wood0).rect(311, 0, 1, 180, C.wood2).rect(316, 0, 4, 180, C.ink);
    return p;
  },
  lights: (look) => [
    { x: FIRE.x, y: FIRE.y, r: look.f.firebig ? 82 : 62, c: "#f09a33", a: look.f.firebig ? 0.62 : 0.5, flicker: true }, ...(look.f.lanternout ? [] : [{ x: 25, y: 49, r: 30, c: "#ffcb62", a: 0.35 }]),
    ...(look.f.mantelout ? [] : [[111, 67], [143, 68]].map(([x, y]) => ({ x, y, r: 11, c: "#ffcb62", a: 0.4, flicker: true }))), { x: 206, y: 37, r: 46, c: "#ffcb62", a: 0.4 },
    ...(look.late ? [] : [{ x: 284, y: 37, r: 44, c: "#ffcb62", a: 0.4 }]), ...(lit(look) ? [{ x: 74, y: 117, r: 26, c: "#ffcb62", a: 0.4, flicker: true }] : []),
  ],
  water: null,
  walk: { x0: 18, x1: 298, y0: 154, y1: 178 },
  scale: [0.92, 1],
  start: { x: 60, y: 164 },
  spots: {
    exit: { x: 26, y: 156, box: [8, 60, 36, 72] }, fire: { x: 100, y: 157, box: [102, 76, 52, 52] }, nell: { x: 142, y: 158, box: [150, 100, 32, 50] },
    barman: { x: 236, y: 157, box: [222, 62, 32, 44] }, clock: { x: 214, y: 160, box: [218, 18, 40, 40] },
    marrow: { x: 96, y: 160, box: [44, 82, 21, 48] }, // up to the candle, which is a thing of its own. Only while he's in: main.js, cast()
  },
  // What can be looked at. x, y: where you stand for it. box: what you tap, and also: more of the same.
  things: {
    ceiling: { x: 160, y: 162, box: [48, 2, 262, 17] },
    fire: { x: 100, y: 157, box: [110, 90, 36, 38] }, mantel: { x: 146, y: 156, box: [98, 66, 60, 16] }, painting: { x: 129, y: 156, box: [114, 36, 30, 26] }, lantern: { x: 26, y: 156, box: [18, 39, 15, 18] }, door: { x: 26, y: 156, box: [8, 60, 36, 66] },
    candle: { x: 50, y: 156, box: [67, 113, 13, 16] }, tankard: { x: 98, y: 156, box: [81, 118, 13, 13] }, table: { x: 98, y: 157, box: [50, 129, 50, 20] }, window: { x: 77, y: 156, box: [66, 46, 22, 44] }, curtains: { x: 62, y: 156, box: [54, 43, 13, 48], also: [[87, 43, 13, 48]] },
    bottles: { x: 204, y: 157, box: [184, 56, 36, 28], also: [[220, 68, 36, 16], [256, 56, 50, 28]] }, mugs: { x: 196, y: 157, box: [184, 44, 34, 12], also: [[258, 44, 48, 12]] }, lamps: { x: 206, y: 160, box: [196, 22, 20, 18], also: [[274, 22, 20, 18]] },
    pumps: { x: 271, y: 157, box: [259, 82, 26, 20] }, cloth: { x: 218, y: 157, box: [210, 91, 15, 13] }, counter: { x: 236, y: 157, box: [178, 98, 132, 36] }, stools: { x: 232, y: 157, box: [206, 126, 17, 24], also: [[244, 126, 17, 24], [280, 126, 17, 24]] },
  },
  // At eleven he puts the stools up on the counter.
  moved: (look) => (look.late ? { stools: { x: 232, y: 157, box: [206, 126, 17, 24], also: [[194, 82, 16, 21], [290, 82, 16, 21]] } } : {}),
  people: { nell: { x: 165, y: 146, sit: true, flip: false }, barman: { x: 238, y: 109, flip: true }, marrow: { x: 60, y: 125 } },
  smoke: [],
};

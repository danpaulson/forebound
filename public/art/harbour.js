// Brushes shared by the four outdoor harbour rooms (dock, ropewalk, lane, wall).
// The idea: every surface has a cold ramp (moonlight) and a warm one (lamplight). A surface is painted by saying how
// light it is at (x, y); lamps push it up the ramp and over to the warm side. Everything lands on the palette, dithered.
import { Pix, C } from "./pix.js";

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const hash = (x, y = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
};
const { ink, night0, night1, night2, night3, night4, mist, stone0, stone1, stone2, stone3, stone4, stone5, wood0, wood1, wood2, wood3, wood4, wood5,
  lamp0, lamp1, lamp2, lamp3, lamp4, red0, plum0, sea0, sea1, sea2, sea3, sea4, foam, white } = C;
// [cold, warm], darkest first
export const M = {
  wood: [[ink, wood0, stone0, stone1, stone2, stone3], [wood0, wood1, wood2, wood3, wood4, wood5]],
  tar: [[ink, ink, wood0, stone0, stone1, stone2], [ink, wood0, wood1, wood2, wood3, wood4]],
  stone: [[ink, night0, stone0, stone1, stone2, stone3, stone4], [wood0, stone0, wood1, wood2, wood3, wood4, wood5]],
  brick: [[ink, night0, stone0, stone1, stone2, stone3], [wood0, wood1, wood2, wood3, wood4, wood5]],
  slate: [[ink, night0, night1, night2, night3, night4], [stone0, plum0, stone1, wood2, wood3, wood4]],
  plaster: [[night0, night1, stone1, stone2, stone3, stone4], [wood1, wood2, wood3, wood4, wood5, lamp4]],
  cloth: [[night1, night2, night4, mist, stone5, white], [wood2, wood3, wood4, wood5, lamp4, white]],
  canvas: [[stone0, stone1, stone2, stone3, stone4, stone5], [wood1, wood2, wood3, wood4, wood5, lamp4]],
  water: [[ink, sea0, sea1, sea2, sea3, sea4, foam], [wood0, lamp0, lamp1, lamp2, lamp3, lamp4, white]],
};
export const warmth = (lamps, x, y) => { let w = 0; for (const l of lamps) { const dx = x - l.x, dy = (y - l.y) * (l.sq || 1.15), d = Math.sqrt(dx * dx + dy * dy); if (d < l.r) { const q = 1 - d / l.r; w += (l.s || 1) * q * q; } } return w; };
const step = (v, x, y) => { const k = Math.floor(v), f = clamp((v - k - 0.5) * 1.8 + 0.5); return k + (bay(x, y) < f ? 1 : 0); };
// colour of material m, v steps up its ramp, w = lamplight
export const tone = (m, v, w, x, y) => { const warm = w > 0.07 + bay(x, y) * 0.16, r = m[warm ? 1 : 0]; return r[clamp(step(v + w * 3, x, y), 0, r.length - 1)]; };
// a painter for p.poly
export const lit = (m, v, lamps = []) => (x, y) => tone(m, typeof v === "function" ? v(x, y) : v, lamps.length ? warmth(lamps, x, y) : 0, x, y);
export const fill = (p, x, y, w, h, f) => { for (let j = y | 0; j < y + h; j++) for (let i = x | 0; i < x + w; i++) p.px(i, j, f(i, j)); return p; };

// ---------- textures: (x, y) => how light ----------
export const planksV = (w, base = 2, x0 = 0) => (x, y) => { const k = Math.floor((x - x0) / w), u = (((x - x0) % w) + w) % w; return u === 0 ? base - 1.6 : base + hash(k, 7) * 0.8 - 0.4 + (noise(x * 0.9 + k * 9, y * 0.09) - 0.5) * 0.9 + (u === 1 ? 0.35 : 0); };
export const planksH = (h, base = 2, y0 = 0) => (x, y) => { const k = Math.floor((y - y0) / h), u = (((y - y0) % h) + h) % h; return u === h - 1 ? base - 1.6 : base + hash(3, k) * 0.7 - 0.35 + (noise(x * 0.08, y * 0.9 + k * 5) - 0.5) * 0.9 + (u === 0 ? 0.5 : 0); };
// courses of stone; joints fade in and out so that the wall has quiet places
export const blocks = (w, h, base = 2.4, joint = 1.1) => (x, y) => {
  const r = Math.floor(y / h), X = x + (r & 1) * (w >> 1) + ((hash(r, 5) * 5) | 0), k = Math.floor(X / w), u = X - k * w, v = y - r * h, patch = noise(x / 26 + 3, y / 17 + 9);
  let t = base + (hash(k, r) - 0.5) * 0.9 + (patch - 0.5) * 1.3;
  if (u === 0 || v === h - 1) t -= joint * clamp((patch - 0.2) * 3); else if (v === 0) t += 0.45 * clamp((patch - 0.3) * 3);
  return t;
};
export const slates = (w, h, base = 2, y0 = 0, slope = 0) => (x, y) => { const Y = y - y0, r = Math.floor(Y / h), X = x + (r & 1) * (w >> 1) - Y * slope, k = Math.floor(X / w), u = X - k * w, v = Y - r * h; return base + (hash(k, r + 40) - 0.5) * 1.1 + (v >= h - 1 ? -1.2 : v === 0 ? 0.5 : 0) + (u < 1 ? -0.7 : 0); };
// boards or setts on the ground, running away to (vx, vy). wet = shine under the lamps
export const ground = ({ vx, vy, k, rows = 9, base = 2, shine = [], amp = 1 }) => (x, y) => {
  const d = Math.max(1, y - vy), u = ((x - vx) / d) * k, i = Math.floor(u), f = u - i, z = 900 / d + hash(i, 3) * rows, j = Math.floor(z / rows), g = z / rows - j;
  let t = base + (hash(i, j) - 0.5) * 0.9 * amp + (noise(u * 3.1, z * 0.45) - 0.5) * 0.7 * amp;
  if (f * (d / k) < 1) t -= 1.5; else if (f * (d / k) < 2) t += 0.35;
  if (g < 0.05) t -= 1.1;
  return t;
};

// rounded setts in staggered courses
export const setts = ({ vx, vy, k, rows = 1, base = 2 }) => (x, y) => {
  const d = Math.max(1, y - vy), z = 900 / d / rows, j = Math.floor(z), g = 1 - (z - j), u = ((x - vx) / d) * k + (j & 1) * 0.5 + hash(j, 2) * 0.3, i = Math.floor(u), f = u - i, pw = d / k, ph = (rows * d * d) / 900, patch = noise(x / 24 + 1, y / 9 + 4);
  if (f * pw < 1 || g * ph < 1) return base - 0.5 - patch * 1.1;
  return base + (hash(i, j) - 0.5) * 1.1 + (patch - 0.5) * 1.2 + (g * ph < 2 ? 0.55 : 0) - (g > 0.8 ? 0.3 : 0);
};

// ---------- sky ----------
export function sky(p, h, { moon, base = 0, cover = 0.52, seed = 0, stars = 70 }) {
  const R = [night0, night0, night1, night2, night3, night4, mist, stone5];
  for (let y = 0; y < h; y++) for (let x = 0; x < p.w; x++) {
    const g = y / h, md = Math.hypot(x - moon.x, (y - moon.y) * 1.3) / moon.glow, near = clamp(1 - md);
    const sx = 46 + g * 30, sy = 15 - g * 6; // clouds flatten towards the horizon
    const f = (X, Y) => noise(X / sx + seed, Y / sy + seed) * 0.55 + noise(X / (sx * 0.42) + seed * 3, Y / (sy * 0.45)) * 0.3 + noise(X / 7, Y / 3) * 0.15;
    const n = f(x, y), tw = f(x + (moon.x > x ? 5 : -5), y + (moon.y > y ? 2 : -2.5)), c = clamp((n - cover) * 9);
    let v = 0.75 + base + g * 1.7 + near * near * 2.2;
    if (c > 0) { const edge = clamp((n - tw) * 9, -1, 1); v = v * (1 - c) + c * (0.9 + g * 1.3 + base + near * 2.3 + edge * (0.5 + near * 2)); }
    p.px(x, y, R[clamp(step(v, x, y), 0, 7)]);
  }
  for (let i = 0; i < stars; i++) { const x = (hash(i, 91 + seed) * p.w) | 0, y = (hash(i, 17 + seed) ** 1.5 * h * 0.75) | 0; if ([night0, night1].includes(p.get(x, y)) && Math.hypot(x - moon.x, y - moon.y) > moon.r + 9) p.px(x, y, i % 5 ? night3 : mist); }
  if (moon.r) {
    const r = moon.r;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) {
      const m = noise((x + 40) / (r * 0.42), (y + 11) / (r * 0.36)), v = 2.7 - ((x * 0.6 + y * 0.8) / r) * 0.75 - (m > 0.58 ? 0.9 : 0);
      p.px(moon.x + x, moon.y + y, [stone3, stone4, stone5, white][clamp(step(v, x + 40, y + 40), 1, 3)]);
      const rag = noise((x + 60) / (r * 0.8), 5) * r * 0.5; // a rag of cloud across the lower half
      if (y > r * 0.4 && y < r * 0.4 + rag - 1.5 && x > -r * 0.5) p.px(moon.x + x, moon.y + y, y < r * 0.4 + 1 ? mist : night4);
    }
  }
}

// ---------- water ----------
// shine: [{ x, y (where the light stands), w (half width), s, warm }]
export function water(p, x0, y0, w, h, { base = 1.2, shine = [], far = 1, fade = 0, horizon = y0 } = {}) {
  for (let y = y0; y < y0 + h; y++) {
    const d = (y - horizon) / 10 + far, wy = 26 / d; // rows are closer together far away
    for (let x = x0; x < x0 + w; x++) {
      const n = noise(x / (7 * d + 3), wy * 3.1 + 7) * 0.6 + noise(x / (17 * d + 5) + 40, wy * 1.7) * 0.4;
      let v = base + (n - 0.5) * 2.6 + fade * ((y - y0) / h), wm = 0;
      for (const l of shine) {
        const q = Math.abs(x - l.x - (noise(y * 0.7, l.x) - 0.5) * 5 * d) / (l.w * (1 + (y - y0) / h * 0.8)); if (q >= 1) continue;
        const on = hash(y, (l.x | 0) + 5) * 0.55 + n * 0.75 - q * 0.75 + l.s * 0.45; if (on < 0.48) continue;
        const a = clamp((on - 0.48) * 4) * (1 - q * 0.6) * l.s * (1 - clamp((y - (l.y0 ?? y0)) / (l.len || 60)) * 0.7);
        if (l.warm) wm = Math.max(wm, a); else v += a * 3.4;
      }
      p.px(x, y, wm > 0.16 ? M.water[1][clamp(step(0.6 + wm * 4, x, y), 0, 5)] : M.water[0][clamp(step(v, x, y), 0, 6)]);
    }
  }
}

// ---------- things ----------
// warm air around a lamp, over sky and walls
export function halo(p, x, y, r, s = 0.5) {
  const up = { [ink]: wood0, [night0]: wood1, [night1]: wood1, [night2]: lamp0, [night3]: wood3, [night4]: wood4, [sea0]: wood1, [sea1]: lamp0, [stone0]: wood1, [stone1]: lamp0, [stone2]: wood3 };
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = 1 - Math.hypot(i, j) / r; if (q > 0.12 && bay(x + i, y + j) < q * q * s * 1.9) { const c = up[p.get(x + i, y + j)]; if (c) p.px(x + i, y + j, c); } }
}
export function lantern(p, x, y, on = true) { // 7 wide, 11 tall, hangs or stands; x,y = middle of the glass
  p.art(x - 3, y - 6, ["...k...", "..kkk..", ".kkkkk.", "k33433k", "k34443k", "k34443k", "k24442k", "k23432k", ".kkkkk.", "..kkk.."], { k: ink, 2: on ? lamp2 : night1, 3: on ? lamp3 : night1, 4: on ? lamp4 : night2 });
}
export function lampPost(p, x, foot, h) {
  p.rect(x - 1, foot - h, 3, h, ink).rect(x + 1, foot - h + 4, 1, h - 6, lamp0).rect(x + 1, foot - h + 4, 1, h >> 2, lamp1);
  p.rect(x - 3, foot - 4, 7, 4, ink).rect(x - 2, foot - 7, 5, 3, ink).rect(x + 2, foot - 4, 2, 1, wood2).rect(x - 4, foot - h + 3, 9, 1, ink);
  lantern(p, x, foot - h - 3);
}
export function win(p, x, y, w, h, on, { bars = 1, rows = 1, frame = wood1, curtain = 0, light = on ? lamp1 : stone1 } = {}) {
  p.rect(x - 2, y - 2, w + 4, h + 4, ink).rect(x - 1, y - 1, w + 2, h + 2, frame);
  if (on) { fill(p, x, y, w, h, (X, Y) => { const v = 3.4 - Math.hypot((X - x - w / 2) / w * 2.2, (Y - y - h * 0.4) / h * 1.8) * 1.7; return [lamp1, lamp2, lamp3, lamp4, lamp4][clamp(step(v, X, Y), 0, 4)]; }); }
  else { fill(p, x, y, w, h, (X, Y) => ((X - x) + (Y - y) * 0.7 < w * 0.45 ? night2 : (X - x) + (Y - y) * 0.7 < w * 0.6 ? night1 : night0)); }
  if (curtain) for (let j = 0; j < h; j++) { const c = Math.round(curtain * w * (1 - Math.sin((j / h) * 2.4) * 0.45)); p.rect(x, y + j, c, 1, on ? lamp1 : night1).rect(x + w - c, y + j, c, 1, on ? lamp0 : night0); }
  for (let i = 1; i <= bars; i++) p.rect(x + Math.round((w * i) / (bars + 1)) , y, 1, h, on ? wood1 : ink);
  for (let i = 1; i <= rows; i++) p.rect(x, y + Math.round((h * i) / (rows + 1)), w, 1, on ? wood1 : ink);
  p.rect(x - 3, y + h + 1, w + 6, 2, light).rect(x - 3, y + h + 2, w + 6, 1, ink);
}
export function rope(p, x0, y0, x1, y1, sag, a, b = 0) { // a = colour, b = shadow side
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5 + sag * 2; let k = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)); if (b) p.px(x, y + 1, b).px(x, y, (k++ >> 1) & 1 ? a : b); else p.px(x, y, a); }
}
export function coil(p, x, y, rx, ry, cols = [wood1, wood2, wood3, wood4]) { // a coil lying down: x,y = bottom middle
  for (let k = 0; k < 4; k++) { p.oval(x, y - 1 - k * 2, rx - (k > 2 ? 1 : 0), ry, ink); ring(p, x, y - 2 - k * 2, rx - (k > 2 ? 1 : 0), ry, cols[Math.min(3, k)], cols[Math.max(0, k - 1)]); }
  p.oval(x, y - 8, Math.round(rx * 0.55), Math.round(ry * 0.5), ink); ring(p, x, y - 8, Math.round(rx * 0.72), Math.round(ry * 0.66), cols[2], cols[1]);
}
export function ring(p, x, y, rx, ry, a, b, th = 1) { const n = (rx + ry) * 5; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, X = Math.round(x + Math.cos(t) * rx), Y = Math.round(y + Math.sin(t) * ry); p.rect(X, Y, th, 1, ((i * 9) / n) * 3 % 2 < 1.2 ? a : b); } }
export function sack(p, x, y, w, h, lamps, m = M.canvas) { // x,y = bottom middle. A tied sack: slumped, creased, two ears at the neck
  const a = w / 2, n = h - 3;
  for (let j = 0; j < n; j++) { const t = j / (n - 1), half = Math.round(a * (t < 0.28 ? 0.42 + t * 1.75 : t > 0.88 ? 0.94 : 1 - (0.5 - t) ** 2 * 0.35)); for (let i = -half; i <= half; i++) { const X = Math.round(x + i), Y = y - n + 1 + j, edge = Math.abs(i) === half || j === n - 1, crease = t < 0.55 && Math.abs(i / half) > 0.12 && (Math.round((i / half) * 6) & 1) && t < 0.6 - Math.abs(i / half) * 0.4; p.px(X, Y, edge ? wood0 : tone(m, 4.3 - t * 2.1 - (i / a) * 0.5 - (crease ? 1.1 : 0), warmth(lamps, X, Y) * 0.45, X, Y)); } }
  const k = Math.round(x), q = y - n; p.rect(k - 3, q, 6, 1, wood0).rect(k - 2, q, 4, 1, red0).rect(k - 3, q - 2, 2, 2, stone4).rect(k + 1, q - 2, 2, 2, stone3).rect(k - 1, q - 1, 2, 1, stone2).px(k - 4, q - 2, wood0).px(k + 3, q - 2, wood0).rect(k - 3, q - 3, 2, 1, wood0).rect(k + 1, q - 3, 2, 1, wood0);
}
export function rain(p, x0, y0, w, h, n, seed, c1 = night3, c2 = night2, len = 5) { for (let i = 0; i < n; i++) { const x = x0 + hash(i, seed) * w, y = y0 + hash(i, seed + 1) * h; for (let k = 0; k < len; k++) if (y + k < y0 + h) p.px(x - k * 0.3, y + k, k < 2 ? c2 : c1); } }
// the shipyard across the water, very small: cranes, sheds, masts, lights. Returns where the lights are, for reflections
export function farBank(p, x0, x1, y, seed = 1, big = 1) {
  const L = [];
  for (let x = x0; x < x1; x++) { const h = 2 + noise(x / 19 + seed, 1) * 5 * big + noise(x / 5, seed) * 1.6; p.rect(x, y - h, 1, h, night0); if (hash(x, seed) > 0.8) p.px(x, y - h, night1); }
  const crane = (x, h, d) => { p.rect(x, y - h, 2, h, night0).line(x, y - h, x + d * h * 0.75, y - h * 1.35, night0).line(x + 1, y - h, x + 1 + d * h * 0.75, y - h * 1.35, night0).line(x, y - h * 0.9, x - d * 5, y - h * 1.02, night0).line(x + d * h * 0.75, y - h * 1.35, x + d * h * 0.75, y - h * 0.7, night0); p.px(x + d * h * 0.75, y - h * 1.35 - 1, C.red2); };
  const n = Math.max(1, Math.round((x1 - x0) / 62));
  for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.3 + hash(i, seed + 3) * 0.4) * (x1 - x0)) / n; crane(x | 0, (13 + hash(i, seed + 4) * 7) * big, hash(i, seed + 5) > 0.45 ? 1 : -1); p.rect(x + 7, y - 8 * big, 13 * big, 8 * big, night0).poly([[x + 6, y - 8 * big], [x + 13, y - 11 * big], [x + 21, y - 8 * big]], night1); }
  for (let i = 0; i < (x1 - x0) / 11; i++) { const x = (x0 + hash(i, seed + 8) * (x1 - x0)) | 0, Y = (y - 2 - hash(i, seed + 9) * 5) | 0; p.px(x, Y, i % 3 ? lamp2 : lamp3); if (i % 3 === 0) { p.px(x + 1, Y, lamp1); L.push(x); } }
  return L;
}
export { Pix, C };

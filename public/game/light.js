// Light and scene painting without a screen: plain arrays in, plain pictures out. Runs on the page and in painter.js, off it.
import { Pix, C, RGB } from "../art/pix.js";

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const pic = (w, h, d = new Uint8ClampedArray(w * h * 4)) => ({ w, h, d, rgba() { return this.d; } });
export const plain = (p) => pic(p.w, p.h, p.rgba());

// A lamp's pool of light, one art pixel per pixel: rings that break up in dither.
export function pool(r, steps = 6) {
  const n = Math.max(4, Math.round(r)), o = pic(n * 2, n * 2);
  for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) { const v = Math.max(0, 1 - Math.hypot(x - n + 0.5, y - n + 0.5) / n), k = v * v * steps, q = Math.floor(k) + (bay(x, y) < k % 1 ? 1 : 0); o.d.set([255, 255, 255, (q / steps) * 255], (y * n * 2 + x) * 4); }
  return o;
}

// Bloom: what shines (lamps, windows, the moon) spreads into the pixels round it, in dithered steps on the art's own grid.
const SHINES = { [C.lamp4]: 1, [C.lamp3]: 0.8, [C.lamp2]: 0.3, [C.white]: 0.45 };
function blur(a, w, h, r) {
  const t = new Float32Array(a.length), n = r * 2 + 1;
  for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += a[o + x + r]; if (x - r - 1 >= 0) s -= a[o + x - r - 1]; if (x >= 0) t[o + x] = s / n; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) a[y * w + x] = s / n; } }
}
export function bloom(p, seen) { // seen(i): false where something stands in front
  const { w, h } = p, sum = [0, 1, 2].map(() => new Float32Array(w * h)); let any = 0;
  for (let i = 0; i < p.d.length; i++) { const k = SHINES[p.d[i]]; if (k && (!seen || seen(i))) { any += k; for (let c = 0; c < 3; c++) sum[c][i] = (RGB[p.d[i]][c] / 255) * k; } }
  if (!any) return null;
  const near = sum.map((a) => { const b = a.slice(); blur(b, w, h, 2); blur(b, w, h, 2); return b; }); sum.forEach((a) => { blur(a, w, h, 9); blur(a, w, h, 9); });
  const o = pic(w, h), S = 9, much = Math.min(1, (0.035 * w * h) / any); // a page or a sunrise is bright already; bloom is for lamps
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, c = [0, 1, 2].map((k) => near[k][i] * 0.42 + sum[k][i] * 1.5), peak = Math.max(...c), [r, g, b] = RGB[p.d[i]], v = peak * much * (1 - ((r * 0.3 + g * 0.6 + b * 0.1) / 255) * 0.95); if (v < 0.012) continue;
    const k = Math.min(0.62, v) * S, q = Math.floor(k) + (bay(x, y) < k % 1 ? 1 : 0); if (q) o.d.set([(c[0] / peak) * 255, (c[1] / peak) * 255, (c[2] / peak) * 255, (q / S) * 255], i * 4);
  }
  return o;
}

// What a screen wider than the picture sees past its edges: each row's own colour at the edge, softened, breaking up and going out into the dark. Never the picture itself: a second moon is a mistake.
export const WING = 120, FADE = 64;
export function wings(p) {
  return [-1, 1].map((side) => {
    const o = pic(WING, p.h), rows = [];
    for (let y = 0; y < p.h; y++) { const s = [0, 0, 0]; let n = 0; for (let x = 0; x < 10; x++) { const c = p.get(side < 0 ? x : p.w - 1 - x, y); if (!c) continue; const q = RGB[c]; n++; for (let k = 0; k < 3; k++) s[k] += q[k]; } rows.push(n ? s.map((v) => v / n) : [11, 14, 26]); }
    for (let y = 0; y < p.h; y++) {
      const c = [0, 0, 0]; let n = 0; for (let j = -7; j <= 7; j++) { const r = rows[y + j]; if (r) { n++; for (let k = 0; k < 3; k++) c[k] += r[k]; } }
      for (let x = 0; x < WING; x++) { const far = side < 0 ? WING - 1 - x : x, v = Math.max(0, 1 - far / FADE), k = Math.floor(v * v * 6 + bay(x, y)) / 6 * 0.7, d = [11, 14, 26]; o.d.set([d[0] + (c[0] / n - d[0]) * k, d[1] + (c[1] / n - d[1]) * k, d[2] + (c[2] / n - d[2]) * k, 255], (y * WING + x) * 4); }
    }
    return o;
  });
}

// The edge of a person that a lamp on this side (-1 left, 1 right) would catch: the first colour inside the dark outline, and a scatter behind it.
export function rim(p, side) {
  const o = pic(p.w, p.h);
  for (let y = 0; y < p.h; y++) for (let k = 0, x = side < 0 ? 0 : p.w - 1; k < p.w; k++, x -= side) {
    if (!p.get(x, y)) continue; let n = 0; // from the outside in, once for every row
    for (let j = 0; j < 7 && n < 3; j++) { const X = x - side * j, c = p.get(X, y); if (!c) break; if (c === C.ink) { if (n) break; continue; } n++; if (n === 1 || bay(X, y) < (n === 2 ? 0.5 : 0.2)) o.d.set([255, 255, 255, n === 1 ? 255 : 150], (y * p.w + X) * 4); }
    break;
  }
  return o;
}

// Where a scene's picture comes from: its own file, or for "end-<key>" the painting of that ending.
export async function sceneOf(id) { if (!id.startsWith("end-")) return (await import(`../art/scenes/${id}.js`)).default; const { ending } = await import("../art/endings.js"); return { layers: (look) => [{ pix: ending(id.slice(4), look), depth: 0 }] }; }
// A scene, painted: see "Scenes" in docs/ART.md. Throws if there is nothing to show.
const call = (v, look) => (typeof v === "function" ? v(look) : v);
export function paintScene(s, look) {
  const layers = (call(s.layers, look) || []).filter((l) => l?.pix?.w && l.pix.h).slice(0, 6); if (!layers.length) throw new Error("no picture in it");
  const W = 320, H = 180, at = layers.map((l) => l.x ?? -Math.round((l.pix.w - W) / 2)), top = (x, y) => { for (let i = layers.length - 1; i >= 0; i--) if (layers[i].pix.get(x - at[i], y)) return i; return 0; };
  const all = new Pix(W, H); layers.forEach((l, i) => all.put(l.pix, at[i], 0));
  const cover = layers.map((l, i) => { const above = layers.slice(i + 1).map((m, k) => [m.pix, at[i] - at[i + 1 + k]]); return above.length ? (n) => { const x = n % l.pix.w, y = (n / l.pix.w) | 0; return !above.some(([m, dx]) => m.get(x + dx, y)); } : null; });
  const out = { w: W, focus: Number.isFinite(call(s.focus, look)) ? call(s.focus, look) : 160, still: !!s.still, rain: !!call(s.rain, look), wings: wings(all), water: null,
    layers: layers.map((l, i) => ({ pic: plain(l.pix), x: at[i], depth: l.depth || 0, bloom: bloom(l.pix, cover[i]) })) };
  try { out.lights = (call(s.lights, look) || []).map((l) => ({ x: l.x, y: l.y, r: l.r, c: l.c, a: l.a, flicker: !!l.flicker, depth: layers[top(l.x, l.y)].depth || 0 })); } catch { out.lights = []; }
  try { out.moves = (call(s.moves, look) || []).map((m) => ({ x: m.x, y: m.y, ms: m.ms || 300, depth: m.depth || 0, frames: m.frames.filter(Boolean).map(plain) })).filter((m) => m.frames.length); } catch { out.moves = []; }
  const wb = call(s.water, look);
  if (wb) { // cut from whichever layer the water is painted on
    const x0 = Math.round(call(wb.x0, look) ?? 0), x1 = Math.round(call(wb.x1, look) ?? W), y0 = Math.round(call(wb.y0, look)), y1 = Math.min(H, Math.round(call(wb.y1, look))), n = new Array(layers.length).fill(0);
    if (x1 > x0 && y1 > y0) { for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 3) n[top(x, y)]++; const i = wb.layer ?? n.indexOf(Math.max(...n)), q = new Pix(x1 - x0, y1 - y0).put(layers[i].pix, at[i] - x0, -y0); out.water = { layer: i, x: x0, y: y0, pic: plain(q) }; }
  }
  return out;
}

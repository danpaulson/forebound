// The night, and how it gets worse: rain, wind, mist, far lightning, wet ground and a sea that climbs. All of it on the art's own pixel grid.
import { ParticleContainer, Particle, Texture, Rectangle, Container, Sprite, TilingSprite } from "../lib/pixi.min.mjs";
import { Pix, C } from "../art/pix.js";
import { water, noise, hash, bay, clamp } from "../art/harbour.js";

const H = 180, sheet = (p) => { const c = document.createElement("canvas"); c.width = p.w; c.height = p.h; c.getContext("2d").putImageData(new ImageData(p.rgba(), p.w, p.h), 0, 0); const t = Texture.from(c, true); t.source.scaleMode = "nearest"; return t; };
// Where the weather is. rain: true or [from, to]. mist: rows it drifts in. sky: down to where lightning shows.
export const OUT = {
  dock: { rain: true, mist: [[52, 26], [88, 24]], sky: 64, bolt: [150, 300], ground: 112 }, wall: { rain: true, mist: [[60, 26], [84, 22]], sky: 72, bolt: [130, 460], ground: 117 }, lane: { rain: true, mist: [[84, 34], [104, 26]], sky: 17, ground: 122 },
  customs: { rain: true, mist: [[84, 26], [116, 26]], sky: 100, bolt: [262, 318], ground: 140 }, ropewalk: { rain: [240, 306], ground: 128 },
};
export const worse = (minute) => clamp((minute || 0) / 300);

// ---------- rain ----------
const LEAN = [[1, 5], [2, 6], [3, 7], [5, 9]]; // how far a drop leans and falls: the wind, in four steps
let art = null;
const rainArt = () => (art ||= (() => { const p = new Pix(32, 10); LEAN.forEach(([dx, h], i) => { for (let k = 0; k < h; k++) p.px(i * 8 + Math.round((1 - k / (h - 1)) * dx), k, k > h - 3 ? C.mist : C.night4); }); const t = sheet(p); return LEAN.map(([dx, h], i) => new Texture({ source: t.source, frame: new Rectangle(i * 8, 0, dx + 1, h) })); })());
export class Rain {
  constructor() { this.view = new ParticleContainer({ dynamicProperties: { position: true, color: false } }); this.drops = []; this.t = 0; this.view.visible = false; }
  set(k, where, w) { // k 0..1, from a drizzle to a gale
    this.view.visible = !!where; if (!where) return; this.k = k; [this.x0, this.x1] = Array.isArray(where) ? where : [0, w]; const i = Math.min(3, Math.floor(k * 4)), [dx, h] = LEAN[i], span = this.x1 - this.x0;
    this.lean = dx / h; this.view.removeParticles(); this.drops = []; const n = Math.round((span / 400) * (45 + 235 * k));
    for (let j = 0; j < n; j++) { const near = j % 3; const p = new Particle({ texture: rainArt()[i], alpha: 0.16 + near * 0.12 + k * 0.08 }); this.drops.push({ p, x: this.x0 + Math.random() * span, y: Math.random() * H, v: 170 + near * 50 + k * 130 }); this.view.addParticle(p); }
  }
  tick(dt, calm, half) {
    if (!this.view.visible) return; this.t += dt; const gust = 1 + this.k * 0.35 * Math.sin(this.t * 0.9) * Math.sin(this.t * 0.37), step = calm ? 0 : dt; let i = 0;
    for (const d of this.drops) { d.y += d.v * step; d.x -= d.v * this.lean * gust * step; if (d.y > H) { d.y = -9; d.x = this.x0 + Math.random() * (this.x1 - this.x0) * (1 + (Array.isArray(this.x0) ? 0 : this.lean * 0.5)); } else if (d.x < this.x0 - 6) d.x += this.x1 - this.x0; d.p.x = Math.round(d.x); d.p.y = half && i++ % 2 ? -99 : Math.round(d.y); }
  }
}

// ---------- wet ground: lamplight winking in it, and drops landing ----------
let dot = null;
const dots = () => (dot ||= (() => { const t = sheet(new Pix(3, 1).rect(0, 0, 3, 1, C.white)); return [1, 2, 3].map((n) => new Texture({ source: t.source, frame: new Rectangle(0, 0, n, 1) })); })());
const WARM = new Set([C.wood4, C.wood5, C.lamp1, C.lamp2, C.lamp3, C.lamp4]), COOL = new Set([C.night4, C.mist, C.stone4, C.stone5, C.sea4, C.foam]);
export class Wet {
  constructor() { this.view = new ParticleContainer({ dynamicProperties: { position: true, color: true } }); this.view.visible = false; this.at = []; this.k = 0; this.bits = []; for (let i = 0; i < 64; i++) { const p = new Particle({ texture: dots()[i % 3], alpha: 0 }); this.bits.push({ p, t: Math.random() * 2 }); this.view.addParticle(p); } }
  set(back, front, out, k) {
    this.view.visible = !!out; this.at = []; this.k = k; if (!out) return; this.rain = out.rain; this.y0 = out.ground; this.w = back.w;
    for (let y = out.ground; y < 177; y++) for (let x = 2; x < back.w - 3; x++) { if (front?.get(x, y)) continue; const c = back.get(x, y), warm = WARM.has(c); if ((warm || COOL.has(c)) && hash(x, y) > 0.6) this.at.push([x, y, warm]); }
  }
  tick(dt, calm) {
    if (!this.view.visible || calm) return; const live = 14 + this.k * 50;
    this.bits.forEach((b, i) => {
      b.t -= dt; if (b.t > 0) { if (b.t < 0.05) b.p.alpha *= 0.6; return; }
      if (b.p.alpha > 0 || i > live) { b.p.alpha = 0; b.t = 0.1 + Math.random() * (1.4 - this.k); return; }
      if (i % 2 || !this.at.length) { const [a, z] = Array.isArray(this.rain) ? this.rain : [0, this.w]; b.p.x = Math.round(a + Math.random() * (z - a)); b.p.y = Math.round(this.y0 + Math.random() * (176 - this.y0)); b.p.tint = 0x9db9c2; b.p.alpha = 0.3 + this.k * 0.2; b.t = 0.08; }
      else { const [x, y, warm] = this.at[(Math.random() * this.at.length) | 0]; b.p.x = x - 1; b.p.y = y; b.p.tint = warm ? 0xfff0b0 : 0xd2ebe0; b.p.alpha = 0.55 + this.k * 0.3; b.t = 0.12 + Math.random() * 0.22; }
    });
  }
}

// ---------- mist ----------
let fogs = null;
const fogArt = () => (fogs ||= [0, 1].map((s) => { const W = 256, h = 34, p = new Pix(W, h), n = (x, y) => { const f = x / W, a = noise(x / 34 + s * 50, y / 6), b = noise((x - W) / 34 + s * 50, y / 6); return a + (b - a) * f; }; // the two ends meet
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const v = (n(x, y) - 0.38) * 1.9 * Math.sin((y / h) * Math.PI); if (bay(x, y) * 1.05 < v) p.px(x, y, s ? C.night4 : C.mist); } return sheet(p); }));
export class Mist {
  constructor() { this.view = new Container(); this.t = 0; }
  set(out, w, k) { this.view.removeChildren().forEach((x) => x.destroy()); (out?.mist || []).forEach(([y], i) => { const s = new TilingSprite({ texture: fogArt()[i % 2], width: w, height: 34 }); s.y = y; s.alpha = [0.13, 0.17][i % 2] + (1 - k) * 0.05; s.v = [4, -7][i % 2] * (1 + k * 1.6); this.view.addChild(s); }); }
  tick(dt, calm) { this.t += calm ? 0 : dt; for (const s of this.view.children) s.tilePosition.x = -Math.round(this.t * s.v); }
}

// ---------- lightning, a long way off ----------
const SKY = new Set([C.ink, C.night0, C.night1, C.night2, C.night3, C.night4, C.mist, C.sea0, C.sea1, C.sea2, C.sea3]);
export class Storm {
  constructor() { this.view = new Container(); this.wait = 6; this.t = -1; }
  set(back, out, minute) { this.end(); this.back = back; this.out = out?.sky && minute >= 190 ? out : null; this.k = clamp((minute - 190) / 110); if (!(this.wait > 0 && this.wait < 9)) this.wait = 4 + Math.random() * 5; }
  end() { this.t = -1; this.view.removeChildren().forEach((x) => x.destroy({ texture: true, textureSource: true })); }
  strike() {
    const { back, out } = this, w = back.w, h = out.sky, [a, b] = out.bolt || [w * 0.3, w * 0.7], cx = a + Math.random() * (b - a), lit = new Pix(w, h), bolt = new Pix(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!SKY.has(back.get(x, y))) continue; const v = 1 - Math.hypot((x - cx) / 170, (y - h) / (h * 1.5 + 20)); if (v > 0 && bay(x, y) < v * 1.1) lit.px(x, y, v > 0.62 && bay(x, y) < v - 0.3 ? C.mist : C.night4); }
    if (out.bolt) { let x = cx + (Math.random() - 0.5) * 30, d = 1; const s = (Math.random() * 1e4) | 0; for (let y = 4; y < h; y++) { if (hash(y, s) > 0.72) d = hash(y, s + 1) > 0.5 ? 1 : -1; x += d * (hash(y, s + 2) > 0.4 ? 1 : 0); if (SKY.has(back.get(x, y))) bolt.px(x, y, C.white).px(x + 1, y, C.foam); } }
    for (const [p, k] of [[lit, 0.6], [bolt, 1]]) { const v = new Sprite(sheet(p)); v.k = k; v.blendMode = "add"; this.view.addChild(v); } this.t = 0;
  }
  tick(dt, calm) { // two beats and a slow going out; never more than that in ten seconds
    if (!this.out || calm) return false; let hit = false;
    if (this.t < 0) { if ((this.wait -= dt) <= 0) { this.wait = 13 + Math.random() * (26 - this.k * 10); this.strike(); hit = true; } }
    else { this.t += dt; const t = this.t, a = t < 0.07 ? 1 : t < 0.17 ? 0.2 : t < 0.27 ? 0.8 : Math.max(0, 0.7 - (t - 0.27) * 1.3); this.view.children.forEach((s, i) => (s.alpha = i ? (t < 0.27 ? a : 0) : a * s.k)); if (t > 0.27 && a === 0) this.end(); }
    return hit;
  }
}

// ---------- the sea, climbing from seven o'clock to midnight ----------
// Low Lane paints its own. Here the harbour rises behind the others, on their own copy of the back picture, and comes over the edge.
const SEA = new Set([C.sea0, C.sea1, C.sea2, C.sea3, C.sea4, C.foam, C.night0]), HOT = new Set([C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4, C.wood3, C.wood4, C.wood5]);
function swell(p, x0, x1, top, foot, k) { // a wave standing up behind the edge at `foot`, as high as `top` by midnight
  const rise = (foot - top) * k;
  for (let x = x0; x < x1; x++) { const y0 = Math.round(foot - rise * (0.72 + noise(x / 21, 5) * 0.55)); for (let y = y0; y < foot; y++) { if (!SEA.has(p.get(x, y))) continue; const v = (y - y0) / Math.max(1, foot - y0), n = noise(x / 11, y / 1.7); p.px(x, y, y === y0 ? (n > 0.4 ? C.foam : C.sea4) : n > 0.72 ? C.sea4 : bay(x, y) < 0.75 - v * 0.7 + (n - 0.5) * 0.6 ? C.sea3 : C.sea2); } }
}
function spill(p, x0, x1, y0, y1, k, seed) { // over the top and down the face
  for (let i = 0; i < Math.round(((x1 - x0) / 15) * k); i++) { const x = x0 + hash(i, seed) * (x1 - x0), w = 2 + hash(i, seed + 1) * 9 * k; for (let y = y0; y < y1; y++) for (let j = 0; j < w; j++) { const n = hash((x + j) | 0, (y >> 2) + seed); if (n > 0.3 + ((y - y0) / (y1 - y0)) * 0.3) p.px(x + j + ((y >> 3) & 1), y, n > 0.86 ? C.foam : n > 0.6 ? C.sea4 : C.sea3); } }
}
function puddle(p, cx, cy, rx, ry, y0) { // lies flat, keeps the lamplight that was on the stones
  for (let y = Math.max(y0, cy - ry); y <= Math.min(H - 1, cy + ry); y++) for (let x = Math.max(0, cx - rx); x <= Math.min(p.w - 1, cx + rx); x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (noise(x / 9, y / 2.5) - 0.5) * 0.7; if (d > 1) continue; const c = p.get(x, y), n = noise(x / 13, y * 0.9);
    p.px(x, y, d > 0.93 ? (n > 0.5 ? C.sea4 : C.sea2) : HOT.has(c) ? (n > 0.45 ? c : C.sea1) : n > 0.74 ? C.sea3 : bay(x, y) < n * 0.8 ? C.sea2 : C.sea1);
  }
}
export function tide(id, back, minute) { // changes `back`; may give a strip of near water that lies in front of everything
  const k = worse(minute);
  if (id === "wall") { swell(back, 0, back.w, 84, 101, k); if (k > 0.35) spill(back, 0, back.w, 101, 115, (k - 0.35) * 1.5, 3); if (k > 0.45) for (const [x, r] of [[70, 34], [206, 48], [330, 40], [436, 28]]) puddle(back, x, 121, Math.round(r * (k - 0.2) * 1.3), Math.round(7 * k), 117); }
  if (id === "customs") { swell(back, 232, 320, 94, 104, k); if (k > 0.3) spill(back, 234, 318, 105, 130, (k - 0.3) * 1.5, 7); puddle(back, 246, 158, Math.round(8 + 76 * k), Math.round(2 + 9 * k), 148); }
  if (id === "dock") {
    swell(back, 0, back.w, 95, 108, k); const y = Math.round(178 - 10 * k), t = new Pix(back.w, H - y + 1);
    const w = new Pix(back.w, H); water(w, 0, y, back.w, H - y, { base: 1.7, horizon: y - 9, far: 0.8, shine: [{ x: 104, w: 9, s: 1, warm: true }, { x: 213, w: 8, s: 0.9, warm: true }, { x: 387, w: 9, s: 1, warm: true }, { x: 318, w: 20, s: 0.7 }] });
    for (let x = 0; x < w.w; x++) { const n = noise(x / 6, 3); w.px(x, y, n > 0.42 ? C.foam : C.sea4); if (n > 0.62) w.px(x, y - 1, C.sea4); } t.put(w, 0, 1 - y); return { y: y - 1, pix: t };
  }
  return null;
}


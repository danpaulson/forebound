// The picture: rooms, people, light, water and weather, drawn by the graphics chip with PixiJS.
// It knows nothing about rules. main.js tells it which room, who is there, and where to walk.
import { Application, Container, Sprite, Texture, Filter, GlProgram, UniformGroup, ParticleContainer, Particle, Graphics } from "../lib/pixi.min.mjs";
import { Pix, C } from "../art/pix.js";

const H = 180, CALM = matchMedia("(prefers-reduced-motion: reduce)");
const texes = new WeakMap();
export function tex(p) {
  if (!p) return Texture.EMPTY;
  let t = texes.get(p);
  if (!t) {
    const c = document.createElement("canvas"); c.width = p.w; c.height = p.h;
    c.getContext("2d").putImageData(new ImageData(p.rgba(), p.w, p.h), 0, 0);
    t = Texture.from(c, true); t.source.scaleMode = "nearest"; t.source.autoGenerateMipmaps = false; texes.set(p, t);
  }
  return t;
}
const own = new Set(); // room pictures, thrown away when the room changes
const drop = () => { for (const p of own) { texes.get(p)?.destroy(true); texes.delete(p); } own.clear(); };

// A lamp's pool of light: rings that break up in dither, so it stays pixel art.
const GLOW = (() => { const c = document.createElement("canvas"), n = 64, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; c.width = c.height = n * 2; const g = c.getContext("2d"), im = g.createImageData(n * 2, n * 2);
  for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) { const v = Math.max(0, 1 - Math.hypot(x - n + 0.5, y - n + 0.5) / n), k = v * v * 6, q = Math.floor(k) + ((B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < k % 1 ? 1 : 0); im.data.set([255, 255, 255, (q / 6) * 255], (y * n * 2 + x) * 4); }
  g.putImageData(im, 0, 0); const t = Texture.from(c); t.source.scaleMode = "nearest"; return t; })();

const vertex = `precision highp float; in vec2 aPosition; out vec2 vTextureCoord; uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
void main(){ vec2 p = aPosition * uOutputFrame.zw + uOutputFrame.xy; p.x = p.x * (2.0 / uOutputTexture.x) - 1.0; p.y = p.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z; gl_Position = vec4(p, 0.0, 1.0); vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw); }`;
// Water: the strip slides sideways by whole art pixels, more towards the viewer, with glints on the crests.
const fragment = `precision highp float; in vec2 vTextureCoord; out vec4 finalColor; uniform sampler2D uTexture; uniform vec4 uInputSize; uniform vec4 uInputClamp; uniform float uTime; uniform float uPx; uniform float uRows;
void main(){ vec2 at = floor(vTextureCoord * uInputSize.xy / uPx); float depth = at.y / uRows;
 float w = sin(at.y * 0.9 + uTime * 1.7) + sin(at.y * 0.37 - uTime * 1.1 + at.x * 0.03);
 float dx = floor(w * (0.6 + depth * 1.6) + 0.5);
 vec2 uv = clamp(((at + vec2(dx, 0.0) + 0.5) * uPx) * uInputSize.zw, uInputClamp.xy, uInputClamp.zw);
 vec4 c = texture(uTexture, uv);
 float crest = sin(at.x * 0.21 + at.y * 1.7 + uTime * 0.9) * sin(at.x * 0.057 - uTime * 0.6 + at.y * 0.4);
 c.rgb += step(0.93, crest) * vec3(0.16, 0.24, 0.24) * c.a; finalColor = c; }`;

class Actor {
  constructor(world, id, sheet, x, y, opt = {}) {
    Object.assign(this, { world, id, sheet, x, y, flip: !!opt.flip, pose: opt.pose || "idle", t: Math.random() * 3, path: null, speed: opt.speed || 104, z: opt.z, follow: opt.follow });
    this.view = new Container(); this.shadow = new Sprite(world.shadowTex((sheet.body || 14) * 1.7)); this.shadow.anchor.set(0.5, 0.5); this.shadow.alpha = 0.45; this.body = new Sprite();
    this.view.addChild(this.shadow, this.body); this.shadow.visible = opt.shadow !== false; world.people.addChild(this.view); this.draw();
  }
  frames() {
    const s = this.sheet;
    if (this.path) return this.dir === "back" ? s.back || s.side || s.idle : this.dir === "front" ? s.front || s.side || s.idle : s.side || s.idle;
    return (s.extra && s.extra[this.pose]) || (this.pose === "walk" && s.side) || s.idle || s.front || s.side;
  }
  // Walks there and resolves when it has arrived.
  walk(x, y) {
    this.done?.(false);
    if (Math.hypot(x - this.x, y - this.y) < 1.5) return Promise.resolve(true);
    this.path = { x, y }; return new Promise((r) => (this.done = (there = true) => { this.done = null; r(there); }));
  }
  tick(dt) {
    this.t += dt;
    if (this.path) {
      const dx = this.path.x - this.x, dy = this.path.y - this.y, d = Math.hypot(dx, dy * 1.6), go = this.speed * dt * this.scale();
      this.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? "side" : dy < 0 ? "back" : "front"; if (Math.abs(dx) > 1) this.flip = dx < 0;
      if (d <= go) { this.x = this.path.x; this.y = this.path.y; this.path = null; this.pose = "idle"; this.done?.(); }
      else { this.x += (dx / d) * go; this.y += (dy / d) * go; const f = Math.floor(this.t * 12) % 6; if (f !== this.foot && f % 3 === 0 && this.id === "hero") this.world.onstep?.(); this.foot = f; }
    }
    this.draw();
  }
  scale() { const r = this.world.room; if (r?.walk && this.y < r.walk.y0 - 6) return 1; if (!r?.walk || !r.scale) return 1; const k = Math.max(0, Math.min(1, (this.y - r.walk.y0) / Math.max(1, r.walk.y1 - r.walk.y0))); return r.scale[0] + (r.scale[1] - r.scale[0]) * k; }
  draw() {
    const fr = this.frames(), slow = this.path || this.pose === "walk" ? 12 : this.pose === "idle" ? 1.6 : 3.2, i = fr === this.sheet.idle && fr.length === 4 ? (this.t % 4.2 < 0.13 ? 2 : [0, 0, 1, 1, 3, 3][Math.floor(this.t * 1.6) % 6]) : Math.floor(this.t * slow) % fr.length, s = this.scale(), foot = fr[i].foot || this.sheet.foot;
    this.body.texture = tex(fr[i]); this.body.anchor.set(foot[0] / fr[i].w, foot[1] / fr[i].h);
    this.body.scale.set(this.flip ? -s : s, s); this.shadow.scale.set(s); this.view.position.set(Math.round(this.x), Math.round(this.y)); this.view.zIndex = this.z ?? this.y;
  }
  gone() { this.done?.(false); this.view.destroy({ children: true }); this.world.actors.delete(this.id); }
}

export class World {
  async init(el) {
    this.el = el; this.app = new Application();
    await this.app.init({ preference: "webgl", antialias: false, resolution: 1, autoDensity: false, background: "#0b0e1a", powerPreference: "low-power", roundPixels: true });
    el.append(this.app.canvas); this.actors = new Map(); this.time = 0; this.shakeT = 0; this.camX = 0;
    this.root = new Container(); this.scene = new Container(); this.veil = new Graphics().rect(0, 0, 4, 4).fill(0x0b0e1a);
    this.backs = new Container(); this.people = new Container(); this.people.sortableChildren = true; this.fronts = new Container(); this.lights = new Container(); this.marks = new Container();
    this.rain = new ParticleContainer({ dynamicProperties: { position: true, color: false } }); this.drops = [];
    const drop = new Pix(1, 5).rect(0, 0, 1, 5, C.night4), rainTex = tex(drop);
    for (let i = 0; i < 90; i++) { const p = new Particle({ texture: rainTex, alpha: 0.25 + (i % 3) * 0.13 }); this.drops.push({ p, x: Math.random() * 480, y: Math.random() * H, v: 190 + (i % 4) * 40 }); this.rain.addParticle(p); }
    this.lights.blendMode = "add"; this.scene.addChild(this.backs, this.people, this.fronts, this.lights, this.rain, this.marks); this.root.addChild(this.scene, this.veil); this.app.stage.addChild(this.root);
    this.water = new Filter({ glProgram: GlProgram.from({ vertex, fragment, name: "tide" }), resources: { tide: new UniformGroup({ uTime: { value: 0, type: "f32" }, uPx: { value: 1, type: "f32" }, uRows: { value: 40, type: "f32" } }) }, resolution: 1, padding: 0 });
    this.app.ticker.add((tk) => this.tick(Math.min(0.05, tk.deltaMS / 1000)));
    el.addEventListener("pointerup", (e) => { const p = this.at(e); if (p) this.ontap?.(p.x, p.y); });
    el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const p = this.at(e); this.onhover?.(p && this.spotAt(p.x, p.y), e.clientX, e.clientY); } });
    el.addEventListener("pointerleave", () => this.onhover?.(null));
    document.addEventListener("visibilitychange", () => this.app.ticker[document.hidden ? "stop" : "start"]());
    new ResizeObserver(() => this.fit()).observe(el); this.fit();
  }
  shadowTex(w) { this.shadows ||= {}; const n = Math.max(8, Math.round(w)); return (this.shadows[n] ||= tex(new Pix(n, 5).oval(n / 2, 2, n / 2 - 1, 2, C.ink))); }
  fit() {
    const dpr = window.devicePixelRatio || 1, w = Math.max(1, Math.round(this.el.clientWidth * dpr)), h = Math.max(1, Math.round(this.el.clientHeight * dpr));
    this.app.renderer.resize(w, h); this.app.canvas.style.width = w / dpr + "px"; this.app.canvas.style.height = h / dpr + "px"; this.dpr = dpr;
    this.zoom = Math.max(1, Math.floor(h / H)); if (this.zoom * H < h * 0.9 && (this.room?.w || 320) * (this.zoom + 1) <= w * 1.5) this.zoom++; // whole pixels only; rather crop a little sky than leave a band
    this.vw = w / this.zoom; this.root.scale.set(this.zoom); this.root.y = Math.round(h - H * this.zoom); if (this.root.y > 0) this.root.y = Math.round(this.root.y / 2);
    this.veil.scale.set(this.vw / 4 + 1, H / 4 + 1); this.water.resources.tide.uniforms.uPx = this.zoom; this.look(true);
  }
  at(e) { const b = this.el.getBoundingClientRect(); return this.room && { x: ((e.clientX - b.left) * this.dpr) / this.zoom - this.scene.x, y: ((e.clientY - b.top) * this.dpr - this.root.y) / this.zoom }; }
  spotAt(x, y) {
    let best = null, area = 1e9;
    for (const [id, s] of Object.entries(this.room?.spots || {})) { const [bx, by, bw, bh] = s.box, m = 3; if (this.hidden?.has(id)) continue; if (x >= bx - m && y >= by - m && x < bx + bw + m && y < by + bh + m && bw * bh < area) { best = id; area = bw * bh; } }
    return best;
  }
  look(now) { // the camera
    const w = this.room?.w || 320; let to = this.vw >= w ? (this.vw - w) / 2 : Math.max(this.vw - w, Math.min(0, this.vw / 2 - (this.focus?.x ?? w / 2)));
    this.camX = now || CALM.matches ? to : this.camX + (to - this.camX) * 0.07; if (Math.abs(to - this.camX) < 0.3) this.camX = to;
    this.scene.x = Math.round(this.camX) + (this.shakeT > 0 ? Math.round(Math.sin(this.time * 90) * 2) : 0);
  }
  fade(to, sec = 0.35) { if (CALM.matches) sec = 0.05; return new Promise((r) => { this.fading = { to, sec, r }; }); }
  shake(sec = 0.3) { if (!CALM.matches) this.shakeT = sec; }

  // Puts a room up. What it holds is up to cast().
  set(room, look, still) {
    for (const a of [...this.actors.values()]) a.gone();
    for (const c of [this.backs, this.fronts, this.lights, this.marks]) c.removeChildren().forEach((x) => x.destroy({ children: true })); drop();
    this.room = room; this.focus = null; this.boat = null; this.hidden = new Set(); this.hands = null;
    const keep = (p) => (own.add(p), p), back = keep(room.back(look)), b = new Sprite(tex(back)); this.backs.addChild(b);
    const wb = room.water;
    if (wb) {
      const x0 = wb.x0 ?? 0, x1 = wb.x1 ?? back.w, y0 = Math.round(typeof wb.y0 === "function" ? wb.y0(look) : wb.y0), strip = keep(new Pix(x1 - x0, wb.y1 - y0));
      for (let y = 0; y < strip.h; y++) for (let x = 0; x < strip.w; x++) strip.d[y * strip.w + x] = back.get(x0 + x, y0 + y);
      const s = new Sprite(tex(strip)); s.position.set(x0, y0); this.water.resources.tide.uniforms.uRows = strip.h; if (!CALM.matches) s.filters = [this.water]; this.backs.addChild(s);
    }
    const f = room.front?.(look); if (f) this.fronts.addChild(new Sprite(tex(keep(f))));
    for (const l of (typeof room.lights === "function" ? room.lights(look) : room.lights) || []) { const s = new Sprite(GLOW); s.anchor.set(0.5); s.position.set(l.x, l.y); s.scale.set(l.r / 64); s.tint = l.c || "#ffcb62"; s.blendMode = "add"; s.base = (l.a ?? 0.5) * 0.6; s.alpha = s.base; s.flick = l.flicker; s.seed = Math.random() * 9; this.lights.addChild(s); }
    if (room.clock) { this.hands = new Graphics(); this.backs.addChild(this.hands); this.setClock(look.minute); }
    if (room.ferry) { const fr = room.ferry(look); if (fr) { this.boat = new Sprite(tex(keep(fr.pix))); this.boat.position.set(fr.x, fr.y); this.boat.home = { x: fr.x, y: fr.y }; this.boat.away = fr.sailing && keep(fr.sailing); this.backs.addChild(this.boat); } }
    this.rain.visible = !still && ["dock", "customs", "lane", "wall", "ropewalk"].includes(room.id); this.fit();
  }
  picture(p) { this.set({ id: "picture", w: p.w, h: H, back: () => p }, { minute: 300, f: {} }, true); }
  title(layers, logo) {
    this.picture(layers.sky); this.para = [layers.far, layers.town, layers.front].map((p, i) => { const s = new Sprite(tex(p)); s.k = [0.25, 0.55, 1][i]; this.backs.addChild(s); return s; });
    this.logo = new Sprite(tex(logo)); this.logo.anchor.set(0.5, 0); this.marks.addChild(this.logo); this.rain.visible = true;
  }
  setClock(min) {
    const k = this.room?.clock; if (!k || !this.hands) return; const g = this.hands.clear(), m = 19 * 60 + Math.min(300, min);
    for (const [turn, len, c] of [[(m % 720) / 720, 0.38, 0x21140f], [(m % 60) / 60, 0.6, 0x8a2430]]) for (let i = 0; i <= k.r * len; i++) g.rect(Math.round(k.x + Math.sin(turn * Math.PI * 2) * i), Math.round(k.y - Math.cos(turn * Math.PI * 2) * i), 1, 1).fill(c);
  }
  add(id, sheet, x, y, opt) { this.actors.get(id)?.gone(); const a = new Actor(this, id, sheet, x, y, opt); this.actors.set(id, a); return a; }
  // Small lamps over what can be done something with.
  mark(ids) {
    this.marks.removeChildren().forEach((x) => x.destroy()); this.logo = null; if (!ids) return;
    const p = (this.pip ||= new Pix(7, 7).art(0, 0, ["...a...", "..aba..", ".abcba.", "abcdcba", ".abcba.", "..aba..", "...a..."], { a: C.ink, b: C.lamp2, c: C.lamp3, d: C.white }));
    for (const id of ids) { const s = this.room.spots?.[id]; if (!s) continue; const m = new Sprite(tex(p)); m.anchor.set(0.5); m.at = { x: s.box[0] + s.box[2] / 2, y: Math.max(20, s.box[1] - 5) }; m.position.set(Math.round(m.at.x), Math.round(m.at.y)); this.marks.addChild(m); }
  }
  tick(dt) {
    this.time += dt; if (this.shakeT > 0) this.shakeT -= dt;
    this.water.resources.tide.uniforms.uTime = this.time;
    for (const a of this.actors.values()) { if (a.follow && !a.path) { const h = this.actors.get(a.follow); if (h && Math.abs(h.x - a.x) > 34) { a.walk(h.x + (h.x > a.x ? -24 : 24), Math.max(this.room.walk?.y0 ?? 0, h.y - 2)); a.speed = h.speed * 1.1; } } a.tick(dt); }
    for (const l of this.lights.children) if (l.flick && !CALM.matches) l.alpha = l.base * (0.86 + 0.14 * Math.round(Math.sin(this.time * 7 + l.seed) + Math.sin(this.time * 13.7 + l.seed * 3)) / 2 + 0.04);
    if (this.boat && !this.sail) this.boat.y = this.boat.home.y + (CALM.matches ? 0 : Math.round(Math.sin(this.time * 0.9)));
    if (this.sail && this.boat) { if (this.boat.away) { this.boat.texture = tex(this.boat.away); this.boat.away = null; } this.boat.x += this.sail * dt; this.boat.alpha = Math.max(0, this.boat.alpha - dt * 0.1); }
    if (this.para) { const w = this.para[0].texture.width, span = Math.max(0, w - this.vw), pan = CALM.matches ? 0.5 : 0.5 + Math.sin(this.time * 0.07) * 0.5; if (this.para[0].destroyed) this.para = null; else { this.scene.x = -Math.round(span / 2); this.para.forEach((s) => (s.x = Math.round((0.5 - pan) * span * s.k))); if (this.logo) { this.logo.x = Math.round(-this.scene.x + this.vw / 2); this.logo.y = 14; const k = Math.min(1, Math.max(1, Math.floor((this.vw * this.zoom) / 206)) / this.zoom); this.logo.scale.set(k); } } }
    else this.look();
    if (this.rain.visible && this.room) { const n = CALM.matches ? 0 : 1; for (const d of this.drops) { d.y += d.v * dt * n; d.x -= d.v * 0.12 * dt * n; if (d.y > H) { d.y = -6; d.x = Math.random() * (this.room.w + 30); } d.p.x = Math.round(d.x); d.p.y = Math.round(d.y); } }
    if (!CALM.matches) this.marks.children.forEach((m, i) => { if (m.at) m.y = Math.round(m.at.y + Math.sin(this.time * 3 + i) * 1.4); });
    if (this.fading) { const f = this.fading, s = dt / f.sec, v = this.veil; v.alpha += Math.sign(f.to - v.alpha) * s; if (Math.abs(f.to - v.alpha) <= s) { v.alpha = f.to; this.fading = null; f.r(); } }
  }
  leaveTitle() { this.para = null; this.logo = null; }
}

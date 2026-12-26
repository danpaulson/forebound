// The picture: rooms, people, light, water and weather, drawn by the graphics chip with PixiJS.
// It knows nothing about rules. main.js tells it which room, who is there, and where to walk.
import { Application, Container, Sprite, Texture, RenderTexture, Filter, GlProgram, UniformGroup, Graphics } from "../lib/pixi.min.mjs";
import { Pix, C } from "../art/pix.js";
import { lantern } from "../art/harbour.js";
import { pool, bloom, wings, rim, WING } from "./light.js";
import { OUT, Rain, Wet, Mist, Storm, tide, worse } from "./weather.js";

export const CALM = matchMedia("(prefers-reduced-motion: reduce)"); const H = 180;
const texes = new WeakMap();
export function tex(p) { // p: a Pix, or anything with w, h and rgba()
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
const drop = (set = own) => { for (const p of set) { texes.get(p)?.destroy(true); texes.delete(p); } set.clear(); };
const pools = {}, poolOf = (r) => (pools[Math.max(4, Math.round(r))] ||= pool(r)); // lamplight, painted once for each size
const rims = [new WeakMap(), new WeakMap()]; export const rimOf = (p, side) => { const m = rims[side < 0 ? 0 : 1]; let o = m.get(p); if (!o) m.set(p, (o = rim(p, side))); return o; };
export const rgb = (c) => (typeof c === "number" ? c : parseInt(String(c || "#ffcb62").slice(1, 7), 16) || 0xffcb62);
export const mix = (a, b, k) => [16, 8, 0].reduce((o, n) => o | (Math.round(((a >> n) & 255) * (1 - k) + ((b >> n) & 255) * k) << n), 0);

export const vertex = `precision highp float; in vec2 aPosition; out vec2 vTextureCoord; uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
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

// One picture into the next: art pixels go in the order of a dither pattern, bent by slow noise so that they leave in drifts.
const melt = `precision highp float; in vec2 vTextureCoord; out vec4 finalColor; uniform sampler2D uTexture; uniform vec4 uInputSize; uniform float uGone; uniform float uCell; uniform float uFade;
float b2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float b8(vec2 a){ return b2(a * 0.25) / 16.0 + b2(a * 0.5) / 4.0 + b2(a); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec4 c = texture(uTexture, vTextureCoord); if (uFade > 0.5) { finalColor = c * (1.0 - uGone); return; }
 vec2 at = floor(vTextureCoord * uInputSize.xy / uCell); float k = b8(at) * 0.55 + n(at / 22.0) * 0.45; finalColor = c * step(uGone * 1.02, k); }`;

const halves = new WeakMap(), halfOf = (s) => { // how far somebody reaches to either side, standing still
  let n = halves.get(s); if (n === undefined) { const p = s.idle?.[0] || s.side[0], cx = p.foot?.[0] ?? s.foot[0], at = []; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y)) at.push(Math.abs(x - cx)); at.sort((a, b) => a - b); halves.set(s, (n = Math.min(26, (at[Math.floor(at.length * 0.97)] || 8) + 1))); } return n;
};
const CROWD = /^(queue|bonded|clerk|barman|cat|eel|short$|tall$)/; // nobody here to step aside for
class Actor {
  constructor(world, id, sheet, x, y, opt = {}) {
    Object.assign(this, { world, id, sheet, x, y, flip: !!opt.flip, pose: opt.pose || "idle", t: Math.random() * 3, path: null, speed: opt.speed || 104, z: opt.z, follow: opt.follow });
    this.view = new Container(); this.shadow = new Sprite(world.shadowTex((sheet.body || 14) * 1.7)); this.shadow.anchor.set(0.5, 0.5); this.shadow.alpha = 0.45; this.body = new Sprite(); this.edge = new Sprite(); this.edge.blendMode = "add";
    this.view.addChild(this.shadow, this.body, this.edge); this.shadow.visible = opt.shadow !== false; world.people.addChild(this.view); this.draw();
  }
  frames() {
    const s = this.sheet;
    if (this.path) return this.dir === "back" ? s.back || s.side || s.idle : this.dir === "front" ? s.front || s.side || s.idle : s.side || s.idle;
    return (s.extra && s.extra[this.pose]) || (this.pose === "walk" && s.side) || s.idle || s.front || s.side;
  }
  // Walks there and resolves when it has arrived.
  walk(x, y) {
    this.done?.(false); if (this.id === "hero") this.world.held = null;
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
    this.body.scale.set(this.flip ? -s : s, s); this.shadow.scale.set(s); this.view.position.set(Math.round(this.x), Math.round(this.y)); this.view.zIndex = this.z ?? this.y; this.light(fr[i], s);
  }
  // Away from the lamps people go blue; near one they warm up, and the side towards it catches the light.
  light(p, s) {
    let sum = 0, best = 0, from = null; const y = this.y - 24 * s;
    for (const l of this.world.lamps) { const q = 1 - Math.hypot(l.x - this.x, (l.y - y) * 0.7) / (l.r * 1.7 + 22); if (q <= 0) continue; const k = q * (l.a ?? 0.5) * 2 * (l.now ?? 1); sum += k; if (k > best) { best = k; from = l; } }
    const k = Math.min(1, sum), on = from && best > 0.12 && this.world.fx > 1; this.body.tint = mix(this.world.dusk, 0xfffaf0, Math.min(1, k * 1.5)); this.edge.visible = !!on; if (!on) return;
    const right = from.x > this.x, e = this.edge; e.texture = tex(rimOf(p, right !== this.flip ? 1 : -1)); e.anchor.copyFrom(this.body.anchor); e.scale.copyFrom(this.body.scale); e.tint = rgb(from.c); e.alpha = Math.min(0.6, best * 0.75);
  }
  get half() { return halfOf(this.sheet); }
  gone() { this.done?.(false); this.view.destroy({ children: true }); this.world.actors.delete(this.id); }
}

export class World {
  async init(el) {
    this.el = el; this.app = new Application();
    await this.app.init({ preference: "webgl", antialias: false, resolution: 1, autoDensity: false, background: "#0b0e1a", powerPreference: "low-power", roundPixels: true });
    el.append(this.app.canvas); this.actors = new Map(); this.time = 0; this.shakeT = 0; this.camX = 0;
    this.root = new Container(); this.scene = new Container(); this.shot = new Container(); this.shot.visible = false; this.lamps = []; this.dusk = 0xffffff; this.fx = 2; this.slow = 0; this.since = 0;
    for (const k of ["backs", "shine", "people", "fronts", "lights", "marks"]) this[k] = new Container(); this.people.sortableChildren = true;
    this.rain = new Rain(); this.wet = new Wet(); this.mist = new Mist(); this.storm = new Storm();
    this.scene.addChild(this.backs, this.storm.view, this.shine, this.wet.view, this.mist.view, this.people, this.fronts, this.lights, this.rain.view, this.marks); this.root.addChild(this.scene, this.shot);
    this.cover = new Sprite(); this.cover.visible = false; this.melt = new Filter({ glProgram: GlProgram.from({ vertex, fragment: melt, name: "melt" }), resources: { melt: new UniformGroup({ uGone: { value: 0, type: "f32" }, uCell: { value: 1, type: "f32" }, uFade: { value: 0, type: "f32" } }) }, resolution: 1, padding: 0 }); this.cover.filters = [this.melt];
    this.app.stage.addChild(this.root, this.cover); this.tides = [0, 1, 2].map(() => new Filter({ glProgram: GlProgram.from({ vertex, fragment, name: "tide" }), resources: { tide: new UniformGroup({ uTime: { value: 0, type: "f32" }, uPx: { value: 1, type: "f32" }, uRows: { value: 40, type: "f32" } }) }, resolution: 1, padding: 0 })); // the room's water, the near water, a scene's
    this.app.ticker.add((tk) => { try { this.watch(tk.elapsedMS); this.tick(Math.min(0.05, tk.deltaMS / 1000)); } catch (e) { if (!this.hurt) console.error(e); this.hurt = true; } }); // an error here would stop the picture for good
    // A finger that stays put is a tap; one that moves ten pixels or more pulls the picture along, and is never a tap.
    el.addEventListener("pointerdown", (e) => { if (this.above?.on && !this.up) return this.above.point(e, "down"); if (this.press) return; this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, from: this.up ? this.panX : this.camX, up: this.up }; try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener("pointercancel", (e) => { this.above?.point(e, "cancel"); if (this.press?.id === e.pointerId) this.press = null; });
    el.addEventListener("pointerup", (e) => { this.above?.point(e, "up"); const d = this.press; if (d?.id !== e.pointerId) return; this.press = null; if (d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 10) return; const p = this.at(e); if (p) this.ontap?.(p.x, p.y); });
    el.addEventListener("pointermove", (e) => { this.above?.point(e, "move"); const d = this.press; if (d?.id === e.pointerId) {
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 10) { d.moved = true; this.onhover?.(null); }
      if (d.moved && d.up === this.up) { const w = (this.up || this.room)?.w || 320, to = Math.max(this.vw - w, Math.min(0, d.from + ((e.clientX - d.x) * this.dpr) / this.zoom)); if (this.vw < w) { if (this.up) this.slid = to; else this.held = this.camX = to; } }
    } else if (e.pointerType === "mouse") { const p = this.at(e); this.onhover?.(p, e.clientX, e.clientY); } });
    el.addEventListener("pointerleave", () => this.onhover?.(null));
    document.addEventListener("visibilitychange", () => this.app.ticker[document.hidden ? "stop" : "start"]());
    new ResizeObserver(() => this.fit()).observe(el); this.fit();
  }
  shadowTex(w) { this.shadows ||= {}; const n = Math.max(8, Math.round(w)); return (this.shadows[n] ||= tex(new Pix(n, 5).oval(n / 2, 2, n / 2 - 1, 2, C.ink))); }
  fit() {
    const dpr = window.devicePixelRatio || 1, w = Math.max(1, Math.round(this.el.clientWidth * dpr)), h = Math.max(1, Math.round(this.el.clientHeight * dpr));
    this.app.renderer.resize(w, h); this.app.canvas.style.width = w / dpr + "px"; this.app.canvas.style.height = h / dpr + "px"; this.dpr = dpr;
    if (w !== this.sw || h !== this.sh) this.skip(); this.sw = w; this.sh = h; // the held picture only fits the size it was taken at
    this.zoom = Math.max(1, Math.floor(h / H)); if (((this.zoom + 1) * H <= h * 1.09) || (this.zoom * H < h * 0.9 && (this.room?.w || 320) * (this.zoom + 1) <= w * 1.5)) this.zoom++; // whole pixels only; rather crop a little sky than leave a band
    this.vw = w / this.zoom; this.root.scale.set(this.zoom); this.root.y = Math.round(h - H * this.zoom); if (this.root.y > 0) this.root.y = Math.round(this.root.y / 2);
    for (const t of this.tides) t.resources.tide.uniforms.uPx = this.zoom; this.look(true); if (this.up) this.drift(0); this.above?.fit();
  }
  at(e) { const b = this.el.getBoundingClientRect(); return this.room && { x: ((e.clientX - b.left) * this.dpr) / this.zoom - this.scene.x, y: ((e.clientY - b.top) * this.dpr - this.root.y) / this.zoom }; }
  spotAt(x, y, ok) {
    let best = null, area = 1e9;
    for (const [id, s] of Object.entries(this.spots || {})) { const [bx, by, bw, bh] = s.box, m = 3; if (this.hidden?.has(id) || (ok && !ok(id))) continue; if (x >= bx - m && y >= by - m && x < bx + bw + m && y < by + bh + m && bw * bh < area) { best = id; area = bw * bh; } }
    return best;
  }
  // A lamp means what it hangs over, whatever is painted behind it.
  markAt(x, y) { return this.marks.children.find((m) => m.at && Math.abs(m.at.x - x) <= 6 && Math.abs(m.at.y - y) <= 6)?.at.id || null; }
  // The thing under a finger, of those that may be touched now. Some come in several pieces: which one, too.
  thingAt(x, y, ok) {
    let best = null, area = 1e9;
    for (const [id, t] of Object.entries(this.things || {})) { if (!t.box || !ok(id)) continue; for (const box of [t.box, ...(t.also || [])]) { const [bx, by, bw, bh] = box, m = 3; if (x >= bx - m && y >= by - m && x < bx + bw + m && y < by + bh + m && bw * bh < area) { best = { id, box }; area = bw * bh; } } }
    return best;
  }
  look(now) { // the camera
    const w = this.room?.w || 320, to = this.vw >= w ? (this.vw - w) / 2 : this.held ?? this.goal();
    this.camX = now || CALM.matches ? to : this.camX + (to - this.camX) * (1 - 0.013 ** Math.min(0.05, this.dt || 0.016)); if (Math.abs(to - this.camX) < 0.3) this.camX = to;
    this.scene.x = Math.round(this.camX) + (this.shakeT > 0 ? Math.round(Math.sin(this.time * 90) * 2) : 0);
  }
  // Where the room is on its way to: the first of those in focus, and as many of the others as fit beside them.
  goal() {
    const w = this.room?.w || 320; if (this.vw >= w) return (this.vw - w) / 2; const all = [].concat(this.focus || []).filter((a) => Number.isFinite(a?.x)); let lo = all[0]?.x ?? w / 2, hi = lo;
    for (const a of all) { const l = Math.min(lo, a.x), h = Math.max(hi, a.x); if (h - l <= this.vw - 46) { lo = l; hi = h; } }
    return Math.max(this.vw - w, Math.min(0, this.vw / 2 - (lo + hi) / 2));
  }
  aim(list) { this.focus = list; this.held = null; }
  // The nearest place to x where whoever wears this sheet stands clear of everybody you can talk to.
  free(x, y, sheet, skip = []) {
    const r = this.room.walk || { x0: 0, x1: this.room.w }, me = halfOf(sheet), all = [...this.actors.values()].filter((a) => !skip.includes(a.id) && !CROWD.test(a.id) && !a.leaving && Math.abs((a.path?.y ?? a.y) - y) < 50).map((a) => [a.path?.x ?? a.x, a.half]);
    const ok = (q) => q >= r.x0 && q <= r.x1 && all.every(([ax, h]) => Math.abs(ax - q) >= h + me); x = Math.max(r.x0, Math.min(r.x1, x)); if (ok(x)) return x;
    for (let d = 2; d < 160; d += 2) for (const s of [x < all[0]?.[0] ? -1 : 1, x < all[0]?.[0] ? 1 : -1]) if (ok(x + d * s)) return x + d * s;
    return x;
  }
  beside(a, h) { const gap = a.half + h.half + 1; return this.free(h.x + (a.x < h.x ? -gap : gap), h.y, a.sheet, [a.id]); } // where whoever goes along with you waits
  forget(set) { drop(set); }
  shake(sec = 0.3) { if (!CALM.matches) this.shakeT = sec; }

  // ---------- from one picture to the next ----------
  // snap() holds what is on the screen; change what you like under it; dissolve() lets go. skip() is a tap: done at once.
  snap() {
    this.skip(); const r = this.app.renderer, still = RenderTexture.create({ width: r.width, height: r.height, resolution: 1 });
    r.render({ container: this.app.stage, target: still, clear: true }); this.cover.texture = still; this.cover.visible = true; this.melt.resources.melt.uniforms.uGone = 0;
  }
  dissolve(sec = 0.35) {
    if (!this.cover.visible) return Promise.resolve(); const u = this.melt.resources.melt.uniforms; u.uCell = this.zoom; u.uFade = CALM.matches ? 1 : 0; this.since = 0;
    return new Promise((done) => { this.going = { t: 0, sec: CALM.matches ? 0.15 : sec, done }; });
  }
  skip() { const g = this.going; this.going = null; if (this.cover?.visible) { const t = this.cover.texture; this.cover.visible = false; this.cover.texture = Texture.EMPTY; t.destroy(true); } g?.done(); return !!g; }

  // ---------- scenes ----------
  // A painted scene (light.js, paintScene) in place of the room, which waits underneath.
  raise(s) {
    this.lower(); this.slid = null; const mine = (this.shots = new Set()), keep = (p) => (mine.add(p), tex(p)), S = this.shot, order = []; this.up = s; this.upT = 0;
    const put = (v, depth, rank) => { v.depth = depth; order.push([rank, order.length, v]); return v; };
    s.layers.forEach((l, i) => {
      const v = put(new Sprite(keep(l.pic)), l.depth, i); v.at = l.x;
      if (s.water?.layer === i) { const w = put(new Sprite(keep(s.water.pic)), l.depth, i + 0.1), f = this.tides[2]; w.at = s.water.x; w.y = s.water.y; f.resources.tide.uniforms.uRows = s.water.pic.h; if (!CALM.matches && this.fx) w.filters = [f]; }
      if (l.bloom && this.fx > 1) { const b = put(new Sprite(keep(l.bloom)), l.depth, i + 0.4); b.at = l.x; b.blendMode = "add"; b.alpha = 0.55; }
    });
    const over = (d) => Math.max(0, s.layers.findLastIndex((l) => l.depth <= d));
    for (const m of s.moves) { const v = put(new Sprite(keep(m.frames[0])), m.depth, over(m.depth) + 0.2); v.at = m.x; v.y = m.y; v.reel = m.frames.map(keep); v.ms = m.ms; }
    for (const l of s.lights) { const v = put(this.lamp(l), l.depth, s.layers.length); v.at = l.x; }
    order.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([, , v]) => S.addChild(v));
    if (s.rain) { const k = Math.max(0.3, worse(this.minute)); this.shower ||= new Rain(); this.shower.set(k, true, 336); this.shower.view.x = -8; S.addChild(this.shower.view); }
    s.wings.forEach((p, i) => { const v = S.addChild(new Sprite(keep(p))); v.x = i ? s.w : -WING; });
    S.visible = true; this.scene.visible = false; if (this.above?.on) this.above.view.visible = false; this.drift(0);
  }
  lower() {
    if (!this.up) return; this.up = null; this.shot.visible = false; this.scene.visible = !this.above?.on; if (this.above?.on) this.above.view.visible = true; if (this.shower?.view.parent) this.shot.removeChild(this.shower.view);
    this.shot.removeChildren().forEach((x) => x.destroy()); drop(this.shots);
  }
  drift(dt) { // the camera: on a narrow screen it finds what matters and stays near it; the layers slide by how near they are
    const s = this.up, t = (this.upT += dt), calm = CALM.matches || s.still, snapTo = (v) => Math.round(v * this.zoom) / this.zoom;
    const side = s.focus > s.w / 2 ? -1 : 1, find = calm ? 0 : side * 20 * (1 - Math.min(1, t / 6)) ** 3 + Math.sin(t * 0.3) * 4 * Math.min(1, t / 6), pan = this.vw >= s.w ? (this.vw - s.w) / 2 : this.slid ?? Math.max(this.vw - s.w, Math.min(0, this.vw / 2 - s.focus - find));
    this.panX = pan; this.shot.x = snapTo(pan); const slide = calm ? 0 : Math.sin(t * 0.24) * 6;
    for (const v of this.shot.children) { if (v.at !== undefined) v.x = Math.round(v.at) + snapTo(slide * v.depth); if (v.reel && !CALM.matches) v.texture = v.reel[Math.floor((t * 1000) / v.ms) % v.reel.length]; }
    this.flicker(this.shot.children); if (this.shower && s.rain) this.shower.tick(dt, calm, this.fx < 1);
  }
  lamp(l) { const s = new Sprite(tex(poolOf(l.r))); s.anchor.set(0.5); s.position.set(Math.round(l.x), Math.round(l.y)); s.tint = rgb(l.c); s.blendMode = "add"; s.base = (l.a ?? 0.5) * 0.6; s.alpha = s.base; s.flick = l.flicker; s.seed = Math.random() * 9; s.lamp = l; return s; }
  flicker(list) { if (!CALM.matches) for (const l of list) if (l.flick) { const k = 0.9 + 0.14 * (Math.round(Math.sin(this.time * 7 + l.seed) + Math.sin(this.time * 13.7 + l.seed * 3)) / 2); l.alpha = l.base * k; if (l.lamp) l.lamp.now = k; } }

  // Under 45 frames a second for two seconds: first the mist, the bloom and the lit edges go, then the moving water and half the rain.
  watch(ms) {
    if (ms > 250 || document.hidden || this.cover.visible) return; this.since += ms / 1000; if (this.since < 1.2) { this.count = 0; this.sum = 0; return; }
    this.count++; this.sum += ms; if (this.sum < 1000) return; const fps = (this.count * 1000) / this.sum; this.fps = Math.round(fps); this.count = 0; this.sum = 0;
    this.slow = fps < 45 ? this.slow + 1 : 0; if (this.slow >= 2 && this.fx > 0) { this.slow = 0; this.fx--; this.trim(); }
  }
  trim() {
    if (this.fx < 2) { this.mist.view.visible = false; for (const c of [this.shine, this.shot]) for (const v of c.children) if (v.blendMode === "add" && !v.lamp) v.visible = false; }
    if (this.fx < 1) { this.wet.view.visible = false; const calm = (c) => c.children.forEach((v) => { if (v.filters) v.filters = null; }); [this.backs, this.fronts, this.shot].forEach(calm); }
  }

  // Puts a room up. What it holds is up to cast().
  set(room, look, still) {
    this.lower(); for (const a of [...this.actors.values()]) a.gone(); this.room = room; this.spots = { ...room.spots }; this.focus = null; this.held = null; this.hidden = new Set(); this.sail = 0; this.stood = [];
    this.paint(look, still); this.fit();
  }
  // The same room with something different about it: everybody stays where they are.
  paint(look, still) {
    const room = this.room; for (const c of [this.backs, this.shine, this.fronts, this.lights, this.marks]) c.removeChildren().forEach((x) => x.destroy({ children: true })); this.storm.end(); drop();
    for (const m of this.mids || []) m.destroy(); this.mids = [];
    this.boat = null; this.hands = null; this.minute = look.minute; this.saw = look; this.things = { ...room.things, ...room.moved?.(look) }; // what can be looked at, where it is now
    const keep = (p) => (own.add(p), p), out = still ? null : OUT[room.id], k = worse(look.minute), back = keep(new Pix(room.w, H).put(room.back(look), 0, 0)), near = out && tide(room.id, back, look.minute); this.backs.addChild(new Sprite(tex(back)));
    const wash = (p, x, y, n) => { const s = new Sprite(tex(keep(p))), f = this.tides[n]; s.position.set(x, y); f.resources.tide.uniforms.uRows = p.h; if (!CALM.matches && this.fx) s.filters = [f]; return s; }, wb = room.water;
    if (wb) {
      const x0 = wb.x0 ?? 0, x1 = wb.x1 ?? back.w, y0 = Math.round(typeof wb.y0 === "function" ? wb.y0(look) : wb.y0), strip = new Pix(x1 - x0, wb.y1 - y0);
      for (let y = 0; y < strip.h; y++) for (let x = 0; x < strip.w; x++) strip.d[y * strip.w + x] = back.get(x0 + x, y0 + y);
      this.backs.addChild(wash(strip, x0, y0, 0));
    }
    const mid = room.mid?.(look); if (mid) { const s = new Sprite(tex(keep(mid.pix))); s.zIndex = mid.z; this.people.addChild(s); this.mids.push(s); } // a counter: people behind it are cut off by it, people before it are not
    const f = room.front?.(look); if (f) this.fronts.addChild(new Sprite(tex(keep(f)))); if (near) this.fronts.addChild(wash(near.pix, 0, near.y, 1));
    const all = new Pix(back.w, H).put(back, 0, 0); if (mid) all.put(mid.pix, 0, 0); if (f) all.put(f, 0, 0);
    this.lamps = ((typeof room.lights === "function" ? room.lights(look) : room.lights) || []).map((l) => ({ ...l })); for (const l of this.lamps) this.lights.addChild(this.lamp(l));
    if (this.fx > 1) { const b = bloom(all); if (b) { const s = new Sprite(tex(keep(b))); s.blendMode = "add"; s.alpha = 0.5; this.shine.addChild(s); } }
    if (!still || room.id === "picture") wings(all).forEach((p, i) => { const s = new Sprite(tex(keep(p))); s.x = i ? back.w : -WING; this.fronts.addChild(s); });
    this.dusk = out ? 0xaebcda : 0xd2cbd6;
    if (room.clock) { this.hands = new Graphics(); this.backs.addChild(this.hands); this.setClock(look.minute); }
    if (room.ferry) { const fr = room.ferry(look); if (fr) { this.boat = new Sprite(tex(keep(fr.pix))); this.boat.position.set(fr.x, fr.y); this.boat.home = { x: fr.x, y: fr.y }; this.boat.away = fr.sailing && keep(fr.sailing); this.backs.addChild(this.boat); } }
    this.rain.set(k, out?.rain, back.w); this.wet.set(back, f, this.fx ? out : null, k); this.mist.set(this.fx > 1 ? out : null, back.w, k); this.storm.set(back, out, look.minute); for (const [x, y] of this.stood) this.lantern(x, y, true);
  }
  picture(p) { this.set({ id: "picture", w: p.w, h: H, back: () => p }, { minute: 300, f: {} }, true); }
  title(layers, logo) {
    this.picture(layers.sky); this.para = [layers.far, layers.town, layers.front].map((p, i) => { const s = new Sprite(tex(p)); s.k = [0.25, 0.55, 1][i]; this.backs.addChild(s); return s; });
    this.logo = new Sprite(tex(logo)); this.logo.anchor.set(0.5, 0); this.marks.addChild(this.logo); this.rain.set(0.3, true, this.room.w);
  }
  setClock(min) {
    const k = this.room?.clock; if (!k || !this.hands) return; const g = this.hands.clear(), m = 19 * 60 + Math.min(300, min);
    for (const [turn, len, c] of [[(m % 720) / 720, 0.38, 0x21140f], [(m % 60) / 60, 0.6, 0x8a2430]]) for (let i = 0; i <= k.r * len; i++) g.rect(Math.round(k.x + Math.sin(turn * Math.PI * 2) * i), Math.round(k.y - Math.cos(turn * Math.PI * 2) * i), 1, 1).fill(c);
  }
  // Somebody's lantern, stood on something: a small picture, and light that falls on people like any other.
  lantern(x, y, again) { if (!again) this.stood.push([x, y]); const p = new Pix(9, 14); lantern(p, 4, 7); own.add(p); const s = new Sprite(tex(p)), l = { x, y, r: 34, c: "#ffcb62", a: 0.5, flicker: true }; s.anchor.set(0.5); s.position.set(x, y); this.fronts.addChildAt(s, 0); this.lamps.push(l); this.lights.addChild(this.lamp(l)); }
  add(id, sheet, x, y, opt) { this.actors.get(id)?.gone(); const a = new Actor(this, id, sheet, x, y, opt); this.actors.set(id, a); return a; }
  // Small lamps over what can be done something with.
  mark(ids) {
    this.marks.removeChildren().forEach((x) => x.destroy()); this.logo = null; if (!ids) return;
    const p = (this.pip ||= new Pix(7, 7).art(0, 0, ["...a...", "..aba..", ".abcba.", "abcdcba", ".abcba.", "..aba..", "...a..."], { a: C.ink, b: C.lamp2, c: C.lamp3, d: C.white }));
    for (const id of ids) { const s = this.spots?.[id]; if (!s || this.hidden?.has(id)) continue; const m = new Sprite(tex(p)); m.anchor.set(0.5); m.at = { x: s.box[0] + s.box[2] / 2, y: Math.max(20, s.box[1] - 5) }; m.at.id = id; m.position.set(Math.round(m.at.x), Math.round(m.at.y)); this.marks.addChild(m); }
  }
  tick(dt) {
    this.time += dt; this.dt = dt; if (this.shakeT > 0) this.shakeT -= dt;
    for (const t of this.tides) t.resources.tide.uniforms.uTime = this.time; if (this.going) { const g = this.going; g.t += dt / g.sec; this.melt.resources.melt.uniforms.uGone = Math.min(1, g.t); if (g.t >= 1) this.skip(); }
    if (this.above?.on) { if (this.up) this.drift(dt); else this.above.tick(dt); return; } // a fight, seen from above (topdown.js)
    for (const a of this.actors.values()) { if (a.follow && !a.path) { const h = this.actors.get(a.follow); const near = h && Math.abs(h.x - a.x), y = h && Math.max(this.room.walk?.y0 ?? 0, h.y - 2); if (h?.path) { if (near > 44) { a.walk(h.x + (h.x > a.x ? -30 : 30), y); a.speed = h.speed * 1.1; } } else if (h && (a.stood !== h.x || this.crowd !== this.actors.size)) { a.stood = h.x; this.crowd = this.actors.size; a.walk(this.beside(a, h), y); a.speed = h.speed; } } a.tick(dt); }
    if (this.up) return this.drift(dt); // the room is out of sight
    this.flicker(this.lights.children);
    if (this.boat && !this.sail) this.boat.y = this.boat.home.y + (CALM.matches ? 0 : Math.round(Math.sin(this.time * 0.9)));
    if (this.sail && this.boat) { if (this.boat.away) { this.boat.texture = tex(this.boat.away); this.boat.away = null; } this.boat.x += this.sail * dt; this.boat.alpha = Math.max(0, this.boat.alpha - dt * 0.1); }
    if (this.para) { const w = this.para[0].texture.width, span = Math.max(0, w - this.vw), pan = CALM.matches ? 0.5 : 0.5 + Math.sin(this.time * 0.07) * 0.5; if (this.para[0].destroyed) this.para = null; else { this.scene.x = -Math.round(span / 2); this.para.forEach((s) => (s.x = Math.round((0.5 - pan) * span * s.k))); if (this.logo) { this.logo.x = Math.round(-this.scene.x + this.vw / 2); this.logo.y = 14; const k = Math.min(1, Math.max(1, Math.floor((this.vw * this.zoom) / 206)) / this.zoom); this.logo.scale.set(k); } } }
    else this.look();
    this.rain.tick(dt, CALM.matches, this.fx < 1); this.wet.tick(dt, CALM.matches); this.mist.tick(dt, CALM.matches); if (this.storm.tick(dt, CALM.matches)) this.onthunder?.();
    if (!CALM.matches) this.marks.children.forEach((m, i) => { if (m.at) m.y = Math.round(m.at.y + Math.sin(this.time * 3 + i) * 1.4); });
  }
  leaveTitle() { this.para = null; this.logo = null; }
}

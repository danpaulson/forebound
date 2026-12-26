// The fights, from above. The picture you were looking at tips over until you are looking down into it, and then it is yours to play.
// This holds the camera, the people, the controls and the turn. What anybody does in there is brawl.js; what it looks like is art/top/.
// The fight is won or lost in here; how that is told, and what it costs, is the server's business.
import { Container, Sprite, Texture, RenderTexture, Filter, GlProgram, UniformGroup } from "../lib/pixi.min.mjs";
import { Pix, C } from "../art/pix.js";
import { TOPPER } from "../art/people.js";
import { Fingers } from "./sure.js";
import { tex, vertex, rimOf, rgb, mix, CALM } from "./world.js";

const H = 180, MARGIN = 120, TURN = 1.25, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const len = Math.hypot, quarter = (x, y) => (Math.abs(x) > Math.abs(y) * 0.9 ? "side" : y < 0 ? "back" : "front");

// ---------- the turn ----------
// Two cameras: the one the room was painted with, and one overhead. In between, the numbers of the one run into the numbers of the other, which is a camera
// going up and tipping over. Every pixel looks for the ground, the far wall, the left wall or a roof, and takes its colour from the room's own picture
// as long as that has one, and from the picture from above after that, in the same drifts of dither as every other change of picture.
const turning = `precision highp float; in vec2 vTextureCoord; out vec4 finalColor; uniform sampler2D uTexture; uniform sampler2D uSide; uniform sampler2D uMap; uniform vec4 uInputSize;
uniform vec3 uG0, uG1, uG2, uF0, uF1, uF2, uW0, uW1, uW2, uT0, uT1, uT2; uniform vec4 uA, uB, uC, uD; uniform vec3 uS; uniform float uMix;
float b2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float b8(vec2 a){ return b2(a * 0.25) / 16.0 + b2(a * 0.5) / 4.0 + b2(a); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
 vec2 px = floor(vTextureCoord * uInputSize.xy / uS.z); vec3 s = vec3(px + 0.5 + uS.xy, 1.0), v, P = vec3(0.0); float half_ = uC.x, wall = uC.y; int kind = -1; bool roof = uC.z > 0.5;
 if (roof) { v = vec3(dot(uT0, s), dot(uT1, s), dot(uT2, s)); if (v.z > 0.0) { vec2 q = v.xy / v.z; if (q.x < -half_ || q.y < 0.0) { P = vec3(q.x, wall, q.y); kind = 3; } } }
 if (kind < 0) { v = vec3(dot(uF0, s), dot(uF1, s), dot(uF2, s)); if (v.z > 0.0) { vec2 q = v.xy / v.z; if (q.x >= -half_ && q.y >= 0.0 && (q.y <= wall || !roof)) { P = vec3(q.x, q.y, 0.0); kind = 1; } } }
 if (kind < 0) { v = vec3(dot(uW0, s), dot(uW1, s), dot(uW2, s)); if (v.z > 0.0) { vec2 q = v.xy / v.z; if (q.x >= 0.0 && q.y >= 0.0 && (q.y <= wall || !roof)) { P = vec3(-half_, q.y, q.x); kind = 2; } } }
 if (kind < 0) { v = vec3(dot(uG0, s), dot(uG1, s), dot(uG2, s)); if (v.z > 0.0) { P = vec3(v.x / v.z, 0.0, v.y / v.z); kind = 0; } }
 vec4 c = vec4(0.043, 0.055, 0.102, 1.0); if (kind < 0) { finalColor = c; return; }
 float w = 1.0 - P.z / uA.w; vec2 a = vec2(uA.x + P.x / w, uA.y + (uA.z - P.y) / w); vec2 ua = vec2((floor(a.x) + 0.5 + uD.z) / uD.x, (floor(a.y) + 0.5) / uD.y);
 vec2 b = vec2(uB.z + P.x * uB.x, uB.w + P.z * uB.x - P.y * uB.y); vec2 ub = vec2((floor(b.x) + 0.5) / uC.w, (floor(b.y) + 0.5) / uD.w);
 bool ina = kind != 3 && w > 0.02 && ua.x > 0.0 && ua.x < 1.0 && ua.y > 0.0 && ua.y < 1.0, inb = ub.x > 0.0 && ub.x < 1.0 && ub.y > 0.0 && ub.y < 1.0;
 float m = uMix * texture(uTexture, vTextureCoord).a; if (kind == 0) m = max(m, (ua.y - 0.9) * 10.0 * min(1.0, uMix * 6.0 + 0.0)); bool toB = b8(px) * 0.6 + n(P.xz / 26.0) * 0.4 < m;
 if (kind == 2) { if (ina) c = texture(uSide, ua); }
 else if (ina && !(toB && inb)) c = texture(uSide, ua); else if (inb) { c = texture(uMap, ub); if (kind == 0) c.rgb *= 0.35 + 0.65 * smoothstep(0.0, 0.55, uMix); }
 finalColor = vec4(c.rgb, 1.0); }`;
const inv = (m) => { // of three columns; gives rows, and the determinant
  const [[a, d, g], [b, e, h], [c, f, i]] = m, A = e * i - f * h, B = f * g - d * i, D = d * h - e * g, det = a * A + b * B + c * D, k = Math.abs(det) < 1e-9 ? 0 : 1 / det;
  return { det, rows: [[A * k, (c * h - b * i) * k, (b * f - c * e) * k], [B * k, (a * i - c * g) * k, (c * d - a * f) * k], [D * k, (b * g - a * h) * k, (a * e - b * d) * k]] };
};

// ---------- small pictures ----------
const once = {}, art = (k, f) => (once[k] ||= f());
const slash = (view, i) => art("slash" + view + i, () => { // the air a swing leaves behind
  const p = new Pix(52, 52), a0 = { side: -70, front: 20, back: -160 }[view], span = 140;
  for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) { const dx = x - 25.5, dy = y - 25.5, r = len(dx, dy); let a = (Math.atan2(dy, dx) * 180) / Math.PI - a0; a = ((a % 360) + 360) % 360; if (a > span) continue; const u = a / span, th = Math.sin(u * Math.PI) * (i ? 2 : 5) * (0.4 + u * 0.8), out = 22 + (i ? 1.5 : 0); if (r < out && r > out - th) p.px(x, y, r > out - 1.3 ? (i ? C.mist : C.white) : r > out - 3 ? (i ? C.night4 : C.foam) : C.mist); }
  return p; });
const star = (i) => art("star" + i, () => { const p = new Pix(23, 23), r = [5, 9, 10][i]; for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2, l = k % 2 ? r * 0.6 : r; for (let q = i * 3; q < l; q++) p.px(11.5 + Math.cos(a) * q, 11.5 + Math.sin(a) * q, q > l - 3 ? C.lamp2 : C.lamp4); } if (i < 2) p.oval(11, 11, 3 - i, 3 - i, C.white); return p; });
const puffs = (i) => art("puff" + i, () => { const p = new Pix(13, 9), c = [C.wood5, C.wood4, C.wood3][i]; p.oval(4 - i, 5, 3 - i, 2 - (i > 1), c).oval(9 + i, 5 - i, 3 - i, 2 - (i > 1), c); return p; });
const bang = () => art("bang", () => new Pix(9, 14).art(0, 0, ["..rrrrr..", ".rrwwwrr.", ".rrwwwrr.", ".rrwwwrr.", ".rrwwwrr.", ".rrwwwrr.", ".rrrwrrr.", "..rrwrr..", "..rrrrr..", "..rwwwr..", "..rwwwr..", "..rrrrr..", "........."], { r: C.red1, w: C.white })); // red and white: nothing else in the picture is
const pip = (full) => art("pip" + full, () => new Pix(7, 6).art(0, 0, ["kkk.kkk", "kakkkak", "kaaaaak", "kkaaakk", ".kkakk.", "..kkk.."], { k: C.ink, a: full ? C.red2 : C.night2 }));
const clash = (i) => art("clash" + i, () => { const p = new Pix(27, 27); for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, l = [8, 12, 13][i]; for (let q = [2, 5, 9][i]; q < l; q++) p.px(13.5 + Math.cos(a) * q, 13.5 + Math.sin(a) * q, q > l - 2 ? C.stone4 : C.white); } if (!i) p.oval(13, 13, 3, 3, C.white); return p; }); // a good loud nothing
const chevrons = (n) => art("chev" + n, () => { const p = new Pix(27, 17); for (let i = 0; i < 3; i++) for (let j = -6; j <= 6; j++) { const x = 3 + i * 8 + (6 - Math.abs(j)) * 0.7; p.rect(x, 8 + j, 3, 1, i < n ? C.lamp4 : C.stone2); } p.outline(C.ink); return p; }); // how far gone you are
const point = (d, i) => art("point" + d + i, () => { // where to stand, and which way to hit. d: eighths of a turn; the arrow points that way
  const p = new Pix(29, 29), a = (d * Math.PI) / 4, u = Math.cos(a), v = Math.sin(a), at = (f, s) => [14.5 + u * f - v * s, 14.5 + v * f + u * s]; p.poly([at(9, 0), at(0, -8), at(0, -3), at(-8, -3), at(-8, 3), at(0, 3), at(0, 8)], i ? C.white : C.lamp3); p.outline(C.ink); return p; });
const speech = (i) => art("talk" + (i % 3), () => { // nobody has to read it. That's the point of him
  const p = new Pix(25, 17); p.rect(1, 0, 23, 13, C.ink).rect(0, 1, 25, 11, C.ink).rect(1, 1, 23, 11, C.stone5).rect(1, 1, 23, 1, C.white).poly([[7, 12], [13, 12], [8, 17]], C.ink).poly([[8, 11], [12, 11], [9, 15]], C.stone5);
  const rows = [[3, 9, 5, 3], [6, 4, 8], [2, 7, 3, 5]][i % 3], next = [[5, 6, 4], [3, 8, 5], [9, 4]][i % 3]; [[rows, 4], [next, 8]].forEach(([r, y]) => { let x = 3; for (const w of r) { if (x + w > 23) break; p.rect(x, y, w, 2, C.stone1); x += w + 2; } }); return p; });
const heart = (full) => art("heart" + full, () => new Pix(11, 10).art(0, 0, [".kkk...kkk.", "kaaak.kaaak", "kbwaakaaack", "kbaaaaaaack", "kbaaaaaaack", ".kbaaaaack.", "..kbaaack..", "...kback...", "....kck....", ".....k....."], full ? { k: C.ink, a: C.red2, b: C.red3, w: C.white, c: C.red1 } : { k: C.ink, a: C.night1, b: C.night1, w: C.night1, c: C.night0 }));
const dots = (n) => art("dots" + n, () => { const p = new Pix(19, 13); p.rect(1, 0, 17, 9, C.ink).rect(0, 1, 19, 7, C.ink).rect(1, 1, 17, 7, C.white).poly([[7, 8], [12, 8], [9, 13]], C.ink).poly([[8, 7], [11, 7], [9, 11]], C.white); for (let i = 0; i < n; i++) p.rect(4 + i * 4, 4, 2, 2, C.ink); return p; }); // well?
const dizzy = (i) => art("dizzy" + i, () => { const p = new Pix(25, 11); for (let k = 0; k < 3; k++) { const a = ((k + i / 4) * Math.PI * 2) / 3, x = Math.round(12 + Math.cos(a) * 10), y = Math.round(5 + Math.sin(a) * 3); p.px(x, y, C.lamp4).px(x - 1, y, C.lamp3).px(x + 1, y, C.lamp3).px(x, y - 1, C.lamp3).px(x, y + 1, C.lamp3); } return p; });
const rings = (i, big) => art("rings" + i + !!big, () => { const p = new Pix(57, 57), R = (big ? 9 : 5) + i * (big ? 6 : 3); for (let a = 0; a < 200; a++) { const t = (a / 200) * 6.283; if (Math.sin(t * 4) > (big ? -0.5 : 0.2)) p.px(28 + Math.cos(t) * R, 28 + Math.sin(t) * R, i > 1 ? C.lamp2 : C.lamp4); } return p; }); // a noise
const peep = () => art("peep", () => { const p = new Pix(21, 18); p.rect(1, 0, 19, 14, C.ink).rect(0, 1, 21, 12, C.ink).rect(1, 1, 19, 12, C.white).poly([[7, 13], [13, 13], [10, 18]], C.ink).poly([[8, 12], [12, 12], [10, 16]], C.white); return p.oval(7, 8, 4, 4, C.red1).oval(7, 8, 1, 1, C.white).rect(7, 4, 10, 3, C.red1).rect(12, 4, 2, 1, C.white); }); // what he is thinking of
const ripple = (i) => art("ripple" + i, () => { const p = new Pix(9, 5); if (!i) p.px(4, 2, C.foam).px(4, 1, C.mist); else { const rx = i * 2, ry = i; for (let a = 0; a < 40; a++) p.px(4.5 + Math.cos((a / 40) * 6.283) * rx, 2.5 + Math.sin((a / 40) * 6.283) * ry, a % 3 ? C.night3 : C.night4); } return p; });
const streak = () => art("streak", () => { const p = new Pix(2, 9); p.rect(1, 0, 1, 5, C.night3).rect(0, 5, 1, 4, C.night4); return p; });
export const flyer = { // what leaves the hand of anybody who doesn't have to be close
  bow: () => art("arrow", () => new Pix(13, 3).rect(1, 1, 10, 1, C.wood5).px(11, 1, C.white).px(12, 1, C.white).px(10, 0, C.stone4).px(10, 2, C.stone4).rect(0, 0, 2, 1, C.red2).rect(0, 2, 2, 1, C.red2)),
  spark: () => art("bolt", () => new Pix(11, 11).oval(5, 5, 4, 4, C.sea3).oval(5, 5, 3, 3, C.sea4).oval(5, 5, 1, 1, C.white).px(0, 5, C.foam).px(10, 3, C.foam).px(3, 0, C.sea4)),
};

// ---------- somebody, from above ----------
export class Body {
  constructor(a, id, sheet, x, y) {
    Object.assign(this, { a, id, sheet, x, y, dir: "front", flip: false, act: "idle", t: Math.random(), vx: 0, vy: 0, r: 6 });
    this.view = new Container(); this.shadow = new Sprite(a.world.shadowTex(sheet.body * 1.25)); this.shadow.anchor.set(0.5); this.shadow.alpha = 0.5; this.body = new Sprite(); this.edge = new Sprite(); this.edge.blendMode = "add"; this.view.addChild(this.shadow, this.body, this.edge); a.people.addChild(this.view);
  }
  face(x, y) { if (!x && !y) return; this.dir = quarter(x, y); if (this.dir === "side") this.flip = x < 0; }
  look(b) { this.face(b.x - this.x, b.y - this.y); }
  do(act, sec = 0) { if (this.act !== act) this.t = 0; this.act = act; this.left = sec; }
  frame() {
    const s = this.sheet, d = this.dir, set = s[this.act];
    if (this.act === "strike" || this.act === "reach") return s[this.act][d][this.i ?? 0]; if (this.act === "down") return s.down[0];
    if (this.act === "walk") { const f = s[d]; return f[Math.floor(this.t * (this.pace || 11)) % f.length]; }
    const f = (set || s.idle)[d] || (set || s.idle).side || s.idle[d]; return f[Math.floor(this.t * (this.act === "talk" ? 5 : 1.7)) % f.length];
  }
  // Walks as far as the walls let it. Along them, if not through them.
  go(vx, vy, dt) { let moved = 0; const nx = this.x + vx * dt, ny = this.y + vy * dt; if (this.a.clear(nx, this.y, this.r, this)) { moved += Math.abs(nx - this.x); this.x = nx; } if (this.a.clear(this.x, ny, this.r, this)) { moved += Math.abs(ny - this.y); this.y = ny; }
    if (moved < 0.1 * len(vx, vy) * dt) { const flat = Math.abs(vx) > Math.abs(vy), at = (n) => (flat ? this.a.clear(nx + Math.sign(vx), this.y + n, this.r, this) && this.a.clear(this.x, this.y + Math.sign(n), this.r, this) : this.a.clear(this.x + n, ny + Math.sign(vy), this.r, this) && this.a.clear(this.x + Math.sign(n), this.y, this.r, this)); // straight into a post: off it, on the nearer side
      for (let n = 1; n < (this.a.map.slide || 15); n++) { const s = at(n) ? 1 : at(-n) ? -1 : 0; if (!s) continue; const k = s * Math.min(n, len(vx, vy) * dt * 0.75); flat ? (this.y += k) : (this.x += k); return Math.abs(k); } }
    return moved; }
  draw() {
    const f = this.frame(), foot = f.foot || this.sheet.foot; this.a.own.add(f); const side = this.dir === "side" || this.act === "down"; this.body.texture = tex(f); this.body.anchor.set(foot[0] / f.w, foot[1] / f.h); this.body.scale.x = side && this.flip ? -1 : 1;
    this.view.position.set(Math.round(this.x), Math.round(this.y)); const foe = this.a.play?.foe; this.view.zIndex = foe && foe !== this && this !== this.a.hero && this.y >= foe.y && Math.abs(this.x - foe.x) < 26 ? foe.y - 1 : this === this.a.hero && this.act === "down" ? Math.max(this.y, (foe?.root?.y || 0) + 5, ...[...this.a.cast.values()].map((b) => b.y)) + 1 /* whoever is down is seen to be */ : this.y; this.body.y = -Math.round(this.up || 0); this.view.alpha = this.blink > 0 && Math.floor(this.blink * 14) % 2 ? 0.35 : 1; this.light(f);
  }
  light(p) {
    let sum = 0, best = 0, from = null; for (const l of this.a.lamps) { if (l.up) continue; const q = 1 - len(l.x - this.x, (l.y - this.y) * 0.9) / (l.r * 1.5 + 18); if (q <= 0) continue; const k = q * (l.a ?? 0.5) * 2.4 * (l.now ?? 1); sum += k; if (k > best) { best = k; from = l; } }
    this.body.tint = this.flash > 0 ? 0xffffff : mix(this.a.dusk, 0xfffaf0, Math.min(1, sum * 1.5)); const on = from && best > 0.1 && this.a.world.fx > 1; this.edge.visible = !!on; if (!on) return;
    const e = this.edge, q = rimOf(p, from.x > this.x !== this.body.scale.x < 0 ? 1 : -1); this.a.own.add(q); e.texture = tex(q); e.anchor.copyFrom(this.body.anchor); e.scale.copyFrom(this.body.scale); e.y = this.body.y; e.tint = rgb(from.c); e.alpha = Math.min(0.34, best * 0.5);
  }
}

export class Above {
  constructor(world, sound) { this.world = world; this.sound = sound; world.above = this; this.on = false; this.state = "off"; this.keys = new Set(); this.pad = null; this.wants = 0; this.speed = 1; this.now = () => performance.now(); this.at0 = 0; this.fingers = new Fingers(() => this.strike(), () => this.drop());
    addEventListener("keydown", (e) => { const k = KEYS[e.code]; if (!k || !this.open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.("input,button,a")) return; e.preventDefault(); if (e.repeat) return; /* a key that was down before all this doesn't count until it is pressed again */ if (k === "hit") this.wants = 0.18; else this.keys.add(k); this.woke(); });
    addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) this.keys.delete(k); }); const drop = () => { this.keys.clear(); this.pad = null; this.held = null; this.fingers.clear(); this.stale = true; /* and nor does a thumb that is still lying there */ this.touched = false; this.wants = 0; const h = this.hero; if (h?.act === "strike" && !h.hits) h.do("idle"); /* nor a blow that hadn't got there */ }; addEventListener("blur", drop); document.addEventListener("visibilitychange", drop); this.drop = drop;
  }
  get open() { return this.on && !this.paused && (this.state === "play" || this.state === "turn"); } // may be steered, or soon
  get live() { return this.on && this.state === "play" && !this.paused; }
  woke() { this.at0 = this.now(); this.touched = this.begun = true; }
  // How much of a hurry somebody is in who has had nothing to show for it: from 0 to 1.
  get itch() { return this.parting ? 0 : clamp((this.dull - 1.7) / 0.7); } // and nobody runs after somebody who is on his way out
  // They have begun, and have stopped: whoever it is stands there and waits, and looks it.
  get waiting() { return !!this.begun && !this.awake; }
  // Has not walked since it began, or since they stopped for long.
  get fresh() { return !(this.went > 0.35); }
  // Nobody comes at a player who isn't playing. Three seconds without a key, a thumb or a tap, or the window gone, and they hold off: no blow lands, nothing is counted, and nothing is decided.
  // By the clock on the wall: the fight's own time runs slow when the pictures do.
  // Somebody who stands still is let be for a moment, and then it goes on; but nobody who has put it down loses by that: the last heart is safe until they are back.
  get awake() { return this.awakeFor(0); }
  awakeFor(sec) { const t = (this.now() - this.at0) / 1000 + sec; return this.touched && (t < 3 || (t < 14 && this.hearts - this.knocks > 1)); }
  // the stick: a direction, however far the thumb is from the middle of it
  stick(x, y, fresh) { if (fresh) this.stale = false; this.pad = (x || y) && this.open && !this.stale ? [x, y] : null; if (this.pad) this.woke(); }
  strike() { if (this.live) { this.wants = 0.18; this.woke(); } }
  // The strike button, by a finger. In the middle of it a blow goes as soon as you press. If they were waiting for you, it goes when you let go: until then it may be no press at all.
  press(id) { if (this.live) this.fingers.down(id, this.awake); }
  letGo(id, taken) { this.fingers.up(id, taken); }
  // A press on the picture itself: held, you walk towards it; let go of quickly, you hit out that way.
  // A mouse that only passes over it is nobody: nothing counts until it is pressed.
  listen(el) {
    el.addEventListener("pointerdown", (e) => { if (!this.on || this.world.up) return; this.point(e, "down"); if (this.held) try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener("pointermove", (e) => this.point(e, e.pointerType === "mouse" && e.buttons === 0 ? "cancel" : "move"));
    for (const [k, phase] of [["pointerup", "up"], ["pointercancel", "cancel"], ["lostpointercapture", "cancel"]]) el.addEventListener(k, (e) => this.point(e, phase));
  }
  point(e, phase) {
    if (!this.live) { this.held = null; return; } if (phase !== "down" && this.held?.id !== e.pointerId) return; if (phase === "cancel") return this.drop(); const p = { ...this.at(e), e: { clientX: e.clientX, clientY: e.clientY } };
    if (phase === "down") this.held = { ...p, id: e.pointerId, t: 0 }; else { if (phase === "move") Object.assign(this.held, p); else { if (phase === "up" && this.held.t < 0.2) { this.hero.face(p.x - this.hero.x, p.y - 10 - (this.hero.y - 10)); this.wants = 0.18; this.woke(); } this.held = null; } }
  }
  at(e) { const w = this.world, b = w.el.getBoundingClientRect(); return { x: ((e.clientX - b.left) * w.dpr) / w.zoom - this.plan.x, y: ((e.clientY - b.top) * w.dpr - w.root.y) / w.zoom - this.plan.y }; }

  // ---------- putting it up ----------
  ready(map, look) { const key = map.id + JSON.stringify([look.minute, look.f]); if (this.kept?.key !== key) this.kept = { key, painted: map.paint(look), bare: map.bare?.(this.world.room, look) }; return this.kept; }
  build(map, look, sheets) {
    this.map = map; const W = this.world; this.own = new Set(); this.view = new Container(); this.plan = new Container(); this.under = new Container(); this.people = new Container(); this.people.sortableChildren = true; this.bits = new Container(); this.over = new Container(); this.glow = new Container(); this.rain = new Container();
    this.plan.addChild(this.under, this.people, this.bits, this.over, this.glow, this.rain); this.arrow = new Sprite(); this.arrow.anchor.set(0.5); this.arrow.visible = false; this.view.addChild(this.plan); W.root.addChild(this.view);
    this.row = new Container(); for (let i = 0; i < this.hearts; i++) { const s = new Sprite(tex(heart(true))); s.full = true; s.x = i * 12; this.row.addChild(s); } this.row.visible = false; this.view.addChild(this.row);
    this.dusk = 0x9fb0d6; this.solid = map.solid; this.cast = new Map(); this.things = []; this.drops = []; this.flat = RenderTexture.create({ width: map.w, height: map.h, resolution: 1 }); this.dress(look);
    const n = CALM.matches ? 0 : 46; for (let i = 0; i < n; i++) { const s = new Sprite(); s.visible = false; this.rain.addChild(s); this.drops.push({ s, t: -Math.random() * 0.8 }); }
    for (const [id, { sheet, x, y }] of Object.entries(sheets)) this.cast.set(id, new Body(this, id, sheet, x, y)); this.hero = this.cast.get("hero");
  }
  // The place itself, and again when something in it has changed: whoever is in it stays where they are.
  dress(look) {
    const W = this.world, map = this.map, painted = this.ready(map, look).painted, keep = (p) => (this.own.add(p), tex(p)), mine = [], put = (c, s, i) => { mine.push(s); i === undefined ? c.addChild(s) : c.addChildAt(s, i); return s; }; this.look = look; for (const s of this.scenery || []) s.destroy({ children: true }); this.scenery = mine; this.plan.addChild(this.arrow);
    put(this.plan, new Sprite(keep(painted.floor)), 0); this.posts = []; for (const q of painted.props) { const s = put(this.people, new Sprite(keep(q.pix))); s.position.set(Math.round(q.x - q.pix.w / 2), q.y - q.pix.h + 2); s.zIndex = q.flat ? 0 : q.y; if (q.pix.h > 30) this.posts.push({ s, q }); }
    for (const q of painted.over) { const s = put(this.over, new Sprite(keep(q.pix))); s.at = q; s.position.set(q.x, q.y); }
    this.lamps = map.lights(look).map((l) => ({ ...l })); for (const l of this.lamps) put(this.glow, W.lamp(l)); this.lamps.push(...(this.borne || []).map((o) => o.l)); // and whatever somebody is carrying
    const off = [this.over, this.bits, this.rain, this.arrow, ...this.people.children, ...this.glow.children].filter((c) => c.visible && !(mine.includes(c) && c.parent !== this.over)); for (const c of off) c.visible = false; const shown = this.plan.visible; this.plan.visible = true; this.shoot(this.plan, this.flat, 0); this.plan.visible = shown; for (const c of off) c.visible = true; // what the camera sees going up and down
  }
  shoot(c, target, x) { const up = c.parent, i = up?.getChildIndex(c), t = new Container(), was = [c.x, c.y]; t.addChild(c); c.position.set(x, 0); this.world.app.renderer.render({ container: t, target, clear: true }); c.position.set(...was); if (up) up.addChildAt(c, i); t.destroy(); }
  still() { // the side-on room with nobody in it, and without what is hanging in the air: that comes past by itself
    const w = this.world, s = w.scene, back = w.backs.children[0], own = back.texture, bare = this.kept?.bare || this.map.bare?.(w.room, w.saw), at = bare && w.room.id === this.map.id && tex(bare); if (at) back.texture = at; const t = RenderTexture.create({ width: w.room.w + MARGIN * 2, height: H, resolution: 1 }), seen = [s.visible, w.people.visible, w.marks.visible, w.rain.view.visible]; s.visible = true; w.marks.visible = w.rain.view.visible = false;
    const folk = [...w.actors.values()].map((a) => [a.view, a.view.visible]); for (const [v] of folk) v.visible = false; this.shoot(s, t, MARGIN); for (const [v, k] of folk) v.visible = k; [s.visible, w.people.visible, w.marks.visible, w.rain.view.visible] = seen; if (at) { back.texture = own; w.forget(new Set([bare])); } return t;
  }
  toMap(x, y) { const e = this.map.eye, w = e.down / Math.max(4, y - e.vy); return { x: e.cx + (x - e.vx) * w * e.k, y: e.far + e.f * (1 - w) * e.k }; }
  camera(e) { // the numbers of the camera at e, 0 beside it, 1 above it
    const q = this.map.eye, sx = this.sideX, u = 1 - e, g = 0.011 * e * u * 4, ox = this.plan.x, oy = this.plan.y, m = (a, b) => a.map((v, i) => v * u + b[i] * e);
    return { X: m([1, 0, 0], [q.k, 0, 0]), h: m([0, -1, 0], [-g * this.vw * 0.5, -q.c - g * (this.y0 + this.vh * 0.5), -g]) /* what is high up goes past on the outside */, d: m([-(q.vx + sx) / q.f, -q.vy / q.f, -1 / q.f], [0, q.k, 0]), o: m([q.vx + sx, q.vy + q.down, 1], [q.cx + ox, q.far + oy, 1]) };
  }
  project(M, x, y, h = 0) { const q = this.map.eye, X = (x - q.cx) / q.k, d = (y - q.far) / q.k, v = [0, 1, 2].map((i) => M.X[i] * X + M.h[i] * h + M.d[i] * d + M.o[i]); return { x: v[0] / v[2], y: v[1] / v[2], w: v[2] }; }
  // e from 0 to 1 or back. at(id): where each of them is along the way, and how big they were in the room
  async turn(up, seat) {
    const w = this.world, q = this.map.eye, side = this.still(), vec = (v) => ({ value: new Float32Array(v), type: `vec${v.length}<f32>` }), z = [0, 0, 0], z4 = [0, 0, 0, 0];
    const u = new UniformGroup({ ...Object.fromEntries(["G", "F", "W", "T"].flatMap((k) => [0, 1, 2].map((i) => ["u" + k + i, vec(z)]))), uA: vec(z4), uB: vec(z4), uC: vec(z4), uD: vec(z4), uS: vec(z), uMix: { value: 0, type: "f32" } });
    const f = new Filter({ glProgram: GlProgram.from({ vertex, fragment: turning, name: "turning" }), resources: { turning: u, uSide: side.source, uMap: this.flat.source }, resolution: 1, padding: 0 }), sheet = new Sprite(Texture.WHITE); sheet.filters = [f];
    const folk = new Container(); folk.sortableChildren = true; this.view.addChildAt(sheet, 0); this.view.addChild(folk); this.plan.visible = false; w.scene.visible = false; this.state = "turn";
    const put = (id, b) => { const c = new Container(), s = new Sprite(w.shadowTex(b.sheet.body * 1.3)), p = new Sprite(); s.anchor.set(0.5); s.alpha = 0.45; c.addChild(s, p); folk.addChild(c); return { id, b, c, p }; }, list = [...this.cast].map(([id, b]) => put(id, b));
    const over = this.over.children.filter((s) => s.at.lamp).map((s) => { const c = new Container(), p = new Sprite(s.texture), g = w.lamp({ x: 0, y: 0, r: 40, c: "#ffcb62", a: this.lamps.some((l) => l.up) ? 0.6 : 0 }); p.anchor.set(12 / 24, 18 / 32); c.addChild(p, g); c.zIndex = 9999; folk.addChild(c); return { c, x: s.at.x + 12, y: s.at.y + 18 + 70 * q.c }; });
    const U = u.uniforms, draw = (t) => {
      const e = ease(up ? t : 1 - t), M = this.camera(e); U.uA.set([q.vx, q.vy, q.down, q.f]); U.uB.set([q.k, q.c, q.cx, q.far]); U.uD.set([side.width, side.height, MARGIN, this.map.h]); U.uS.set([0, this.y0, w.zoom]); sheet.position.set(0, this.y0); sheet.width = this.vw; sheet.height = this.vh;
      const T = inv([M.X, M.d, M.o.map((v, i) => v + M.h[i] * q.wall)]); U.uC.set([q.half, q.wall, T.det > 0 ? 1 : 0, this.map.w]); U.uMix = clamp((e - 0.2) / 0.55);
      for (const [k, m] of [["G", inv([M.X, M.d, M.o])], ["F", inv([M.X, M.h, M.o])], ["W", inv([M.d, M.h, M.o.map((v, i) => v - M.X[i] * q.half)])], ["T", T]]) m.rows.forEach((r, i) => U["u" + k + i].set(r)); u.update();
      for (const o of list) { const s = seat(o.id, e), p = s && this.project(M, s.x, s.y); o.c.visible = !!s; if (!s) continue; const low = o.b.act === "down" && !o.b.root, fr = low ? o.b.sheet.down[0] : o.b.sheet.tilt[Math.round(e * 5)], foot = o.b.sheet.foot, k = s.size + (1 - s.size) * e; this.own.add(fr); o.p.texture = tex(fr); o.p.anchor.set(foot[0] / fr.w, foot[1] / fr.h); o.c.scale.set(k); o.p.scale.x = (low ? o.b.flip : s.flip && e < 0.7) ? -1 : 1; o.c.position.set(Math.round(p.x), Math.round(p.y)); o.c.zIndex = p.y; o.c.alpha = s.alpha ?? 1; o.p.tint = mix(this.dusk, 0xfffaf0, 0.8); }
      for (const o of over) { const p = this.project(M, o.x, o.y, 70); o.c.position.set(Math.round(p.x), Math.round(p.y)); o.c.scale.set(Math.min(3, (1 - e) * 1 + e / (p.w || 1))); }
    };
    await new Promise((done) => { this.turned = { t: 0, draw, done, sec: TURN * (up ? 1 : 0.85) }; draw(0); }); this.turned = null;
    this.kept = null; sheet.filters = null; sheet.destroy(); folk.destroy({ children: true }); f.destroy(); side.destroy(true);
  }

  // Goes from the room as it stands into the fight. who: { id: { sheet, at: where they take their stand } }
  async begin(map, look, who, rules, hearts = 3) {
    this.hearts = hearts;
    this.world.press = null; // a finger that went down on the room has nothing to say in here
    const w = this.world, from = {}; for (const [id, o] of Object.entries(who)) { const a = w.actors.get(o.was || id); from[id] = a ? { ...this.toMap0(map, a.x, a.y), size: a.scale(), flip: a.flip } : { ...o.at, size: 0.9 }; }
    const at = (id) => who[id].at || (id === "hero" && map.inside ? { ...from[id], x: Math.max(from[id].x, map.inside) } : from[id]); this.home = Object.fromEntries(Object.keys(who).map((id) => [id, { x: at(id).x, y: at(id).y }])); if (CALM.matches) w.snap(); else w.skip();
    this.build(map, look, Object.fromEntries(Object.entries(who).map(([id, o]) => [id, { sheet: o.sheet, ...at(id) }]))); this.on = true; this.who = who; this.sideX = w.scene.x; this.paused = false; this.drop(); this.stale = false; this.fit();
    for (const b of this.cast.values()) if (b !== this.hero) b.look(this.hero); this.went = 0; this.set(rules);
    if (CALM.matches) { w.scene.visible = false; w.dissolve(); } else await this.turn(true, (id, e) => { const a = from[id], b = at(id), k = ease(clamp((e - 0.25) / 0.75)); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, size: a.size, flip: a.flip }; });
    if (!this.on) return; this.plan.visible = true; w.scene.visible = false; this.state = "play"; this.wants = 0;
  }
  toMap0(map, x, y) { const was = this.map; this.map = map; const p = this.toMap(x, y); this.map = was; return p; }
  // Sets everybody to where they started, for a fight that has to be had again.
  set(rules) { this.rules = rules || this.rules; this.speed = 1; this.fixed = null; this.touched = this.begun = false; this.dull = this.astray = this.pause4 = 0; this.knocks = 0; this.freeze = 0; this.time = 0; for (const [id, b] of [...this.cast]) if (b.late) { b.view.destroy({ children: true }); this.cast.delete(id); } for (const [id, b] of this.cast) { const p = this.home[id]; b.x = p.x; b.y = p.y; b.vx = b.vy = b.blink = b.stun = b.slip = b.up = 0; b.do("idle"); if (b !== this.hero) b.look(this.hero); } for (const t of this.things) t.s.destroy(); this.things = []; this.play?.gone?.(); this.marks?.view.destroy({ children: true }); this.marks = null; this.quietly = 0; this.said = 0; this.wasted = 0; this.arrow.visible = false; this.swung = -9; this.peek = null; this.out = 0; this.done = null; for (const [id, b] of this.cast) { b.ghost = false; b.sheet = this.who[id].sheet; b.tall = 0; } this.count(); for (const o of this.borne || []) { this.lamps.splice(this.lamps.indexOf(o.l), 1); o.s.destroy(); o.p?.destroy(); } this.borne = []; this.play = this.rules(this); this.state = this.state === "off" ? "off" : "play"; }
  pause() { if (!this.on) return; if (this.pending && !this.done) this.pending = this.last = null; /* you would sooner say something else after all. But down is down */ this.paused = true; this.drop(); this.wants = 0; }
  resume() { if (!this.on) return; if (this.done) return; /* that is that */ if (this.state === "over") this.set(); this.paused = false; this.drop(); this.went = 0; this.play?.breathe?.(); }
  // And back: change() makes the room what it is now, and everybody who is still in it goes to where they are in it.
  async leave(change) {
    const w = this.world; if (CALM.matches) { w.snap(); this.close(); change(); return w.dissolve(); }
    this.state = "turn"; this.row.visible = false; const was = new Map([...this.cast].map(([id, b]) => [id, { x: (b.root || b).x, y: (b.root || b).y }])); change(); w.scene.visible = false; this.sideX = w.scene.x;
    const to = new Map([...this.cast.keys()].map((id) => { const a = w.actors.get(this.who[id]?.was || id), b = this.cast.get(id); if (a && b.act === "down" && !b.root) a.flip = b.flip; /* and lies the same way round */ return [id, a && { ...this.toMap(a.x, a.y), size: a.scale(), flip: a.flip }]; }));
    await this.turn(false, (id, e) => { const a = was.get(id), b = to.get(id), k = ease(clamp((1 - e) * 1.2)); return b ? { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, size: b.size, flip: b.flip } : e > 0.55 ? { ...a, size: 0.9, alpha: clamp((e - 0.55) / 0.3) } : null; });
    this.close();
  }
  close() { if (!this.on) return; this.on = false; this.state = "off"; const t = this.turned; this.turned = null; this.view.destroy({ children: true }); this.flat.destroy(true); this.arrow = this.exit = this.borne = this.posts = this.scenery = this.kept = this.pending = this.last = this.marks = this.play = this.done = this.fixed = null; this.world.forget(this.own); this.world.forget(new Set(Object.values(once))); if (!this.world.up) this.world.scene.visible = true; t?.done(); }

  // ---------- every frame ----------
  fit() { if (!this.on) return; const w = this.world, low = document.body?.classList.contains("wide"); /* the clock is over the picture there */ this.vw = w.vw; this.vh = w.sh / w.zoom; this.y0 = -w.root.y / w.zoom; this.roof = low ? (44 * w.dpr) / w.zoom : 0; this.row.position.set(Math.round((16 * w.dpr) / w.zoom), Math.round(this.y0 + ((low ? 48 : 12) * w.dpr) / w.zoom)); this.follow(0, true); }
  follow(dt, now) {
    const m = this.map, h = this.hero, f = this.play?.foe || h, W = this.vw / 2, V = this.vh / 2, one = (v, half, size) => (half * 2 >= size ? size / 2 : clamp(v, half, size - half)), both = (a, b, r) => a + clamp((b - a) / 2, -r, r), k = now || CALM.matches ? 1 : 1 - 0.004 ** dt; // you and the one who matters, and of the two rather you
    const tx = one(both(h.x + (m.eye.cx - h.x) * (this.vw < 220 ? 0.15 : 0.5), f.x, W - 24), W, m.w), ty = one(both(h.y, f.y, V - 40) - 14, V, m.h);
    const e = this.edges || {}, l = (e.l || 0) + 24, r = this.vw - (e.r || 0) - 24, p = this.peek; if (p && this.live) p.t -= this.dt || 0; // whoever else is worth looking at, you are in the picture, and not under a thumb
    const X = clamp(tx, h.x - r + W, h.x - l + W), Y = clamp(p?.t > 0 ? p.y : ty, h.y + 10 + (e.b || 0) - V, h.y - 44 + V);
    this.cx = now ? X : this.cx + (X - this.cx) * k; this.cy = now ? Y : this.cy + (Y - this.cy) * k; if (this.state === "play") { this.cx = clamp(this.cx, h.x - r + W - 6, h.x - l + W + 6); this.cy = clamp(this.cy, h.y + 6 + (e.b || 0) - V, h.y - 38 + V); } const s = this.world.shakeT > 0 ? Math.round(Math.sin(this.world.time * 90) * 2) : 0; this.plan.position.set(Math.round(this.vw / 2 - this.cx) + s, Math.round(this.y0 + this.vh / 2 - this.cy));
    for (const o of this.over.children) { const d = CALM.matches ? 0 : 0.1 * o.at.h, X = o.at.x + o.at.pix.w / 2 - this.cx, Y = o.at.y + 48 - this.cy; o.position.set(Math.round(o.at.x + X * d), Math.round(o.at.y + Y * d)); }
  }
  // A doorway is for whoever walks into it. Nobody is knocked in there, and nobody else goes in.
  clear(x, y, r, b) { const q = this.map.door; if (q && b && x - r < q.x + q.w + 3 && y > q.y - 1 && y <= q.y + q.h + 1 && x < b.x && (b !== this.hero || (b.stun > 0 && b.x - r >= q.x + q.w))) return false; for (const [a, b, w, h] of this.solid) if (x + r > a && x - r < a + w && y + 1 > b && y - 3 < b + h) return false; return x > r && x < this.map.w - r && y > 0 && y < this.map.h - 6; }
  tick(dt) {
    this.dt = dt;
    const w = this.world; if (this.turned) { const t = this.turned; t.t = Math.min(1, t.t + dt / t.sec); if (this.state === "turn") t.draw(t.t); if (t.t >= 1) t.done(); return; }
    if (!this.plan.visible) return; this.row.visible = this.state !== "turn"; for (const s of this.row.children) if (s.t > 0) { s.t -= dt; s.texture = tex(heart(s.t > 0 ? Math.floor(s.t * 10) % 2 === 0 : s.full)); } w.flicker(this.glow.children); this.weather(dt);
    if (this.live) { this.time += dt; if (this.freeze > 0) this.freeze -= dt; else this.step(dt); } else if (this.state === "over" && this.last) this.last(dt);
    this.play?.draw?.(this.paused ? 0 : dt); for (const b of this.cast.values()) b.draw(); this.carry(); this.pips(dt); for (const { s, q } of this.posts) s.alpha = [...this.cast.values()].some((b) => b.y < q.y && b.y > q.y - q.pix.h - 6 && Math.abs(b.x - q.x) < q.pix.w / 2 + 8) ? 0.4 : 1; /* nobody fights behind a lamp post */ this.effects(this.paused && this.state === "play" ? 0 : dt); this.follow(dt);
  }
  pips(dt) { const m = this.marks; if (!m) return; if (m.t > 0) m.t -= dt; m.view.visible = m.b.act !== "down" && this.state === "play" && !this.play?.done; const top = this.topOf(m.b) - 8, h = this.hero, over = m.b !== h && Math.abs(h.x - m.b.x) < 26 && h.y > top - 2 && h.y - 32 < top + 8; m.low = over || (m.low && Math.abs(h.x - m.b.x) < 30 && h.y > top - 6 && h.y - 36 < top + 12); m.view.position.set(Math.round(m.b.x), m.low && !(h.y - 32 < m.b.y + 10 && h.y > m.b.y + 6) ? Math.round(m.b.y) + 4 : Math.max(top, Math.ceil(this.y0 - this.plan.y + (this.roof || 0)) + 2)); /* never over your face, nor off the top */ m.view.children.forEach((s, i) => (s.texture = tex(pip(i < m.n || (i === m.n && m.t > 0 && Math.floor(m.t * 12) % 2 === 0))))); }
  step(dt) {
    const h = this.hero, k = this.keys; if (k.size || this.pad || this.held?.t > 0.2) this.woke(); if (this.awake !== this.was) { this.was = this.awake; if (!this.was) this.play.breathe?.(); } if (this.wants > 0) this.wants -= dt; if (this.held) { this.held.t += dt; if (!this.play.foe) Object.assign(this.held, this.at(this.held.e)); /* in the streets the picture goes with you, and a finger that stays put still means that way */ }
    let x = (k.has("right") ? 1 : 0) - (k.has("left") ? 1 : 0), y = (k.has("down") ? 1 : 0) - (k.has("up") ? 1 : 0); if (this.pad) [x, y] = this.pad; else if (this.held?.t > 0.2) { x = this.held.x - h.x; y = this.held.y - h.y; if (len(x, y) < 5) x = y = 0; }
    const d = len(x, y); if (d) { x /= d; y /= d; }
    if (d && h.stun <= 0) { const was = this.fresh; this.went += dt; if (was && !this.fresh) this.onwalk?.(); } else if (!this.fresh && this.now() - this.at0 > 6000) { this.went = 0; this.onrest?.(); }
    // Out where nobody can get at you, and not on your way anywhere: you drift back in.
    const home = h.stun <= 0 && h.act !== "hurt" && this.awake ? this.map.back?.(h.x, h.y) : null; let u = 0, v = 0; if (home) { u = home[0] - h.x; v = home[1] - h.y; const q = len(u, v) || 1; u /= q; v /= q; const off = d && (this.bound(x, y) || (!this.map.out(h.x, h.y) && x * u + y * v < -0.7)); if (!off) this.astray += dt; if (off || this.astray < 0.4) u = v = 0; } else this.astray = 0;
    const led = !!(u || v); this.led = led || d > 0 || h.stun > 0; if (led) { if (d || h.act === "strike" || this.wants > 0) h.go(u * 60, v * 60, dt); else { x = u * 0.9; y = v * 0.9; } }
    const f = this.play.foe; if (!f || /^(strike|reach|rub|cover|hurt)$/.test(f.act) || /^(draw|bite|lies)$/.test(f.mood)) this.dull = 0; else if (this.awake && h.blink <= 0) this.dull += dt; // how long he has been free to try something, and hasn't
    if (f && this.waiting && (this.pause4 -= dt) <= 0) { this.pause4 = 2.4; this.dotted(f); }
    for (const b of this.cast.values()) { b.t += dt; if (b.blink > 0) b.blink -= dt; if (b.slip > 0) b.slip -= dt; if (b.flash > 0) b.flash -= dt; if (b.left > 0 && (b.left -= dt) <= 0) b.do("idle"); if (b.stun > 0) { b.stun -= dt; if (b !== h || !this.map.out(b.x + b.vx * dt * 2, b.y + b.vy * dt * 2)) b.go(b.vx, b.vy, dt); const q = 0.02 ** dt; b.vx *= q; b.vy *= q; } }
    if (h.stun > 0) h.act = "hurt"; else {
      if (h.act === "hurt") h.do("idle"); h.cool = (h.cool || 0) - dt;
      if (this.wants > 0 && h.cool <= 0) { this.wants = 0; h.cool = 0.36; h.do("strike", 0.27); h.i = 0; h.hits = false; this.hacked = this.time - (this.swung ?? -9); this.swung = this.time; if (d) h.face(x, y); this.sound.sfx("swing"); this.onswing?.(); }
      if (h.act === "strike") { const t = h.t; h.i = t < 0.07 ? 0 : t < 0.18 ? 1 : 2; if (h.i === 1 && !h.hits) { h.hits = true; this.swing(h); } if (d) h.go(x * 24, y * 24, dt); }
      else if (d || led) { if (h.act !== "walk") h.do("walk"); h.face(x, y); h.go(x * 68 * this.speed, y * 62 * this.speed, dt); const f = Math.floor(h.t * 11) % (h.dir === "side" ? 3 : 2); if (!f && this.foot) this.sound.sfx("step"); this.foot = f; } else if (h.act === "walk") h.do("idle");
    }
    if (!this.live) return; /* that was the last blow: whoever is down stays down */ this.play.tick(dt, d ? [x, y] : null); if (!this.live) return; this.apart(); if (this.play.foe && this.awake && (this.quietly += dt) > 8) { this.quietly = 0; this.onhint?.(this.said++); }
  }
  // Walking on like this, do you come to a way out? Then nobody turns you round.
  bound(x, y) { const h = this.hero, was = [h.x, h.y]; let yes = false; for (let i = 0; i < 140 && !yes; i++) { const o = this.map.out(h.x, h.y); if (o && x * o[0] + y * o[1] > 0.7) yes = true; else if (h.go(x * 68, y * 62, 1 / 15) < 0.5) break; } [h.x, h.y] = was; return yes; } // the same steps, walls and all, only thought of
  way(b) { return b.dir === "side" ? [b.flip ? -1 : 1, 0] : b.dir === "back" ? [0, -1] : [0, 1]; }
  // The blow itself: what it reaches, now or when it gets there.
  // Nothing lands, on anybody, while nobody is playing; so a blow and what comes of it are never apart.
  swing(b) {
    if (!this.awake) return;
    const [x, y] = this.way(b), fly = flyer[b.throws]; if (!fly) { const met = this.play.struck(b.x, b.y, x, y, 25), f = this.play?.foe; this.fx((met ? [0, 1] : [1, 1]).map((i) => slash(b.dir, i)), b.x + x * 5, b.y - 10 + y * 5, 0.07, { flip: b.dir === "side" && b.flip, z: b.dir === "back" ? -20 : 20, a: met ? 1 : 0.55 }); /* the air, and only the air */ if (!met && f && len(f.x - b.x, f.y - b.y) < 60) this.waste(0.5); return met; }
    const s = new Sprite(tex(fly())); s.anchor.set(0.5); s.rotation = Math.atan2(y, x); this.people.addChild(s); this.things.push({ s, x: b.x + x * 10, y: b.y + y * 6, t: 0, tick: (o, dt) => { if (this.state === "play" && !(this.live && this.awake)) return true; /* it hangs there until you are back */ o.x += x * 230 * dt; o.y += y * 230 * dt; o.t += dt; s.position.set(Math.round(o.x), Math.round(o.y - 9)); s.zIndex = o.y + 1; if (this.live && this.play.struck(o.x - x * 8, o.y - y * 8, x, y, 13, true)) return false; if (!this.clear(o.x, o.y, 1)) { this.spark(o.x, o.y - 9); return false; } return o.t < 0.34; } });
  }
  apart() { // nobody stands on anybody
    const all = [...this.cast.values()].filter((b) => !b.ghost && !(b.slip > 0)); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.3, d = len(dx, dy) || 1, gap = 15 - d; if (gap <= 0) continue; const mine = a === this.hero ? (this.led ? 0.12 : 0) : 0.5, U = (dx / d) * gap, V = ((dy / d) * gap) / 1.3, u = U * mine, v = V * mine, u2 = U * (1 - mine), v2 = V * (1 - mine); /* it's the others who give way */ if (this.clear(a.x - u, a.y - v, a.r, a)) { a.x -= u; a.y -= v; } if (this.clear(b.x + u2, b.y + v2, b.r, b)) { b.x += u2; b.y += v2; } }
    // Nor in front of you for long, where nobody could see you for him.
    const h = this.hero; for (const b of all) if (b !== h && b.stun <= 0 && /^(idle|walk|talk|block)$/.test(b.act) && b.y > h.y + 2 && b.y - h.y < 30 && Math.abs(b.x - h.x) < 15) b.go((b.x < h.x ? -1 : 1) * 40, 0, this.dt || 0);
  }
  shove(b, x, y, force, sec) { const d = len(x, y) || 1; b.vx = (x / d) * force; b.vy = (y / d) * force; b.stun = sec; }
  // You have been hit. When there are no hearts left, that is that.
  knock(from) { const h = this.hero; if (h.blink > 0 || !this.live || !this.awake) return false; h.face(from.x - h.x, from.y - h.y); const u = h.x - from.x, v = h.y - from.y, q = len(u, v) || 1, o = this.map.open; const at = this.map.door, home = at && h.x < at.x + at.w + 6 && h.y > at.y - 1 && h.y <= at.y + at.h + 1; if (o && !home && !this.clear(h.x + (u / q) * 26, h.y + (v / q) * 26, h.r, h)) { this.shove(h, o[0] - h.x, o[1] - h.y, 230, 0.42); h.slip = 0.45; } else this.shove(h, u, v, 190, 0.42); /* with your back to a wall it is out into the open, past him: nobody is kept in a corner */ h.act = "hurt"; h.blink = 1.7; this.knocks++; this.dull = 0; if (!this.said) this.waste(); this.freeze = 0.07; this.spark(h.x, h.y - 12, true); this.sound.sfx("thump"); this.world.shake(0.22); this.count(); this.reel(h, 1.1); if (this.knocks >= this.hearts) this.play.beaten(); return true; }
  // What the one who matters can still take, over his head.
  mark(b, n) { this.marks = { b, n, of: n, t: 0, view: new Container() }; for (let i = 0; i < n; i++) { const s = new Sprite(tex(pip(true))); s.x = i * 7 - Math.round(n * 3.5); this.marks.view.addChild(s); } this.bits.addChild(this.marks.view); }
  lose(b) { const m = this.marks; this.dull = 0; m.n--; m.t = 0.8; this.quietly = 0; this.said = 0; this.wasted = -1; this.spark(b.x, b.y - 6, true); this.dust(b.x, b.y); this.sound.sfx("fight_hit"); this.sound.sfx("thump"); this.world.shake(0.2); b.flash = 0.1; return m.n; }
  // Somebody who wasn't in it to begin with. They are gone again when it is set up afresh.
  join(id, sheet, x, y) { const b = new Body(this, id, sheet, x, y); b.ghost = b.late = true; this.cast.set(id, b); return b; }
  // Which way to come at somebody, while it is any use: an arrow beside him, on the side it has to be. loud: he has just been hit from another one.
  show(b, way, loud) {
    const s = this.arrow; s.visible = !!b; if (!b) return; const u = Math.cos(way), v = Math.sin(way), d = ((Math.round(((way + Math.PI) / Math.PI) * 4) % 8) + 8) % 8, t = CALM.matches ? 0 : this.time, bob = loud ? Math.abs(Math.sin(t * 16)) * 6 : Math.abs(Math.sin(t * 7)) * 3, up = v < -0.4 ? 20 * -v : 0;
    s.texture = tex(point(d, Math.floor(t * (loud ? 12 : 5)) % 2)); s.position.set(Math.round(b.x + u * (21 + bob)), Math.round(b.y - 7 + v * (15 + bob) - up));
  }
  // The same arrow for whoever only wants to know the way. d: eighths of a turn, from the right and clockwise.
  pointer(d, t) { return tex(point(d, CALM.matches ? 0 : Math.floor(t * 5) % 2)); }
  sees(x, y, edge = 14) { const X = x + this.plan.x, Y = y + this.plan.y - this.y0; return X > edge && X < this.vw - edge && Y > edge + (this.roof || 0) && Y < this.vh - edge; }
  // A blow that came to nothing. After the first there is a word of advice; after some more there is the next.
  waste(n = 1) { this.wasted += n; if (this.wasted >= (this.said ? 3 : 1)) { this.wasted = 0; this.quietly = 0; this.onhint?.(this.said++); } }
  // You are on your way out of it, by so much (0 to 1): it shows before it counts.
  going(k, way) {
    this.parting = k > 0.12;
    const s = (this.exit ||= (() => { const c = new Sprite(); c.anchor.set(0.5); this.bits.addChild(c); return c; })()); s.visible = k > 0.12; if (!s.visible) return; const h = this.hero, i = Math.min(3, Math.floor(k * 4)), [u, v] = way;
    s.texture = tex(chevrons(i)); s.rotation = Math.atan2(v, u); s.position.set(Math.round(h.x + u * 4), Math.round(h.y - 46 + v * 3)); /* over your head, where no thumb is */ if (k > 0.2 && !this.warned) { this.warned = true; this.onleaving?.(); }
  }
  topOf(b) { return Math.round(b.y - (b.tall ||= height(b.frame())) - (b.up || 0)); }
  // One that did nothing, and looks it: off the iron, and away.
  bounce(x, y, thrown, way, noise = "clang") { this.fx([0, 1, 2].map(clash), x, y, 0.07, { z: 40 }); this.waste(); this.sound.sfx(noise); if (!thrown) return; const s = new Sprite(tex(flyer[thrown]())); s.anchor.set(0.5); this.people.addChild(s); this.things.push({ s, t: 0, tick: (q, dt) => { q.t += dt; const k = q.t / 0.45; s.position.set(Math.round(x + (way || 0.6) * 26 * k), Math.round(y - Math.sin(k * Math.PI) * 18 + 10 * k)); s.rotation = Math.round(k * 7) * 0.8; s.zIndex = y + 60; return k < 1; } }); }
  // Where the end of his arm is in the picture of him hitting out, and whether that is on you.
  tip(b) { const s = b.sheet, d = b.dir, p = s.strike[d][1], q = s.idle[d][0], f = p.foot || s.foot, g = q.foot || s.foot, t = ((s.tips ||= {})[d] ||= (() => { let best = [0, 0], far = -1e9; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { if (!p.get(x, y) || q.get(x - f[0] + g[0], y - f[1] + g[1])) continue; const X = x - f[0], Y = y - f[1], v = d === "side" ? X : d === "back" ? -Y : Y; if (v > far) { far = v; best = [X, Y]; } } return best; })()); return [d === "side" && b.flip ? -t[0] : t[0], t[1]]; }
  lands(b, slack = 0) { const [x, y] = this.tip(b), h = this.hero, X = b.x + x - h.x, Y = b.y + y - h.y, w = 6 + slack; return b.dir === "side" ? (x > 0 ? X > -w && h.x > b.x - 4 : X < w && h.x < b.x + 4) && Math.abs(h.y - b.y) < 13 + slack : Math.abs(X) < w + 6 && (b.dir === "back" ? Y < slack + 1 && h.y < b.y : Y > -24 - slack && h.y > b.y); }
  // How many of those you have left, in the corner where such things are kept.
  count() { this.row.children.forEach((s, i) => { const full = i < this.hearts - this.knocks; if (s.full && !full) s.t = 0.9; s.full = full; if (!(s.t > 0)) s.texture = tex(heart(full)); }); }
  reel(b, sec) { const s = new Sprite(tex(dizzy(0))); s.anchor.set(0.5); this.people.addChild(s); this.things.push({ s, t: 0, tick: (q, dt) => { q.t += dt; s.texture = tex(dizzy(Math.floor(q.t * 14) % 4)); s.position.set(Math.round(b.x), Math.round(b.y - (b.tall ||= height(b.frame())) - 1)); s.zIndex = b.y + 30; return q.t < sec; } }); }
  // ---------- things that come and go ----------
  // A light somebody carries. at(b) is where it is from their feet, and whether it is in front of them. pic(lit) is what it looks like, if it isn't in their picture.
  bear(b, light, at, pic) { const l = { x: b.x, y: b.y, ...light }, s = this.world.lamp(l), o = { b, l, s, at, pic, lit: true, a: light.a }; if (pic) { o.p = new Sprite(tex(pic(true))); o.p.anchor.set(0.5); this.people.addChild(o.p); } this.glow.addChild(s); this.lamps.push(l); this.borne.push(o); return o; }
  carry() { for (const o of this.borne) { const [x, y, front] = o.at(o.b); o.l.x = o.b.x + x; o.l.y = o.b.y + y; o.s.position.set(Math.round(o.l.x), Math.round(o.l.y)); if (o.p) { o.p.position.copyFrom(o.s.position); o.p.zIndex = o.b.y + (front ? 0.5 : -0.5); o.p.tint = o.lit ? 0xffffff : this.shade(o.b.x, o.b.y); } } }
  light(o, on) { if (o.lit === on) return; o.lit = on; o.l.a = on ? o.a : 0; o.s.base = o.s.alpha = o.l.a * 0.6; if (o.p) o.p.texture = tex(o.pic(on)); }
  // How light it is somewhere, as a tint.
  shade(x, y) { let sum = 0; for (const l of this.lamps) if (!l.up) { const q = 1 - len(l.x - x, (l.y - y) * 0.9) / (l.r * 1.5 + 18); if (q > 0) sum += q * (l.a ?? 0.5) * 2.4 * (l.now ?? 1); } return mix(this.dusk, 0xfffaf0, Math.min(1, sum * 1.5)); }
  // Something that is there from now on: a window that lights up.
  stay(p, x, y) { const s = new Sprite(tex(p)); this.own.add(p); s.position.set(x, y); this.under.addChild(s); this.things.push({ s, t: 0, stays: true, tick: () => true }); return s; }
  toot(x, y, big) { this.fx([0, 1, 2, 3].map((i) => rings(i, big)), x, y, 0.1, { z: 60 }); }
  fx(pics, x, y, each, o = {}) { const s = new Sprite(tex(pics[0])); s.anchor.set(0.5); s.scale.x = o.flip ? -1 : 1; s.alpha = o.a ?? 1; s.position.set(Math.round(x), Math.round(y)); s.zIndex = y + (o.z || 0); this.people.addChild(s); this.things.push({ s, t: 0, tick: (q, dt) => { q.t += dt; const i = Math.floor(q.t / each); if (i >= pics.length) return false; s.texture = tex(pics[i]); return true; } }); return s; }
  spark(x, y, big) { this.fx([0, 1, 2].slice(big ? 0 : 1).map(star), x, y, 0.06, { z: 40 }); }
  hatOff(b, dx) { const s = new Sprite(tex(art("hat", TOPPER))), x0 = b.x, y0 = b.y - 1, way = dx || (Math.random() < 0.5 ? -1 : 1); s.anchor.set(0.5, 1); this.people.addChild(s); this.things.push({ s, t: 0, tick: (q, dt) => { q.t += dt; const k = clamp(q.t / 0.6), X = x0 + way * 26 * k, Y = y0 + 9 * k; s.position.set(Math.round(X), Math.round(Y - 25 * (1 - k) - Math.sin(k * Math.PI) * 20)); s.rotation = k < 1 ? (Math.round(k * 6) * way * Math.PI) / 3 : 0; s.zIndex = Y; return true; } }); }
  dust(x, y) { this.fx([0, 1, 2].map(puffs), x, y, 0.08, { z: -8 }); }
  tell(p, b, sec, lift = 0) { for (const t of this.things) if (t.over === b && t.kind === p.w) t.t = 99; const s = new Sprite(tex(p)); s.anchor.set(0.5, 1); this.bits.addChild(s); this.things.push({ s, t: 0, over: b, kind: p.w, tick: (q, dt) => { q.t += dt; const h = (b.tall ||= height(b.frame())); s.position.set(Math.round(b.x), Math.round(b.y - h - (b.up || 0) - 3 + (this.marks?.b === b ? -7 : 0) + lift - Math.min(3, q.t * 30))); if (q.kind !== 25) this.seen(s, p, b); if (q.kind === 25) { const f = this.play?.foe; s.visible = !f || f === b || Math.abs(f.x - s.x) > 24 || f.y < s.y - 18 || f.y - 48 > s.y; } /* talk gives way */ return q.t < sec; } }); return s; }
  // A sign nobody can see is no sign: inside the picture, under the clock, off the hearts, and on nobody's face or coat but, at a pinch, his own.
  seen(s, p, b) {
    const l = -this.plan.x + p.w / 2 + 2, r = l + this.vw - p.w - 4, top = this.y0 - this.plan.y + (this.roof || 0) + 2 + p.h, foot = this.y0 - this.plan.y + this.vh - 4, X = s.x, Y = s.y, row = { x0: -this.plan.x, x1: -this.plan.x + this.row.x + this.hearts * 12 + 4, y1: this.row.y - this.plan.y + 12 };
    let least = 1e9, best = [X, Y]; for (const [u, v] of [[0, 0], [-20, 6], [20, 6], [-20, 20], [20, 20], [-32, 14], [32, 14], [0, -14], [-30, 30], [30, 30], [-44, 8], [44, 8]]) {
      const x = clamp(X + u, l, r), y = clamp(Y + v, top, foot); let c = len(x - X, y - Y); if (x - p.w / 2 < row.x1 && y - p.h < row.y1) c += 200;
      for (const o of this.cast.values()) { const t = o === b ? (o.up || 0) + 6 : 0, w = o === b ? 9 : 13; if (o.act !== "down" && Math.abs(o.x - x) < w + p.w / 2 && y > o.y - t - 36 && y - p.h < o.y - t) c += o === b ? 60 : 120; } if (c < least - 0.5) { least = c; best = [x, y]; } }
    s.x = Math.round(best[0]); s.y = Math.round(best[1]);
  }
  // Where somebody who waits for you waits: beside you, where you can see his face and he can see yours.
  beside(b, r) { const h = this.hero, k = b.x < h.x ? -1 : 1; for (const s of [k, -k]) if (this.clear(h.x + s * r, h.y, b.r, b)) return [h.x + s * r, h.y]; return null; }
  dotted(b) { for (const t of this.things) if (t.over === b) return; const s = this.tell(dots(1), b, 1.7), q = this.things.at(-1), tick = q.tick; q.tick = (o, dt) => { s.texture = tex(dots(Math.min(3, 1 + Math.floor(o.t / 0.35)))); return tick(o, dt) && this.waiting; }; }
  alarm(b, sec = 0.6) { this.dull = 0; this.tell(bang(), b, sec); /* it is up until the blow comes */ } thinks(b, sec) { this.dull = 0; return this.tell(peep(), b, sec); } quiet(b) { for (const t of this.things) if (t.over === b) t.t = 99; } speak(b, i, sec) { return this.tell(speech(i), b, sec); }
  effects(dt) { if (!dt) return; const now = this.things; this.things = []; /* what these leave behind them goes in here */ const left = now.filter((t) => { const on = t.tick(t, dt); if (!on) t.s.destroy(); return on; }); this.things = left.concat(this.things); }
  weather(dt) {
    const m = this.map, few = this.world.fx < 1; for (const [i, d] of this.drops.entries()) {
      d.t += dt; if (few && i % 2) { d.s.visible = false; continue; } if (d.t < 0) { d.s.visible = false; continue; }
      if (!d.live) { d.live = true; if (m.drip && i % 6 === 0) { d.x = m.drip.x + Math.random() * 3; d.y = m.drip.y0 + Math.random() * (m.drip.y1 - m.drip.y0); } else { d.x = -this.plan.x + Math.random() * this.vw; d.y = -this.plan.y + this.y0 + Math.random() * (this.vh + 20); if (!m.rainy(d.x, d.y) || d.x > m.w || d.y > m.h) { d.live = false; d.t = -Math.random() * 0.1; continue; } } d.s.visible = true; d.t = 0; d.s.anchor.set(0.5, 1); d.s.texture = tex(streak()); }
      const fall = 0.17; if (d.t < fall) d.s.position.set(Math.round(d.x + (1 - d.t / fall) * 12), Math.round(d.y - (1 - d.t / fall) * 62)); else { const k = Math.floor((d.t - fall) / 0.09); if (k > 2) { d.live = false; d.t = -Math.random() * 0.5; d.s.visible = false; continue; } d.s.anchor.set(0.5); d.s.texture = tex(ripple(k)); d.s.position.set(Math.round(d.x), Math.round(d.y)); }
    }
  }
  // ---------- the end of it ----------
  // Stops on the blow, before anybody can tell what it did. key: the thing you did. onend sends it.
  // Somebody is down, and it shows. move: good, mid or bad, whichever did most of it.
  // Lost already, though it will take a moment to show. Nothing that is done or said from here on changes it.
  doom(move) { const line = `by hand: lost ${move}`; if (this.fixed || this.ondecided?.(line) === false) return; this.fixed = line; this.keys.clear(); }
  finish(won, move, foe) {
    if (!this.live || (!this.awake && !this.fixed)) return; if (this.fixed) { won = false; move = this.fixed.split(" ").pop(); } const h = this.hero, b = won ? foe : h, line = `by hand: ${won ? (this.knocks > this.hearts / 2 ? "won hurt" : "won") : "lost"} ${move}`; if (!this.fixed && this.ondecided?.(line) === false) return; this.state = "over"; this.keys.clear(); this.pending = this.done = line; this.quiet(foe);
    this.arrow.visible = false; b.do(b.sheet.down ? "down" : "hurt"); b.stun = b.blink = 0; if (!won) foe.do("idle"); this.dust(b.x, b.y); this.spark(b.x, b.y - 9, true); this.world.shake(won ? 0.55 : 0.3); if (won) { const y = b.y - 12; this.fx([0, 1, 2].map(clash), b.x, y, 0.1, { z: 60 }); this.toot(b.x, y, true); for (const [u, v] of [[-14, 2], [14, 2], [-7, 7], [7, 7]]) this.dust(b.x + u, b.y + v); this.sound.sfx("fight_hit"); } /* the last one is the big one */ this.sound.sfx("thump"); let t = 0, told = false;
    this.last = (dt) => { t += dt; if (t > 0.3 && !told) { told = true; this.sound.sfx(won ? "fight_win" : "fight_lose"); } if (t > 1.1 && this.pending) { this.pending = null; this.onend?.(this.done); } };
  }
  decide(key, foe) {
    if (!this.live || !this.awake || (this.offers && !this.offers(key))) return; this.state = "over"; this.keys.clear(); this.verdicts = null; let t = 0; const h = this.hero; this.pending = key;
    if (foe) { this.spark((h.x + foe.x) / 2, (h.y + foe.y) / 2 - 9, true); this.sound.sfx("thump"); this.world.shake(0.25); }
    this.last = (dt) => { t += dt; if (t > (foe ? 0.5 : 0.12) && this.pending) { this.pending = null; this.onend?.(key); } };
  }
  // The answer is in: whoever it says is down, is down.
  async verdict(lost, foes, words) {
    if (!this.on) return; const wait = (s) => new Promise((r) => { let t = 0; const was = this.last; this.last = (dt) => { was && 0; t += dt; if (t >= s) { this.last = null; r(); } }; }); this.state = "over"; this.paused = false; const h = this.hero, f = foes.map((id) => this.cast.get(id)).filter(Boolean);
    if (words && f[0]) for (let i = 0; i < 3; i++) { const b = f[i % f.length]; h.look(b); h.do("strike"); h.i = 1; b.look(h); b.do("hurt"); this.spark((h.x + b.x) / 2, (h.y + b.y) / 2 - 9, true); this.sound.sfx("thump"); this.world.shake(0.15); await wait(0.24); if (!this.on) return; }
    for (const b of lost ? [h] : f) { b.do(b.sheet.down ? "down" : "hurt"); this.dust(b.x, b.y); } for (const b of lost ? f : [h]) b.do("idle"); this.sound.sfx(lost ? "fight_lose" : "fight_win"); await wait(0.8);
  }
}
const height = (p) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y)) return 80 - y; return 30; };
const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right", Space: "hit", Enter: "hit", NumpadEnter: "hit" };

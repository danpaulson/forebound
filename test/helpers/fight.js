// A fight from above without a browser: the page is a few stand-ins, the fight is the real one. And people to play it.
import { setMaxListeners } from "node:events";
const page = new EventTarget(), doc = new EventTarget(); setMaxListeners(0, page, doc); export const made = { canvases: 0 };
class HTMLCanvasElement { getContext() { return { putImageData() {} }; } }
Object.assign(globalThis, {
  HTMLCanvasElement, matchMedia: () => ({ matches: true, addEventListener() {} }), // reduced motion: straight in, no turn
  addEventListener: page.addEventListener.bind(page), document: Object.assign(doc, { createElement: () => (made.canvases++, new HTMLCanvasElement()) }),
  ImageData: class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } },
});
const { Container, Texture } = await import("../../public/lib/pixi.min.mjs"), { Above } = await import("../../public/game/topdown.js"), { World } = await import("../../public/game/world.js");
export const { BRAWLS, LINES, outcome } = await import("../../public/game/brawl.js");
const { HEROTOP, TOP } = await import("../../public/art/people.js"), ropewalk = (await import("../../public/art/top/ropewalk.js")).default, customs = (await import("../../public/art/top/customs.js")).default, lane = (await import("../../public/art/top/lane.js")).default, { sheet: eeltop } = await import("../../public/art/top/eel.js");
export { page, doc };

const press = (type, o = {}) => page.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: "", repeat: false, ...o }));
export const key = (code, repeat = false) => press("keydown", { code, repeat }), up = (code) => press("keyup", { code });
export const touch = (el, type, x, y, o = {}) => el.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: x, clientY: y, ...o }));
const sheets = {}, hero = (race, cls) => (sheets[race + cls] ||= HEROTOP(race, cls));
export const dice = (seed) => { let n = seed; return () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const SCENES = { collectors: { map: { ...ropewalk, bare: null }, room: "ropewalk", at: { x: 170, y: 150 }, who: () => ({ tall: { sheet: TOP("tall"), bare: TOP("tallbare"), at: { x: 184, y: 184 } }, short: { sheet: TOP("short"), at: { x: 260, y: 196 } } }) },
  warder: { map: { ...customs, bare: null }, room: "customs", at: { x: 130, y: 150 }, who: () => ({ warder: { sheet: TOP("warder"), back: TOP("back"), at: customs.home } }) },
  eel: { map: { ...lane, bare: null }, room: "lane", at: { x: 200, y: 150 }, who: () => ({ eel: { sheet: eeltop(), at: lane.root }, odd: { sheet: TOP("odd"), at: lane.odd } }) } };
export async function fight(scene = "collectors", { hearts = 3, race = "human", cls = "warrior" } = {}) {
  const nothing = () => {}, sent = [], el = Object.assign(new EventTarget(), { caught: [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 540 }), setPointerCapture(id) { this.caught.push(id); } }), F = SCENES[scene];
  const world = { app: { renderer: { render: nothing } }, root: new Container(), scene: new Container(), actors: new Map([["hero", { ...F.at, flip: false, scale: () => 1 }]]), room: { id: F.room, w: 320 }, el, dpr: 1, zoom: 3, sw: 390, sh: 540, vw: 130, fx: 2, time: 0, shakeT: 0, snap: nothing, skip: nothing, dissolve: nothing, flicker: nothing, forget: (s) => s.clear(), shake: nothing, lamp: () => new Container(), shadowTex: () => Texture.EMPTY, taps: World.prototype.taps, at: () => ({ x: 1, y: 1 }) };
  const a = new Above(world, { sfx: nothing }); a.listen(el); world.taps(el); const clock = { t: 0, slow: 1 }, tick = a.tick.bind(a); a.now = () => clock.t; a.tick = (dt) => { clock.t += dt * 1000 * clock.slow; tick(dt); }; /* slow: how much longer it takes than the fight thinks */ a.onend = (k) => { sent.push(k); a.answer?.(k); };
  const start = () => a.begin(F.map, { minute: 60, f: {} }, { hero: { sheet: hero(race, cls) }, ...F.who() }, BRAWLS[scene], hearts).then(() => { a.hero.throws = { ranger: "bow", wizard: "spark" }[cls]; });
  const run = (sec, each) => { for (let t = 0; t < sec; t += 1 / 60) { each?.(t); a.tick(1 / 60); } };
  return { a, clock, el, sent, world, start, run, get h() { return a.hero; }, close() { a.close(); for (const c of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) up(c); } };
}

// ---------- players ----------
// masher: straight at him, hitting all the way. watcher: sees everything a quarter of a second late, keeps off, and goes in when it is time to.
const LEFT = { front: [1, 0], back: [-1, 0] }, leftOf = (b) => (b.dir === "side" ? (b.flip ? [0, 1] : [0, -1]) : LEFT[b.dir]);
export const PLAYERS = {
  collectors: {
    masher: (rnd) => { let wob = 0, n = 0; return (s, a) => { if (n++ % 20 === 0) wob = (rnd() - 0.5) * 1.2; const x = s.short.x - s.hero.x, y = s.short.y - s.hero.y, k = Math.atan2(y, x) + wob; a.stick(Math.cos(k), Math.sin(k), true); if (Math.hypot(x, y) < 45 && n % 12 === 0) a.strike(); }; },
    watcher: (rnd) => { let last = 0, t = 0; return (s, a, now) => {
      t += 1 / 60; const h = now.hero, b = s.short, [lx, ly] = leftOf(b), d = Math.hypot(h.x - b.x, h.y - b.y) || 1, flown = a.hero.throws, R = flown ? 40 : 20; let x = 0, y = 0;
      const gx = b.x + lx * R - h.x, gy = b.y + ly * R - h.y, at = ((h.x - b.x) * lx + (h.y - b.y) * ly) / d;
      if (b.act === "rub" && s.back <= 0) { if (at > 0.62 && d < R + 9) { if (t - last > 0.4) { a.stick(b.x - h.x, b.y - h.y, true); a.hero.face(b.x - h.x, b.y - h.y); a.strike(); last = t; return; } } else { x = gx; y = gy; if (Math.hypot(b.x - h.x, b.y - h.y) < 16) { x = h.x - b.x; y = h.y - b.y; } } }
      else if (b.act === "strike") { x = h.x - b.x; y = h.y - b.y; if (h.x < 180 && x < 0) x = 0; if (h.x > 262 && x > 0) x = 0; if (h.y > 235 && y > 0) { y = 0; x = h.x < 224 ? 1 : -1; } if (Math.hypot(x, y) < 1) y = h.y < 170 ? 1 : -1; }
      else { const want = d < 30 ? 1 : d > 52 ? -1 : 0; x = (h.x - b.x) * want; y = (h.y - b.y) * want; if (want > 0 && (h.x < 182 || h.x > 262 || h.y > 235 || h.y < 118)) { x = 224 - h.x; y = 175 - h.y; } if (!want && rnd() < 0.03) x = rnd() - 0.5; }
      const q = Math.hypot(x, y); a.stick(q ? x / q : 0, q ? y / q : 0, true); }; },
    // Nobody has told him anything. He hits whatever he can reach, from wherever he is, and has learnt one thing by the first knock: a raised club is coming down.
    // When a mark goes he has seen what he did, and does that again.
    learner: (rnd) => { const w = PLAYERS.collectors.watcher(rnd); let wob = 0, n = 0, last = 0, hurt = false; return (s, a, now, t) => {
      if (s.marks < 4) return w(s, a, now, t); hurt ||= s.hero.act === "hurt"; if (n++ % 40 === 0) wob = (rnd() - 0.5) * 2.4; const h = now.hero, b = s.short, x = b.x - h.x, y = b.y - h.y, d = Math.hypot(x, y) || 1;
      if (hurt && b.act === "strike" && b.i === 0) return w(s, a, now, t); const k = Math.atan2(y, x) + (d > 22 ? wob : 0); a.stick(Math.cos(k), Math.sin(k), true); if (d < (a.hero.throws ? 60 : 27) && t - last > 0.45) { a.hero.face(x, y); a.strike(); last = t; } }; },
    doorman: () => { let last = 0, t = 0, n = 0; return (s, a, now) => { t += 1 / 60; const h = now.hero, open = s.short.act === "rub", x = (open ? 160 : 147) - h.x, y = 184 - h.y, d = Math.hypot(x, y); if (d > 2.5) a.stick(x / d, y / d, true); else if (n++ % 90 === 0) a.stick(0, y >= 0 ? 1 : -1, true); else a.stick(0, 0, true); if (open && h.x > 154 && Math.hypot(s.short.x - h.x, s.short.y - h.y) < 30 && t - last > 0.4) { a.hero.face(1, 0); a.strike(); last = t; } }; },
    talker: (rnd) => { const w = PLAYERS.collectors.watcher(rnd); let n = 0; return (s, a, now, t) => { if (s.tall.act === "down") return w(s, a, now, t); const x = s.tall.x - now.hero.x, y = s.tall.y - now.hero.y, d = Math.hypot(x, y) || 1; a.stick(x / d, y / d, true); if (d < 26 && n++ % 24 === 0) a.strike(); }; },
  },
};
const press2 = (a, x, y) => { const q = Math.hypot(x, y); a.stick(q ? x / q : 0, q ? y / q : 0, true); };
// keeps off, lets him miss, and goes in when move(b) says so
const warder = (move, near = 46) => (rnd) => { let last = 0, t = 0; return (s, a, now) => {
  t += 1 / 60; const h = now.hero, b = s.warder, x = b.x - h.x, y = b.y - h.y, d = Math.hypot(x, y) || 1, m = move(b, d);
  if (m === "in") { press2(a, x, y); if (d < (a.hero.throws ? 60 : 27) && t - last > 0.4) { a.hero.face(x, y); a.strike(); last = t; } }
  else if (m === "off") { let u = -x, v = -y; if (h.y < 128 && v < 0) { v = 0; u ||= 1; } if (h.x < 100 || h.x > 350 || h.y > 255) { u = 224 - h.x; v = 190 - h.y; } press2(a, u, v); }
  else press2(a, d > near ? x : d < near - 12 ? -x : rnd() < 0.1 ? rnd() - 0.5 : 0, d > near ? y : d < near - 12 ? -y : 0);
}; };
PLAYERS.warder = {
  masher: (rnd) => { let wob = 0, n = 0; return (s, a) => { if (n++ % 20 === 0) wob = (rnd() - 0.5) * 1.2; const x = s.warder.x - s.hero.x, y = s.warder.y - s.hero.y, k = Math.atan2(y, x) + wob; a.stick(Math.cos(k), Math.sin(k), true); if (Math.hypot(x, y) < 45 && n % 12 === 0) a.strike(); }; },
  watcher: warder((b) => (b.act === "reach" && b.i < 3 ? "in" : b.act === "strike" ? "off" : ""), 32),
  brute: (() => { let was = "", n = 0; return warder((b, d) => { n = b.act === "strike" && b.i === 0 ? (was === "strike" ? n + 1 : 0) : 99; was = b.act; return n < 9 && d < 34 ? "in" : b.act === "strike" ? "off" : ""; }, 34); })(),
  waiter: warder((b) => (b.act === "reach" && b.i === 3 ? "in" : b.act === "strike" ? "off" : ""), 34),
};
// The eel. It draws back: out of its way, to the side with the most room, and once.
const eeler = (calm) => (rnd) => { let last = 0, t = 0, way = 0; const hit = (a, x, y) => { if (t - last > 0.4) { a.hero.face(x, y); a.strike(); last = t; } }, aside = (a, h, b) => { way ||= h.y > 166 ? -1 : 1; press2(a, -0.15, way); if ((h.y < 130 && way < 0) || (h.y > 204 && way > 0)) press2(a, -1, 0); }; return (s, a, now) => { t += 1 / 60; const h = now.hero, b = s.eel, x = b.x - h.x, y = b.y - h.y; if (b.mood !== "draw" && b.mood !== "bite") way = 0; calm({ a, h, b, x, y, d: Math.hypot(x, y) || 1, hit, aside, rnd, now }); }; };
PLAYERS.eel = {
  masher: (rnd) => { let wob = 0, n = 0; return (s, a) => { if (n++ % 20 === 0) wob = (rnd() - 0.5) * 1.2; const x = s.eel.x - s.hero.x, y = s.eel.y - s.hero.y, k = Math.atan2(y, x) + wob; a.stick(Math.cos(k), Math.sin(k), true); if (Math.hypot(x, y) < 45 && n % 12 === 0) a.strike(); }; },
  watcher: eeler(({ a, h, b, x, y, d, hit, aside }) => { if (b.mood === "draw" || b.mood === "bite") aside(a, h, b); else if (b.mood === "lies") { press2(a, x, y); if (d < (a.hero.throws ? 60 : 26)) hit(a, x, y); } else press2(a, 222 - h.x, 165 - h.y); }),
  // steps in as it draws back, takes hold, and then gets out of the way
  holder: (rnd) => { let since = 0; return eeler(({ a, h, b, x, y, d, hit, aside }) => { since = b.mood === "draw" ? since + 1 : 0; if (b.mood === "draw" && since < 16 && d < 50) { press2(a, x, y); if (d < (a.hero.throws ? 45 : 35)) hit(a, x, y); } else if (b.mood === "draw" || b.mood === "bite") aside(a, h, b); else if (b.mood === "lies") press2(a, 212 - h.x, 166 - h.y); else press2(a, d > 32 && d < 60 ? x : 222 - h.x, d > 32 && d < 60 ? y : 165 - h.y); })(rnd); },
  // down the steps, up again when it comes, and down again
  diver: eeler(({ a, h, b, hit }) => { const go = (x, y) => press2(a, x - h.x, y - h.y); if (b.mood === "draw" || b.mood === "bite") return go(h.x > 280 ? 262 : 240, h.x > 280 ? 194 : 160); if (h.x < 276 && Math.abs(h.y - 192) > 6) return go(270, 192); if (h.x < 297) return go(302, 192); press2(a, 0, 0); hit(a, 1, 0); }),
};
// Plays one through and says how it went.
export async function play(scene, who, seed, o = {}) {
  const was = Math.random, rnd = (Math.random = dice(seed)); try {
    const f = await fight(scene, o); await f.start(); const p = PLAYERS[scene][who](rnd), seen = [], cast = (k) => { const b = f.a.cast.get(k); return b && { x: b.x, y: b.y, act: b.act, dir: b.dir, flip: b.flip, i: b.i, mood: b.mood }; }; let t = 0;
    for (; t < (o.most || 120) && !f.sent.length; t += 1 / 60) { const now = { hero: cast("hero"), back: 0, marks: f.a.marks?.n, ...Object.fromEntries([...f.a.cast.keys()].map((k) => [k, cast(k)])) }; seen.push(now); if (f.a.live) p(seen[Math.max(0, seen.length - 1 - (o.late || 15))], f.a, now, t); f.a.tick(1 / 60); o.each?.(f.a, seen.length); }
    const r = { how: f.sent[0] || "nothing", foe: f.a.play.foe.act, you: f.h.act, t, knocks: f.a.knocks, marks: f.a.marks?.n }; f.close(); return r;
  } finally { Math.random = was; }
}

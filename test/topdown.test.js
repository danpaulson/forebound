// The fights from above, played without a browser: the page is a few stand-ins, the fight is the real one.
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";

const page = new EventTarget(), doc = new EventTarget(); let canvases = 0;
class HTMLCanvasElement { getContext() { return { putImageData() {} }; } }
Object.assign(globalThis, {
  HTMLCanvasElement, matchMedia: () => ({ matches: true, addEventListener() {} }), // reduced motion: straight in, no turn
  addEventListener: page.addEventListener.bind(page), document: Object.assign(doc, { createElement: () => (canvases++, new HTMLCanvasElement()) }),
  ImageData: class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } },
});
const { Container, Texture } = await import("../public/lib/pixi.min.mjs"), { Above } = await import("../public/game/topdown.js"), { BRAWLS } = await import("../public/game/brawl.js");
const { HEROTOP, TOP } = await import("../public/art/people.js"), ropewalk = (await import("../public/art/top/ropewalk.js")).default;

const press = (type, o = {}) => page.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: "", repeat: false, ...o }));
const key = (code, repeat = false) => press("keydown", { code, repeat }), up = (code) => press("keyup", { code });
const touch = (el, type, x, y, o = {}) => el.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: x, clientY: y, ...o }));
const realRandom = Math.random; afterEach(() => (Math.random = realRandom));

async function fight() {
  Math.random = () => 0.5;
  const nothing = () => {}, sent = [], el = Object.assign(new EventTarget(), { caught: [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 540 }), setPointerCapture(id) { this.caught.push(id); } });
  const world = { app: { renderer: { render: nothing } }, root: new Container(), scene: new Container(), actors: new Map([["hero", { x: 170, y: 150, flip: false, scale: () => 1 }]]), room: { id: "ropewalk", w: 320 }, el, dpr: 1, zoom: 3, sw: 390, sh: 540, vw: 130, fx: 2, time: 0, shakeT: 0, snap: nothing, skip: nothing, dissolve: nothing, flicker: nothing, forget: (s) => s.clear(), shake: nothing, lamp: () => new Container(), shadowTex: () => Texture.EMPTY };
  const a = new Above(world, { sfx: nothing }); a.listen(el); a.onend = (k) => { sent.push(k); a.answer?.(k); };
  await a.begin({ ...ropewalk, bare: null }, { minute: 60, f: {} }, { hero: { sheet: HEROTOP("human", "warrior") }, tall: { sheet: TOP("tall"), bare: TOP("tallbare"), at: { x: 184, y: 184 } }, short: { sheet: TOP("short"), at: { x: 260, y: 196 } } }, BRAWLS.collectors);
  const run = (sec, each) => { for (let t = 0; t < sec; t += 1 / 60) { each?.(t); a.tick(1 / 60); } };
  return { a, el, sent, run, h: a.hero, close() { a.close(); for (const c of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) up(c); } };
}

test("a mouse that only passes over the picture wakes nobody", async () => {
  const f = await fight(); f.run(40, (t) => touch(f.el, "pointermove", 100 + (t * 30) % 200, 300, { buttons: 0 }));
  assert.equal(f.a.touched, false); assert.equal(f.a.knocks, 0); assert.deepEqual(f.sent, []);
  touch(f.el, "pointerdown", 195, 300); assert.equal(f.a.touched, true); f.close();
});

test("being knocked out of the alley is not leaving it, and walking out of it is", async () => {
  const f = await fight(); f.a.play.tick = ((tick) => (dt, moving) => { f.a.cast.get("short").stun = f.a.cast.get("tall").stun = 1; tick(dt, moving); })(f.a.play.tick); // they only watch
  Object.assign(f.h, { x: 318, y: 200 }); f.a.woke(); f.run(3); assert.deepEqual(f.sent, [], "standing out there");
  f.a.shove(f.h, 1, 0, 190, 0.42); f.run(3); assert.deepEqual(f.sent, [], "thrown out there");
  key("ArrowLeft"); f.run(0.05); f.a.shove(f.h, 1, 0, 190, 0.42); f.run(0.6); assert.deepEqual(f.sent, [], "thrown out there on the way back in"); up("ArrowLeft");
  Object.assign(f.h, { x: 318, y: 200 }); key("ArrowRight"); f.run(0.2); up("ArrowRight"); f.run(1); assert.deepEqual(f.sent, [], "a step too far");
  key("ArrowRight"); f.run(1); assert.deepEqual(f.sent, ["leave"]); f.close();
});

test("letting go stops you, wherever you let go", async () => {
  for (const [target, type] of [["el", "pointerup"], ["el", "pointercancel"], ["el", "lostpointercapture"], ["page", "blur"], ["doc", "visibilitychange"]]) {
    const f = await fight(); touch(f.el, "pointerdown", 300, 300); assert.deepEqual(f.el.caught, [1], "the pointer is held on to"); const x = f.h.x; f.run(0.5); assert.ok(f.h.x > x + 5, "walks while it is held");
    if (target === "el") touch(f.el, type, 900, 300); else (target === "page" ? page : doc).dispatchEvent(new Event(type));
    f.run(0.1); const at = f.h.x; f.a.play.tick = () => {}; f.run(1); assert.equal(f.h.x, at, type); touch(f.el, "pointermove", 380, 300); f.run(0.5); assert.equal(f.h.x, at, `${type}, and then a move`); f.close();
  }
});

test("a send that fails puts you back inside, and waits for you to do something", async () => {
  const f = await fight(); f.a.answer = () => f.a.resume(); const { x, y } = f.h; Object.assign(f.h, { x: 318, y: 200 }); key("ArrowRight"); f.run(1);
  assert.deepEqual(f.sent, ["leave"]); assert.ok(Math.hypot(f.h.x - x, f.h.y - y) < 3, `at ${f.h.x},${f.h.y}`);
  f.run(20, () => key("ArrowRight", true)); assert.deepEqual(f.sent, ["leave"], "a key that is still down doesn't try again"); f.a.stick(1, 0); f.run(5); assert.deepEqual(f.sent, ["leave"], "nor a thumb that is still there"); assert.equal(f.a.live, true);
  const was = f.h.x; f.a.stick(1, 0, true); f.run(0.3); assert.ok(f.h.x > was, "a new press does"); f.close();
});

test("saying something else during the last blow takes it back", async () => {
  const f = await fight(); f.a.decide("knee", f.a.cast.get("short")); f.run(0.2); f.a.pause(); f.run(3); assert.deepEqual(f.sent, []);
  f.a.resume(); assert.equal(f.a.live, true); f.run(1); assert.deepEqual(f.sent, []); f.a.decide("knee", f.a.cast.get("short")); f.run(1); assert.deepEqual(f.sent, ["knee"], "once, when nobody objects"); f.close();
});

test("an idle fight stops making pictures", async () => {
  const f = await fight(); f.run(30); const made = canvases; f.run(120); assert.ok(canvases - made <= 6, `${canvases - made} more in two minutes`); f.close();
});

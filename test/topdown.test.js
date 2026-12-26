// The fights from above, played without a browser.
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { fight as set, play, key, up, touch, page, doc, made, outcome } from "./helpers/fight.js";
import { Kept, untilHeard, pageKey } from "../public/game/sure.js";

const realRandom = Math.random; afterEach(() => (Math.random = realRandom));
const fight = async (o) => { Math.random = () => 0.5; const f = await set("collectors", o); await f.start(); return f; };
const calm = (f) => { f.a.play.tick = ((tick) => (dt, moving) => { f.a.cast.get("short").stun = f.a.cast.get("tall").stun = 1; tick(dt, moving); })(f.a.play.tick); }; // they only watch

test("a mouse that only passes over the picture wakes nobody", async () => {
  const f = await fight(); f.run(40, (t) => touch(f.el, "pointermove", 100 + (t * 30) % 200, 300, { buttons: 0 }));
  assert.equal(f.a.awake, false); assert.equal(f.a.knocks, 0); assert.deepEqual(f.sent, []);
  touch(f.el, "pointerdown", 195, 300); touch(f.el, "pointerup", 195, 300); assert.equal(f.a.awake, true, "a tap does"); f.close();
});

test("nobody comes at a player who isn't playing", async () => {
  const f = await fight(); touch(f.el, "pointerdown", 195, 300); touch(f.el, "pointercancel", 195, 300); f.run(60); assert.equal(f.a.knocks, 0, "a press that was taken back"); assert.deepEqual(f.sent, []);
  key("ArrowUp"); f.run(0.2); up("ArrowUp"); f.run(120); assert.ok(f.a.knocks <= 1, `${f.a.knocks} after one step`); assert.deepEqual(f.sent, []); f.close();
  for (const [type, target] of [["blur", page], ["visibilitychange", doc]]) { // hit once, and then the window goes
    const g = await fight(); key("ArrowUp"); for (let i = 0; i < 60 * 40 && !g.a.knocks; i++) g.a.tick(1 / 60); assert.equal(g.a.knocks, 1); target.dispatchEvent(new Event(type)); g.run(60, () => key("ArrowUp", true)); assert.equal(g.a.knocks, 1, type); assert.deepEqual(g.sent, []); g.close();
  }
});

test("standing in the doorway wins nothing and loses nothing by itself, and nobody is put there by a blow", async () => {
  const f = await fight(); Object.assign(f.h, { x: 151, y: 183 }); f.run(60); assert.deepEqual(f.sent, []); assert.equal(f.a.marks.n, 4); f.close();
});

test("a blow never carries you out, and only your own steps leave", async () => {
  const f = await fight(); calm(f); Object.assign(f.h, { x: 311, y: 200 }); f.a.shove(f.h, 1, 0, 190, 0.42); f.run(1); assert.equal(f.a.map.out(f.h.x, f.h.y), null, "the edge stops you");
  Object.assign(f.h, { x: 321, y: 200 }); f.run(3); assert.deepEqual(f.sent, [], "standing out there");
  key("ArrowRight"); f.run(0.2); up("ArrowRight"); f.run(1); assert.deepEqual(f.sent, [], "a step too far");
  key("ArrowRight"); f.run(1.4); assert.deepEqual(f.sent, ["leave"]); f.close();
});

test("letting go stops you, wherever you let go", async () => {
  for (const [target, type] of [["el", "pointerup"], ["el", "pointercancel"], ["el", "lostpointercapture"], ["page", "blur"], ["doc", "visibilitychange"]]) {
    const f = await fight(); touch(f.el, "pointerdown", 300, 300); assert.deepEqual(f.el.caught, [1], "the pointer is held on to"); const x = f.h.x; f.run(0.5); assert.ok(f.h.x > x + 5, "walks while it is held");
    if (target === "el") touch(f.el, type, 900, 300); else (target === "page" ? page : doc).dispatchEvent(new Event(type));
    f.run(0.1); const at = f.h.x; f.a.play.tick = () => {}; f.run(1); assert.equal(f.h.x, at, type); touch(f.el, "pointermove", 380, 300); f.run(0.5); assert.equal(f.h.x, at, `${type}, and then a move`); f.close();
  }
});

test("a finger that went down on the room says nothing in the fight", async () => {
  Math.random = () => 0.5; const f = await set(); let taps = 0; f.world.ontap = () => taps++; touch(f.el, "pointerdown", 100, 100); touch(f.el, "pointerup", 100, 100); assert.equal(taps, 1, "in the room it is a tap");
  touch(f.el, "pointerdown", 100, 100); await f.start(); touch(f.el, "pointerup", 100, 100); assert.equal(taps, 1); touch(f.el, "pointerdown", 100, 100); touch(f.el, "pointerup", 100, 100); assert.equal(taps, 1, "nor does a new one"); f.close();
});

test("walking away that isn't heard puts you back inside, and waits for you to do something", async () => {
  const f = await fight(); f.a.answer = () => f.a.resume(); const { x, y } = f.h; Object.assign(f.h, { x: 321, y: 200 }); key("ArrowRight"); f.run(1.4);
  assert.deepEqual(f.sent, ["leave"]); assert.ok(Math.hypot(f.h.x - x, f.h.y - y) < 3, `at ${f.h.x},${f.h.y}`);
  f.run(20, () => key("ArrowRight", true)); assert.deepEqual(f.sent, ["leave"], "a key that is still down doesn't try again"); f.a.stick(1, 0); f.run(5); assert.deepEqual(f.sent, ["leave"], "nor a thumb that is still there"); assert.equal(f.a.live, true);
  const was = f.h.x; f.a.stick(1, 0, true); f.run(0.3); assert.ok(f.h.x > was, "a new press does"); f.close();
});

test("who has won has won: it is written down at the blow, said once, and nothing in the fight changes it", async () => {
  const f = await fight(), told = []; f.a.ondecided = (l) => told.push(l); f.a.answer = () => f.a.resume(); f.a.woke(); f.a.finish(true, "good", f.a.cast.get("short")); assert.deepEqual(told, ["by hand: won good"], "before it is sent"); assert.deepEqual(f.sent, []);
  page.dispatchEvent(new Event("blur")); f.run(20, () => key("Space")); assert.deepEqual(f.sent, ["by hand: won good"]); assert.equal(f.a.live, false); assert.equal(f.a.cast.get("short").act, "down"); f.close();
});

test("a blow and what comes of it are never apart: going away in the middle of either loses neither", async () => {
  for (const cls of ["warrior", "ranger"]) { // his last mark, and the window goes while the blow is on its way
    const f = await fight({ cls }), s = f.a.cast.get("short"); calm(f); f.a.marks.n = 1; Object.assign(s, { act: "idle", dir: "side", flip: false }); const stand = () => { Object.assign(f.h, { x: s.x, y: s.y + (cls === "ranger" ? 40 : 20) }); f.h.face(0, -1); }; stand(); f.a.strike(); // on his left
    if (cls === "ranger") { for (let i = 0; i < 60 && !f.a.things.length; i++) f.a.tick(1 / 60); assert.ok(f.a.things.length, "it has left the bow"); } else f.run(0.04);
    page.dispatchEvent(new Event("blur")); f.run(10); assert.equal(f.a.marks.n, 1, `${cls}: nothing lands`); assert.deepEqual(f.sent, []); assert.equal(f.a.live, true); f.close();
  }
  const f = await fight({ hearts: 1 }); f.a.woke(); assert.equal(f.a.knock(f.a.cast.get("short")), true); page.dispatchEvent(new Event("blur")); f.run(3); assert.equal(f.sent.length, 1, "and the last heart is the end, there and then"); assert.match(f.sent[0], /^by hand: lost/); f.close();
  Math.random = realRandom; for (let seed = 1; seed <= 12; seed++) { // away at every tenth of a second of somebody winning: his marks are gone only if it is over
    const r = await play("collectors", "watcher", seed * 7919, { each: (a, n) => { if (n % 6 === 0) { page.dispatchEvent(new Event("blur")); } assert.ok(a.marks.n > 0 || a.done, "down, and nobody has won"); } }); assert.ok(r); }
});

test("a press on the strike button that is taken back was no press", async () => {
  const f = await fight({ hearts: 1 }); f.a.press(); f.run(0.3); assert.equal(f.a.awake, false, "they wait until you let go"); f.a.letGo(true); f.run(30); assert.equal(f.a.awake, false); assert.equal(f.a.knocks, 0); assert.deepEqual(f.sent, []);
  f.a.press(); f.a.letGo(false); assert.equal(f.a.awake, true); f.run(0.02); assert.equal(f.h.act, "strike", "one that isn't, is"); f.run(1);
  f.a.woke(); f.a.press(); f.run(0.03); assert.equal(f.h.act, "strike", "in the middle of it there is no waiting"); f.a.letGo(true); assert.notEqual(f.h.act, "strike"); assert.equal(f.a.awake, false); f.run(30); assert.deepEqual(f.sent, []); f.close();
});

test("a decided fight outlives the page, and is about one night and one turn", () => {
  const box = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } }; new Kept(box).keep("/g/a.b", 7, "by hand: lost good");
  assert.equal(new Kept(box).find("/g/c.d", 7), null, "another night"); assert.equal(new Kept(box).find("/g/a.b", 7), "by hand: lost good", "the page was opened again"); assert.equal(new Kept(box).find("/g/a.b", 8), null, "it was heard after all"); assert.equal(new Kept(box).find("/g/a.b", 7), null, "and is forgotten");
  const k = new Kept(null); k.keep("/g/a.b", 1, "by hand: won mid"); assert.equal(k.find("/g/a.b", 1), "by hand: won mid", "a browser that keeps nothing"); k.drop(); assert.equal(k.find("/g/a.b", 1), null);
  box.setItem("decided", JSON.stringify({ at: "/g/a.b", turn: 1, line: "give me the purse" })); assert.equal(new Kept(box).find("/g/a.b", 1), null);
});

test("it is said until somebody answers, and a no is an answer", async () => {
  const run = async (...r) => { let n = 0; const waits = [], d = await untilHeard(async () => { const x = r[n++]; if (x instanceof Error) throw x; return x; }, async (s) => waits.push(s)); return [d, n, waits]; }, off = new Error("Failed to fetch"), ok = { status: 200, text: "You did it." };
  assert.deepEqual(await run(ok), [ok, 1, []]); assert.deepEqual(await run(off, { status: 500, error: "x" }, { status: 429, error: "Too fast." }, ok), [ok, 4, [1.5, 3, 6]]);
  const gone = { status: 404, error: "No such game." }; assert.deepEqual(await run(off, gone), [gone, 2, [1.5]]); const no = { status: 200, text: "x", error: "Not now." }; assert.deepEqual(await run(no), [no, 1, []]); assert.equal(Math.max(...(await run(...Array(9).fill(off), ok))[2]), 15);
});

test("a key that is still down from the fight turns no page", () => {
  for (const k of [" ", "Enter"]) { assert.equal(pageKey({ key: k, repeat: false }), "turn"); assert.equal(pageKey({ key: k, repeat: true }), "held"); } assert.equal(pageKey({ key: "a", repeat: false }), null);
});

test("saying something else at the last moment: leaving can be taken back, being down can't", async () => {
  const f = await fight(); f.a.woke(); f.a.decide("leave"); f.run(0.05); f.a.pause(); f.run(3); assert.deepEqual(f.sent, []); f.a.resume(); assert.equal(f.a.live, true);
  f.a.woke(); f.a.finish(false, "bad", f.a.cast.get("short")); f.run(0.2); f.a.pause(); f.run(3); assert.deepEqual(f.sent, ["by hand: lost bad"]); f.close();
});

test("hurt is more than half of your hearts", async () => {
  for (const [hearts, knocks, how] of [[3, 1, "won"], [3, 2, "won hurt"], [4, 2, "won"], [5, 3, "won hurt"], [2, 1, "won"]]) { const f = await fight({ hearts }); f.a.knocks = knocks; f.a.woke(); f.a.finish(true, "mid", f.a.cast.get("short")); f.run(2); assert.deepEqual(f.sent, [`by hand: ${how} mid`]); f.close(); }
});

test("an answer that got lost says nothing about who won", () => {
  const text = "You take the knee out from under him.", lost = "You do your best.\n\nYou lose.\n\nYou come to.";
  assert.equal(outcome({ text, did: "Go for the short one" }, "Go for the short one"), "won"); assert.equal(outcome({ text: lost, did: "Go for the short one" }, "Go for the short one"), "lost");
  assert.equal(outcome({ text }, "Go for the short one"), null); assert.equal(outcome({ text, did: "Think better of it" }, "Go for the short one"), null); assert.equal(outcome({ text, did: "Go for the short one" }), "won", "typed, and understood");
});

test("an idle fight stops making pictures, and what is thrown doesn't stay in the air", async () => {
  const f = await fight(); f.run(30); const n = made.canvases; f.run(120); assert.ok(made.canvases - n <= 6, `${made.canvases - n} more in two minutes`); f.close();
  const g = await fight({ cls: "ranger" }); g.a.hearts = 99; for (let i = 0; i < 12; i++) { g.a.woke(); g.a.strike(); g.run(0.6); } g.a.touched = false; g.a.play.tick = () => {}; g.run(4); const left = g.a.things.filter((t) => !t.over && !t.stays).length; assert.ok(left <= 1, `${left} left over`); g.close(); // his hat may lie there
});

test("it is won by watching, and not by hitting", async () => {
  const N = 24, wins = async (who, o) => { let n = 0; const t = []; for (let i = 1; i <= N; i++) { const r = await play("collectors", who, i * 7919, o); assert.match(r.how, /^by hand: (won|won hurt|lost) (good|mid|bad)$/); if (/won/.test(r.how)) { n++; t.push(r.t); } } return [n / N, t.sort((a, b) => a - b)[t.length >> 1]]; };
  for (const [who, move] of [["watcher", "good"], ["doorman", "mid"], ["talker", "bad"]]) { let n = 0; for (let i = 1; i <= N; i++) { const { how } = await play("collectors", who, i * 7919, { hearts: 5 }); if (how.startsWith("by hand: won") && how.endsWith(move)) n++; } assert.ok(n / N > 0.4, `${who}: ${n} of ${N}`); } // each way of doing it can be done, and is called what it was
  for (const cls of ["warrior", "ranger", "wizard"]) { const [w, sec] = await wins("watcher", { cls }); assert.ok(w > 0.6, `${cls}: watching wins ${w}`); assert.ok(sec > 15 && sec < 45, `${cls}: in ${sec} s`); const [m] = await wins("masher", { cls }); assert.ok(m < 0.3, `${cls}: mashing wins ${m}`); }
});

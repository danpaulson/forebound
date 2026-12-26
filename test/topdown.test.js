// The fights from above, played without a browser.
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { fight as set, play, key, up, touch, page, doc, made, outcome } from "./helpers/fight.js";
import { Fingers, Kept, Round, untilHeard, pageKey } from "../public/game/sure.js";
import { CALM } from "../public/game/world.js";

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
  key("ArrowUp"); f.run(0.2); up("ArrowUp"); f.run(120); assert.ok(f.a.knocks < f.a.hearts, `${f.a.knocks} after one step: the last heart is kept for when you are back`); const k = f.a.knocks; f.run(120); assert.equal(f.a.knocks, k, "and it doesn't go on for ever"); assert.deepEqual(f.sent, []); f.close();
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
  key("ArrowRight"); f.run(1.2); assert.deepEqual(f.sent, [], "a step back isn't going"); assert.ok(f.a.exit?.visible, "and by now you can see where it leads"); f.run(1.2); assert.deepEqual(f.sent, ["leave"]); f.close();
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
  const f = await fight(); f.a.answer = () => f.a.resume(); const { x, y } = f.h; Object.assign(f.h, { x: 321, y: 200 }); key("ArrowRight"); f.run(2);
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
  const f = await fight({ hearts: 1 }); f.a.press(1); f.run(0.3); assert.equal(f.a.awake, false, "they wait until you let go"); f.a.letGo(1, true); f.run(30); assert.equal(f.a.awake, false); assert.equal(f.a.knocks, 0); assert.deepEqual(f.sent, []);
  f.a.press(1); f.a.letGo(1); assert.equal(f.a.awake, true); f.run(0.02); assert.equal(f.h.act, "strike", "one that isn't, is"); f.run(1);
  f.a.woke(); f.a.press(1); f.run(0.03); assert.equal(f.h.act, "strike", "in the middle of it there is no waiting"); f.a.letGo(1, true); assert.notEqual(f.h.act, "strike"); assert.equal(f.a.awake, false); f.run(30); assert.deepEqual(f.sent, []); f.close();
});

// One mark left, you on his left with your arm back, and what happens next.
const last = async (o) => { const f = await fight(o), s = f.a.cast.get("short"); calm(f); f.a.marks.n = 1; f.a.woke(); Object.assign(f.h, { x: s.x, y: s.y + 20 }); f.h.face(0, -1); return f; };
test("several fingers on the button: the one that struck is the one that counts", async () => {
  for (const other of [(f) => f.a.letGo(2), (f) => f.a.letGo(2, true), (f) => { f.a.press(2); f.a.letGo(2); }]) { // somebody else leaves, or is taken, first
    const f = await last(); f.a.press(1); other(f); f.run(0.03); const blow = f.h.act; assert.equal(blow, "strike"); if (f.a.fingers.last === 1) { f.a.letGo(1, true); f.run(2); assert.equal(f.a.marks.n, 1, "taken back: it doesn't land"); assert.deepEqual(f.sent, []); } f.close();
  }
  const f = await last(); f.a.press(1); f.run(0.03); f.a.letGo(2, true); f.run(2); assert.deepEqual(f.sent, ["by hand: won good"], "another finger taken away takes nothing with it"); f.close();
  const g = await last(); g.a.press(1); g.run(0.03); g.a.letGo(1); g.a.letGo(1, true); g.run(2); assert.deepEqual(g.sent, ["by hand: won good"], "let go is let go"); g.close();
  const h = await last(); h.a.press(1); h.run(0.2); assert.equal(h.a.done, "by hand: won good"); h.a.letGo(1, true); page.dispatchEvent(new Event("blur")); h.run(2); assert.deepEqual(h.sent, ["by hand: won good"], "landed, and then taken away, or gone: it has landed"); h.close();
});

test("which finger struck", () => {
  const run = (...l) => { const out = [], g = new Fingers(() => out.push("strike"), () => out.push("undo")); for (const [k, ...r] of l) g[k](...r); return out.join(); };
  assert.equal(run(["down", 1, true], ["up", 2], ["up", 2, true]), "strike", "one that was never on it"); assert.equal(run(["down", 1, true], ["down", 2, true], ["up", 1, true]), "strike,strike", "the earlier one, taken away"); assert.equal(run(["down", 1, true], ["down", 2, true], ["up", 2, true], ["up", 1, true]), "strike,strike,undo", "the later one");
  assert.equal(run(["down", 1, false], ["up", 2], ["up", 1]), "strike"); assert.equal(run(["down", 1, false], ["up", 1, true], ["up", 1]), ""); assert.equal(run(["down", 1, true], ["up", 1], ["up", 1, true]), "strike"); assert.equal(run(["down", 1, false], ["clear"], ["up", 1]), "");
});

// The page round a fight: what is asked and what is decided go through one Round, as in main.js, and the server answers when the test says so.
async function desk(o) {
  const f = o?.f || (await last()), box = o?.box || pocket(), out = [], sent = [], net = [], reads = [], waits = [], p = { f, box, out, sent, reads, turn: 1, scene: "collectors" };
  const open = () => new Round({ box, place: () => ({ at: "/g/a.b", turn: p.turn, scene: p.scene }), post: (words, turn) => new Promise((yes, no) => { out.push(words); sent.push([words, turn]); net.push({ yes, no }); }), read: () => new Promise((yes, no) => reads.push({ yes, no })), wait: () => new Promise((r) => waits.push(r)) }), some = async () => { for (let i = 0; i < 20; i++) await null; };
  p.round = open(); p.round.join(f.a); p.move = async (words, how) => { const d = how === "decided" ? await p.round.settle() : await p.round.say(words).catch(() => ({})); if (d) { p.got = d; if (d.turn) p.turn = d.turn; else { if (how === "decided") f.a.set(); f.a.resume(); } } return d; };
  f.a.onend = (k) => (k === "leave" ? p.move("4", "left") : p.move(null, "decided")); p.answer = async (d = { text: "x", turn: p.turn + 1 }) => { net.shift().yes(d); await some(); }; p.fail = async () => { net.shift().no(new Error("Failed to fetch")); await some(); }; p.unheard = async () => { await p.fail(); reads.shift().yes(STILL(p.turn)); await some(); }; p.online = async () => { waits.shift()(); await some(); }; p.again = open; p.some = some;
  p.knock = () => { f.a.woke(); f.a.press(1); f.run(0.2); f.a.letGo(1); }; p.down = () => !!f.a.done; return p;
}
const LOOKED = { text: "You look.", turn: 0 }; // an answer that changes nothing

test("something is asked, and somebody would go down: they don't, until it is answered", { timeout: 5000 }, async () => {
  const p = await desk(); p.move("look"); assert.equal(p.round.state, "asking"); assert.equal(p.f.a.live, false, "it stands still at once"); p.knock(); p.f.run(3); assert.equal(p.down(), false); assert.equal(p.f.a.marks.n, 1);
  p.f.a.paused = false; p.f.a.woke(); p.f.a.finish(true, "good", p.f.a.cast.get("short")); assert.equal(p.down(), false, "not even if it hadn't"); p.f.a.paused = true; await p.answer(LOOKED); assert.equal(p.round.state, "playing"); assert.equal(p.f.a.live, true); p.knock(); assert.equal(p.down(), true); p.f.run(2); assert.deepEqual(p.out, ["look", "by hand: won good"]); await p.answer(); assert.equal(p.round.state, "playing"); assert.deepEqual(p.box.d, {}); p.f.close();
  const q = await desk(); q.move("look"); await q.unheard(); assert.equal(q.f.a.live, true, "or it wasn't heard"); q.knock(); q.f.run(2); assert.deepEqual(q.out, ["look", "by hand: won good"]); q.f.close();
});

test("somebody is down, and then something is asked: only the one thing is sent", { timeout: 5000 }, async () => {
  const p = await desk(); p.knock(); assert.equal(p.round.state, "decided"); assert.equal(await p.move("4"), null); p.f.run(2); assert.equal(p.round.state, "sending"); assert.equal(await p.move("4"), null); await p.fail(); assert.equal(await p.move("4"), null, "nor while the line is down"); assert.equal(await p.round.settle(), null, "nor twice"); await p.online(); assert.deepEqual(p.out, ["by hand: won good", "by hand: won good"]); await p.answer(); assert.equal(p.round.state, "playing"); p.f.close();
});

test("walking away and going down, whichever is first", { timeout: 5000 }, async () => {
  const p = await desk(); p.f.a.woke(); p.f.a.decide("leave"); p.f.run(0.3); assert.deepEqual(p.out, ["4"]); p.knock(); assert.equal(p.down(), false, "you have gone"); await p.unheard(); assert.equal(p.f.a.live, true); // back inside, everybody whole again
  p.f.a.knocks = p.f.a.hearts - 1; p.f.a.woke(); p.f.a.knock(p.f.a.cast.get("short")); assert.match(p.f.a.done, /lost/); assert.equal(await p.move("4"), null, "thinking better of it comes too late"); p.f.a.decide("leave"); p.f.run(2); assert.equal(p.out.length, 2); assert.match(p.out[1], /^by hand: lost/); p.f.close();
  const q = await desk(); q.f.a.woke(); q.f.a.decide("leave"); q.move("look"); q.f.run(2); assert.deepEqual(q.out, ["look"], "asked before you were gone: you hadn't gone"); await q.answer(LOOKED); assert.equal(q.f.a.live, true); q.f.close();
  const r = await desk(); r.move("look"); r.f.a.woke(); r.f.a.decide("leave"); r.f.run(2); assert.deepEqual(r.out, ["look"]); r.f.close();
});

test("a no from the server is an answer: the fight is still to do", { timeout: 5000 }, async () => {
  const p = await desk(); p.knock(); p.f.run(2); await p.answer({ status: 200, text: "x", error: "Not now." }); assert.equal(p.round.state, "playing"); assert.equal(p.f.a.live, true); assert.equal(p.f.a.marks.n, 4); assert.deepEqual(p.box.d, {}); p.f.close();
});

test("the page is opened again, at any moment", { timeout: 5000 }, async () => {
  const p = await desk(), back = () => p.again().back(); assert.equal(back(), null, "playing"); p.move("look"); assert.equal(back(), null, "asking"); await p.answer(LOOKED); p.knock(); assert.equal(back(), "by hand: won good", "decided"); p.f.run(2); assert.equal(back(), "by hand: won good", "sending"); await p.fail(); assert.equal(back(), "by hand: won good", "line down");
  const r = p.again(); r.back(); assert.equal(await r.say("4"), null, "and the new page says that first"); r.settle(); assert.equal(p.out.at(-1), "by hand: won good"); p.turn = 2; p.scene = null; assert.equal(back(), null, "it had been heard after all"); p.f.close();
});

const pocket = () => ({ d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } });
test("a decided fight outlives the page, and is about one night, one fight and one turn", () => {
  const box = pocket(), it = { at: "/g/a.b", turn: 7, scene: "collectors", line: "by hand: lost good" }, find = (o) => new Kept(box).find({ ...it, ...o })?.line ?? null; new Kept(box).keep(it);
  assert.equal(find({ at: "/g/c.d" }), null, "another night"); assert.equal(find(), it.line, "the page was opened again"); assert.equal(find({ turn: 8 }), it.line, "something else had been heard, and the fight still stands");
  assert.equal(find({ turn: 8, scene: null }), null, "it was heard after all"); assert.equal(find(), null, "and is forgotten"); for (const o of [{ turn: 9 }, { turn: 8, scene: "warder" }, { turn: 6 }]) { new Kept(box).keep(it); assert.equal(find(o), null, JSON.stringify(o)); }
  const k = new Kept(null); k.keep(it); assert.equal(k.find(it).line, it.line, "a browser that keeps nothing"); k.drop(it); assert.equal(k.find(it), null);
  box.setItem("decided /g/a.b", JSON.stringify({ ...it, line: "give me the purse" })); assert.equal(find(), null);
});

test("two nights in one window: each keeps its own", () => {
  const box = pocket(), one = { at: "/g/a.b", turn: 3, scene: "collectors", line: "by hand: won good" }, two = { at: "/g/c.d", turn: 3, scene: "warder", line: "by hand: lost mid" }, k = new Kept(box); k.keep(one); k.keep(two);
  assert.equal(new Kept(box).find(one).line, one.line); k.drop(two); assert.equal(new Kept(box).find(two), null); assert.equal(new Kept(box).find(one).line, one.line, "answering one says nothing about the other");
  k.keep({ ...one, turn: 9 }); k.drop(one); assert.equal(new Kept(box).find({ ...one, turn: 9 }).turn, 9, "nor an old answer about a new fight");
});

const STILL = (turn) => ({ status: 200, text: "They come off the walls.", turn, stage: { scene: "collectors", fight: { hearts: 3 } } });
test("asked, heard, and the answer lost: the night is read again before the fight goes on", { timeout: 5000 }, async () => {
  const p = await desk(); p.move("blow out lamp"); await p.fail(); assert.equal(p.round.state, "asking"); assert.deepEqual(p.reads.length, 1); assert.equal(p.f.a.live, false, "it stands still"); p.knock(); assert.equal(p.down(), false);
  p.reads.shift().no(new Error("Failed to fetch")); await p.some(); assert.equal(p.round.state, "asking", "still down"); await p.online(); p.reads.shift().yes(STILL(2)); await p.some(); assert.equal(p.round.state, "playing"); assert.equal(p.turn, 2, "it had been heard"); assert.equal(p.got.turn, 2);
  p.f.a.resume(); p.knock(); p.f.run(2); assert.deepEqual(p.sent, [["blow out lamp", 1], ["by hand: won good", 2]]); p.f.close();
  const q = await desk(); q.move("look"); await q.fail(); q.reads.shift().yes(STILL(1)); await q.some(); assert.equal(q.turn, 1, "it hadn't"); assert.equal(q.round.state, "playing"); assert.equal(q.f.a.live, true); q.f.close();
  const r = await desk(); r.move("look"); await r.answer({ status: 500, error: "x" }); assert.equal(r.reads.length, 1, "a server in trouble may have heard it too"); r.reads.shift().yes(STILL(1)); await r.some(); assert.equal(r.round.state, "playing"); r.f.close();
  const s = await desk(); s.move("look"); await s.answer({ status: 429, error: "Too fast." }); assert.equal(s.reads.length, 0, "too fast is a no"); assert.equal(s.round.state, "playing"); s.f.close();
});

test("a win for a turn that has gone by, with the fight still on, is said again for the turn it is", { timeout: 5000 }, async () => {
  const p = await desk(); p.knock(); p.f.run(2); await p.answer(STILL(2)); assert.equal(p.round.state, "sending"); assert.deepEqual(p.sent, [["by hand: won good", 1], ["by hand: won good", 2]]); assert.equal(p.again().kept.look("/g/a.b").turn, 2, "and kept as that");
  await p.answer({ status: 200, text: "You did it.", turn: 3, stage: { scene: null } }); assert.equal(p.round.state, "playing"); assert.equal(p.sent.length, 2); assert.deepEqual(p.box.d, {}); p.f.close();
  const q = await desk(); q.knock(); q.turn = 2; const r = q.again(); assert.equal(r.back(), "by hand: won good", "the same, with the page opened again in between"); r.settle(); assert.deepEqual(q.sent, [["by hand: won good", 2]]); q.f.close();
});

test("an answer in the middle of a fight says nothing about who won", () => {
  const d = { text: "You blow out the lamp.", did: "blow out lamp", stage: { scene: "collectors" } }; assert.equal(outcome(d, undefined, "collectors"), null); assert.equal(outcome({ ...d, stage: { scene: null } }, undefined, "collectors"), "won");
});

test("a lamp put out in the middle of a fight is out, and everybody is where they were", async () => {
  const f = await fight(), s = f.a.cast.get("short"); calm(f); f.a.woke(); f.run(0.5); f.a.marks.n = 2; const was = [f.h.x, f.h.y, s.x, s.y], lamps = f.a.lamps.length, n = f.a.people.children.length, plan = f.a.plan.children.length; f.a.dress({ minute: 60, f: { ropelampout: true } });
  assert.equal(f.a.lamps.length, lamps - 2); assert.equal(f.a.glow.children.length, f.a.lamps.length); assert.equal(f.a.people.children.length, n); assert.equal(f.a.plan.children.length, plan); assert.deepEqual([f.h.x, f.h.y, s.x, s.y], was); assert.equal(f.a.marks.n, 2); assert.equal(f.h.view.visible, true); f.run(1); assert.equal(f.a.live, true); f.close();
  Math.random = () => 0.5; const g = await set("warder"); await g.start(); const all = g.a.lamps.length; g.a.dress({ minute: 90, f: {} }); assert.equal(g.a.lamps.length, all, "his own lantern as well"); g.run(1); g.a.set(); assert.equal(g.a.lamps.length, all); g.close();
});

test("whoever goes down stays down", async () => {
  for (const [scene, who, cls] of [["collectors", "watcher"], ["collectors", "watcher", "ranger"], ["collectors", "doorman"], ["collectors", "talker"], ["collectors", "masher"], ["warder", "watcher"], ["warder", "watcher", "ranger"], ["warder", "brute"], ["warder", "waiter"], ["warder", "masher"], ["eel", "watcher"], ["eel", "holder", "ranger"], ["eel", "diver"], ["eel", "masher"]]) for (let i = 1; i <= 12; i++) { const r = await play(scene, who, i * 7919, { hearts: 4, cls }); assert.equal(/won/.test(r.how) ? r.foe : r.you, "down", `${scene} ${who} ${cls || ""} ${i}: ${r.how}`); }
});

test("three seconds are three seconds, however slowly the pictures come", async () => {
  const f = await fight({ hearts: 1 }); f.clock.slow = 4; f.a.woke(); f.run(0.7); assert.equal(f.a.awake, true); f.run(0.1); assert.equal(f.a.awake, false, "at 3.2 s");
  f.a.woke(); f.clock.t += 5000; assert.equal(f.a.knock(f.a.cast.get("short")), false, "one long picture, and then the blow"); f.a.marks.n = 1; f.a.finish(true, "good", f.a.cast.get("short")); assert.deepEqual([f.a.knocks, f.a.done], [0, null]); f.close();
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

test("the warder: the whistle is when to hit him, hammering at the lantern isn't", async () => {
  const N = 16; for (const [who, move] of [["watcher", "good"], ["brute", "mid"]]) for (const cls of ["warrior", "ranger"]) { let n = 0, t = 0; for (let i = 1; i <= N; i++) { const r = await play("warder", who, i * 7919, { cls }); if (r.how.startsWith("by hand: won") && r.how.endsWith(move)) n++; t += r.t / N; } assert.ok(n / N > (who === "brute" && cls === "ranger" ? 0.5 : 0.6), `${cls} ${who}: ${n} of ${N}`); assert.ok(t > 15 && t < 45, `${cls} ${who}: ${t} s`); }
  for (const hearts of [2, 3, 5]) { let n = 0; for (let i = 1; i <= N; i++) if (/won/.test((await play("warder", "masher", i * 7919, { hearts })).how)) n++; assert.ok(n / N < 0.3, `${hearts} hearts: mashing wins ${n} of ${N}`); }
});

test("the warder leaves you alone while you aren't playing, and so does his whistle", async () => {
  Math.random = () => 0.5; const f = await set("warder", { hearts: 1 }); await f.start(); f.h.x = 120; f.h.y = 250; f.a.woke(); f.run(60); assert.equal(f.a.knocks, 0); assert.deepEqual(f.sent, []); assert.equal(f.a.things.filter((t) => t.stays).length, 0, "no window lit"); assert.equal(f.a.marks.n, 5); f.close(); assert.equal(f.a.borne, null);
});

// What the second blind player couldn't tell, in the alley.
test("the bad side is pointed at for as long as it is open, and only then", async () => {
  const seen = { open: 0, shut: 0 }; await play("collectors", "watcher", 7919, { each: (a) => { const s = a.cast.get("short"), shown = a.arrow.visible; if (!a.live) return; if (shown) { seen.open++; assert.ok(["rub", "cover"].includes(s.act), s.act); } else { seen.shut++; assert.notEqual(s.act, "rub", "down on his knee, and nothing says so"); } } }); assert.ok(seen.open > 60 && seen.shut > 60);
  const f = await fight(), a = f.a, s = a.cast.get("short"); a.woke(); // and hitting where it points is what does it, whichever way he is turned
  for (const way of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { Object.assign(s, { x: 224, y: 178, stun: 0 }); a.marks.n = 4; a.play.pose("rub", way); a.play.draw(0); const dx = Math.sign(Math.round((a.arrow.x - 224) / 20)), dy = Math.abs(a.arrow.x - 224) > 12 ? 0 : a.arrow.y > 171 ? 1 : -1; f.h.x = 224 + (dy ? 0 : dx) * 20; f.h.y = 178 + dy * 18; a.play.struck(f.h.x, f.h.y, -(dy ? 0 : dx), -dy, 25); assert.equal(a.marks.n, 3, `turned ${way.toFixed(1)}, arrow at ${Math.round(a.arrow.x)},${Math.round(a.arrow.y)}`); } f.close();
});
test("a blow that does nothing says which nothing it was, and the first of them brings the advice", async () => {
  for (const [name, st, at, act, says] of [["blocked", "stalk", [224, 198], "block", 1], ["the wrong side", "rub", [206, 178], "cover", 1], ["too far", "rub", [224, 216], "rub", 0]]) {
    const f = await fight(), a = f.a, s = a.cast.get("short"); let hints = 0; a.onhint = () => hints++; f.run(0.1); a.woke(); Object.assign(s, { x: 224, y: 178 }); a.cast.get("tall").x = 170; a.play.pose(st, Math.PI / 2); f.h.x = at[0]; f.h.y = at[1]; f.h.face(224 - at[0], 178 - at[1]); a.swing(f.h);
    assert.equal(s.act, act, name); assert.equal(a.marks.n, 4, name); assert.equal(hints, says, name); if (!says) { a.swing(f.h); assert.equal(hints, 1, "twice too far is told as well"); } f.close();
  }
});
test("a raised club always comes down, and he doesn't stand about", async () => {
  for (let seed = 1; seed <= 12; seed++) { let up = false, near = 0; const r = await play("collectors", seed % 2 ? "watcher" : "learner", seed * 7919, { each: (a) => { const s = a.cast.get("short"), h = a.hero; if (!a.live) return; const now = s.act === "strike" && s.i === 0; if (up && !now) assert.ok(s.act === "strike" || a.marks.t > 0.7 || s.act === "hurt", "up, and then " + s.act); up = now; } }); assert.ok(r); }
  const f = await fight(), a = f.a, s = a.cast.get("short"); a.woke(); Object.assign(s, { x: 224, y: 178 }); a.play.pose("stalk", Math.PI / 2); f.h.x = 224; f.h.y = 200; let t = 0; for (; t < 5 && s.act !== "strike"; t += 1 / 60) { a.woke(); a.tick(1 / 60); } assert.ok(t < 2, "still beside him after " + t.toFixed(1)); f.close();
});
test("nobody is knocked off the cobbles", async () => {
  for (const [x, y] of [[172, 172], [172, 184], [182, 126], [186, 236], [262, 126]]) { const f = await fight(), a = f.a, s = a.cast.get("short"); a.woke(); f.h.x = x; f.h.y = y; Object.assign(s, { x: x < 220 ? x + 14 : x - 14, y: y + 2 }); a.knock(s); f.run(0.5); assert.ok(f.h.x > 163 && f.h.y > 105 && f.h.y < 255, `from ${x},${y} to ${Math.round(f.h.x)},${Math.round(f.h.y)}`); f.close(); }
});
test("somebody who only learns from what he sees wins his first fight more often than not", async () => {
  let won = 0; for (let seed = 1; seed <= 16; seed++) if (/won/.test((await play("collectors", "learner", seed * 7919)).how)) won++; assert.ok(won >= 11, won + " of 16");
});

// And what the warder's first one found.
test("standing still is no answer to anybody, from any side, and nor is hammering while you do", async () => {
  for (const [scene, id] of [["warder", "warder"], ["collectors", "short"]]) for (const hit of [false, true]) for (let i = 0; i < 16; i++) {
    Math.random = () => 0.5; const f = await set(scene, { hearts: 2 }); await f.start(); const a = f.a, b = a.cast.get(id), k = (i / 16) * 6.283; a.woke(); b.x = 224; b.y = 185; f.h.x = 224 + Math.cos(k) * 32; f.h.y = 185 + Math.sin(k) * 29; f.h.face(b.x - f.h.x, b.y - f.h.y);
    f.run(28, () => { a.woke(); if (hit && a.live) a.strike(); }); assert.match(f.sent[0] || "nothing", /lost/, `${scene}, ${i} sixteenths round${hit ? ", hitting" : ""}`); f.close(); }
});
test("the whistle: once is spit, twice is lights and two in the door, three times is the end of it", async () => {
  Math.random = () => 0.5; const f = await set("warder", { hearts: 5 }); await f.start(); const a = f.a, w = a.cast.get("warder"), stays = () => a.things.filter((t) => t.stays).length; let t = 0; const step = (until) => { for (let n = 0; n < 60 * 40 && !until(); n++) { a.woke(); a.hero.y = 185; a.hero.x = w.x < 224 ? w.x + 60 : w.x - 60; a.tick(1 / 60); t += 1 / 60; } };
  step(() => a.play.toots === 1); assert.equal(stays(), 0); step(() => a.play.toots === 2); assert.ok(stays() > 3, "the windows, and the door"); assert.equal(a.live, true); const at = t; step(() => w.act === "reach" && w.i === 0); assert.ok(t - at > 4, "time to think about it"); const from = t; step(() => a.play.toots === 3); assert.ok(t - from > 2.6, "and time to stop the last one");
  assert.equal(a.cast.size, 4); step(() => !a.live); for (const b of a.cast.values()) if (b.late) assert.ok(Math.hypot(b.x - a.hero.x, b.y - a.hero.y) < 24, "they have got to you"); f.run(2); assert.deepEqual(f.sent, ["by hand: lost bad"]); a.set(); assert.equal(a.cast.size, 1 + 1, "and are gone again if it is to do over"); f.close();
  for (const cls of ["warrior", "ranger"]) for (const hearts of [2, 5]) for (let i = 1; i <= 6; i++) assert.match((await play("warder", "waiter", i * 7919, { cls, hearts })).how, /lost/, "letting him blow it is losing");
});
test("after a real whistle it is never the best way you did it", async () => {
  Math.random = () => 0.5; const f = await set("warder", { hearts: 5 }); await f.start(); const a = f.a, w = a.cast.get("warder"); for (let n = 0; n < 60 * 60 && a.play.toots < 2; n++) { a.woke(); a.hero.y = 185; a.hero.x = w.x < 224 ? w.x + 60 : w.x - 60; a.tick(1 / 60); }
  for (let n = 0; n < 60 * 60 && a.live; n++) { a.woke(); a.hero.y = 185; a.hero.x = w.x < 224 ? w.x + 60 : w.x - 60; if (w.act === "reach") a.play.struck(w.x - 10, w.y, 1, 0, 25); a.tick(1 / 60); } f.run(2); assert.equal(f.sent[0], "by hand: won bad"); f.close();
});
test("you are always in the picture, and not under a thumb", async () => {
  for (const edges of [null, { l: 46, r: 40 }]) { Math.random = () => 0.5; const f = await set("warder"); await f.start(); const a = f.a; a.edges = edges; a.vw = edges ? 211 : 130; a.vh = edges ? 85 : 140; for (const [x, y] of [[92, 170], [360, 250], [224, 126], [92, 262]]) { a.hero.x = x; a.hero.y = y; a.follow(1 / 60); const X = a.vw / 2 - a.cx + x, Y = a.vh / 2 - a.cy + y; assert.ok(X > (edges?.l || 0) + 6 && X < a.vw - (edges?.r || 0) - 6, `${x},${y}: across ${X} of ${a.vw}`); assert.ok(Y > 30 && Y < a.vh, `${x},${y}: down ${Y} of ${a.vh}`); } f.close(); }
});
test("a bollard is something you slide off", async () => {
  for (const [x, y, u, v] of [[160, 250, 1, 0], [205, 249, -1, 0], [182, 226, 0, 1], [184, 226, 0, 1], [180, 226, 0, 1]]) { const f = await set("warder"); await f.start(); f.a.cast.get("warder").x = 330; f.h.x = x; f.h.y = y; for (let i = 0; i < 70; i++) f.h.go(u * 68, v * 62, 1 / 60); assert.ok((f.h.x - x) * u + (f.h.y - y) * v > 30, `from ${x},${y} only to ${f.h.x.toFixed(0)},${f.h.y.toFixed(0)}`); f.close(); }
});

test("the eel: step aside and hit it while it lies there; each other way is what it is called", async () => {
  const N = 16; for (const [who, move] of [["watcher", "good"], ["holder", "mid"], ["diver", "bad"]]) for (const cls of ["warrior", "ranger"]) { let n = 0, t = 0; for (let i = 1; i <= N; i++) { const r = await play("eel", who, i * 7919, { cls }); if (r.how.startsWith("by hand: won") && r.how.endsWith(move)) n++; t += r.t / N; } assert.ok(n / N > 0.6, `${cls} ${who}: ${n} of ${N}`); assert.ok(t > 12 && t < 45, `${cls} ${who}: ${t} s`); }
  for (const hearts of [2, 3, 5]) { let n = 0; for (let i = 1; i <= N; i++) if (/won/.test((await play("eel", "masher", i * 7919, { hearts })).how)) n++; assert.ok(n / N < 0.3, `${hearts} hearts: mashing wins ${n} of ${N}`); }
});

test("the eel follows the light, never lets go of the chain, and leaves you alone while you aren't playing", async () => {
  Math.random = () => 0.5; const f = await set("eel"); f.world.actors.get("hero").x = 20; await f.start(); assert.equal(f.h.x, 168, "well inside the way out"); const e = f.a.cast.get("eel"); f.a.knocks = f.a.hearts - 1; f.a.woke(); f.run(60); assert.equal(f.a.knocks, f.a.hearts - 1); assert.deepEqual(f.sent, []); assert.equal(f.a.marks.n, 5); assert.equal(e.mood, "watch");
  for (const y of [130, 205]) { Object.assign(f.h, { x: 215, y }); f.run(4); assert.ok(Math.abs(e.y - y) < 26 && e.x < 272, `its head at ${e.x},${e.y}`); } Object.assign(f.h, { x: 110, y: 160 }); f.run(8); assert.ok(e.x >= 131, "no further than it reaches"); f.close();
});

test("down the steps the lantern is out, and up here it is lit again", async () => {
  Math.random = () => 0.5; const f = await set("eel"); await f.start(); const lamp = f.a.borne[0], n = f.a.people.children.length; assert.equal(lamp.lit, true); Object.assign(f.h, { x: 296, y: 192 }); f.run(0.1); assert.equal(lamp.lit, false); assert.equal(lamp.l.a, 0); Object.assign(f.h, { x: 230, y: 180 }); f.run(0.1); assert.equal(lamp.lit, true); assert.ok(lamp.l.a > 0);
  f.a.set(); f.a.set(); f.run(0.1); assert.ok(f.a.people.children.length <= n, "nothing of the last one left lying about"); assert.equal(f.a.borne.length, 1); f.close();
});

// And the eel's.
test("the eel: standing still is bitten, wherever you stand; stepping aside when it draws back isn't", async () => {
  let stood = 0; for (const [x, y] of [[190, 130], [200, 150], [200, 190], [150, 170], [222, 152], [240, 170], [250, 200], [262, 160], [216, 205], [290, 190]]) {
    const f = await set("eel"); Math.random = () => 0.5; await f.start(); const a = f.a, e = a.cast.get("eel"); f.h.x = x; f.h.y = y; a.woke(); for (let i = 0; i < 60 * 14 && !a.knocks; i++) { a.woke(); a.tick(1 / 60); } assert.equal(a.knocks, 1, `standing at ${x},${y}`); stood++; f.close();
    let good = 0; for (const [u, v] of [[0, -1], [0, 1], [-0.7, -0.7], [-0.7, 0.7]]) { const g = await set("eel"); Math.random = () => 0.5; await g.start(); g.h.x = x; g.h.y = y; g.a.woke(); const q = g.a.cast.get("eel"); let since = -1; for (let i = 0; i < 60 * 14 && !g.a.knocks && q.mood !== "lies"; i++) { g.a.woke(); if (q.mood === "draw") since++; g.a.stick(since > 9 ? u : 0, since > 9 ? v : 0, true); g.a.tick(1 / 60); } if (q.mood === "lies" && !g.a.knocks) good++; g.close(); }
    assert.ok(good >= 2, `from ${x},${y}: ${good} ways out of four`);
  } assert.equal(stood, 10);
});
test("no spot by the pit where a push does nothing", async () => {
  const f = await set("eel"); await f.start(); const a = f.a, m = a.map, S = m.steps; a.cast.get("eel").x = m.root.x; let n = 0;
  for (let x = S.x - 12; x < S.x + S.w; x += 3) for (let y = S.y - 10; y < S.y + S.h; y += 3) { if (!a.clear(x, y, 6, f.h)) continue; n++; for (const [u, v] of [[0, -1], [-1, 0]]) { f.h.x = x; f.h.y = y; for (let i = 0; i < 40; i++) f.h.go(u * 68, v * 62, 1 / 60); assert.ok(Math.hypot(f.h.x - x, f.h.y - y) > 12, `${x},${y} pushed ${u},${v}: ${f.h.x.toFixed(0)},${f.h.y.toFixed(0)}`); } } assert.ok(n > 8, n + " places"); f.close();
});
test("a warning is inside the picture and on nobody", async () => {
  for (const [scene, id] of [["eel", "eel"], ["warder", "warder"], ["collectors", "short"]]) for (const [vw, vh, roof] of [[130, 140, 0], [211, 100, 11], [360, 200, 11]]) for (const up of [0, 40]) for (const at of [[0, 40], [-30, 10], [24, 0]]) {
    const f = await set(scene); await f.start(); const a = f.a, b = a.cast.get(id); a.woke(); a.vw = vw; a.vh = vh; a.y0 = 0; a.roof = roof; if (scene === "eel") { b.x = 262; b.y = 140; } b.up = scene === "eel" ? up : 0; f.h.x = b.x + at[0]; f.h.y = b.y + at[1]; a.follow(0, true); a.alarm(b); const t = a.things.at(-1); t.tick(t, 0.1); const x = t.s.x + a.plan.x, y = t.s.y + a.plan.y, H = t.s.texture.height, W = t.s.texture.width;
    assert.ok(x - W / 2 >= 0 && x + W / 2 <= vw && y - H >= roof && y <= vh, `${scene} ${vw}: ${x},${y}`); for (const o of a.cast.values()) if (o !== b) assert.ok(Math.abs(o.x - t.s.x) >= 10 + W / 2 || t.s.y <= o.y - 34 || t.s.y - H >= o.y, `${scene} ${vw} ${at}: on ${o.id}`); f.close(); }
});
test("the first bite brings the advice, and somebody who stands there is not left standing for long", async () => {
  for (const scene of ["eel", "warder", "collectors"]) { Math.random = () => 0.5; const f = await set(scene, { hearts: 5 }); await f.start(); const hints = []; f.a.onhint = (n) => hints.push(n); f.a.woke(); let t = 0, first = 0, second = 0; for (; t < 14; t += 1 / 60) { f.a.tick(1 / 60); if (f.a.knocks && !first) { first = t; assert.deepEqual(hints, [0], scene); } if (f.a.knocks > 1 && !second) second = t; } assert.ok(first && second && second - first < 6.5, `${scene}: ${first.toFixed(1)} and ${second.toFixed(1)}`); f.close(); }
});
test("the picture tips back with the two from the back still in it", async () => {
  const f = await set("warder"); await f.start(); const a = f.a, b = a.join("back1", a.who.warder.back, 200, 120); let changed = 0, seat; a.turn = async (up, s) => { seat = s; };
  CALM.matches = false; try { await a.leave(() => changed++); } finally { CALM.matches = true; } assert.equal(changed, 1); assert.equal(a.on, false); assert.equal(seat("back1", 0.2), null, "they are not in the room, so they fade"); assert.ok(seat("back1", 0.9).alpha > 0); assert.equal(b.late, true); f.close();
});
test("the third whistle has lost it, from that moment and whatever you say next", async () => {
  Math.random = () => 0.5; const f = await set("warder", { hearts: 5 }); await f.start(); const a = f.a, w = a.cast.get("warder"), told = []; a.ondecided = (line) => (told.length ? false : !!told.push(line));
  for (let n = 0; n < 60 * 60 && a.play.toots < 3; n++) { a.woke(); a.hero.y = 185; a.hero.x = w.x < 224 ? w.x + 60 : w.x - 60; a.tick(1 / 60); }
  assert.deepEqual(told, ["by hand: lost bad"], "before they have got to you"); assert.equal(a.live, true); a.pause(); f.run(1); a.resume(); f.run(4, () => a.woke()); assert.deepEqual(f.sent, ["by hand: lost bad"]); a.set(); assert.equal(a.fixed, null); f.close();
});

const FOE = { eel: "eel", warder: "warder", collectors: "short" };
test("while somebody is pressing anything, something is tried about every three seconds, wherever they are", async () => {
  for (const [scene, spots] of [["eel", [[30, 160], [100, 200], [120, 140], [200, 200], [294, 192]]], ["warder", [[30, 280], [100, 200], [155, 266], [206, 240], [340, 262], [400, 160]]], ["collectors", [[188, 260], [224, 300], [262, 240], [300, 238], [310, 200], [150, 184]]]]) for (const [x, y] of spots) for (const hearts of [1, 5]) for (const aim of [false, true]) {
    Math.random = () => 0.5; const f = await set(scene, { hearts: 5 }); await f.start(); const a = f.a, b = a.cast.get(FOE[scene]); f.h.x = x; f.h.y = y; a.woke(); a.knocks = 5 - hearts; let gap = 0, most = 0, next = 0;
    for (let t = 0; t < 20 && a.live; t += 1 / 60) { if (hearts > 1) a.knocks = 0; a.marks.n = 5; if (t >= next) { next = t + 0.5; if (aim) f.h.look(b); a.strike(); } a.tick(1 / 60); gap = /^(strike|reach|hurt|rub|cover)$/.test(b.act) || /^(draw|bite|lies)$/.test(b.mood) || f.h.blink > 0 ? 0 : gap + 1 / 60; most = Math.max(most, gap); }
    assert.ok(most < 3.5, `${scene} from ${x},${y} with ${hearts}: nothing for ${most.toFixed(1)} s`); f.close(); }
});
test("nobody runs after somebody who is leaving, and leaving still takes no longer", async () => {
  for (const [scene, x, y, u, v] of [["eel", 130, 170, -1, 0], ["warder", 100, 200, -1, 0], ["collectors", 224, 285, 0, 1]]) { Math.random = () => 0.5; const f = await set(scene); await f.start(); f.h.x = x; f.h.y = y; let t = 0; for (; t < 5 && !f.sent.length; t += 1 / 60) { f.a.stick(u, v, true); f.a.tick(1 / 60); } assert.deepEqual(f.sent, ["leave"], scene); assert.ok(t < 3, `${scene}: ${t.toFixed(1)} s`); f.close(); }
});
test("whoever is on the way out is not turned round before they get there", async () => {
  for (const [scene, ways, first] of [["collectors", [1], 0], ["warder", [1, -1], 0], ["warder", [1], -1.5]]) for (const u of ways) for (const v of [0, 0.3]) for (const down of [1.2, 1.55, 1.8, 2, 2.3]) {
    Math.random = () => 0.5; const f = await set(scene); await f.start(); f.a.play.struck = () => false; for (const b of f.a.cast.values()) if (b !== f.h) { b.ghost = true; b.go = () => {}; } f.a.knock = () => {}; f.a.shove = () => {};
    for (let t = 0; t < -first; t += 1 / 60) { f.a.stick(-1, 0, true); f.a.tick(1 / 60); }
    for (let t = 0; t < down && !f.sent.length; t += 1 / 60) { f.a.stick(0, 1, true); f.a.tick(1 / 60); } const y = f.h.y;
    for (let t = 0; t < 8 && !f.sent.length; t += 1 / 60) { f.h.stun = 0; f.a.stick(u, v, true); f.a.tick(1 / 60); assert.ok(y < 260 || f.h.y > y - 3, `${scene}, down ${down} s and then ${u}: pulled to ${f.h.y} from ${y}`); } assert.deepEqual(f.sent, ["leave"], `${scene} ${down} ${u} ${v}`); f.close();
  }
});
test("with one heart left and nobody playing he waits, and it looks like waiting", async () => {
  for (const scene of ["eel", "warder", "collectors"]) { Math.random = () => 0.5; const f = await set(scene, { hearts: 1 }); await f.start(); const a = f.a, b = a.cast.get(FOE[scene]), kinds = new Set(), acts = new Set(); a.woke(); f.h.blink = 3.4; f.run(3.2); assert.equal(a.waiting, true); f.run(12, (t) => { for (const q of a.things) if (q.over === b) kinds.add(q.kind); acts.add(b.act); });
    assert.ok(kinds.has(19), scene + ": the three dots"); assert.ok(!acts.has("strike"), scene); assert.deepEqual([a.knocks, f.sent.length], [0, 0]); const dx = f.h.x - b.x, dy = f.h.y - b.y, [fx, fy] = a.way(b); assert.ok(fx * dx + fy * dy > 0, scene + ": he looks at you"); if (scene === "collectors") assert.ok(acts.has("block"), "and taps his club"); if (scene !== "eel") assert.equal(b.dir, "side", scene + ": and you see his face");
    a.woke(); f.run(0.1); assert.equal(a.waiting, false); assert.ok(!a.things.some((q) => q.kind === 19), "no more dots"); f.close(); }
});
test("how to walk is there until they have walked, and again when they have stopped for long", async () => {
  const f = await set("eel"); await f.start(); const a = f.a, said = []; a.onwalk = () => said.push("walk"); a.onrest = () => said.push("rest"); f.run(20); a.strike(); f.run(1); assert.equal(a.fresh, true); assert.deepEqual(said, []); key("ArrowLeft"); f.run(0.6); up("ArrowLeft"); assert.deepEqual(said, ["walk"]); assert.equal(a.fresh, false); f.run(5); assert.deepEqual(said, ["walk"]); f.run(2); assert.deepEqual(said, ["walk", "rest"]); assert.equal(a.fresh, true); f.close();
});
test("whoever is down is in front of whoever put them there", async () => {
  for (const scene of ["warder", "collectors"]) { const f = await set(scene, { hearts: 1 }); await f.start(); const a = f.a, b = a.cast.get(FOE[scene]); a.woke(); b.x = f.h.x; b.y = f.h.y + 8; a.knock(b); f.run(0.3); assert.equal(f.h.act, "down"); assert.ok(f.h.view.zIndex > b.view.zIndex, scene); f.close(); }
});
test("he stays down while the picture tips back", async () => {
  const f = await set("warder"); await f.start(); const a = f.a, b = a.cast.get("warder"), actor = { x: 187, y: 129, flip: true, scale: () => 1 }; f.world.actors.set("warder", actor); a.woke(); b.flip = false; a.marks.n = 1; a.lose(b); a.finish(true, "good", b); assert.equal(b.act, "down"); const seen = []; a.turn = async () => { seen.push(b.act, actor.flip); };
  CALM.matches = false; try { await a.leave(() => {}); } finally { CALM.matches = true; } assert.deepEqual(seen, ["down", false]); f.world.actors.delete("warder"); f.close();
});

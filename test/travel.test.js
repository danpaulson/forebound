// The streets between the places: that you can get from any door to any other, and how.
import test from "node:test";
import assert from "node:assert/strict";
import "./helpers/fight.js";
import town, { DOORS, W, H } from "../public/art/top/town.js";
import { wayTo, inside, journey, homeOf } from "../public/game/travel.js";
import { Body } from "../public/game/topdown.js";
const go = Body.prototype.go; // the real steps, sliding round a corner and all

const free = (x, y, r = 6) => !town.solid.some(([a, b, w, h]) => x + r > a && x - r < a + w && y + 1 > b && y - 3 < b + h) && x > r && x < W - r && y > 0 && y < H - 6;
const places = Object.keys(DOORS), pairs = places.flatMap((a) => places.filter((b) => b !== a).map((b) => [a, b]));
const street = (from, to, friend) => { // enough of game/topdown.js to walk about in
  const body = (p) => ({ ...p, act: "idle", do(x) { this.act = x; }, face() {} }), a = { hero: body(homeOf(from)), cast: new Map(), arrow: { position: { set(x, y) { a.at = [x, y]; } } }, clear: free, sees: () => false, pointer: () => null, time: 0, map: town }; if (friend) a.cast.set("friend", body(homeOf(from)));
  const told = { n: 0, there: () => told.n++, on: [], passed: (k) => told.on.push(k), others: [], other: (p) => told.others.push(p) }; return { a, told, play: journey(to, told)(a) };
};

test("you come out of a door on your feet, and not in anybody's doorway", () => {
  for (const p of places) { const { x, y } = homeOf(p); const w = homeOf(p, 1); assert.ok(free(x, y) && free(w.x, w.y), p); for (const q of places) if (q !== p) assert.ok(!inside(q, x, y), `${p} in ${q}`); assert.ok(!inside(p, x, y, false), p); }
});
test("from every door to every other: following the arrow gets you there, in a few seconds, and tells it once", () => {
  for (const [from, to] of pairs) { const { a, told, play } = street(from, to, true), h = a.hero, way = wayTo(to, (x, y) => free(x, y, 10)); let t = 0;
    for (; t < 15 && !told.n; t += 1 / 60) { const near = Math.hypot(DOORS[to].x - h.x, DOORS[to].y - h.y) < 34, [X, Y] = near ? [DOORS[to].x, DOORS[to].y] : way.next(h.x, h.y, 3), d = Math.hypot(X - h.x, Y - h.y) || 1, nx = h.x + ((X - h.x) / d) * 102 / 60, ny = h.y + ((Y - h.y) / d) * 93 / 60; if (free(nx, h.y)) h.x = nx; if (free(h.x, ny)) h.y = ny; play.tick(1 / 60); }
    assert.equal(told.n, 1, `${from} to ${to}: at ${h.x | 0},${h.y | 0}`); assert.ok(t < 8, `${from} to ${to}: ${t.toFixed(1)} s`); play.tick(1 / 60); assert.equal(told.n, 1);
    assert.ok(told.on.every((k, i) => k >= 0 && k <= 1 && (!i || k >= told.on[i - 1])), "the clock never goes back"); assert.ok(told.on.at(-1) > 0.8); assert.deepEqual(told.others, [], "past nobody else's door"); const f = a.cast.get("friend"); assert.ok(Math.hypot(f.x - h.x, f.y - h.y) < 45, `${from} to ${to}: Wren is with you`); }
});
test("somebody who does nothing but what the arrow says gets there too", () => {
  for (const [from, to] of pairs) { const { a, told, play } = street(from, to), h = a.hero, D = DOORS[to]; let d = 0, t = 0; a.sees = () => Math.hypot(D.x - h.x, D.y - h.y) < 80; a.pointer = (k) => ((d = k), null); play.tick(1 / 60);
    for (; t < 20 && !told.n; t += 1 / 60) { const seen = a.sees(), k = seen ? Math.atan2(D.y - h.y, D.x - h.x) : (d * Math.PI) / 4, x0 = h.x, y0 = h.y; go.call({ a, get x() { return h.x; }, set x(v) { h.x = v; }, get y() { return h.y; }, set y(v) { h.y = v; }, r: 6 }, Math.cos(k) * 102, Math.sin(k) * 93, 1 / 60); assert.ok(Math.hypot(h.x - x0, h.y - y0) < 3); play.tick(1 / 60); }
    assert.equal(told.n, 1, `${from} to ${to}: at ${h.x | 0},${h.y | 0}`); assert.ok(t < 9, `${from} to ${to}: ${t.toFixed(1)} s`); }
});
test("a little to one side of the door is at the door, and the hut on the pier is on the pier", () => {
  for (const p of ["bar", "customs", "ropewalk"]) for (const o of [-28, -15, 15, 28]) { const { a, told, play } = street("lane", p); a.hero.x = DOORS[p].x + o; a.hero.y = DOORS[p].y + 2; play.tick(1 / 60); assert.equal(told.n, 1, `${p} ${o}`); }
  for (const x of [330, 356, 385]) { const { a, told, play } = street("lane", "dock"); a.hero.x = x; a.hero.y = 122; play.tick(1 / 60); assert.equal(told.n, 1, `pier ${x}`); }
});
test("somebody else's door says whose it is, and is not where you were going", () => {
  const { a, told, play } = street("dock", "lane"); a.hero.x = DOORS.bar.x; a.hero.y = DOORS.bar.y; play.tick(1 / 60); play.tick(1 / 60); assert.deepEqual(told.others, ["bar"]); assert.equal(told.n, 0);
  a.hero.x = DOORS.ropewalk.x; a.hero.y = 205; play.tick(1 / 60); assert.deepEqual(told.others, ["bar"], "behind the house is not at the door");
});
